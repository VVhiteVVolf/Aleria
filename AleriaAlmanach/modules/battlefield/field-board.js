import {bodySize} from './field-metric.js';
import {fixtureLabel} from './field-fixtures.js';
import {travelTraits} from './field-travel.js';
import {getCombatMounts} from '../combat/combat-support-equipment.js';
import {visibleWater,visibleFluid} from './field-atmosphere.js';
import {weatherActive,brightnessFilter,wallTypes} from './field-environment.js';
import {entranceLabels} from './field-entrances.js';
import { lootMotif, markerArt, objectIcon } from './field-marker-art.js';
import { describePosition } from './field-tactics.js';
import { centre, dimensions, isFree, metricSize, imagePoint } from './field-hex.js';
import { glyph, sprite, propMarkup } from './field-art.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { GROUND, OBJECTS } from './field-state.js';
import { cellKey, coordinate, positionLabel, sameCell, metres, distance, tokenFor } from './field-geometry.js';
import { fieldPortrait } from './field-portraits.js';
import { caveRock } from './field-cavern.js';
import { LIGHT_LEVELS } from './field-light.js';
import { lightProjection, paintLight } from './field-light-view.js';
import { visibleToken } from './field-concealment.js';

export { coordinate };
const lookup = list => new Map(list.map(o => [cellKey(o), o]));
const face = (t, ctx) => fieldPortrait(t, ctx.actors, ctx.sides.get(t.id) || 0);
function travelBadge(t,ctx){
  const record=ctx.actor?.characterId===t.id?ctx.actor:ctx.actors.get(t.id);
  const profile=record?.combatProfile||record;
  const {ride,flight}=travelTraits(profile);
  if(!ride)return flight?'<span class="bf-travel" title="Fliegend">↟</span>':'';
  const mount=getCombatMounts(record).find(m=>m.id===profile.combat?.mountId);
  const art=typeof mount?.image==='string'&&/^(?:https:\/\/|\.{0,2}\/|AleriaAlmanach\/)/.test(mount.image)
    ? '<img alt="" src="'+esc(mount.image)+'" referrerpolicy="no-referrer">':'♞';
  return '<span class="bf-travel bf-rider" title="'+esc(mount?.name||'Beritten')+'">'+art+'</span>';
}
export const itemName = item => item?.item?.name || item?.name || 'Gegenstand';

// Public history cannot assume the reader shares a caster's darkvision.
export function visibleFieldResults(map, rolls) {
  if (!map?.tokens) return rolls;
  const seen = rolls.filter(r => !r.fieldAreaOnly && visibleToken(tokenFor(map,r.targetId),r.actorId,false,map));
  if (seen.length === rolls.length) return rolls;
  return seen.map((roll,index) => ({...roll, multiTargetIndex:index, multiTargetCount:seen.length}));
}

export function renderFieldMove(comment, index) {
  if (!comment.serverValidatedMechanics || comment.importedHistoricalMechanics || !Array.isArray(comment.battlefieldMoves)) return '';
  const moves = comment.battlefieldMoves.filter(m => m.index === index && m.from && m.to);
  const segment = comment.commentSegments?.[index];
  const aim = segment?.battlefieldOrder?.aim;
  const stored = segment?.combatResolutions || [segment?.combatResolution].filter(Boolean);
  const rolls = visibleFieldResults(comment.battlefield, stored);
  const route = moves.flatMap(move => {
    const path = positionLabel(comment.battlefield,move.from) + ' → ' + positionLabel(comment.battlefield,move.to);
    if (!move.kind) {
      const attacks = (move.opportunities || []).map(r => {
        const after = r.targetSnapshot;
        const loss = after.hitPointsBefore - after.hitPointsAfter + (after.temporaryHitPointsBefore || 0) - (after.temporaryHitPointsAfter || 0);
        const outcome = r.attack.hit ? 'Treffer · ' + loss + ' TP' : 'verfehlt';
        return 'Gelegenheitsangriff von ' + r.actorName + ' bei ' + positionLabel(comment.battlefield,r.opportunity.from) + ' · 1 Reaktion · ' + outcome;
      });
      return [move.disengageReceipt ? 'Sicher gelöst · 1 Aktion' : move.protected && 'Sicher gelöst', move.dashes && 'Spurten', path, 'Wegkosten ' + metres(move.cost), ...(move.hazards || []),
        ...attacks,...(move.exposures||[]).map(r=>r.actionName+' · '+(r.targetSnapshot.hitPointsBefore-r.targetSnapshot.hitPointsAfter)+' TP verloren'), move.stopped && 'Bewegung gestoppt. Weitere Handlungen dieser Figur entfallen.'];
    }
    const label = { push:'Geschoben', pull:'Herangezogen', blink:'Nebelschritt' }[move.kind];
    const moved = tokenFor(comment.battlefield, move.id);
    if (!visibleToken(moved,stored[0]?.actorId,false,comment.battlefield)) return [];
    return [label, moved?.name, path];
  });
  if (aim && stored.length) {
    const points = [aim,...(segment.battlefieldOrder.additionalAims || [])];
    route.push((points.length > 1 ? 'Zielfelder ' : 'Zielfeld ') + points.map(p=>positionLabel(comment.battlefield,p)).join(' · '),
      rolls.map(r => r.targetName).filter(Boolean).join(', ') || 'Wirkungsfläche');
  }
  for (const roll of rolls) {
    const factors = roll.attack?.fieldPosition;
    if (Array.isArray(factors) && factors.length) route.push(roll.targetName + ' · ' + describePosition(factors));
  }
  if (!route.length) return '';
  return '<div class="bf-movement-note">' + glyph(aim ? 'map' : 'walk') + esc(route.filter(Boolean).join(' · ')) + '</div>';
}

export function renderRoster(map, ctx, selected, targetIds, shots) {
  const active = tokenFor(map, selected);
  return map.tokens.filter(t=>(!isFree(map)||!ctx.vision||ctx.vision.sees(t))&&visibleToken(t,ctx.viewer,ctx.edit,map,ctx.actor)).map(t => {
    const actor = ctx.actors.get(t.id);
    const shot=shots?.target(t.id);
    const status = [t.extra ? ctx.exploration ? 'Erkundung' : 'Unbeteiligt' : actor?.partyName, t.concealed && 'Verborgen', ...actor?.conditionNames || []].filter(Boolean).join(' · ');
    const note = t === active ? 'Ausgewählt' : active ? metres(distance(active, t, map)) : positionLabel(map,t);
    return `<button type="button" class="bf-person" title="Profil ansehen · auf dem Touchscreen gedrückt halten" data-bf-person="${esc(t.id)}" aria-pressed="${t === active || targetIds.includes(t.id)}">
      ${face(t, ctx)}<span>${esc(t.name)}${status ? `<small>${esc(status)}</small>` : ''}${shot ? `<small class="bf-shot-label" data-shot="${shot.mode}">${esc(shot.label)}</small>` : ''}</span><b>${note}</b></button>`;
  }).join('');
}

function imageStyle(map,p){
  const pos=imagePoint(map,p);
  return 'left:'+pos.x*100+'%;top:'+pos.y*100+'%';
}

export function paintBoard(host, map, ctx, { selected, targetIds:ids, indicated:targetIds=ids, path, aim, area, paths, range, origin, surface = [], marks = [], pins = [] }) {
  const heights = lookup(map.heights || []), tokens = lookup(map.tokens), terrain = lookup(map.ground), obstacles = lookup(map.objects);
  const reactions=lookup(surface),objects=lookup(ctx.nearby||[]);
  const visible = new Set(area.map(cellKey)), reachable = new Set(range.map(cellKey)), loot = lookup(map.loot);
  const { width, height } = dimensions(map);
  const html = [], badges = [], free=isFree(map);
  const lighting=lightProjection(map,ctx.actor);
  const gates=lookup(ctx.edit?map.entries||[]:[]);
  if (map.background) html.push('<img src="' + esc(map.background) + '" alt="" class="bf-custom-map" referrerpolicy="no-referrer">');
  if (lighting.field.active) html.push('<canvas class="bf-light-layer" aria-hidden="true"></canvas>');
  if (weatherActive(map)||map.ground.some(visibleWater))html.push('<canvas class="bf-weather" aria-hidden="true"></canvas>');
  if (map.ground.some(visibleFluid)) html.push('<canvas class="bf-fluid"></canvas><canvas class="bf-particles"></canvas>');
  for (let y = 0; y < map.rows; y++) for (let x = 0; x < map.cols; x++) {
    const p = { x, y }, key = cellKey(p), obj = obstacles.get(key), tile = terrain.get(key);
    const token = !free&&visibleToken(tokens.get(key),ctx.viewer,ctx.edit,map,ctx.actor) ? tokens.get(key) : null;
    const level=lighting.levels.get(key), rock=caveRock(map,obj);
    const lamp=tokens.get(key)?.concealed && !visibleToken(tokens.get(key),ctx.viewer,ctx.edit,map,ctx.actor) ? null : lighting.lamps.get(key);
    const pos = centre(p,map);
    const style = free&&obj?.u!=null ? imageStyle(map,obj) : 'left:' + pos.x/width*100 + '%;top:' + pos.y/height*100 + '%';
    const interactable=objects.get(key);
    if(ctx.vision&&!ctx.vision.sees(p)&&!interactable){
      const known=ctx.vision.known(p);
      const label=positionLabel(map,p)+(known?' · Erkundet':' · Unbekannt');
      html.push('<button type="button" class="bf-cell bf-mist'+(known?' remembered':'')+'" style="'+style+'" data-bf-cell="'+key+'" title="'+label+'" aria-label="'+label+'" tabindex="-1"></button>');
      continue;
    }
    const pin = pins.find(a => sameCell(a, p));
    const route = paths.get(key);
    const classes = ['bf-cell', route && 'walk', visible.has(key) && 'area', reactions.has(key)&&'bf-reaction', reachable.has(key) && 'range',
      (sameCell(p, aim) || marks.some(m => sameCell(p,m))) && 'aim', token?.id === selected && 'selected', token && targetIds.includes(token.id) && 'target'].filter(Boolean);
    const gate=gates.get(key);
    const gateLabel=gate?entranceLabels[gate.side]+(gate.party?' · '+gate.party:''):'';
    const z = heights.get(key)?.z;
    const showProp = obj && !rock && !(map.background && obj.painted && !ctx.edit) && !(obj.kind==='urn' && loot.has(key));
    const label = [free?'':coordinate(p),gateLabel,interactable&&fixtureLabel(interactable),reactions.has(key)&&'Vorschau · '+GROUND[reactions.get(key).kind],wallTypes[obj?.feature], LIGHT_LEVELS[level], lamp?.labels.join(' · '), z && 'Höhe ' + metres(z), token?.name, token?.concealed && 'Verborgen', pin?.title, rock ? 'Fels' : obj?.feature==='pillar' ? 'Säule' : OBJECTS[obj?.kind], GROUND[tile?.kind], tile?.seconds && tile.seconds + ' s',
      loot.has(key) && 'Beute', route && metres(route.cost)].filter(Boolean).join(' · ');
    html.push(`<button type="button" style="${style}" class="${classes.join(' ')}" ${token ? `data-bf-actor="${esc(token.id)}"` : ''} data-bf-cell="${key}" tabindex="${classes.includes('selected') || (!selected && !x && !y) ? 0 : -1}"
      ${level ? 'data-light="'+level+'"' : ''} aria-label="${esc(label)}" title="${token||free ? '' : esc(label)}">${tile?.kind === 'rough' ? sprite('rough') : ''}
      ${showProp ? propMarkup(obj, map) : ''}${gate?'<span class="bf-entry" data-side="'+gate.side+'">'+(gate.side==='enemy'?'G':'E')+'</span>':''}${obj?.feature&&obj.feature!=='pillar'&&ctx.edit?'<span class="bf-entry">'+({low:'½',window:'◫',mirror:'◇'})[obj.feature]+'</span>':''}${z ? '<span class="bf-altitude">' + (z > 0 ? '+' : '') + z + '</span>' : ''}</button>`);
    const handle=interactable&&interactable.kind!=='light'&&!pin&&!loot.has(key);
    const badgePosition=free?imageStyle(map,pin||interactable||loot.get(key)||p):style;
    if (token || lamp || pin || loot.has(key)||handle) badges.push(`<div style="${badgePosition}" class="bf-badge ${token?.concealed ? 'bf-hidden ' : ''}${classes.slice(1).join(' ')}">
      ${token ? face(token, ctx) + travelBadge(token,ctx) + `<span class="bf-label">${esc(token.name.split(' ')[0])}</span>` : ''}
      ${lamp ? '<span data-source="'+lamp.kind+'" class="bf-lamp'+(token?' carried':'')+'">'+lamp.icon+'</span>' : ''}
      ${handle?'<span class="bf-pin bf-object-pin">'+objectIcon(interactable)+'</span>':''}
      ${pin ? '<span class="bf-pin">' + pin.icon + '</span>' : ''}
      ${loot.has(key) ? '<span class="bf-loot">'+markerArt(lootMotif(obj,ctx.items?.get(loot.get(key).id)))+'</span>' : ''}</div>`);
  }
  if(free)for(const token of map.tokens){
    if(ctx.vision&&!ctx.vision.sees(token)||!visibleToken(token,ctx.viewer,ctx.edit,map,ctx.actor))continue;
    const classes=['bf-cell bf-badge bf-mobile-actor',token.id===selected&&'selected',targetIds.includes(token.id)&&'target',token.concealed&&'bf-hidden'].filter(Boolean).join(' ');
    badges.push(`<button type="button" class="${classes}" style="${imageStyle(map,token)};--bf-body:${bodySize(token)}" data-bf-actor="${esc(token.id)}" data-bf-cell="${cellKey(token)}" aria-label="${esc(token.name)}">
      ${face(token,ctx)}${travelBadge(token,ctx)}<span class="bf-label">${esc(token.name.split(' ')[0])}</span></button>`);
  }
  if (origin && path.length) {
    const points = [origin, ...path].map(p=>centre(p,map)).map(p => p.x + ',' + p.y).join(' ');
    html.push(`<svg class="bf-route" preserveAspectRatio="none" viewBox="0 0 ${width} ${height}"><polyline class="bf-under" points="${points}"/><polyline points="${points}"/></svg>`);
  }
  host.style.setProperty('--cols', width);
  host.dataset.movement=free?'free':'hex';
  const displayRows=free?metricSize(map).height/map.metresPerHex:height;
  host.style.setProperty('--rows',displayRows);
  host.style.setProperty('--tile-ratio',displayRows/height);
  host.style.setProperty('--field-grade',brightnessFilter(map,!!lighting.eye));
  host.dataset.style = map.style;
  host.innerHTML = html.concat(badges).join('');
  paintLight(host,map,lighting);
}
