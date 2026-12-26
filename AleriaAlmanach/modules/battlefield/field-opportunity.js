import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { canUseCombatReaction, getVoluntaryCombatActionBlock } from '../combat/combat-action-permission.js';
import { getDefaultActivationCosts } from '../combat/combat-action-economy.js';
import { patchResolutionResourceState } from '../combat/combat-state-model.js';
import { actionGeometry } from './field-actions.js';
import { contact } from './field-reach.js';
import { canThreaten, hostile } from './field-tactics.js';
import { tokenFor, point } from './field-geometry.js';
import { lightField } from './field-light.js';
import { seesInDark } from './field-vision.js';

export function acceptsOpportunity(foe, moverId) {
  return foe?.opportunity === 'first' || foe?.opportunity === 'target:' + moverId;
}

export function setOpportunity(map, token, preference) {
  if (preference === undefined) return;
  if (preference === 'hold') { delete token.opportunity; return; }
  const victim = typeof preference === 'string' && preference.startsWith('target:') && tokenFor(map,preference.slice(7));
  if (preference !== 'first' && !(victim && hostile(token,victim))) throw Error('Wähle einen Gegner für den Gelegenheitsangriff.');
  token.opportunity = preference;
}

// Resolve a real equipped weapon even if the combatant has a spell selected in another bubble.
export function opportunityProfile(profile) {
  if (!profile || !canUseCombatReaction(profile) || getHealthTaskError(profile,{sense:'vision'})) return null;
  const action = profile.actions?.find(a => a.kind === 'weapon' && a.default && a.compatible !== false);
  if (profile.actions && !action) return null;
  const weapon = action?.weapon || profile.weapon;
  if (!weapon || weapon.equipped === false || weapon.ammunition?.required) return null;
  if (!profile.resources?.some(r => r.id === 'reaction' && r.current > 0)) return null;
  const spec = actionGeometry({ kind:'weapon', weapon });
  if (!spec.melee || !spec.rings) return null;
  return { action, weapon, rings:spec.rings };
}

// One opportunity per foe per path. Ties follow the stable order on the map.
export function exitThreats(map, token, path, profileFor) {
  if (!path.length || !profileFor) return [];
  const exits = [];
  const field = token.concealed ? lightField(map) : null;
  for (const foe of map.tokens) {
    if (!hostile(token,foe) || !foe.active) continue;
    const profile = profileFor(foe.id);
    const reach = opportunityProfile(profile);
    if (!reach) continue;
    const { rings } = reach;
    let before = token;
    let hidden=!!token.concealed;
    for (const [step,next] of path.entries()) {
      if (hidden && field.at(before)!=='dark') hidden=false;
      if (!contact(map,foe,next,rings) && canThreaten(map,foe,before,profile,rings) &&
          (!hidden || seesInDark(map,profile,before,field))) {
        exits.push({ id:foe.id, name:foe.name, from:point(before), to:point(next), rings, step,
          ready:acceptsOpportunity(foe,token.id) });
        break;
      }
      before = next;
    }
  }
  return exits.sort((a,b) => a.step - b.step);
}

export function disengageReceipt(profile) {
  const block = getVoluntaryCombatActionBlock({ ...profile, profileActionKind:'' });
  if (block) throw Error(block.message);
  if (profile.conditions?.some(c=>c.active !== false && c.blockedResource === 'action')) throw Error('Aktionen sind gesperrt.');
  const result = patchResolutionResourceState({
    actorId:profile.characterId, actorName:profile.name, actionType:'disengage', resourceCosts:getDefaultActivationCosts('action')
  }, profile.resources);
  if (!result.applied.sufficient) throw Error('Sicher lösen benötigt eine freie Aktion.');
  return result.resolution;
}
