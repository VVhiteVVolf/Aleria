import { HttpsError } from 'firebase-functions/v2/https';
import { firstEntry, isEntry, pendingFieldResponse } from '../generated/battlefield/field-triggers.js';
import { getChallengeCombatBindingError } from '../generated/herausforderung/herausforderung-combat-context.js';

// Only this server-side selection reads unrevealed locations. Never copy them to the shared map.
export async function readEntryFields(database, transaction, entryId, encounter) {
  const snapshot = await transaction.get(database.collection('scene_elements').where('entryId','==',entryId));
  return snapshot.docs.flatMap(doc => {
    const {state,event,pending}=doc.data();
    const field=event?.activation?.field;
    return !pending && state==='armed' && isEntry(field) && !getChallengeCombatBindingError(event,encounter) ? [{...field, audience:event.audience}] : [];
  });
}

export function crossingLength(fields, from, path, actorId, encounter) {
  let first = Infinity;
  for (const field of fields) {
    if (getChallengeCombatBindingError(field,encounter,actorId)) continue;
    const index = firstEntry(field,path,from);
    if (index >= 0) first = Math.min(first,index+1);
  }
  return first;
}

export function requireReadyToWalk(history, actorId, encounter) {
  if (pendingFieldResponse(history,actorId,encounter)) throw new HttpsError('failed-precondition',
    'Reagiere zuerst auf das ausgelöste Szenenelement.');
}
