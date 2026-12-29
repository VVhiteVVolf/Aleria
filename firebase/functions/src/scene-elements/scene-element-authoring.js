import {sessionAccess} from './field-session.js';
import { checkFieldBinding, requireFieldDirector } from './scene-element-field.js';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { HttpsError } from 'firebase-functions/v2/https';
import { bindHerausforderungCombatContext } from '../mechanics/herausforderung-combat-effects.js';
import { bindHerausforderungTarget } from '../mechanics/herausforderung-target.js';
import { prepareHerausforderungRewards } from '../mechanics/herausforderung-rewards.js';
import { collectSceneElementParticipants } from '../generated/scene-elements/scene-element-conditions.js';
import { getLatestCombatPhase } from '../generated/combat-phase-counter/combat-phase-model.js';
import { isTrustedMechanicalComment, sortSceneHistory } from '../mechanics/trusted-scene-history.js';

export function assertFutureScenePhase(scene, phase) {
  const history = sortSceneHistory(scene.docs.map(doc => ({ ...doc.data(), id: doc.id }))).filter(isTrustedMechanicalComment);
  const current = getLatestCombatPhase(history);
  if (current?.operation === 'stop') {
    throw new HttpsError('failed-precondition', 'Der Phasenzähler dieser Szene wurde beendet.');
  }
  if (current && (phase <= current.phase || phase > current.lastPhase)) {
    throw new HttpsError('failed-precondition', `Wähle eine kommende Phase bis ${current.lastPhase}.`);
  }
}

export function sceneElementSignal(id, event, state, revision, challengeId = '') {
  const field = event.activation.field;
  const privateTrigger = field && field.mode !== 'pin';
  const publicItem = event.elementType === 'item' && !privateTrigger;
  return { id, elementType: privateTrigger ? 'challenge' : event.elementType, state, revision, challengeId,
    ...(state === 'armed' && (['inspect','either'].includes(field?.mode) || field?.mode==='enter' && field.visible) ?
      {field:{x:field.x,y:field.y,mode:field.mode==='either'?'either':'inspect'},...(event.elementType==='item'?{marker:'item'}:{})} : {}),
    visible: (privateTrigger ? field.mode === 'either' : publicItem || event.activation.showSignal) && state === 'armed', title: publicItem ? event.title : '',
    ...(publicItem ? { publicDescription: event.publicDescription, sceneImage: event.sceneImage } : {}) };
}

export function sceneElementSignalDocument(id, definition, now) {
  return { entryId: definition.entryId, charName: 'Erzähler', narrator: true, text: 'Szenenelement vorbereitet',
    commentKind: 'scene-element-signal', commentMode: 'scene-element', commentSegments: null,
    sceneElementSignal: sceneElementSignal(id, definition.event, definition.state, definition.revision, definition.challengeId || ''),
    serverValidatedMechanics: true, mechanicalAudit: true, createdBy: definition.createdBy,
    orderKey: definition.orderKey, createdAtClient: now, activityAtClient: now, ts: FieldValue.serverTimestamp() };
}

export async function commitArmedSceneElement({ database, request, metadata, event, entryId, fingerprint, now }) {
  const operationId = String(metadata.operationId || '');
  if (!operationId) throw new HttpsError('invalid-argument', 'Zum Scharfschalten ist eine Vorgangskennung erforderlich.');
  const id = metadata.sceneElementId || 'element-' + createHash('sha256').update(request.auth.uid + '\0' + operationId).digest('hex');
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,160}$/.test(id)) throw new HttpsError('invalid-argument', 'Die Elementkennung ist ungültig.');
  const ref = database.collection('scene_elements').doc(id);
  const signalRef = database.collection('comments').doc('signal-' + id);
  await database.runTransaction(async transaction => {
    await sessionAccess(database,transaction,entryId,request.auth,now,true);
    const snapshot = await transaction.get(ref);
    const previous = snapshot.exists ? snapshot.data() : null;
    if (previous?.event?.activation?.field) requireFieldDirector(request.auth);
    if (previous?.lastOperationId === operationId && previous.fingerprint === fingerprint) return;
    if (metadata.sceneElementId) {
      if (!previous || previous.entryId !== entryId) throw new HttpsError('not-found', 'Dieses vorbereitete Element ist nicht mehr vorhanden.');
      if (!['armed', 'disabled'].includes(previous.state)) throw new HttpsError('failed-precondition', 'Das Element wurde bereits ausgelöst. Bearbeite seine veröffentlichte Karte.');
      if (!Number.isSafeInteger(metadata.expectedRevision) || metadata.expectedRevision !== previous.revision) throw new HttpsError('aborted', 'Die Vorbereitung wurde inzwischen geändert. Bitte erneut öffnen.');
    } else if (previous) throw new HttpsError('failed-precondition', 'Dieser Vorgang wurde bereits mit anderem Inhalt gespeichert.');
    if (!event.activation.enabled) throw new HttpsError('invalid-argument', 'Eine gespeicherte Vorbereitung benötigt weiterhin Auslösebedingungen.');
    const scene = await transaction.get(database.collection('comments').where('entryId', '==', entryId));
    const definitions = await transaction.get(database.collection('scene_elements').where('entryId', '==', entryId));
    checkFieldBinding(request.auth,event,scene,entryId);
    if (event.activation.phase) assertFutureScenePhase(scene, event.activation.phase);
    if (!previous && definitions.size >= 50) throw new HttpsError('resource-exhausted', 'Diese Szene enthält bereits 50 vorbereitete Elemente.');
    // Validate a fixed future target now; it must additionally participate before activation.
    if (event.activation.target.mode === 'fixed') {
      const actorId = event.activation.target.actorId;
      if (actorId.includes('/')) throw new HttpsError('invalid-argument', 'Die Zielfigur ist ungültig.');
      const participant = collectSceneElementParticipants(scene.docs.map(doc => doc.data())).find(actor => actor.actorId === actorId);
      const recordId = participant?.recordId || actorId;
      const actor = await transaction.get(database.collection('characters').doc(recordId));
      if (!actor.exists && !(await transaction.get(database.collection('creatures').doc(recordId))).exists) throw new HttpsError('not-found', 'Die feste Zielfigur existiert nicht.');
    }
    await bindHerausforderungCombatContext(database, transaction, event, entryId, { encounterId: previous?.event?.combatContext?.encounterId || '' });
    await bindHerausforderungTarget(database, transaction, event);
    await prepareHerausforderungRewards(database, transaction, event);
    if(metadata.requireDirectorApproval===true)requireFieldDirector(request.auth);
    const definition = { entryId, event,
      approval:previous?.approval===true||metadata.requireDirectorApproval===true,
      state: previous?.state || 'armed', revision: (previous?.revision || 0) + 1,
      baselineCommentIds: event.activation.field ? scene.docs.map(doc => doc.id) : previous?.baselineCommentIds || scene.docs.map(doc => doc.id),
      interactions: event.activation.field ? [] : previous?.interactions || [], createdBy: previous?.createdBy || request.auth.uid,
      armedAt: previous?.armedAt ?? now, orderKey: previous?.orderKey ?? now,
      lastOperationId: operationId, fingerprint, updatedAt: now };
    transaction.set(ref, definition);
    transaction.set(signalRef, sceneElementSignalDocument(id, definition, previous?.armedAt ?? now));
  });
  return { id: signalRef.id, sceneElementId: id, prepared: true };
}
