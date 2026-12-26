import {personalSight} from './field-fog.js';
import {groundTargetError,permitsGround} from './field-ground-spells.js';
import { patternSelection } from './field-patterns.js';
import { combatTargetLimit } from '../combat/combat-action-targeting.js';
import { actionGeometry, inTemplate,areaCells, areaAimError, assessAction, placementError } from './field-actions.js';
import { cellKey,sight, distance, inBounds, sameCell, tokenFor } from './field-geometry.js';
import { hostile } from './field-tactics.js';

// Target ownership is explicit. A radius alone does not grant permission to hit every creature.
const all = new Set([
  'elementarismus-flammenwall','elementarismus-magmabett','elementarismus-schlammbrand','elementarismus-eisgleit',
  'beschwoerung-klingenkranz','elementarismus-aschennebel','elementarismus-blitzruf',
  'elementarismus-grosser-brandkreis','elemente-grosser-resonanzbruch','elemente-gewittersturz',
  'elemente-feuerball','elemente-brandgasse','elemente-flammenkrone','elementarismus-brandgasse',
  'elementarismus-feuerball','elementarismus-flammenkrone','elemente-flutstoss','elemente-hagelschauer',
  'elemente-frostfaecher','elementarismus-sturmstoss','elemente-druckstoss','elemente-sturmfront',
  'elementarismus-donnerstoss','elemente-donnerkuppel','elemente-halllinie','elementarismus-donnerkuppel',
  'elemente-donnerkranz','elemente-blitzbahn','elemente-funkenkreis','elemente-blitzruf',
  'elementarismus-blitzbahn','elemente-splitterfaecher','elemente-geroellsturz','elementarismus-dampfstoss',
  'elementarismus-hagelsturm','elementarismus-sturmfront'
]);
const nearest = new Set([
  'celestial-flammensaeule','celestial-sonnenstrahl','infernal-wolke-des-todes','celestial-sturm-der-vergeltung',
  'verzauberung-reaktive-ruestung','elemente-brennende-haende','elemente-blitzbluete','elemente-frostkugel','elemente-sonnenfeuer',
  'elemente-erdstoss','elemente-schneeballschwarm','elemente-sturmkugel','elemente-kaeltekegel',
  'elemente-eisbluete','elemente-entfesselter-frost','elemente-regen','elemente-fossilienschlag',
  'elemente-druckspitze','verzauberung-tanzende-geschosse','toene-grosser-schrei','toene-schallstoss',
  'toene-stummheit-der-gruppe','toene-unerbittliche-macht','toene-donnerklatschen','bezauberung-harmonie'
]);
const enemies = new Set([
  'celestial-strahlenwort','celestial-goettliches-wort',
  'schwarze-magie-totensturm','toene-wort-der-ordnung','toene-trauerlied',
  'toene-todeszeichen','toene-entsetzensschrei','bezauberung-hysterie','bezauberung-chaos'
]);

export function areaPolicy(action, spec = actionGeometry(action)) {
  if (spec.pattern) return { spec, point:!!spec.pattern.free || spec.templateOnly, automatic:!!spec.pattern.automatic,
    label:spec.pattern.label, limit:combatTargetLimit(action), origin:spec.pattern.directional ? 'actor' : 'aim' };
  if (spec.delivery?.point) return { spec, point:true, automatic:true, limit:1, label:spec.delivery.point, origin:'aim' };
  const centered = spec.self && spec.shape === 'circle';
  if ((!spec.magic && !centered) || spec.shape === 'single' || (!spec.templateOnly && combatTargetLimit(action) === 1)) return null;
  const automatic = spec.templateOnly || all.has(spec.id) || nearest.has(spec.id);
  return { spec, automatic, centered, point:spec.templateOnly, limit: combatTargetLimit(action),
    label: centered ? 'Wirkungsbereich' : spec.shape === 'circle' ? 'Einschlagsort' : 'Richtung',
    origin: spec.shape === 'circle' ? 'aim' : 'actor' };
}

function eligible(policy, from, token) {
  if (token.extra) return false;
  if (policy.centered && from.id === token.id &&
      !['celestial-heilige-aura','restitution-starke-heilung','verzauberung-reaktive-ruestung'].includes(policy.spec.id)) return false;
  if (policy.spec.id === 'bezauberung-sammeln') return token.id !== from.id &&
    !!from.partyId && from.partyId !== 'neutral' && token.partyId === from.partyId;
  if (policy.spec.hostileSweep || enemies.has(policy.spec.id)) return hostile(from,token);
  return true;
}

function areaTargets(map, from, policy, area, rank, error='',inside) {
  const keys = new Set(area.map(cellKey));
  const affected = map.tokens.filter(t => inside?inside(t):keys.has(cellKey(t)));
  const possible = affected.filter(t => eligible(policy,from,t) && !groundTargetError(map,policy.spec,from,t)).sort((a,b) => rank(a)-rank(b) || a.y-b.y || a.x-b.x);
  const ids = policy.automatic ? possible.slice(0,policy.limit).map(t=>t.id) : [];
  const bystanders = affected.filter(t=>t.extra);
  if (all.has(policy.spec.id) && possible.length > policy.limit)
    error = 'Zu viele Betroffene für eine einzelne Auswertung. Wähle einen kleineren Bereich oder kläre dies mit der Spielleitung.';
  if(!error&&!possible.length&&permitsGround(policy.spec))
    return {area,affected,possible:[from],ids:[from.id],bystanders,error,terrainOnly:true};
  return { area, affected, possible, ids, bystanders, error };
}

export function projectArea(map, from, policy, aim, additional, actor) {
  const { spec, centered } = policy;
  const centre = centered ? from : aim;
  const empty = { area:[], affected:[], possible:[], ids:[], bystanders:[] };
  if (!inBounds(map,centre)) return { ...empty, error:policy.label + ' auf der Karte wählen.' };
  if (spec.pattern) {
    const result = patternSelection(map,from,spec,centre,additional);
    if (!result.area) return {...empty,error:result.error};
    if (policy.point) return { ...empty,area:result.area,possible:[from],ids:[from.id],error:result.error };
    return areaTargets(map,from,policy,result.area,result.rank,result.error,map.movement==='free'?result.inside:null);
  }
  if (additional?.length) return {...empty,error:'Dieser Zauber erlaubt nur ein Zielfeld.'};
  const vision = spec.requiresSight && personalSight(map,from.id,actor);
  if (policy.point && !spec.templateOnly) {
    const error = placementError(map,from,spec,centre,vision);
    if (error) return { ...empty,error };
    // These are location spells. The caster anchors payment, never a fictitious creature.
    return { ...empty,area:[centre],possible:[from],ids:[from.id] };
  }
  const error = areaAimError(map,from,spec,centre,vision);
  if (error) return {...empty,error};
  const area = areaCells(map,spec,from,centre);
  if (spec.templateOnly) return {...empty,area,possible:[from],ids:[from.id]};
  const origin = policy.origin === 'aim' ? centre : from;
  const inside=map.movement==='free'?t=>inTemplate(spec,from,centre,t,map)&&!sight(map,origin,t).blocked:null;
  return areaTargets(map,from,policy,area,t=>distance(origin,t,map),'',inside);
}

// An empty target list, a forged subset, and a different ordering must all fail before rolling.
export function checkAreaSelection(map, actor, order, ids) {
  const policy = areaPolicy(actor.selectedAction);
  if (!policy) return;
  const from = tokenFor(map,actor.characterId);
  if (!from || !order?.aim || order.actorId !== from.id || order.revision !== map.revision ||
      policy.centered && (map.movement==='free'?distance(order.aim,from,map)>1e-7:!sameCell(order.aim,from))) throw Error(policy.label + ' auf der aktuellen Kampfkarte festlegen.');
  const result = projectArea(map,from,policy,order.aim,order.additionalAims,actor);
  if (result.error) throw Error(result.error);
  if (!ids?.length || ids.length > policy.limit || new Set(ids).size !== ids.length ||
      ids.some(id => !result.possible.some(t=>t.id===id))) throw Error('Prüfe die Ziele in der Wirkungsfläche.');
  if (policy.automatic && (ids.length !== result.ids.length || ids.some((id,i)=>id!==result.ids[i])))
    throw Error('Die betroffenen Figuren haben sich geändert. Übernimm die Wirkungsfläche erneut.');
  for (const id of ids) {
    const info = assessAction(map,actor,id,order,ids);
    if (info.error) throw Error(info.error);
  }
  // Derived only from the verified geometry, never from a submitted combat flag.
  if (!result.terrainOnly && !policy.point && policy.automatic && result.ids.includes(from.id)) return { casterId:from.id, spellId:policy.spec.id };
}
