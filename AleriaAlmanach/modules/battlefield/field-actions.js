import { travelTraits } from './field-travel.js';
import { needsApproach, validApproach } from './field-charge.js';
import { measuredManeuver } from '../combat-styles/martial-field-effects.js';
import {isFree} from './field-hex.js';
import {reachMetres} from './field-metric.js';
import {personalSight} from './field-fog.js';
import {assessPlacement,targetSpreadError} from './field-spell-aim.js';
import {canLoot} from './field-fixtures.js';
import {groundTargetError,permitsGround,terrainCaster} from './field-ground-spells.js';
import { spellPattern } from './field-patterns.js';
import { spellDelivery } from '../combat/combat-spell-delivery.js';
import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { positionEffects, hasPosture, hostile } from './field-tactics.js';
import { vector } from './field-hex.js';
import { cellsIn, distance, freeCell, groundAt, inBounds, metres, objectAt, sameCell, sight, sightObstacle, tokenFor } from './field-geometry.js';
import { getSpellCatalogEntry } from '../spell-catalog/spell-catalog.js';

import { contact, metresOf, number, spatialReach } from './field-reach.js';
import { unit } from './field-hex.js';
import { isHideAction, hideError, visibleToken } from './field-concealment.js';
import { TORCH } from '../combat/combat-torch-inventory.js';
import { BASE_ACTION } from '../combat/combat-base-actions.js';

// Range, template size and subsequent jumps are different quantities.
export function actionGeometry(input) {
  const action = input || {};
  const delivery = action.id === TORCH.toss ? {mode:'free',point:'Landefeld der Fackel',empty:true} : spellDelivery(action);
  const ref = action.imitation || action.catalogReference;
  const entry = ref && getSpellCatalogEntry(ref.id, ref.revision);
  const form = entry?.forms?.find(f => f.level === (action.imitation?.level ?? action.castLevel)) || entry;
  const raw = String(form?.range || entry?.range || action?.range || action?.weapon?.range || '').replace(/(\d)-m-/gi, '$1 m ').replace(/\bMetern?\b/gi, 'm');
  const magic = ['spell', 'prayer', 'song'].includes(action.kind);
  const rangedWeapon = action.weapon?.rangeWeapon;
  const radial = raw.match(/(\d+(?:[,.]\d+)?)\s*(m|km)\s*(?:im )?(?:Radius|Umkreis)/i)
    || raw.match(/(?:Radius|Umkreis)(?: von|\s*·)?\s*(\d+(?:[,.]\d+)?)\s*(m|km)/i);
  const jump = raw.match(/(?:danach je|jeweils höchstens) (\d+(?:[,.]\d+)?)\s*(m)/i);
  // Creature actions use “Umkreis · 3 m”. Their origin is the acting creature,
  // but only an explicitly hostile sweep excludes all friendly targets.
  const creatureArea = action.kind==='ability' && radial && /^Umkreis\b/i.test(raw);
  const hostileSweep = (action.kind==='technique' && /^\d+(?:[.,]\d+)?\s*m\s*Umkreis$/i.test(raw))
    || (action.kind==='ability' && action.sourceId==='urgr-prankenbogen');
  const self = hostileSweep || !!creatureArea || /^selbst|radius um dich\b/i.test(raw);
  const requiresSight = magic && (delivery?.mode==='sight' || !self && /\bsicht(?:bar|weite|linie)/i.test(raw) || ref?.id==='beschwoerung-nebelschritt');
  const pattern = spellPattern(ref?.id,form?.level);
  const shape = pattern?.side ? 'cube' : pattern?.strip ? 'line' : delivery?.point ? 'single' : /kegel/i.test(raw) ? 'cone' : /linie|strahlbahn|streifen/i.test(raw) ? 'line' : radial ? 'circle' : 'single';
  const reach = rangedWeapon ? spatialReach({kind:'weapon', weapon:rangedWeapon}, rangedWeapon.range || '', shape, false)
    : spatialReach(action, raw, shape, magic);
  const templateOnly = !!entry && magic && !pattern?.selective && (action.resolutionMode || action.resolutionType)==='automatic' && !action.imitation && shape!=='single' && action.maximumTargets===1 &&
    !!action.effects?.length && action.effects.every(e=>e.type==='narrative');
  if (templateOnly && shape==='circle') {
    if (/^Berührung/i.test(raw)) Object.assign(reach,{rings:1,reach:1.5});
    else if (self || /^Ritualort/i.test(raw)) reach.reach=0;
  }
  if (hostileSweep) reach.melee=true;
  if (pattern?.directional) reach.reach = pattern.side;
  if (delivery?.limit && action.imitation && reach.reach != null) reach.reach = Math.min(delivery.limit,reach.reach);
  return { raw, shape, hostileSweep, requiresSight, self:self || (templateOnly && reach.reach===0), pattern, templateOnly, ...reach, delivery, remote:['remote','world'].includes(delivery?.mode), jump: metresOf(jump),
    radius: metresOf(radial), width: number(raw.match(/(\d+(?:[.,]\d+)?)\s*m\s*breit/i)?.[1]) || 1,
    id: ref?.id || '', magic };
}

export function inTemplate(spec, from, aim, p, map) {
  if (spec.shape === 'circle') return distance(aim, p, map) <= spec.radius;
  if (spec.shape === 'single') return sameCell(p, aim);
  const { x:ax, y:ay } = vector(from,aim,map), { x:dx, y:dy } = vector(from,p,map);
  const length = Math.hypot(ax,ay);
  if (!length || (isFree(map)?!distance(p,from,map):sameCell(p,from)) || distance(from, p, map) > spec.reach) return false;
  const along = (dx * ax + dy * ay) / length;
  const across = Math.abs(dx * ay - dy * ax) / length;
  return along > 0 && across <= (spec.shape === 'cone' ? along * 0.5 : spec.width / 2);
}

export function areaCells(map, spec, from, aim) {
  if (!aim || !from) return [];
  return cellsIn(map, spec.shape === 'circle' ? aim : from, spec.shape === 'circle' ? spec.radius : spec.reach ?? 99,
    p => inTemplate(spec, from, aim, p, map) && !sight(map, spec.shape === 'circle' ? aim : from, p).blocked);
}

export {areaAimError,placementError} from './field-spell-aim.js';

// The cursor may point at an empty hex. Use the same distances, cover and
// visibility as the named target, without inventing a target or rolling.
export function measureAim(map,spec,from,aim,target=aim,previous=null) {
  const origin=previous || from;
  const reach=previous ? spec.jump : spec.rings ? reachMetres(map,origin,aim,spec.rings) : spec.reach;
  const ray=spec.remote ? {} : sight(map,origin,aim);
  const required=distance(origin,aim,map);
  const cover=ray.cover && !contact(map,from,target) ? 2 : 0;
  const long=!previous && spec.normal != null && required > spec.normal && required <= spec.reach;
  const beyond=spec.rings ? !contact(map,origin,aim,spec.rings) || !isFree(map)&&!sameCell(origin,aim)&&unit(map)>2 : reach != null && required > reach;
  return {ray,reach,required,cover,long,beyond};
}

export function assessAction(map, actor, targetId, order, targetIds = [targetId], approach) {
  const from = tokenFor(map, actor.characterId), target = tokenFor(map, targetId);
  const spec = actionGeometry(actor.selectedAction);
  if (from && !target && targetId && spec.remote) return { spec, from, remoteTarget:true, distance:null, cover:0 };
  if (!from || !target) return { error: 'Handelnde Figur und Ziel müssen auf der Kampfkarte stehen.' };
  if (actor.selectedAction?.requiresMounted && !travelTraits(actor).ride)
    return {error:'Diese Technik kann nur beritten eingesetzt werden.'};
  if (actor.selectedAction?.id === BASE_ACTION.help && (from === target || target.extra || target.active === false ||
      !from.partyId || from.partyId === 'neutral' || from.partyId !== target.partyId))
    return {error:'Wähle für Helfen eine andere aktive Figur deiner Seite.'};
  if (actor.selectedAction?.id === TORCH.pass && (target.extra || target.active === false || target === from))
    return {error:'Zum Fangen brauchst du eine andere aktive Figur.'};
  if (isHideAction(actor.selectedAction)) {
    const error = hideError(map,from);
    if (error || from!==target) return {error:error || 'Verstecken wirkt nur auf dich selbst.'};
  }
  if (!visibleToken(target,from.id,false,map,actor) && spec.shape==='single' && !spec.delivery?.point && !spec.remote)
    return {error:'Dieses Ziel ist verborgen. Erhelle sein Feld oder nutze eine Fläche.'};
  const rule = spec.delivery;
  if (rule?.mode === 'weapon' && !actor.selectedAction.weapon?.rangeWeapon) return {error:'Für diesen Schlag fehlt die geführte Waffe.'};
  if (rule?.mode === 'shadow' && !actor.selectedAction.imitation) return {error:'Wähle einen bekannten Elementarangriff.'};
  if (rule?.ally && target.id !== from.id && (!from.partyId || from.partyId === 'neutral' || from.partyId !== target.partyId || target.extra))
    return {error:'Heldenmut benötigt einen Gefährten der eigenen Seite.'};
  if ((spec.requiresSight || rule?.point) && (hasPosture(actor,'blinded') || getHealthTaskError(actor,{sense:'vision'})))
    return {error:'Für diesen Zauber brauchst du freie Sicht.'};
  if (spec.pattern || spec.templateOnly || rule?.point) return assessPlacement(map,from,target,spec,order,actor);
  const spreadError = targetSpreadError(map,spec,target,targetIds);
  if (spreadError) return {error:spreadError};
  if (spec.hostileSweep && !hostile(from,target)) return {error:'Wähle einen Gegner im Umkreis.'};
  const index = targetIds.indexOf(targetId);
  const previous = spec.jump && index > 0 ? tokenFor(map, targetIds[index - 1]) : null;
  const first = tokenFor(map, targetIds[0]);
  const area = spec.shape !== 'single';
  const aim = spec.self && spec.shape === 'circle' ? from : area && order?.aim || (area ? first : target);
  if (!inBounds(map, aim)) return { error: 'Wähle einen Zielpunkt innerhalb der Karte.' };
  const {ray,reach,required,cover,long,beyond}=measureAim(map,spec,from,aim,target,previous);
  const result = { spec, from, target, aim, distance:distance(from,target,map), required, reach, cover, long };
  if (beyond && (spec.shape === 'single' || spec.shape === 'circle')) {
    const why = previous ? 'Der Sprung ist zu weit' : area ? 'Der Zielpunkt ist zu weit entfernt' : 'Nicht nahe genug an ' + target.name + ' dran';
    result.error = why + '. Abstand ' + metres(required) + ', Reichweite ' + metres(reach) +
      (spec.rings&&!isFree(map) ? ' (' + spec.rings + ' Hex)' : '') + '.';
  } else if (ray.blocked && !['line', 'cone'].includes(spec.shape)) result.error = 'Die Sichtlinie ist blockiert. ' + sightObstacle(ray.obstacle,map) + '.';
  else if (from===target && permitsGround(spec) && order?.aim && !map.tokens.some(t=>!t.extra && !groundTargetError(map,spec,from,t) && inTemplate(spec,from,aim,t,map) && !sight(map,aim,t).blocked)) {
    result.terrainOnly=true;
    result.surfaceAction=actor.selectedAction;
    result.area=areaCells(map,spec,from,aim);
    result.distance=required;
  }
  else if (area && (!inTemplate(spec, from, aim, target, map) || sight(map, spec.shape === 'circle' ? aim : from, target).blocked))
    result.error = target.name + ' liegt außerhalb der freien Wirkungsfläche.';
  else if (area) {
    const error = groundTargetError(map,spec,from,target);
    if (error) result.error = error;
  }
  if (!result.error && needsApproach(actor.selectedAction)) {
    if (!validApproach(map,from,first || target,approach))
      result.error = 'Plane vor diesem Angriff mindestens 3 m geraden Anlauf in Richtung des ersten Ziels.';
    else result.charge = true;
  }
  if (!result.error && spec.requiresSight && !personalSight(map,from.id,actor).find(aim))
    result.error='Für diesen Zauber musst du das Ziel sehen können.';
  if (spec.id === 'beschwoerung-nebelschritt') {
    if (!inBounds(map, order?.aim) || distance(from, order.aim, map) > 9 || sight(map, from, order.aim).blocked ||
      !freeCell(map,order.aim,isFree(map)?from.id:undefined) || !personalSight(map,from.id,actor).find(order.aim)) result.error = 'Wähle für Nebelschritt ein freies sichtbares Feld in höchstens 9 m.';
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
export function fieldRoll(map, actor, target, segment, sources, ids, states, exposure, approach) {
  const info = assessAction(map, actor, target.characterId, segment.battlefieldOrder, ids, approach);
  if (info.error) throw new Error(info.error);
  return { ...projectRoll(map, actor, target, sources, states, info, exposure), projectResponse: weaponResponseOn(map, states) };
}

// A response has its own origin, weapon, sight line and target. An illegal
// follow-up skips just that attack, never the action which triggered it.
export function weaponResponseOn(map, states) {
  if (!map?.enabled) return undefined;
  return (actor, target, pickupId) => {
    const pickupError = pickupId && itemReachError(map, actor.characterId, pickupId);
    if (pickupError) return { error: pickupError };
    const info = assessAction(map, actor, target.characterId);
    return info.error ? { error: info.error } : projectRoll(map, actor, target, [], states, info);
  };
}

function projectRoll(map, actor, target, sources, states, info, exposure) {
  if (info.remoteTarget) return { info, actor, target, sources:measuredSources(map,sources,info.from,null), distance:null };
  if (info.terrainOnly) return {info,actor:terrainCaster(actor),target,sources:[],distance:info.required};
  const ground = groundAt(map, info.target);
  const position = positionEffects(map, info, actor, target, states);
  const self = actor.characterId === target.characterId;
  const projected = { ...actor, selectedAction: measuredManeuver(actor.selectedAction), ...(actor.profileActionId === TORCH.toss ? {fieldAim:info.aim} : {}),
    fieldPosition:position, fieldCharge:info.charge === true, fieldConcealed:!visibleToken(info.from,info.target.id,false,map,target), fieldContact:contact(map,info.from,info.target),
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

function itemReachError(map, actorId, itemId) {
  const drop = map.loot.find(item => item.id === itemId);
  if (!drop) return;
  if (!canLoot(map, drop)) return 'Öffne zuerst den Behälter.';
  const token = tokenFor(map, actorId);
  if (!token || !contact(map,token,drop) || sight(map, token, drop).blocked) {
    return 'Zum Aufheben musst du direkt neben dem Gegenstand oder seiner Truhe stehen.';
  }
}

export function checkItemReach(map, actorId, itemId) {
  const error = itemReachError(map, actorId, itemId);
  if (error) throw new Error(error);
}
