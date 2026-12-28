import { getCommentActorIds } from './combat-condition-duration.js';
import { CREATURE_TURN_END_ID, getEscapeActionId, getHeldCondition, hasCreatureTurnEnd } from './combat-creature-actions.js';
import { COMBAT_WAIT_ACTION } from './combat-wait-action.js';

const segmentActorId = (segment, fallbackId) => String(segment.sceneActorId || segment.actorId || segment.characterId || fallbackId || '');

function contributionProfiles(segments, characterId, profileFor) {
  return [...getCommentActorIds({ characterId, commentSegments: segments })].map(profileFor)
    .filter(profile => profile?.currentHitPoints > 0);
}

export const hasCreatureContribution = (segments, characterId, profileFor, { deferConditionTime } = {}, chosen = () => false) => !deferConditionTime
  && contributionProfiles(segments, characterId, profileFor).some(profile =>
    hasCreatureTurnEnd(profile) || chosen(profile.characterId, getHeldCondition(profile)?.id));

function creatureSegment(profile, combatActionId, text) {
  return { kind: 'speech', commentKind: 'speech', mechanicMode: 'combat', actorId: profile.characterId, characterId: profile.characterId,
    charName: profile.name, portrait: profile.portrait || '', text, combatActionId,
    combatTargetId: profile.characterId, combatTargetIds: [profile.characterId], combatPaymentConfirmed: true, combatRollMode: 'normal',
    creatureAutomatic: true };
}

export function withCreatureContribution(segments, characterId, profileFor, previews = new Map(), { deferConditionTime } = {}) {
  if (deferConditionTime) return segments.slice();
  const prepared = segments.slice();
  const profiles = contributionProfiles(segments, characterId, profileFor);
  for (const profile of profiles) {
    const waits = segments.some(segment => segmentActorId(segment, characterId) === profile.characterId
      && segment.combatActionId === COMBAT_WAIT_ACTION.id);
    const held = getHeldCondition(profile);
    const attempt = previews.get(profile.characterId);
    if (!waits && held && attempt?.conditionId === held.id && attempt.method) {
      prepared.push(creatureSegment(profile, getEscapeActionId(attempt.method), 'Befreiungsversuch'));
    }
    if (hasCreatureTurnEnd(profile)) prepared.push(creatureSegment(profile, CREATURE_TURN_END_ID, 'Trollblut wird am Ende des Beitrags ausgewertet.'));
  }
  return prepared;
}
