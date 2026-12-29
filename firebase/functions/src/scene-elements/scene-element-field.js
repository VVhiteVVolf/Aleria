import { HttpsError } from 'firebase-functions/v2/https';
import { fieldFromHistory, isDirector } from '../generated/battlefield/field-state.js';
import { preparedField } from '../generated/battlefield/field-scene-templates.js';
import { firstEntry, markerReach } from '../generated/battlefield/field-triggers.js';
import { inBounds, objectAt } from '../generated/battlefield/field-geometry.js';
import { getActiveCombatEncounter } from '../generated/combat/combat-encounter-model.js';
import { sortSceneHistory } from '../mechanics/trusted-scene-history.js';

export function requireFieldDirector(auth) {
  if (!isDirector(auth.token?.aleriaRole)) throw new HttpsError('permission-denied','Nur die Spielleitung setzt Szenenelemente auf die Karte.');
}

export function checkFieldBinding(auth,event,scene,entryId) {
  const pos=event.activation.field;
  if (!pos) return;
  requireFieldDirector(auth);
  const history=sortSceneHistory(scene.docs.map(doc=>({id:doc.id,...doc.data()})));
  const map=preparedField(entryId,history,getActiveCombatEncounter(history));
  if (!map?.enabled || !inBounds(map,pos)) throw new HttpsError('failed-precondition','Wähle ein Feld auf der aktiven Karte.');
  if (pos.mode==='enter' && objectAt(map,pos)) throw new HttpsError('failed-precondition','Ein Auslöser beim Betreten benötigt ein begehbares Feld.');
}

export function validateFieldInteraction(history,interaction) {
  const signal=history.find(c=>c.sceneElementSignal?.id===interaction.sourceId)?.sceneElementSignal;
  const event=history.find(c=>c.id===interaction.sourceId)?.herausforderung;
  const pos=signal?.field || event?.activation?.field;
  if (!pos && !interaction.fromField) return;
  if (!pos || signal && (signal.state!=='armed' || !interaction.fromField && pos.mode==='inspect'))
    throw new HttpsError('failed-precondition','Nur auf der Karte untersuchen.');
  const sorted=sortSceneHistory([...history]);
  const encounter=getActiveCombatEncounter(sorted);
  const map=fieldFromHistory(sorted,encounter);
  const error=markerReach(map,interaction.actorId,pos,encounter);
  if (error) throw new HttpsError('failed-precondition',error);
  if (!interaction.fromField) return;
  const entrant=addFieldEntrant([],encounter,{actorId:interaction.actorId})[0];
  return entrant || {actorId:interaction.actorId,kind:'character',recordId:interaction.actorId};
}

// A pushed combatant may enter a trap before their first written contribution.
// Use the encounter's own persistence record only for that particular field entry.
export function addFieldEntrant(participants, encounter, step) {
  if (!step || participants.some(p=>p.actorId===step.actorId)) return participants;
  const source = encounter?.participants.get(step.actorId)?.persistence;
  const recordId = source?.recordId || source?.sourceCreatureId;
  if (!recordId || !['character','creature','scene-creature'].includes(source.kind)) return participants;
  const kind = source.kind === 'character' ? 'character' : 'creature';
  return [...participants, {actorId:step.actorId,kind,recordId}];
}

// Only the path actually walked and validated by commitCombatComment counts. Editing,
// pre-positioning, old drafts and revisiting a comment never trigger a hidden trap.
export function fieldEntry(pos,history,baseline,eligible = () => true) {
  if (pos?.mode!=='enter') return null;
  for (const comment of history) {
    if (baseline.has(comment.id) || comment.serverValidatedMechanics!==true || comment.importedHistoricalMechanics ||
        !comment.battlefield?.enabled || (comment.combatTransaction?.validatedBy!=='commitCombatComment' &&
        comment.fieldExploration?.validatedBy!=='commitSceneElement')) continue;
    const move=comment.battlefieldMoves?.find(m=>eligible(m.id) && Array.isArray(m.path) && firstEntry(pos,m.path,m.from)>=0);
    if (move) return { actorId:move.id, receiptId:comment.id };
  }
  return null;
}
