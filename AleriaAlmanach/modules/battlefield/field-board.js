import { describePosition } from './field-tactics.js';
import { centre, dimensions } from './field-hex.js';
import { glyph, sprite, propMarkup } from './field-art.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { GROUND, OBJECTS } from './field-state.js';
import { cellKey, sameCell, metres, distance, tokenFor } from './field-geometry.js';
import { fieldPortrait } from './field-portraits.js';

export const coordinate = p => String.fromCharCode(65 + p.x % 26).padStart(p.x < 26 ? 1 : 2, 'A') + (p.y + 1);
const lookup = list => new Map(list.map(o => [cellKey(o), o]));
const face = (t, ctx) => fieldPortrait(t, ctx.actors, ctx.sides.get(t.id) || 0);
export const itemName = item => item?.item?.name || item?.name || 'Gegenstand';

export function renderFieldMove(comment, index) {
  if (!comment.serverValidatedMechanics || comment.importedHistoricalMechanics || !Array.isArray(comment.battlefieldMoves)) return '';
  const moves = comment.battlefieldMoves.filter(m => m.index === index && m.from && m.to);
  const segment = comment.commentSegments?.[index];
  const aim = segment?.battlefieldOrder?.aim;
  const rolls = segment?.combatResolutions || [segment?.combatResolution].filter(Boolean);
  const route = moves.flatMap(move => {
    const path = coordinate(move.from) + ' → ' + coordinate(move.to);
    if (!move.kind) {
      const attacks = (move.opportunities || []).map(r => {
        const after = r.targetSnapshot;
        const loss = after.hitPointsBefore - after.hitPointsAfter + (after.temporaryHitPointsBefore || 0) - (after.temporaryHitPointsAfter || 0);
        const outcome = r.attack.hit ? 'Treffer · ' + loss + ' TP' : 'verfehlt';
        return 'Gelegenheitsangriff von ' + r.actorName + ' bei ' + coordinate(r.opportunity.from) + ' · 1 Reaktion · ' + outcome;
      });
      return [move.disengageReceipt && 'Sicher gelöst · 1 Aktion', path, 'Wegkosten ' + metres(move.cost), ...(move.hazards || []),
        ...attacks, move.stopped && 'Bewegung gestoppt. Weitere Handlungen dieser Figur entfallen.'];
    }
    const label = { push:'Geschoben', pull:'Herangezogen', blink:'Nebelschritt' }[move.kind];
    return [label, tokenFor(comment.battlefield, move.id)?.name, path];
  });
  if (aim && rolls.length) {
    const points = [aim,...(segment.battlefieldOrder.additionalAims || [])];
    route.push((points.length > 1 ? 'Zielfelder ' : 'Zielfeld ') + points.map(coordinate).join(', '),
      rolls.map(r => r.targetName).filter(Boolean).join(', '));
  }
  for (const roll of rolls) {
    const factors = roll.attack?.fieldPosition;
    if (Array.isArray(factors) && factors.length) route.push(roll.targetName + ' · ' + describePosition(factors));
  }
  if (!route.length) return '';
  return '<div class="bf-movement-note">' + glyph(aim ? 'map' : 'walk') + esc(route.filter(Boolean).join(' · ')) + '</div>';
}

export function renderRoster(map, ctx, selected, targetIds) {
  const active = tokenFor(map, selected);
  return map.tokens.map(t => {
    const actor = ctx.actors.get(t.id);
    const status = [t.extra ? 'Unbeteiligt' : actor?.partyName, ...actor?.conditionNames || []].filter(Boolean).join(' · ');
    const note = t === active ? 'Ausgewählt' : active ? metres(distance(active, t, map)) : coordinate(t);
    return `<button type="button" class="bf-person" data-bf-person="${esc(t.id)}" aria-pressed="${t === active || targetIds.includes(t.id)}">
      ${face(t, ctx)}<span>${esc(t.name)}${status ? `<small>${esc(status)}</small>` : ''}</span><b>${note}</b></button>`;
  }).join('');
}

export function paintBoard(host, map, ctx, { selected, targetIds, path, aim, area, paths, range, origin, marks = [], pins = [] }) {
  const heights = lookup(map.heights || []), tokens = lookup(map.tokens), terrain = lookup(map.ground), obstacles = lookup(map.objects);
  const visible = new Set(area.map(cellKey)), reachable = new Set(range.map(cellKey)), loot = new Set(map.loot.map(cellKey));
  const { width, height } = dimensions(map);
  const html = [], badges = [];
  if (map.background) html.push('<img src="' + esc(map.background) + '" alt="" class="bf-custom-map" referrerpolicy="no-referrer">');
  if (map.ground.some(o => o.kind !== 'rough')) html.push('<canvas class="bf-fluid"></canvas><canvas class="bf-particles"></canvas>');
  for (let y = 0; y < map.rows; y++) for (let x = 0; x < map.cols; x++) {
    const p = { x, y }, key = cellKey(p), token = tokens.get(key), obj = obstacles.get(key), tile = terrain.get(key);
    const pos = centre(p);
    const style = 'left:' + pos.x/width*100 + '%;top:' + pos.y/height*100 + '%';
    const pin = pins.find(a => sameCell(a, p));
    const route = paths.get(key);
    const classes = ['bf-cell', route && 'walk', visible.has(key) && 'area', reachable.has(key) && 'range',
      (sameCell(p, aim) || marks.some(m => sameCell(p,m))) && 'aim', token?.id === selected && 'selected', token && targetIds.includes(token.id) && 'target'].filter(Boolean);
    const z = heights.get(key)?.z;
    const label = [coordinate(p), z && 'Höhe ' + metres(z), token?.name, pin?.title, OBJECTS[obj?.kind], GROUND[tile?.kind], tile?.seconds && tile.seconds + ' s',
      loot.has(key) && 'Beute', route && metres(route.cost)].filter(Boolean).join(' · ');
    html.push(`<button type="button" style="${style}" class="${classes.join(' ')}" ${token ? `data-bf-actor="${esc(token.id)}"` : ''} data-bf-cell="${key}" tabindex="${classes.includes('selected') || (!selected && !x && !y) ? 0 : -1}"
      aria-label="${esc(label)}" title="${token ? '' : esc(label)}">${tile?.kind === 'rough' ? sprite('rough') : ''}
      ${obj ? propMarkup(obj, map) : ''}${z ? '<span class="bf-altitude">' + (z > 0 ? '+' : '') + z + '</span>' : ''}</button>`);
    if (token || pin || loot.has(key)) badges.push(`<div style="${style}" class="bf-badge ${classes.slice(1).join(' ')}">
      ${token ? face(token, ctx) + `<span class="bf-label">${esc(token.name.split(' ')[0])}</span>` : ''}
      ${pin ? '<span class="bf-pin">' + pin.icon + '</span>' : ''}
      ${loot.has(key) ? sprite('loot','bf-loot') : ''}</div>`);
  }
  if (origin && path.length) {
    const points = [origin, ...path].map(centre).map(p => p.x + ',' + p.y).join(' ');
    html.push(`<svg class="bf-route" viewBox="0 0 ${width} ${height}"><polyline class="bf-under" points="${points}"/><polyline points="${points}"/></svg>`);
  }
  host.style.setProperty('--cols', width);
  host.style.setProperty('--rows', height);
  host.dataset.style = map.style;
  host.innerHTML = html.concat(badges).join('');
}
