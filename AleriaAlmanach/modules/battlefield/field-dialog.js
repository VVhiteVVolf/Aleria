import { needsApproach } from './field-charge.js';
import {nearbyFixtures} from './field-fixtures.js';
import { chooseFieldInteraction, discoveryButtons } from './field-interaction-view.js';
import {fixturePanel,discoveredLoot,useObject} from './field-session-view.js';
import {observerView, personalSight, preparePartySight} from './field-fog.js';
import { reactionControls } from './field-reaction-view.js';
import { areaReceipt, selectionError } from './field-area-receipt.js';
import { markerReach, inTrigger } from './field-triggers.js';
import { markerArt, lootMotif } from './field-marker-art.js';
import { markerList, selectMarker } from './field-elements.js';
import { animateField } from './field-animation.js';
import { attachShotPreview, shotFocus } from './field-shot-view.js';
import { attachFieldProfiles } from './field-profile.js';
import {freeInput} from './field-free-view.js';
import { centre, dimensions, isFree } from './field-hex.js';
import { glyph } from './field-art.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { readField, GROUND, OBJECTS } from './field-state.js';
import { cellKey, point, metres, positionLabel, tokenFor, tokenAt, groundAt, objectAt, distance } from './field-geometry.js';
import { canPullLoot, itemReachError } from './field-pickup.js';
import { itemName, paintBoard, renderRoster } from './field-board.js';
import { editCell, editorTools, changeLayout, reviseLayout, applyScale, mapDimensions } from './field-editor.js';
import { describeRange, planSnapshot, startPlan, planView, planCell, pickTarget } from './field-planner.js';
import {nightEyes} from './field-vision.js';
import {compareFieldScale} from './field-scale-editor.js';
import {importLayout,placeExplorer,positionNewcomers} from './field-prepared.js';
import {changeTerrain,scanWalls,terrainGuide} from './field-terrain-editor.js';
import { lightGuide } from './field-light-editor.js';
import { lightLegend } from './field-light-view.js';
import { lightField, LIGHT_LEVELS } from './field-light.js';
import { isHideAction, hideError, revealInLight, visibleToken } from './field-concealment.js';
import { caveLayout } from './field-cavern.js';

function setupContext({ actors = [], participants = [], items = new Map(), newIds }) {
  const available = new Map(actors.map(a => [String(a.id), a]));
  const sides = new Map(), parties = [];
  const roster=[...participants];
  for (const p of roster) {
    if (!parties.includes(p.partyId)) parties.push(p.partyId);
    sides.set(p.actorId, parties.indexOf(p.partyId));
    available.set(p.actorId, { ...available.get(p.actorId), ...p, id: p.actorId });
  }
  return { actors: available, sides, items, roster,newIds };
}

function frame({ edit, actor, applyLabel, exploration, threadId }, map, state, ctx) {
  const modes = actor ? `<div class="bf-tools"><button type="button" data-bf-tool="walk">${glyph('walk')}Bewegen</button>
    ${state.canTarget || state.policy?.centered ? '<button type="button" data-bf-tool="target">' + glyph('focus') + (state.policy?.centered ? 'Bereich' : 'Ziele') + '</button>' : ''}
    ${state.canAim ? '<button type="button" data-bf-tool="aim">' + glyph('aim') + (state.policy?.label || 'Zielpunkt') + '</button>' : ''}
    <button type="button" data-bf-action="undo">${glyph('undo')}Schritt zurück</button>
    <button type="button" data-bf-action="reset">${glyph('reset')}Zurücksetzen</button></div>` : '';
  return `<header><div><small>${edit ? 'Spielleitung' : actor ? (exploration ? 'Erkundung · ' : 'Beitrag · ') + esc(actor.name) : 'Schlachtfeld'}</small>
    <h2 id="bf-title">${esc(map.name)}</h2></div>
    <button type="button" aria-label="Schließen" data-bf-action="close">×</button></header>
    <div class="bf-content"><section class="bf-stage">
      <div class="bf-scale"><span data-bf-size></span><span data-bf-scale></span>
      <label class="bf-dimmer">Effekte <input aria-label="Stärke der Bodeneffekte" type="range" min="0" max="100" value="60" data-bf-intensity></label>
      <button type="button" data-bf-action="zoom-out" aria-label="Verkleinern">−</button>
      <button type="button" data-bf-action="zoom-in" aria-label="Vergrößern">+</button></div>
      <div class="bf-free-tools" hidden><label><input type="checkbox" data-bf-guides> Hilfsraster</label>
        <label>Porträts <input type="range" min="60" max="200" value="100" step="10" data-bf-portraits><output>100 %</output></label></div>
      <div class="bf-viewport"><div class="bf-board" role="group" aria-label="Kampfkarte aus der Vogelperspektive"></div></div>
      ${lightLegend()}<div class="bf-readout" data-bf-detail ${state.ranged ? 'aria-live="polite" aria-atomic="true"' : ''}></div>
      ${modes}
    </section>
    <aside class="bf-sidebar">
      <div data-bf-entry-panel></div>
      <div data-bf-stats></div>
      ${edit ? '<div data-bf-layout>'+editorTools(map, ctx)+'</div>' : ''}
      <h4>Figuren</h4><div data-bf-roster></div>
      ${threadId && map.revision && !edit ? `<button type="button" data-distribute-loot="${esc(threadId)}">Beute verteilen</button>` : ''}
      <div data-bf-objects></div><div data-bf-items></div><div data-bf-places></div>
      <details class="bf-guide"><summary>Regeln der Karte</summary>
      <p>Lichtquellen wirken in Metern. Mauern und Felsen werfen Schatten. Nur im Dunkeln können sich Figuren mit der passenden Fähigkeit verbergen. Halblicht, Angriffe und Zauber beenden das Versteck. Flächen treffen auch verborgene Figuren.</p>
      <p>Freie Bewegung misst die Wegstrecke in Metern. Mit jedem Klick setzt du einen Wegpunkt. Im Hexmodus kostet ein Schritt den eingestellten Feldabstand. Auf Geröll, Matsch, Öl und Eis verdoppeln sich die Wegkosten. Mauern und Säulen sperren Weg und Sicht. Deckung gibt gegen Angriffe über das Nachbarfeld hinaus +2 RK. Unter „Ziele“ zeigt die Linie die Schussbahn. Ein Kreuz markiert die Sperre, ein Schild die Deckung.</p>
      <p>Verlässt du die Nahkampfreichweite eines Gegners, kann er vor deinem Schritt einmal angreifen. Sicher lösen schützt ab diesem Weg bis zum Beitragsende. Die eigene Reaktion bleibt ohne Auftrag frei.</p>
      <p>Giftwolken blockieren die Fernsicht. Auf nassem oder elektrisiertem Boden wirkt Feuer schwächer und Blitz stärker. Feuer entzündet Öl. Blitz breitet sich im Wasser aus. Gefahren auf dem Weg werden vermerkt.</p>
      <p>Beute ist auf dem eigenen oder dem benachbarten Feld erreichbar. Das Aufheben kostet einen Aktionspunkt. Unbeteiligte blockieren ihr Feld und haben keinen Kampfzug.</p></details>
    </aside></div>
    <footer><span role="status" aria-live="polite"></span>
      <button type="button" data-bf-action="close">${actor || edit ? 'Abbrechen' : 'Schließen'}</button>
      ${actor || edit ? `<button type="button" data-bf-action="apply">${esc(applyLabel || 'In den Beitrag übernehmen')}</button>` : ''}</footer>`;
}

function readout(view, state, options) {
  const { movement, budget, remaining } = view;
  const where=p=>positionLabel(view.map,p);
  const visible = token => visibleToken(token,view.selected,false,view.map,options.actor);
  const info = view.info.filter(result => visible(result.target));
  const affected = view.affected?.filter(visible);
  if (!movement) {
    if (options.measureFor) return '<small>Wähle eine Figur oder einen Punkt. Du misst vom Standort von ' + esc(options.measureFor.name) + ' aus.</small>';
    if (options.edit) return '';
    if (!options.actor && ['personal','party'].includes(view.map.fog)) {
      return '<small>Für die Erkundung unter „Sitzung fortführen“ eine Figur wählen und das Schlachtfeld öffnen.</small>';
    }
    return '<small>Wähle zwei Punkte, um den Abstand zu messen.</small>';
  }
  if (view.exploration) return '<h4>Erkundung</h4><strong>Freie Bewegung</strong>' +
    (nightEyes(view.map,options.actor)?'<small>Nachtsicht aktiv</small>':'')+'<p>' +
    (movement.cost ? where(movement.from)+' → '+where(movement.to)+' · '+metres(movement.cost) : 'Wähle dein Ziel auf der Karte.') +
    '</p><small>„Jetzt bewegen“ speichert den Weg sofort. Ereignisse unterwegs können ihn unterbrechen.</small>';
  const reactions = reactionControls(view,state,options,where);
  const field=lightField(view.map), actor=tokenFor(view.map,state.selected);
  const eye=nightEyes(view.map,options.actor);
  const level=field.active ? LIGHT_LEVELS[field.perceived(actor,eye)]+(eye?' · Nachtsicht':'') : '';
  const hiding=isHideAction(state.action);
  const labels = (options.actor.conditions || []).filter(c => c.active !== false).map(c => c.name || c.label).filter(Boolean);
  const surface=view.surface?.length?'<small>Türkis markiert · '+view.surface.length+' sichtbare Felder mit möglicher Bodenwirkung</small>':'';
  if (state.policy && state.tool !== 'walk') {
    return '<h4>' + esc(state.action.name) + '</h4><small>' + esc(state.spec.raw) + '</small>' +
      surface+areaReceipt(view.map, options.actor, state.policy, view.order, view.targetIds, view) +
      (view.lightPreview ? '<small>Lichtvorschau · Wirkt erst mit dem Beitrag.</small>' : '') +
      (state.policy.automatic && !state.policy.point ? '<small>Die Karte erfasst die Ziele automatisch.</small>' : '') +
      (movement.cost ? '<small>Weg ' + metres(movement.cost) + ' · ' + metres(remaining) + ' übrig</small>' : '') + reactions;
  }
  return `<h4>Bewegung</h4><strong>${metres(remaining)} von ${metres(budget)} übrig</strong>
    <meter min="0" max="${budget || 1}" value="${remaining}"></meter>
    <small>Wegkosten ${metres(movement.cost)} · ${where(movement.from)} → ${where(movement.to)}</small>
    ${level ? '<small>Standort · '+level+(actor.concealed?' · verborgen':'')+'</small>' : ''}
    ${hiding ? '<strong>'+esc(hideError(view.map,actor) || 'Verstecken möglich · 1 ' + (state.action.activationType === 'bonus-action' ? 'Bonusaktion' : 'Aktion'))+'</strong>' : ''}
    ${labels.length ? `<small>${esc(labels.join(' · '))}</small>` : ''}
    ${movement.hazards.length ? `<strong class="bf-warn">${movement.hazards.join(' · ')}</strong>` : ''}
    ${reactions}${surface}
    ${state.action ? `<h4>${esc(state.action.name)}</h4><small>${esc(state.spec.raw)}</small>${state.action.fieldRule ? `<p>${esc(state.action.fieldRule)}</p>` : ''}` : ''}
    ${info.filter(i => !state.policy || view.indicated.includes(i.target?.id)).map(i => `<p class="${i.error ? 'bf-warn' : ''}">${state.ranged && i.error && i.target ? esc(i.target.name)+' · ' : ''}${esc(describeRange(i,view.map,options.actor))}</p>`).join('')}
    ${affected?.length ? `<small>Im Bereich · ${esc(affected.map(t => t.name).join(', '))}</small>` : ''}`;
}

function lootList(view, ctx, options) {
  if (!view.map.loot.length) return '';
  return '<h4>Beute</h4>' + view.map.loot.map(item => {
    const name = itemName(ctx.items.get(item.id));
    const near = options.onPickup && !itemReachError(view.map,view.selected,item.id);
    const pull = options.onPickup && !near && canPullLoot(view.map,options.actor,item,ctx.items.get(item.id)?.item);
    const obj=objectAt(view.map,item);
    const art=markerArt(lootMotif(obj,ctx.items.get(item.id)));
    return `<p class="bf-find" data-bf-find="${esc(item.id)}">${art}${positionLabel(view.map,item)} · ${['chest','urn'].includes(obj?.kind)?OBJECTS[obj.kind]+' · ':''}${esc(name)}
      ${options.onPickup ? `<button type="button" data-bf-pickup="${esc(item.id)}" ${near ? '' : pull ? 'data-telekinesis' : 'disabled'}>${near ? 'Aufheben' : pull ? 'Telekinese · 1 Aktion' : 'Zu weit weg'}</button>` : ''}</p>`;
  }).join('');
}

function planGuide({tool,ranged,policy,spec}) {
  if (tool==='walk') return 'Grün zeigt erreichbare Felder. Tippe auf ein Feld oder ziehe deine Figur dorthin.';
  if (tool==='target') {
    if (ranged) return 'Zum Zielen über ein Feld oder eine Figur fahren. Durch Anklicken oder Antippen auswählen.';
    return policy?.automatic ? 'Gold zeigt die Wirkungsfläche um deine Figur.' : 'Wähle ein Ziel auf der Karte. Blau zeigt die Reichweite.';
  }
  if (tool!=='aim') return '';
  const shape=spec?.pattern;
  if (shape?.wave) return 'Wähle zuerst die Wasserquelle in höchstens '+metres(spec.reach)+', dann die Richtung der Welle ('+metres(shape.length)+' × '+metres(shape.width)+').';
  if (shape?.strip) return 'Wähle Anfang und Ende des Streifens. Länge bis '+metres(shape.length)+', Breite '+metres(shape.width)+'.';
  if (shape?.max>1) return shape.side ? 'Wähle bis zu sechs Würfel. Blau zeigt, wo ein weiterer Würfel anschließt.'
    : 'Wähle '+shape.max+' verschiedene Felder. Mit „Schritt zurück“ entfernst du das letzte.';
  return policy?.label==='Richtung' ? 'Wähle die Richtung. Gold zeigt die Wirkungsfläche.' : 'Wähle den Zielpunkt. Gold zeigt die Wirkungsfläche.';
}

function updatePanels(root, state, view, ctx, options) {
  root.querySelector('[data-bf-stats]').innerHTML = readout(view, state, options);
  root.querySelector('[data-bf-legend]').hidden = !root.querySelector('.bf-light-layer');
  if (options.edit) root.querySelector('[data-bf-pillar-option]').hidden=!view.map.background;
  if (options.exploration) root.querySelector('[data-bf-action="apply"]').disabled=!view.order;
  if (isHideAction(state.action)) root.querySelector('[data-bf-action="apply"]').disabled=!!hideError(view.map,tokenFor(view.map,state.selected));
  root.classList.toggle('bf-targeting', !!state.policy && state.tool !== 'walk');
  if (state.ranged || needsApproach(state.action)) root.querySelector('[data-bf-action="apply"]').disabled=view.info.some(i=>i.error);
  if (state.policy) {
    const apply = root.querySelector('[data-bf-action="apply"]');
    apply.disabled = !view.order?.aim || !view.targetIds.length || !!view.error || view.info.some(i => i.error);
  }
  if (options.discoveries) {
    root.querySelector('[data-bf-objects]').innerHTML = options.discoveries.length
      ? '<h4>Im Raum entdeckt</h4>' + discoveryButtons(options.discoveries,view.map) : '';
  } else {
    root.querySelector('[data-bf-objects]').innerHTML=options.pick ? '' : fixturePanel(view.map,ctx);
    root.querySelector('[data-bf-items]').innerHTML = lootList(view, ctx, options);
    root.querySelector('[data-bf-places]').innerHTML = options.pick || options.edit ? '' : markerList(view.pins,view.map);
  }
  root.querySelector('[data-bf-roster]').innerHTML = renderRoster(view.map, ctx, state.selected, view.indicated || state.targetIds, view.shots);
  root.querySelectorAll('[data-bf-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bfTool === state.tool));
  root.querySelectorAll('[data-bf-choice]').forEach(s => { s.value = s.dataset.bfChoice === state.tool ? state.choice : ''; });
  root.querySelector('[data-bf-size]').textContent = mapDimensions(view.map);
  const free=isFree(view.map);
  root.querySelector('.bf-free-tools').hidden=!free;
  if(options.edit){
    const t=tokenFor(view.map,state.selected);
    root.querySelector('[data-bf-footprint]').hidden=!free||!t;
    root.querySelector('[data-bf-edit=diameter]').value=t?.diameter||1;
  }
  root.querySelector('[data-bf-scale]').textContent = free?'Freie Bewegung':'1 Hex · ' + metres(view.map.metresPerHex);
  root.querySelector('#bf-title').textContent = view.map.name;
  root.querySelector('[data-bf-detail]').textContent = options.measureFor ? 'Figur oder Ort für die Messung wählen.' : options.pick ? 'Wähle die Mitte der Markierung auf der Karte.' : state.tool === 'calibrate'
    ? ['Ersten Messpunkt wählen.', 'Zweiten Messpunkt wählen.', 'Strecke in Metern eintragen und Maßstab übernehmen.'][state.marks.length] + ' ' + state.marks.map(p=>positionLabel(view.map,p)).join(' → ')
    : options.edit ?
    (state.tool === 'figure' ? 'Wähle eine Figur und ihren neuen Standort.' : (state.tool === 'height' ? 'Höhe ' + metres(state.height) : terrainGuide(state.tool) || lightGuide(state.tool) || (state.tool==='pillar' && 'Massive Säule') || OBJECTS[state.tool] || GROUND[state.tool] || 'Feld wählen') + ' · Tippe auf die Karte.') :
    options.actor ? free&&state.tool==='walk'&&view.exploration?'Ziehe deine Figur oder tippe für einen Wegpunkt. Blau zeigt zusätzliche Geländekosten.':free&&state.tool==='walk'?'Ziehe die Figur oder tippe für einen Wegpunkt. Grün · erreichbar, Gelb · Spurten, Rot · gesperrt, Blau · Gelände, Orange · Gegenangriff.':planGuide(state) : '';
}

const position = button => {
  const [x, y] = button.dataset.bfCell.split(',').map(Number);
  return { x, y };
};

function wireBoard(board, onCell, detail,getView) {
  let drag;
  board.addEventListener('pointerdown', e => {
    if (!isFree(getView().map)&&e.pointerType === 'mouse' && e.button === 0) drag = e.target.closest('[data-bf-cell]');
  });
  board.addEventListener('pointerup', e => {
    const end = e.target.closest('[data-bf-cell]');
    if (drag && end && drag !== end) onCell(position(end), position(drag));
    drag = null;
  });
  board.addEventListener('click', e => {
    const button = e.target.closest('[data-bf-cell]');
    if(!button)return;
    const map=getView().map;
    if(isFree(map)&&e.detail)return;
    onCell(tokenFor(map,button.dataset.bfActor)||position(button));
  });
  board.addEventListener('keydown', e => {
    const d = { ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!d || !e.target.dataset.bfCell) return;
    e.preventDefault();
    const p = position(e.target);
    const next = board.querySelector('[data-bf-cell="' + (p.x + d[0]) + ',' + (p.y + d[1]) + '"]');
    if (next) {
      e.target.tabIndex = -1;
      next.tabIndex = 0;
      if (!detail.hasAttribute('aria-live')) detail.textContent = next.getAttribute('aria-label');
      next.focus();
    }
  });
}

// The dialog owns a copy. Cancel / Escape never affects the contribution or the scene.
export function openField(options) {
  const viewerProfile = options.actor || options.measureFor;
  const map = planSnapshot(options.map, viewerProfile?.characterId);
  const ctx = setupContext(options), state = startPlan(map, options);
  ctx.edit=options.edit;
  ctx.exploration = options.exploration;
  ctx.viewer=viewerProfile?.characterId;
  ctx.actor=viewerProfile;
  const thread=globalThis.getCurrentCommentThreadId?.();
  state.attach=true;
  const root = document.createElement('dialog');
  root.className = 'bf-dialog';
  root.classList.toggle('bf-exploring', !!options.exploration);
  root.setAttribute('aria-labelledby', 'bf-title');
  root.innerHTML = frame(options, map, state, ctx);
  const entryPanel = root.querySelector('[data-bf-entry-panel]');
  options.entry?.mount(entryPanel, options.entry, map);
  const board = root.querySelector('.bf-board'), status = root.querySelector('[role=status]');
  const refreshShot=state.ranged ? attachShotPreview(root,board,state) : null;
  state.height = 3;
  state.marks = [];
  let stopAnimation, hideProfile;
  let view, measure, interaction, busy = false, zoom = 1;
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
    if (options.edit) revealInLight(map);
    view = planView(map, state, options);
    const active = document.activeElement?.dataset?.bfCell;
    hideProfile?.();
    stopAnimation?.();
    view.marks = state.scan?.length?state.scan:state.spec?.pattern ? state.additionalAims : state.marks;
    const vision=observerView(map,ctx.viewer,ctx.actor,ctx.edit);
    const personal = ctx.viewer && !ctx.edit ? personalSight(map,ctx.viewer,ctx.actor) : null;
    view.pins = (options.pins || []).filter(p => personal ? personal.find(p) : vision.sees(p));
    if(!options.edit)view.map.loot=discoveredLoot(view.map,personal || vision);
    ctx.vision=vision;
    ctx.nearby=nearbyFixtures(map,ctx.viewer,personal || vision);
    if (options.discoveries) {
      const shown = kind => options.discoveries.filter(d => d.kind === kind).map(d => d.point);
      view.pins = shown('inspect');
      view.map.loot = shown('loot');
      ctx.nearby = shown('fixture');
    }
    paintBoard(board, view.map, ctx, view);
    stopAnimation = null;
    showIntensity();
    updatePanels(root, state, view, ctx, options);
    refreshShot?.(view);
    refreshFree(view);
    if (active) board.querySelector('[data-bf-cell="' + active + '"]')?.focus({ preventScroll: true });
    status.textContent = message;
  }

  function showElement(id) {
    const actorId=options.actor?.characterId;
    const pin=view.pins.find(a=>a.id===id);
    if (actorId && pin) {
      const error=markerReach(map,actorId,pin);
      if (error || state.path.length) {
        status.textContent=state.path.length ? (options.exploration ? 'Bewege die Figur zuerst mit „Jetzt bewegen“.' :
          'Trage die Bewegung vor dem Untersuchen ein.') : error;
        return;
      }
    }
    root.close();
    globalThis.AleriaSceneElements?.openFromField?.(id,actorId);
  }

  function focusFind(item) {
    const row=root.querySelector('[data-bf-find="'+CSS.escape(item.id)+'"]');
    row?.scrollIntoView({block:'nearest'});
    row?.querySelector('button')?.focus({preventScroll:true});
    status.textContent=options.onPickup ? 'Wähle „Aufheben“ für die Sprechblase „Interagieren“.' :
      'Wähle unter „Sitzung fortführen“ eine Figur, um den Gegenstand aufzuheben.';
  }

  function interact(targets) {
    if (state.path.length) {
      status.textContent = 'Bestätige deinen Weg mit „Jetzt bewegen“ oder setze ihn zurück.';
      return;
    }
    const walkable = !objectAt(map,targets[0].point) && !tokenAt(map,targets[0].point);
    interaction = chooseFieldInteraction({targets,map,threadId:thread,actorId:ctx.viewer,segmentId:options.segmentId,
      planWalk:walkable ? point => redraw(planCell(state, view, point)) : null,
      leaveMap:() => root.close(),onChange:options.onUpdate});
  }

  function cell(p, start) {
    if (busy) return;
    try {
      if (options.pick) { options.pick(point(p)); return root.close(); }
      const marker = selectMarker(view.pins,p);
      if (options.discoveries && !start && !state.path.length) {
        const found = options.discoveries.filter(d => d.point.x === p.x && d.point.y === p.y);
        if (found.length) return interact(found);
      } else if (!options.discoveries && !options.edit && !start && (!options.actor || state.tool==='walk')) {
        const item=view.map.loot.find(i=>i.x===p.x && i.y===p.y);
        const object=ctx.nearby.find(o=>o.x===p.x&&o.y===p.y);
        if(object&&!marker&&!item&&!state.path.length){
          const button=root.querySelector('[data-fixture="'+object.id+'"]');
          if(button){
            button.scrollIntoView({block:'nearest'});button.focus({preventScroll:true});
            status.textContent='Wähle die gewünschte Handlung unter „Interagieren“.';
            return;
          }
        }
        if(!options.actor&&!ctx.vision.sees(p))return redraw('Wähle unter „Sitzung fortführen“ eine Figur für ihre Sicht.');
        if (marker && (!options.actor || !markerReach(view.map,state.selected,p))) return showElement(marker);
        if (item && (!options.actor || objectAt(map,p) || !markerReach(view.map,state.selected,p))) return focusFind(item);
      }
      if (options.edit) {
        if (start && state.tool === 'figure') state.selected = tokenAt(map, start)?.id || state.selected;
        const detail=editCell(map, p, state, ctx,start);
        return redraw(positionLabel(map,p)+' · '+(detail || LIGHT_LEVELS[lightField(map).at(p)]));
      } else if (options.actor) {
        if (start && tokenAt(view.map, start)?.id !== state.selected) return;
        return redraw(planCell(state, view, p));
      } else {
        const t = visibleToken(tokenAt(map,p),ctx.viewer,ctx.edit,map,ctx.actor) ? tokenAt(map,p) : null;
        if (t) state.selected = t.id;
        const message = [positionLabel(map,p), LIGHT_LEVELS[lightField(map).at(p)],t?.name, GROUND[groundAt(map, p)], objectAt(map,p)?.feature==='pillar' ? 'Säule' : OBJECTS[objectAt(map, p)?.kind],
          measure && positionLabel(map,measure) + ' → ' + positionLabel(map,p) + ' · ' + metres(distance(measure, p, map))].filter(Boolean).join(' · ');
        measure = measure ? null : p;
        return redraw(message);
      }
    } catch (error) { status.textContent = error.message; }
  }

  async function startExploring() {
    const id = entryPanel.querySelector('[data-bf-explorer]')?.value;
    if (!id || !options.entry) return;
    busy = true;
    root.setAttribute('aria-busy', 'true');
    try {
      await options.entry.start(id, map.revision);
      root.close();
    } catch (error) { status.textContent = error.message; }
    finally { busy = false; root.removeAttribute('aria-busy'); }
  }

  async function apply(itemId,telekinesis=false) {
    busy = true;
    root.setAttribute('aria-busy', 'true');
    try {
      if (state.ranged) {
        const invalid=view.info.find(i=>i.error);
        if (invalid) throw Error(invalid.error);
      }
      if (state.policy) {
        const message = selectionError(view.map, options.actor, view.order, view.targetIds);
        if (message) throw Error(message);
      }
      const payload = options.edit ? readField(map) : { order: view.order, targetIds: state.targetIds };
      const outcome=await options.onApply(payload);
      if (outcome?.scene && !itemId) {
        const next = outcome.scene;
        for (const key of Object.keys(map)) if (!Object.hasOwn(next.map,key)) delete map[key];
        Object.assign(map, next.map);
        preparePartySight(map,null,next.map);
        ctx.items = next.items;
        options.pins = next.pins;
        options.discoveries = next.discoveries;
        Object.assign(state, startPlan(map, options));
        redraw('Standort gespeichert.');
        return;
      }
      if (itemId && !outcome?.interrupted) options.onPickup(itemId, itemName(ctx.items.get(itemId)),telekinesis);
      root.close();
      if (outcome?.reveal) globalThis.AleriaSceneElements?.openFromField?.(outcome.reveal,state.selected);
    } catch (error) { status.textContent = error.message; }
    finally { busy = false; root.removeAttribute('aria-busy'); }
  }

  root.addEventListener('input', e => {
    if(e.target.matches('[data-bf-portraits]')){
      board.style.setProperty('--portrait-scale',e.target.valueAsNumber/100);
      e.target.nextElementSibling.textContent=e.target.value+' %';
      return;
    }
    if (e.target === intensity) {
      showIntensity();
      try { sessionStorage.setItem('aleria.fieldIntensity', intensity.value); }
      catch { /* Optional preference. */ }
      return;
    }
  });
  function replaceTerrain(next){
    for(const key of Object.keys(map))if(!Object.hasOwn(next,key))delete map[key];
    Object.assign(map,next);
    Object.assign(state,{tool:'figure',marks:[],attach:true,radius:0,seconds:0,height:3,angle:360,bearing:0,
      brush:'circle',party:'',scan:[],paintedPillar:false,surface:false,choice:'',selected:map.tokens[0]?.id||''});
    root.querySelector('[data-bf-layout]').innerHTML=editorTools(map,ctx);
  }
  root.addEventListener('change', async e => {
    if (e.target.matches('[data-bf-intensity]')) return;
    const input = e.target;
    if(input.matches('[data-bf-guides]'))return board.classList.toggle('bf-guides',input.checked);
    if(input.matches('[data-bf-portraits]'))return;
    if (input.matches('[data-bf-contrast]')) {
      board.classList.toggle('bf-show-light',input.checked);
      return;
    }
    try {
      if(options.edit&&input.matches('[data-bf-prepared]')&&input.files.length){
        busy=true;
        try{
          const next=await importLayout(input.files[0],map,ctx);
          replaceTerrain(next);
          root.querySelector('[data-bf-calibration]').open=true;
          return redraw('Gelände geladen · '+(map.fixtures?.length||0)+' interaktive Objekte · '+map.loot.length+' gebundene Funde. '+(map.background?'Kartenbild beibehalten.':'Kartenbild verknüpfen.')+' Gegner erst über die Kampfliste hinzufügen.');
        }finally{busy=false;input.value=''}
      }
      if(input.matches('[data-fog]')){map.fog=input.value;redraw();return}
      if (input.matches('[data-bf-opportunity]')) {
        state.opportunity = input.value;
        redraw();
        root.querySelector('[data-bf-opportunity]')?.focus({preventScroll:true});
        return;
      }
      if(input.dataset.terrain){changeTerrain(input,map,state,root);redraw();return}
      if(input.dataset.bfEdit==='ambient')root.querySelector('[data-terrain=period]').value='manual';
      if (input.dataset.bfChoice) {
        state.tool = input.value ? input.dataset.bfChoice : 'figure';
        state.choice = input.value;
      } else if (input.dataset.bfEdit === 'attach') state.attach=input.checked;
      else if (input.dataset.bfEdit === 'surface') state.surface=input.checked;
      else if (input.dataset.bfEdit === 'paintedPillar') state.paintedPillar=input.checked;
      else if (input.dataset.bfEdit === 'radius') {
        state.radius=Math.min(100,Math.max(0,Number(input.value)||0));
        input.value=state.radius;
        root.querySelector('[data-terrain=extent]').value=state.radius;
      } else if (input.dataset.bfEdit === 'height') {
        state.height = Math.min(1000, Math.max(-1000, Number(input.value) || 0));
        input.value = state.height;
        state.tool = 'height';
      } else if (input.dataset.bfEdit === 'seconds') state.seconds = Math.min(86400, Math.max(0, Math.round(Number(input.value))));
      else changeLayout(map, input,state.selected);
      redraw();
    } catch (error) { status.textContent = error.message; }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    // The cell handler may already have redrawn the board and detached this button.
    if (!b || busy || b.hasAttribute('data-distribute-loot') || e.composedPath().includes(board)) return;
    const { bfAction: action, bfTool: tool, bfPerson: id, bfPickup: pickup } = b.dataset;
    if (action === 'enter') return void startExploring();
    if (b.hasAttribute('data-field-discovery')) return interact([options.discoveries[Number(b.dataset.fieldDiscovery)]]);
    if(b.dataset.fixture&&ctx.viewer){
      if(state.path.length){status.textContent='Bewegung zuerst bestätigen.';return}
      busy=true;
      useObject(thread,map.revision,b.dataset.fixture,ctx.viewer).then(()=>{
        root.close();options.onUpdate?.();
      }).catch(e=>status.textContent=e.message).finally(()=>{busy=false});
      return;
    }
    if (b.dataset.bfPin) return showElement(b.dataset.bfPin);
    if (action === 'close') return root.close();
    if (action === 'apply' || pickup) return void apply(pickup,b.hasAttribute('data-telekinesis'));
    try {
      if(options.edit&&['scan','scan-use','scan-clear'].includes(action)){
        scanWalls(root,board,map,state,action);
        return redraw(action==='scan'?'Wandvorschläge prüfen':'');
      }
      if (tool) { state.marks=[]; state.tool = tool; }
      if (options.edit && action==='cave') {
        replaceTerrain(caveLayout(map));
        return redraw('Höhle geladen. Prüfe die Aufstellung vor dem Speichern.');
      }
      if(options.edit&&['scale-figures','align-grid'].includes(action)){
        return compareFieldScale(board,map,options.pins||[],grid=>{
          reviseLayout(map,grid);state.marks=[];state.tool='figure';
          scanWalls(root,board,map,state,'scan-clear');
          for(const key of ['cols','rows'])root.querySelector('[data-bf-edit="'+key+'"]').value=grid[key];
          redraw('Hexraster angepasst. Prüfe die belegten Felder vor dem Speichern.');
        },action==='align-grid');
      }
      if(options.edit&&action==='deploy-new'){
        positionNewcomers(map,ctx);
        state.tool='figure';
        return redraw('Neue Kämpfer aufgestellt. Prüfe die Positionen vor der Bestätigung.');
      }
      if(options.edit&&action==='enter-party'){
        const choice=root.querySelector('[data-bf-choice=extra]').value;
        state.selected=placeExplorer(map,ctx.actors.get(choice));state.tool='figure';
        root.querySelector('[data-bf-choice=extra]').value='';
      }
      if (action === 'calibrate') applyScale(root,map,state);
      if (action === 'disengage') state.disengage = !state.disengage;
      if (action === 'undo') {
        if (state.tool === 'aim' && state.aim && state.spec?.pattern) {
          if (state.additionalAims.length) state.additionalAims.pop();
          else state.aim = null;
        } else { state.path.splice(state.stops.pop()??-1); if (!state.path.length) state.disengage = false; }
      }
      if (action === 'reset') {
        state.aim = null; state.additionalAims = []; state.path = []; state.stops=[]; state.disengage = false;
        state.opportunity = tokenFor(map,state.selected)?.opportunity || 'hold';
        if (state.policy || state.ranged) state.targetIds = [];
        state.tool = state.policy ? (state.policy.centered ? 'target' : 'aim') : state.ranged ? 'target' : 'walk';
      }
      if (action?.startsWith('zoom-')) {
        zoom = Math.max(minZoom, Math.min(2.5, zoom + (action === 'zoom-in' ? .25 : -.25)));
        board.style.setProperty('--zoom', zoom);
        return;
      }
      if (id) {
        if (options.measureFor) return cell(tokenFor(view.map,id));
        if (options.actor && state.policy) planCell(state, view, tokenFor(view.map,id));
        else if (options.actor) pickTarget(state, id);
        else { state.selected = id; state.tool = 'figure'; }
      }
      redraw();
      if (id) board.querySelector('[data-bf-cell="' + cellKey(tokenFor(view.map, id)) + '"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } catch (error) { status.textContent = error.message; }
  });
  const detail=root.querySelector('[data-bf-detail]');
  wireBoard(board,cell,detail,()=>view);
  const refreshFree=freeInput(board,detail,state,options,cell);
  if (options.trigger) {
    function previewZone(e) {
      const button=e.target.closest('[data-bf-cell]');
      if (!button) return;
      const field={...options.trigger,...position(button)};
      for (const cell of board.querySelectorAll('[data-bf-cell]'))
        cell.classList.toggle('aim',inTrigger(field,position(cell)));
    }
    board.addEventListener('pointerover',previewZone);
    board.addEventListener('focusin',previewZone);
  }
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
  // Open illustrated scene plans with both entrances visible. The normal
  // token-focused zoom is unchanged during a player's movement or attack.
  if (options.fitPlan && viewport.clientWidth && viewport.clientHeight) {
    zoom = Math.min(1, viewport.clientWidth / board.offsetWidth, viewport.clientHeight / board.offsetHeight);
    board.style.setProperty('--zoom', zoom);
  }
  const minZoom = Math.min(.5, zoom);
  function centreViewport() {
    const focus = state.policy && view.aim || tokenFor(view.map, state.selected);
    const pos = shotFocus(view,board,viewport) || (focus && centre(focus,view.map));
    const x = pos ? pos.x / dimensions(map).width : .5;
    const y = pos ? pos.y / dimensions(map).height : .5;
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
    if (options.entry && !busy) {
      if (next.inCombat) entryPanel.replaceChildren();
      else options.entry.mount(entryPanel, options.entry, map);
    }
    options.pins = next.pins;
    const active=tokenFor(map,state.selected);
    if (!active || !visibleToken(active,ctx.viewer,ctx.edit,map,ctx.actor)) state.selected = map.tokens.find(t=>visibleToken(t,ctx.viewer,ctx.edit,map,ctx.actor))?.id || '';
    measure = null;
    redraw('Kartenstand aktualisiert.');
  });
  root.addEventListener('close', () => {
    interaction?.close();
    observer.disconnect();
    unsubscribe?.();
  }, { once: true });
  return root;
}
