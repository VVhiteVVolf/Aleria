import { patternSelection, spellPattern } from './field-patterns.js';
import { spellDelivery } from '../combat/combat-spell-delivery.js';
import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { positionEffects, hasPosture } from './field-tactics.js';
import { vector } from './field-hex.js';
import { cellKey, cellsIn, distance, groundAt, inBounds, metres, objectAt, sameCell, sight, tokenFor } from './field-geometry.js';
import { getSpellCatalogEntry } from '../spell-catalog/spell-catalog.js';

import { contact, metresOf, number, spatialReach } from './field-reach.js';
import { unit } from './field-hex.js';

// Range, template size and subsequent jumps are different quantities.
export function actionGeometry(input) {
  const action = input || {};
  const delivery = spellDelivery(action);
  const ref = action.imitation || action.catalogReference;
  const entry = ref && getSpellCatalogEntry(ref.id, ref.revision);
  const form = entry?.forms?.find(f => f.level === (action.imitation?.level ?? action.castLevel)) || entry;
  const raw = String(form?.range || entry?.range || action?.range || action?.weapon?.range || '').replace(/(\d)-m-/gi, '$1 m ').replace(/\bMetern?\b/gi, 'm');
  const magic = ['spell', 'prayer', 'song'].includes(action.kind);
  const rangedWeapon = action.weapon?.rangeWeapon;
  const radial = raw.match(/(\d+(?:[,.]\d+)?)\s*(m|km)\s*(?:im )?(?:Radius|Umkreis)/i)
    || raw.match(/(?:Radius|Umkreis)(?: von)?\s*(\d+(?:[,.]\d+)?)\s*(m|km)/i);
  const jump = raw.match(/(?:danach je|jeweils höchstens) (\d+(?:[,.]\d+)?)\s*(m)/i);
  const self = /^selbst|radius um dich\b/i.test(raw);
  const pattern = spellPattern(ref?.id);
  const shape = pattern?.side ? 'cube' : delivery?.point ? 'single' : /kegel/i.test(raw) ? 'cone' : /linie|strahlbahn|streifen/i.test(raw) ? 'line' : radial ? 'circle' : 'single';
  const reach = rangedWeapon ? spatialReach({kind:'weapon', weapon:rangedWeapon}, rangedWeapon.range || '', shape, false)
    : spatialReach(action, raw, shape, magic);
  if (delivery?.limit && action.imitation && reach.reach != null) reach.reach = Math.min(delivery.limit,reach.reach);
  return { raw, shape, self, pattern, ...reach, delivery, remote:['remote','world'].includes(delivery?.mode), jump: metresOf(jump),
    radius: metresOf(radial), width: number(raw.match(/(\d+(?:[.,]\d+)?)\s*m\s*breit/i)?.[1]) || 1,
    id: ref?.id || '', magic };
}

export function inTemplate(spec, from, aim, p, map) {
  if (spec.shape === 'circle') return distance(aim, p, map) <= spec.radius;
  if (spec.shape === 'single') return sameCell(p, aim);
  const { x:ax, y:ay } = vector(from,aim,map), { x:dx, y:dy } = vector(from,p,map);
  const length = Math.hypot(ax,ay);
  if (!length || sameCell(p, from) || distance(from, p, map) > spec.reach) return false;
  const along = (dx * ax + dy * ay) / length;
  const across = Math.abs(dx * ay - dy * ax) / length;
  return along > 0 && across <= (spec.shape === 'cone' ? along * 0.5 : spec.width / 2);
}

export function areaCells(map, spec, from, aim) {
  if (!aim || !from) return [];
  return cellsIn(map, spec.shape === 'circle' ? aim : from, spec.shape === 'circle' ? spec.radius : spec.reach ?? 99,
    p => inTemplate(spec, from, aim, p, map) && !sight(map, spec.shape === 'circle' ? aim : from, p).blocked);
}

export function placementError(map, from, spec, aim) {
  if (!inBounds(map,aim)) return 'Wähle ein Zielfeld für ' + spec.delivery.point + '.';
  if (spec.reach != null && distance(from,aim,map) > spec.reach) return 'Das Zielfeld ist zu weit entfernt.';
  if (sight(map,from,aim).blocked || objectAt(map,aim)?.kind === 'wall') return 'Die Sichtlinie zum Zielfeld ist blockiert.';
  const obj = objectAt(map,aim);
  if (spec.delivery.mode === 'free' && (obj || map.tokens.some(t=>sameCell(t,aim)))) return 'Wähle ein freies sichtbares Feld für den Schutzgeist.';
  if (spec.delivery.mode === 'lock' && !['chest','lock'].includes(obj?.kind)) return 'Wähle eine Truhe oder ein einfaches Schloss.';
  return '';
}

export function assessAction(map, actor, targetId, order, targetIds = [targetId]) {
  const from = tokenFor(map, actor.characterId), target = tokenFor(map, targetId);
  const spec = actionGeometry(actor.selectedAction);
  if (from && !target && targetId && spec.remote) return { spec, from, remoteTarget:true, distance:null, cover:0 };
  if (!from || !target) return { error: 'Handelnde Figur und Ziel müssen auf der Kampfkarte stehen.' };
  const rule = spec.delivery;
  if (rule?.mode === 'weapon' && !actor.selectedAction.weapon?.rangeWeapon) return {error:'Für diesen Schlag fehlt die geführte Waffe.'};
  if (rule?.mode === 'shadow' && !actor.selectedAction.imitation) return {error:'Wähle einen bekannten Elementarangriff.'};
  if (rule?.ally && target.id !== from.id && (!from.partyId || from.partyId === 'neutral' || from.partyId !== target.partyId || target.extra))
    return {error:'Heldenmut benötigt einen Gefährten der eigenen Seite.'};
  if ((rule?.mode === 'sight' || rule?.point || spec.id === 'toene-zwang') && (hasPosture(actor,'blinded') || getHealthTaskError(actor,{sense:'vision'})))
    return {error:'Für diesen Zauber brauchst du freie Sicht.'};
  if (spec.pattern) {
    const aim = order?.aim;
    if (order?.actorId !== from.id || order.revision !== map.revision) return {error:'Lege die Zielfelder auf der aktuellen Karte fest.'};
    const result = patternSelection(map,from,spec,aim,order.additionalAims);
    if (result.error) return {error:result.error};
    if (spec.pattern.free ? targetId !== from.id : !result.cells.has(cellKey(target)))
      return {error:'Das Ziel liegt außerhalb der gewählten Felder.'};
    return { spec, from, aim, target, area:result.area, distance:distance(from,target,map), required:distance(from,aim,map), cover:0 };
  }
  if (rule?.point) {
    const aim = order?.aim;
    if (targetId !== from.id || order?.actorId !== from.id || order?.revision !== map.revision) return {error:'Lege das Zielfeld auf der aktuellen Karte fest.'};
    const error = placementError(map,from,spec,aim);
    if (error) return {error};
    const d = distance(from,aim,map);
    return {spec,from,aim,target,distance:d,required:d,cover:0};
  }
  const index = targetIds.indexOf(targetId);
  const previous = spec.jump && index > 0 ? tokenFor(map, targetIds[index - 1]) : null;
  const first = tokenFor(map, targetIds[0]);
  const area = spec.shape !== 'single';
  const aim = spec.self && spec.shape === 'circle' ? from : area && order?.aim || (area ? first : target);
  if (!inBounds(map, aim)) return { error: 'Wähle einen Zielpunkt innerhalb der Karte.' };
  const origin = previous || from;
  const d = distance(from, target, map), reach = previous ? spec.jump : spec.rings ? spec.rings * unit(map) : spec.reach;
  const ray = spec.remote ? {} : sight(map,origin,aim);
  const required = distance(origin, aim, map);
  const result = { spec, from, target, aim, distance: d, required, reach, cover: ray.cover && !contact(map,from,target) ? 2 : 0,
    long: !previous && spec.normal != null && required > spec.normal && required <= spec.reach };
  const beyond = spec.rings ? !contact(map,origin,aim,spec.rings) : reach != null && required > reach;
  if (beyond && (spec.shape === 'single' || spec.shape === 'circle')) {
    const why = previous ? 'Der Sprung ist zu weit' : area ? 'Der Zielpunkt ist zu weit entfernt' : 'Nicht nahe genug an ' + target.name + ' dran';
    result.error = why + '. Abstand ' + metres(required) + ', Reichweite ' + metres(reach) +
      (spec.rings ? ' (' + spec.rings + ' Hex)' : '') + '.';
  } else if (ray.blocked && !['line', 'cone'].includes(spec.shape)) result.error = 'Die Sichtlinie ist blockiert.';
  else if (area && (!inTemplate(spec, from, aim, target, map) || sight(map, spec.shape === 'circle' ? aim : from, target).blocked))
    result.error = target.name + ' liegt außerhalb der freien Wirkungsfläche.';
  else if (spec.id === 'schwarze-magie-griff-der-verhungerten' && groundAt(map, target) !== 'blood')
    result.error = target.name + ' steht in keiner Blutlache.';
  if (spec.id === 'beschwoerung-nebelschritt') {
    if (!inBounds(map, order?.aim) || distance(from, order.aim, map) > 9 || sight(map, from, order.aim).blocked ||
      objectAt(map, order.aim) || map.tokens.some(t => sameCell(t, order.aim))) result.error = 'Wähle für Nebelschritt ein freies sichtbares Feld in höchstens 9 m.';
  }
  return result;
}

export function measuredSources(map, sources, actor, target) {
  return sources?.map(source => {
    const position = tokenFor(map, source.actorId);
    if ((!position && target) || (source.sourceRole === 'support' && (!target || !position || position.extra)))
      throw new Error('Für gemeinsame Aktionen müssen die beteiligten Figuren auf der Karte stehen.');
    const ruleSelections = (source.ruleSelections || []).map(s => ({ ...s, distanceMeters: null }));
    return { ...source, ruleSelections, measured: true,
      distanceToActor: position ? distance(position,actor,map) : null,
      distanceToTarget: position && target ? distance(position,target,map) : null };
  });
}

// Geometry changes only the profiles for this roll, never equipment or stored base values.
export function fieldRoll(map, actor, target, segment, sources, ids, states, exposure) {
  const info = assessAction(map, actor, target.characterId, segment.battlefieldOrder, ids);
  if (info.error) throw new Error(info.error);
  if (info.remoteTarget) return { info, actor, target, sources:measuredSources(map,sources,info.from,null), distance:null };
  const ground = groundAt(map, info.target);
  const position = positionEffects(map, info, actor, target, states);
  const self = actor.characterId === target.characterId;
  const projected = { ...actor, fieldPosition:position, fieldContact:contact(map,info.from,info.target),
    fieldAreaExposure:self && exposure?.casterId === actor.characterId && exposure.spellId === info.spec.id };
  if (info.long && position.length && (!actor.forcedRollMode || actor.forcedRollMode === 'normal')) projected.forcedRollMode = 'disadvantage';
  const template = { ...target, totalDefense: target.totalDefense + info.cover };
  if (['wet', 'lightning'].includes(ground)) {
    template.damageAffinities = [...(target.damageAffinities || []),
      { damageType: 'feuer', response: 'resistant', magicScope: 'any' },
      { damageType: 'blitz', response: 'vulnerable', magicScope: 'any' }];
  }
  if (self && template.damageAffinities) projected.damageAffinities = template.damageAffinities;
  return { info, actor: projected, target: template,
    sources: measuredSources(map, sources, info.from, info.target), distance: info.distance };
}

export function checkItemReach(map, actorId, itemId) {
  const drop = map.loot.find(item => item.id === itemId);
  if (!drop) return;
  const token = tokenFor(map, actorId);
  if (!token || !contact(map,token,drop) || sight(map, token, drop).blocked) {
    throw new Error('Zum Aufheben musst du direkt neben dem Gegenstand oder seiner Truhe stehen.');
  }
}
