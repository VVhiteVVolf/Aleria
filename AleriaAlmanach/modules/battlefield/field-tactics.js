import { elevation, hexSteps } from './field-hex.js';
import { sight } from './field-geometry.js';
import { contact } from './field-reach.js';

const incapacitated = ['paralyzed','stunned','unconscious','sleeping','petrified','festgehalten'];
export const activeConditions = profile => [...(profile?.conditions || []), ...(profile?.temporaryConditions || [])]
  .filter(c => c.active !== false);
export function hasPosture(profile, ...ids) {
  return activeConditions(profile).some(c => ids.includes(c.presetId) || ids.includes(c.sourceConditionId) ||
    ids.includes('prone') && (c.prone || /(?:^|[,;·]\s*)(?:liegend|prone)(?:[,;·]|$)/i.test(c.tags || '')));
}

export function hostile(first, second) {
  return !first.extra && !second.extra && !!first.partyId && !!second.partyId &&
    first.partyId !== 'neutral' && second.partyId !== 'neutral' && first.partyId !== second.partyId;
}

export function canThreaten(map, token, victim, state, rings = 1) {
  return token.active !== false && !token.extra && ((state?.current ?? state?.currentHitPoints) !== 0 || token.canActAtZero) &&
    !hasPosture(state, ...incapacitated, 'blinded') && !activeConditions(state).some(c =>
      c.mechanics?.blocksActions || c.blockedSense === 'vision') &&
    contact(map, token, victim, rings) && !sight(map, token, victim).blocked;
}

function flanker(map, from, target, states) {
  if (!hostile(from,target) || !contact(map,from,target)) return;
  return map.tokens.find(t => t.id !== from.id && from.partyId === t.partyId && hexSteps(from,t) === 2 &&
    canThreaten(map,t,target,states?.get(t.id)) && !hasPosture(states?.get(t.id),'prone') &&
    t.x + from.x + ((t.y & 1) + (from.y & 1)) / 2 === 2*target.x + (target.y & 1) && t.y + from.y === 2*target.y);
}

// Every source survives until mergeRestrictedRollModes. Two advantages do not cancel one another's disadvantage.
export function positionEffects(map, info, actor, target, states) {
  const { from, spec, target:to } = info;
  const results = [];
  if (from.id === to.id || ['saving-throw','automatic'].includes(actor.actionResolutionMode || actor.selectedAction?.resolutionMode)) return results;
  const add = (mode,reason) => results.push({mode,reason});
  if (info.long) add('disadvantage','Lange Reichweite');
  if (spec.ranged) {
    const near = map.tokens.find(t => hostile(from,t) &&
      canThreaten(map,t,from,t.id === to.id ? { ...target, current:target.currentHitPoints } : states?.get(t.id)));
    if (near) add('disadvantage','Bedrängt durch ' + near.name);
    const delta = elevation(map,from)-elevation(map,to);
    if (Math.abs(delta) >= 3) add(delta > 0 ? 'advantage' : 'disadvantage', delta > 0 ? 'Erhöhte Schussposition' : 'Schuss bergauf');
  } else if (spec.melee && !hasPosture(actor,'blinded','prone')) {
    const ally = flanker(map,from,to,states);
    if (ally) add('advantage','Flankiert mit ' + ally.name);
  }
  if (hasPosture(actor,'prone')) add('disadvantage','Eigener Angriff im Liegen');
  if (hasPosture(target,'prone')) add(contact(map,from,to) ? 'advantage':'disadvantage','Ziel liegt am Boden');
  if (hasPosture(target,'restrained','blinded',...incapacitated)) add('advantage','Eingeschränkte Abwehr');
  if (hasPosture(actor,'restrained','blinded')) add('disadvantage','Eingeschränkter Angriff');
  return results;
}

export function describePosition(effects) {
  return effects.map(e => (e.mode === 'advantage' ? 'Vorteil · ' : 'Nachteil · ') + e.reason).join(' / ');
}
