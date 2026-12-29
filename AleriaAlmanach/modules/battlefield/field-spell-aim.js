import {personalSight} from './field-fog.js';
import {simpleLockAt} from './field-fixtures.js';
import {emptyArea} from './field-ground-spells.js';
import {patternSelection} from './field-patterns.js';
import {contact} from './field-reach.js';
import {cellKey,distance,inBounds,freeCell,tokenAt,objectAt,sameCell,sight,tokenFor} from './field-geometry.js';

const wallAt=(map,p)=>map.movement!=='free'&&objectAt(map,p)?.kind==='wall';

// Only an actual target point must be seen. A direction handle is not an impact.
// An explicit visible target can also require hearing. Do not infer visibility
// from generic requirements for purely auditory, remote or light effects.
export function spellNeedsSight(delivery,entry,form,raw,self,shape,pattern) {
  if (delivery?.mode==='sight' || delivery?.requiresSight || entry?.id==='beschwoerung-nebelschritt') return true;
  if (self) return false;
  if (/\bsicht(?:bar|weite|linie)/i.test(raw)) return true;
  if (['voice','remote','world','location'].includes(delivery?.mode)) return false;
  if (shape==='cone' || shape==='line' && !pattern?.strip || pattern?.directional) return false;
  return /\bfreie Sicht und (?:eine freie )?Wirkungslinie zum Ziel\b/i.test(form?.requirements || entry?.requirements);
}

export function areaAimError(map,from,spec,aim,vision) {
  if (!inBounds(map,aim)) return 'Wähle einen Zielpunkt innerhalb der Karte.';
  if (spec.shape!=='circle') return (map.movement==='free'?!distance(from,aim,map):sameCell(from,aim)) ? 'Wähle die Richtung außerhalb des eigenen Feldes.' : '';
  if (sight(map,from,aim).blocked || wallAt(map,aim)) return 'Der Einschlagsort ist verdeckt.';
  if (spec.requiresSight && !vision?.visual(aim)) return 'Für diesen Zauber musst du den Einschlagsort sehen können.';
  if (spec.rings ? !contact(map,from,aim,spec.rings) : spec.reach!=null && distance(from,aim,map)>spec.reach)
    return 'Der Einschlagsort ist zu weit entfernt.';
  return '';
}

export function placementError(map, from, spec, aim, vision) {
  if (!inBounds(map,aim)) return 'Wähle ein Zielfeld für ' + spec.delivery.point + '.';
  if (spec.rings ? !contact(map,from,aim,spec.rings) : spec.reach != null && distance(from,aim,map) > spec.reach) return 'Das Zielfeld ist zu weit entfernt.';
  if (sight(map,from,aim).blocked || wallAt(map,aim)) return 'Die Sichtlinie zum Zielfeld ist blockiert.';
  if (spec.requiresSight && !(vision || personalSight(map,from.id)).visual(aim))
    return 'Für diesen Zauber musst du das Zielfeld sehen können.';
  const obj = objectAt(map,aim);
  if (spec.id==='verzauberung-licht' && tokenAt(map,aim)&&tokenAt(map,aim).id!==from.id) return 'Für Licht muss der Gegenstand frei liegen oder von dir getragen werden.';
  if (spec.delivery.mode === 'free' && (!freeCell(map,aim) || spec.delivery.empty && map.loot?.some(t=>sameCell(t,aim)))) return 'Wähle ein freies sichtbares Feld.';
  if (spec.delivery.mode === 'lock') {
    const lock = simpleLockAt(map,aim);
    if (lock) return lock.error || '';
    if (!['chest','lock'].includes(obj?.kind)) return 'Wähle eine Truhe oder ein einfaches Schloss.';
  }
  return '';
}

export function targetSpreadError(map,spec,target,ids) {
  const max = spec.id==='elemente-gabelblitz' ? 3 : spec.id==='toene-klang-formen' ? 9 : 0;
  if (!max) return '';
  for (const id of ids) {
    const other=tokenFor(map,id);
    if (!other || distance(other,target,map)>max) return 'Die Ziele dürfen höchstens '+max+' m voneinander entfernt sein.';
  }
  return '';
}

// A point, a purely narrated template or an empty ground effect is paid for by the caster.
// The current order must still specify a legal field, even when there is no creature to hit.
export function assessPlacement(map,from,target,spec,order,actor) {
  const aim = order?.aim;
  if (order?.actorId!==from.id || order.revision!==map.revision)
    return {error:'Lege die Zielfelder auf der aktuellen Karte fest.'};
  const vision = spec.requiresSight && personalSight(map,from.id,actor);
  if (spec.pattern) {
    const result = patternSelection(map,from,spec,aim,order.additionalAims,vision);
    if (result.error) return {error:result.error};
    const inside=map.movement==='free'?result.inside:t=>result.cells.has(cellKey(t));
    const ground = target===from && emptyArea(map,spec,from,actor,inside);
    const anchored = spec.pattern.free || spec.templateOnly || ground;
    if (anchored ? target!==from : !inside(target))
      return {error:'Das Ziel liegt außerhalb der gewählten Felder.'};
    const required=distance(from,aim,map);
    return {spec,from,aim,target,area:result.area,required,cover:0,
      distance:anchored ? required : distance(from,target,map),
      ...(result.waveAxis ? {waveAxis:result.waveAxis,waveDepth:result.depthAt(target)} : {}),
      ...(ground ? {terrainOnly:true,surfaceAction:actor.selectedAction} : {})};
  }
  if (target!==from || order.additionalAims?.length) return {error:'Lege das Zielfeld auf der aktuellen Karte fest.'};
  const error = spec.templateOnly ? areaAimError(map,from,spec,aim,vision) : placementError(map,from,spec,aim,vision);
  if (error) return {error};
  const d = spec.templateOnly && spec.shape!=='circle' ? 0 : distance(from,aim,map);
  return {spec,from,aim,target,distance:d,required:d,cover:0};
}
