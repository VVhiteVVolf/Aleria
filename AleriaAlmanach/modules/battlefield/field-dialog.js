import { reactionControls } from './field-reaction-view.js';
import { areaReceipt, selectionError } from './field-area-receipt.js';
import { markerList, selectMarker } from './field-elements.js';
import { animateField } from './field-animation.js';
import { attachFieldProfiles } from './field-profile.js';
import { centre, dimensions } from './field-hex.js';
import { glyph } from './field-art.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { readField, GROUND, OBJECTS } from './field-state.js';
import { cellKey, metres, tokenFor, tokenAt, groundAt, objectAt, distance } from './field-geometry.js';
import { checkItemReach } from './field-actions.js';
import { coordinate, itemName, paintBoard, renderRoster } from './field-board.js';
import { editCell, editorTools, changeLayout, applyScale, mapDimensions } from './field-editor.js';
import { describeRange, startPlan, planView, planCell, pickTarget } from './field-planner.js';

function setupContext({ actors = [], participants = [], items = new Map() }) {
  const available = new Map(actors.map(a => [String(a.id), a]));
  const sides = new Map(), parties = [];
  for (const p of participants) {
    if (!parties.includes(p.partyId)) parties.push(p.partyId);
    sides.set(p.actorId, parties.indexOf(p.partyId));
    available.set(p.actorId, { ...available.get(p.actorId), ...p, id: p.actorId });
  }
  return { actors: available, sides, items };
}

function frame({ edit, actor, applyLabel }, map, state, ctx) {
  const modes = actor ? `<div class="bf-tools"><button type="button" data-bf-tool="walk">${glyph('walk')}Bewegen</button>
    ${state.canTarget || state.policy?.centered ? '<button type="button" data-bf-tool="target">' + glyph('focus') + (state.policy?.centered ? 'Bereich' : 'Ziele') + '</button>' : ''}
    ${state.canAim ? '<button type="button" data-bf-tool="aim">' + glyph('aim') + (state.policy?.label || 'Zielpunkt') + '</button>' : ''}
    <button type="button" data-bf-action="undo">${glyph('undo')}Schritt zurück</button>
    <button type="button" data-bf-action="reset">${glyph('reset')}Zurücksetzen</button></div>` : '';
  return `<header><div><small>${edit ? 'Spielleitung' : actor ? 'Beitrag · ' + esc(actor.name) : 'Schlachtfeld'}</small>
    <h2 id="bf-title">${esc(map.name)}</h2></div>
    <button type="button" aria-label="Schließen" data-bf-action="close">×</button></header>
    <div class="bf-content"><section class="bf-stage">
      <div class="bf-scale"><span data-bf-size></span><span data-bf-scale></span>
      <label class="bf-dimmer">Effekte <input aria-label="Stärke der Bodeneffekte" type="range" min="0" max="100" value="60" data-bf-intensity></label>
      <button type="button" data-bf-action="zoom-out" aria-label="Verkleinern">−</button>
      <button type="button" data-bf-action="zoom-in" aria-label="Vergrößern">+</button></div>
      <div class="bf-viewport"><div class="bf-board" role="group" aria-label="Kampfkarte aus der Vogelperspektive"></div></div>
      <div class="bf-readout" data-bf-detail></div>
      ${modes}
    </section>
    <aside class="bf-sidebar">
      <div data-bf-stats></div>
      ${edit ? editorTools(map, ctx) : ''}
      <h4>Figuren</h4><div data-bf-roster></div>
      <div data-bf-items></div><div data-bf-places></div>
      <details class="bf-guide"><summary>Regeln der Karte</summary>
      <p>Jeder Schritt zu einem der sechs Nachbarfelder kostet den eingestellten Hexabstand. Auf Geröll, Matsch, Öl und Eis verdoppeln sich die Wegkosten. Mauern sperren Weg und Sicht. Deckung gibt gegen Angriffe über das Nachbarfeld hinaus +2 RK.</p>
      <p>Verlässt du die Nahkampfreichweite eines Gegners, kann er vor deinem Schritt einmal angreifen. Sicher lösen schützt ab diesem Weg bis zum Beitragsende. Die eigene Reaktion bleibt ohne Auftrag frei.</p>
      <p>Giftwolken blockieren die Fernsicht. Auf nassem oder elektrisiertem Boden wirkt Feuer schwächer und Blitz stärker. Feuer entzündet Öl. Blitz breitet sich im Wasser aus. Gefahren auf dem Weg werden vermerkt.</p>
      <p>Beute ist auf dem eigenen oder dem benachbarten Feld erreichbar. Das Aufheben kostet einen Aktionspunkt. Unbeteiligte blockieren ihr Feld und haben keinen Kampfzug.</p></details>
    </aside></div>
    <footer><span role="status" aria-live="polite"></span>
      <button type="button" data-bf-action="close">${actor || edit ? 'Abbrechen' : 'Schließen'}</button>
      ${actor || edit ? `<button type="button" data-bf-action="apply">${esc(applyLabel || 'In den Beitrag übernehmen')}</button>` : ''}</footer>`;
}

function readout(view, state, options) {
  const { movement, budget, remaining, info, affected } = view;
  if (!movement) return options.edit ? '' : '<small>Wähle zwei Felder, um den Abstand zu messen.</small>';
  const reactions = reactionControls(view,state,options,coordinate);
  const labels = (options.actor.conditions || []).filter(c => c.active !== false).map(c => c.name || c.label).filter(Boolean);
  if (state.policy && state.tool !== 'walk') {
    return '<h4>' + esc(state.action.name) + '</h4><small>' + esc(state.spec.raw) + '</small>' +
      areaReceipt(view.map, options.actor, state.policy, view.order, view.targetIds, view) +
      (state.policy.automatic && !state.policy.point ? '<small>Die Karte erfasst die Ziele automatisch.</small>' : '') +
      (movement.cost ? '<small>Weg ' + metres(movement.cost) + ' · ' + metres(remaining) + ' übrig</small>' : '') + reactions;
  }
  return `<h4>Bewegung</h4><strong>${metres(remaining)} von ${metres(budget)} übrig</strong>
    <meter min="0" max="${budget || 1}" value="${remaining}"></meter>
    <small>Wegkosten ${metres(movement.cost)} · ${coordinate(movement.from)} → ${coordinate(movement.to)}</small>
    ${labels.length ? `<small>${esc(labels.join(' · '))}</small>` : ''}
    ${movement.hazards.length ? `<strong class="bf-warn">${movement.hazards.join(' · ')}</strong>` : ''}
    ${reactions}
    ${state.action ? `<h4>${esc(state.action.name)}</h4><small>${esc(state.spec.raw)}</small>` : ''}
    ${info.map(i => `<p class="${i.error ? 'bf-warn' : ''}">${esc(describeRange(i))}</p>`).join('')}
    ${affected?.length ? `<small>Im Bereich · ${esc(affected.map(t => t.name).join(', '))}</small>` : ''}`;
}

function lootList(view, ctx, options) {
  if (!view.map.loot.length) return '';
  return '<h4>Beute</h4>' + view.map.loot.map(item => {
    const name = itemName(ctx.items.get(item.id));
    let near = !!options.onPickup;
    try { if (near) checkItemReach(view.map, view.selected, item.id); } catch { near = false; }
    return `<p>${coordinate(item)} · ${objectAt(view.map, item)?.kind === 'chest' ? 'Truhe · ' : ''}${esc(name)}
      ${options.onPickup ? `<button type="button" data-bf-pickup="${esc(item.id)}" ${near ? '' : 'disabled'}>${near ? 'Aufheben' : 'Zu weit weg'}</button>` : ''}</p>`;
  }).join('');
}

function updatePanels(root, state, view, ctx, options) {
  root.querySelector('[data-bf-stats]').innerHTML = readout(view, state, options);
  root.classList.toggle('bf-targeting', !!state.policy && state.tool !== 'walk');
  if (state.policy) {
    const apply = root.querySelector('[data-bf-action="apply"]');
    apply.disabled = !view.order?.aim || !view.targetIds.length || !!view.error || view.info.some(i => i.error);
  }
  root.querySelector('[data-bf-items]').innerHTML = lootList(view, ctx, options);
  root.querySelector('[data-bf-places]').innerHTML = options.pick || options.edit ? '' : markerList(view.pins);
  root.querySelector('[data-bf-roster]').innerHTML = renderRoster(view.map, ctx, state.selected, state.targetIds);
  root.querySelectorAll('[data-bf-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bfTool === state.tool));
  root.querySelectorAll('[data-bf-choice]').forEach(s => { s.value = s.dataset.bfChoice === state.tool ? state.choice : ''; });
  root.querySelector('[data-bf-size]').textContent = mapDimensions(view.map);
  root.querySelector('[data-bf-scale]').textContent = '1 Hex · ' + metres(view.map.metresPerHex);
  root.querySelector('#bf-title').textContent = view.map.name;
  root.querySelector('[data-bf-detail]').textContent = options.pick ? 'Wähle das Hexfeld für das Szenenelement.' : state.tool === 'calibrate'
    ? ['Ersten Messpunkt wählen.', 'Zweiten Messpunkt wählen.', 'Strecke in Metern eintragen und Maßstab übernehmen.'][state.marks.length] + ' ' + state.marks.map(coordinate).join(' → ')
    : options.edit ?
    (state.tool === 'figure' ? 'Wähle eine Figur und ihr neues Feld.' : (state.tool === 'height' ? 'Höhe ' + metres(state.height) : OBJECTS[state.tool] || GROUND[state.tool] || 'Feld wählen') + ' · Tippe auf die Karte.') :
    options.actor ? ({ walk: 'Grün zeigt erreichbare Felder. Tippe auf ein Feld oder ziehe deine Figur dorthin.',
      target: state.policy?.automatic ? 'Gold zeigt die Wirkungsfläche um deine Figur.' : 'Wähle ein Ziel auf der Karte. Blau zeigt die Reichweite.', aim: state.spec?.pattern?.max > 1 ? (state.spec.pattern.side ? 'Wähle bis zu sechs Würfel. Blau zeigt, wo ein weiterer Würfel anschließt.' : 'Wähle ' + state.spec.pattern.max + ' verschiedene Felder. Mit „Schritt zurück“ entfernst du das letzte.') : state.policy?.label === 'Richtung' ? 'Wähle die Richtung. Gold zeigt die Wirkungsfläche.' : 'Wähle den Zielpunkt. Gold zeigt die Wirkungsfläche.' })[state.tool] : '';
}

const position = button => {
  const [x, y] = button.dataset.bfCell.split(',').map(Number);
  return { x, y };
};

function wireBoard(board, onCell, detail) {
  let drag;
  board.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0) drag = e.target.closest('[data-bf-cell]');
  });
  board.addEventListener('pointerup', e => {
    const end = e.target.closest('[data-bf-cell]');
    if (drag && end && drag !== end) onCell(position(end), position(drag));
    drag = null;
  });
  board.addEventListener('click', e => {
    const button = e.target.closest('[data-bf-cell]');
    if (button) onCell(position(button));
  });
  board.addEventListener('keydown', e => {
    const d = { ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!d || !e.target.dataset.bfCell) return;
    e.preventDefault();
    const p = position(e.target);
    const next = board.querySelector('[data-bf-cell="' + (p.x + d[0]) + ',' + (p.y + d[1]) + '"]');
    if (next) { e.target.tabIndex = -1; next.tabIndex = 0; next.focus(); detail.textContent = next.title; }
  });
}

// The dialog owns a copy. Cancel / Escape never affects the contribution or the scene.
export function openField(options) {
  const map = readField(options.map), ctx = setupContext(options), state = startPlan(map, options);
  const root = document.createElement('dialog');
  root.className = 'bf-dialog';
  root.setAttribute('aria-labelledby', 'bf-title');
  root.innerHTML = frame(options, map, state, ctx);
  const board = root.querySelector('.bf-board'), status = root.querySelector('[role=status]');
  state.height = 3;
  state.marks = [];
  let stopAnimation, hideProfile;
  let view, measure, busy = false, zoom = 1;
  const intensity = root.querySelector('[data-bf-intensity]');
  try { intensity.value = sessionStorage.getItem('aleria.fieldIntensity') ?? intensity.value; }
  catch { /* Without browser storage the preference applies to this view only. */ }
  function showIntensity() {
    board.style.setProperty('--intensity', intensity.valueAsNumber / 100);
    intensity.setAttribute('aria-valuetext', intensity.value + ' %');
    if (!intensity.valueAsNumber) {
      stopAnimation?.();
      stopAnimation = null;
    } else if (view && !stopAnimation) stopAnimation = animateField(board, view.map);
  }

  function redraw(message = '') {
    view = planView(map, state, options);
    const active = document.activeElement?.dataset?.bfCell;
    hideProfile?.();
    stopAnimation?.();
    view.marks = state.spec?.pattern ? state.additionalAims : state.marks;
    view.pins = options.pins || [];
    paintBoard(board, view.map, ctx, view);
    stopAnimation = null;
    showIntensity();
    updatePanels(root, state, view, ctx, options);
    if (active) board.querySelector('[data-bf-cell="' + active + '"]')?.focus({ preventScroll: true });
    status.textContent = message;
  }

  function showElement(id) {
    root.close();
    globalThis.AleriaSceneElements?.openFromField?.(id);
  }

  function cell(p, start) {
    if (busy) return;
    try {
      if (options.pick) { options.pick(p); return root.close(); }
      const marker = selectMarker(view.pins,p);
      if (marker && !options.actor && !options.edit) return showElement(marker);
      if (options.edit) {
        if (start && state.tool === 'figure') state.selected = tokenAt(map, start)?.id || state.selected;
        editCell(map, p, state, ctx);
      } else if (options.actor) {
        if (start && tokenAt(view.map, start)?.id !== state.selected) return;
        return redraw(planCell(state, view, p));
      } else {
        const t = tokenAt(map, p);
        if (t) state.selected = t.id;
        const message = [coordinate(p), t?.name, GROUND[groundAt(map, p)], OBJECTS[objectAt(map, p)?.kind],
          measure && coordinate(measure) + ' → ' + coordinate(p) + ' · ' + metres(distance(measure, p, map))].filter(Boolean).join(' · ');
        measure = measure ? null : p;
        return redraw(message);
      }
      redraw();
    } catch (error) { status.textContent = error.message; }
  }

  async function apply(itemId) {
    busy = true;
    root.setAttribute('aria-busy', 'true');
    try {
      if (state.policy) {
        const message = selectionError(view.map, options.actor, view.order, view.targetIds);
        if (message) throw Error(message);
      }
      const payload = options.edit ? readField(map) : { order: view.order, targetIds: state.targetIds };
      await options.onApply(payload);
      if (itemId) options.onPickup(itemId, itemName(ctx.items.get(itemId)));
      root.close();
    } catch (error) { status.textContent = error.message; }
    finally { busy = false; root.removeAttribute('aria-busy'); }
  }

  root.addEventListener('input', e => {
    if (e.target === intensity) {
      showIntensity();
      try { sessionStorage.setItem('aleria.fieldIntensity', intensity.value); }
      catch { /* Optional preference. */ }
      return;
    }
  });
  root.addEventListener('change', e => {
    if (e.target.matches('[data-bf-intensity]')) return;
    const input = e.target;
    try {
      if (input.matches('[data-bf-opportunity]')) {
        state.opportunity = input.value;
        redraw();
        root.querySelector('[data-bf-opportunity]')?.focus({preventScroll:true});
        return;
      }
      if (input.dataset.bfChoice) {
        state.tool = input.value ? input.dataset.bfChoice : 'figure';
        state.choice = input.value;
      } else if (input.dataset.bfEdit === 'height') {
        state.height = Math.min(1000, Math.max(-1000, Number(input.value) || 0));
        input.value = state.height;
        state.tool = 'height';
      } else if (input.dataset.bfEdit === 'seconds') state.seconds = Math.min(86400, Math.max(0, Math.round(Number(input.value))));
      else changeLayout(map, input);
      redraw();
    } catch (error) { status.textContent = error.message; }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || busy || board.contains(b)) return;
    const { bfAction: action, bfTool: tool, bfPerson: id, bfPickup: pickup } = b.dataset;
    if (b.dataset.bfPin) return showElement(b.dataset.bfPin);
    if (action === 'close') return root.close();
    if (action === 'apply' || pickup) return void apply(pickup);
    try {
      if (tool) { state.marks=[]; state.tool = tool; }
      if (action === 'calibrate') applyScale(root,map,state);
      if (action === 'disengage') state.disengage = !state.disengage;
      if (action === 'undo') {
        if (state.tool === 'aim' && state.aim && state.spec?.pattern) {
          if (state.additionalAims.length) state.additionalAims.pop();
          else state.aim = null;
        } else { state.path.pop(); if (!state.path.length) state.disengage = false; }
      }
      if (action === 'reset') {
        state.aim = null; state.additionalAims = []; state.path = []; state.disengage = false;
        state.opportunity = tokenFor(map,state.selected)?.opportunity || 'hold';
        if (state.policy) state.targetIds = [];
        state.tool = state.policy ? (state.policy.centered ? 'target' : 'aim') : 'walk';
      }
      if (action?.startsWith('zoom-')) {
        zoom = Math.max(.5, Math.min(2.5, zoom + (action === 'zoom-in' ? .25 : -.25)));
        board.style.setProperty('--zoom', zoom);
        return;
      }
      if (id) {
        if (options.actor && state.policy) planCell(state, view, tokenFor(view.map,id));
        else if (options.actor) pickTarget(state, id);
        else { state.selected = id; state.tool = 'figure'; }
      }
      redraw();
      if (id) board.querySelector('[data-bf-cell="' + cellKey(tokenFor(view.map, id)) + '"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } catch (error) { status.textContent = error.message; }
  });
  wireBoard(board, cell, root.querySelector('[data-bf-detail]'));
  root.addEventListener('error', e => {
    if (e.target.matches('.bf-custom-map')) status.textContent = 'Kartenbild konnte nicht geladen werden. Prüfe den Bildlink.';
    if (e.target.matches('img')) e.target.remove();
  }, true);
  root.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  root.addEventListener('keydown', e => { if (['Escape', 'Tab'].includes(e.key)) e.stopPropagation(); });
  root.addEventListener('close', () => { stopAnimation?.(); root.remove(); }, { once: true });
  hideProfile = attachFieldProfiles(root, map, ctx);
  try { redraw(); }
  catch (error) { state.path = []; state.aim = null; state.additionalAims = []; redraw(error.message); }
  document.body.append(root);
  root.showModal();
  const viewport = board.parentElement;
  function centreViewport() {
    const focus = state.policy && view.aim || tokenFor(view.map, state.selected);
    const x = focus ? centre(focus).x / dimensions(map).width : .5;
    const y = focus ? centre(focus).y / dimensions(map).height : .5;
    viewport.scrollLeft = viewport.scrollWidth * x - viewport.clientWidth / 2;
    viewport.scrollTop = viewport.scrollHeight * y - viewport.clientHeight / 2;
  }
  centreViewport();
  const observer = new ResizeObserver(centreViewport);
  observer.observe(viewport);
  observer.observe(board);
  const unsubscribe = options.watch?.(next => {
    if (!next) return root.close();
    if (!root.open) return;
    Object.assign(map, next.map);
    Object.assign(ctx, setupContext(next));
    options.pins = next.pins;
    if (!tokenFor(map, state.selected)) state.selected = map.tokens[0]?.id || '';
    measure = null;
    redraw('Kartenstand aktualisiert.');
  });
  root.addEventListener('close', () => {
    observer.disconnect();
    unsubscribe?.();
  }, { once: true });
  return root;
}
