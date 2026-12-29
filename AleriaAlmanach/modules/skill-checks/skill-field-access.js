import { fieldFromHistory } from '../battlefield/field-state.js';
import { markerReach, pendingFieldResponse } from '../battlefield/field-triggers.js';
import { personalSight } from '../battlefield/field-fog.js';

// Use the last committed position, never a movement still being drafted.
// Public markers may keep their labels while the actor is too far away.
export function fieldChallengeAccess(history, encounter) {
  const sources = new Map();
  for (const comment of history) {
    if (comment.herausforderung?.activation?.field) sources.set(comment.id, comment);
  }
  const pending = new Map();
  const hidden = { message: 'Diese Figur kann den gewählten Ort gerade nicht untersuchen.', public: false };
  let map;
  return (challenge, profile) => {
    if (challenge?.source !== 'herausforderung') return null;
    const source = sources.get(challenge.commentId);
    if (!source) return null;
    const actorId = profile?.characterId;
    const field = source.herausforderung.activation.field;
    if (!source.serverValidatedMechanics || source.importedHistoricalMechanics) return hidden;
    // A forced entry can move the reacting character beyond the trigger.
    if (actorId && field.mode === 'enter') {
      if (!pending.has(actorId)) pending.set(actorId, pendingFieldResponse(history, actorId, encounter)?.id);
      if (pending.get(actorId) === source.id) return null;
    }
    if (source.herausforderung.reaction?.actorId && source.herausforderung.reaction.actorId !== actorId) return hidden;
    if (map === undefined) map = fieldFromHistory(history, encounter);
    const reason = markerReach(map, actorId, field, encounter);
    if (!reason && personalSight(map, actorId, profile).find(field)) return null;
    if (field.mode === 'either' || field.mode === 'pin') return { message: reason || 'Die Figur sieht den Ort gerade nicht.', public: true };
    return hidden;
  };
}
