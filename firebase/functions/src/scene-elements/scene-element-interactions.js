import {sessionAccess} from './field-session.js';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { HttpsError } from 'firebase-functions/v2/https';
import { nextMechanicalCommentOrderKey } from '../mechanics/mechanical-comment-order.js';
import { getVoluntaryCombatActionBlock } from '../generated/combat/combat-action-permission.js';
import { isTrustedSceneContributionComment, sortSceneHistory } from '../mechanics/trusted-scene-history.js';
import { assertPublicInteraction, readParticipantProfiles } from './scene-element-evaluation.js';

export async function recordSceneElementInteraction(database, entryId, interaction, operationId, auth, now) {
  if (typeof operationId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(operationId)) throw new HttpsError('invalid-argument', 'Die Interaktion benötigt eine gültige Vorgangskennung.');
  const ref = database.collection('comments').doc('interaction-' + createHash('sha256').update(auth.uid + '\0' + operationId).digest('hex'));
  const fingerprint = createHash('sha256').update(JSON.stringify({ entryId, interaction })).digest('hex');
  await database.runTransaction(async transaction => {
    const previous = await transaction.get(ref);
    if (previous.exists) {
      if (previous.data().sceneElementInteraction.fingerprint !== fingerprint) throw new HttpsError('failed-precondition', 'Dieser Interaktionsauftrag wurde bereits mit anderem Inhalt gespeichert.');
      return;
    }
    const snapshot = await transaction.get(database.collection('comments').where('entryId', '==', entryId));
    const history = sortSceneHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
      .filter(isTrustedSceneContributionComment);
    const { source, participant } = assertPublicInteraction(history, interaction);
    const [actor] = await readParticipantProfiles(database, transaction, history, [participant]);
    if (!actor) throw new HttpsError('not-found', 'Die interagierende Figur besitzt keinen verfügbaren Bogen.');
    const field = source.sceneElementSignal?.field || source.herausforderung?.activation?.field;
    if (field && actor.record.ownerUid && actor.record.ownerUid !== auth.uid && !await sessionAccess(database,transaction,entryId,auth,now))
      throw new HttpsError('permission-denied','Diese Figur wird von einer anderen Person geführt.');
    // Entering a trap is involuntary and bypasses this explicit interaction path.
    const block = getVoluntaryCombatActionBlock(actor.profile);
    if (block) throw new HttpsError('failed-precondition', block.message);
    const sourceTitle = source.herausforderung?.title || source.sceneElementSignal?.title || 'einer Auffälligkeit';
    const actorName = String(actor.name || interaction.actorId).slice(0, 160);
    transaction.create(ref, { entryId, narrator: true, charName: 'Erzähler', commentMode: 'scene-element', commentKind: 'scene-element-interaction',
      text: `${actorName} interagiert mit ${sourceTitle}.`, commentSegments: null, createdBy: auth.uid,
      sceneElementInteraction: { ...interaction, receiptId: ref.id, actorName, sourceTitle, fingerprint,
        ...(interaction.fromField && field ? {fieldParticipant:participant} : {}) },
      serverValidatedMechanics: true, mechanicalAudit: true, orderKey: nextMechanicalCommentOrderKey(history, null, now),
      createdAtClient: now, activityAtClient: now, ts: FieldValue.serverTimestamp() });
  });
  return ref.id;
}
