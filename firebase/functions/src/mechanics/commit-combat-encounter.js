import {syncRiders} from '../generated/battlefield/field-metric.js';
import {sessionAccess} from '../scene-elements/field-session.js';
import { canAssignGodMode } from '../generated/combat/combat-god-mode.js';
import { encounterField, saveFieldLayout } from './battlefield-transaction.js';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { withProtectedRecordRevisions } from './protected-record-revisions.js';
import { expireCriticalTemporaryHitPoints } from '../generated/combat-critical/combat-critical-lifecycle.js';
import { persistCriticalHitPointUpdates } from './critical-comment-lifecycle.js';
import {
  buildEncounterExperienceAwards,
  deriveCombatEncounterState,
  mergeEncounterParticipantUpdates,
  normalizeCombatEncounterEvent
} from '../generated/combat/combat-encounter-model.js';
import { buildCombatEncounterAuraApplications } from '../generated/combat/combat-encounter-aura.js';
import { buildCombatEncounterStartApplications } from '../generated/combat/combat-encounter-start-effects.js';
import {
  applyExperienceAward,
  getOrdinaryLevelForExperience
} from '../generated/combat/combat-progression.js';
import { resolveCombatProfile } from '../generated/combat/combat-profile-resolver.js';
import { readItemDefinitionIndex, hydrateItemRecord } from '../items/item-definition-repository.js';
import { isTrustedMechanicalComment, isTrustedSceneContributionComment, sortSceneHistory } from './trusted-scene-history.js';
import { getEncounterValidationError, prepareEncounterParticipants } from '../generated/combat/combat-encounter-lifecycle.js';
import { deriveCombatStateFromComments } from '../generated/combat/combat-state-model.js';
import { buildCombatEncounterSummary } from '../generated/combat/combat-encounter-summary.js';
import { nextMechanicalCommentOrderKey } from './mechanical-comment-order.js';

const RECORD_KINDS = new Set(['character', 'creature']);

function fail(code, message) {
  throw new HttpsError(code, message);
}

function clean(value, maximum = 250000) {
  return String(value || '').trim().slice(0, maximum);
}

function persistenceDescriptor(participant = {}) {
  const persistence = participant.persistence || {};
  if (RECORD_KINDS.has(persistence.kind) && persistence.recordId) {
    return { kind: persistence.kind, recordId: clean(persistence.recordId, 240), persistent: true };
  }
  if (persistence.kind === 'scene-creature' && persistence.sourceCreatureId) {
    return { kind: 'creature', recordId: clean(persistence.sourceCreatureId, 240), persistent: false };
  }
  fail('failed-precondition', `${participant.name || 'Eine Figur'} besitzt keine prüfbare Profilquelle.`);
}

function recordKey(descriptor = {}) {
  return `${descriptor.kind}:${descriptor.recordId}`;
}

function combatProfileLockRef(database, descriptor = {}) {
  const collectionId = descriptor.kind === 'creature' ? 'creatures' : 'characters';
  return database.collection('combat_profile_locks').doc(collectionId).collection('records').doc(descriptor.recordId);
}

function updateCombatProfileLocks(transaction, database, descriptors = [], encounterKey = '', active = true) {
  const unique = new Map((Array.isArray(descriptors) ? descriptors : [])
    .map(descriptor => [recordKey(descriptor), descriptor]));
  unique.forEach(descriptor => {
    transaction.set(combatProfileLockRef(database, descriptor), {
      activeEncounterKeys: active
        ? FieldValue.arrayUnion(encounterKey)
        : FieldValue.arrayRemove(encounterKey),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  });
}

function getDescriptorsNoLongerActive(participants = [], candidates = []) {
  const activeRecordKeys = new Set((Array.isArray(participants) ? participants : [])
    .filter(participant => participant.status === 'active')
    .map(participant => recordKey(persistenceDescriptor(participant))));
  return [...new Map((Array.isArray(candidates) ? candidates : [])
    .map(persistenceDescriptor)
    .filter(descriptor => !activeRecordKeys.has(recordKey(descriptor)))
    .map(descriptor => [recordKey(descriptor), descriptor])).values()];
}

function getCurrentEncounter(history = [], encounterId = '') {
  return deriveCombatEncounterState(history).get(String(encounterId || '')) || null;
}

function splitEncounterKey(key = '') {
  const raw = String(key || '');
  const separatorIndex = raw.indexOf(':');
  if (separatorIndex < 0) return { entryId: raw, encounterId: '' };
  return { entryId: raw.slice(0, separatorIndex), encounterId: raw.slice(separatorIndex + 1) };
}

async function findConflictingEncounter(transaction, database, descriptor, currentEncounterKey) {
  const lockSnapshot = await transaction.get(combatProfileLockRef(database, descriptor));
  if (!lockSnapshot.exists) return null;
  const keys = Array.isArray(lockSnapshot.data()?.activeEncounterKeys) ? lockSnapshot.data().activeEncounterKeys : [];
  const conflictingKey = keys.find(key => key !== currentEncounterKey);
  if (!conflictingKey) return null;
  const { entryId: conflictEntryId, encounterId: conflictEncounterId } = splitEncounterKey(conflictingKey);
  if (!conflictEntryId || !conflictEncounterId) return { title: '' };
  const conflictSnapshot = await transaction.get(database.collection('comments').where('entryId', '==', conflictEntryId));
  const conflictHistory = sortSceneHistory(conflictSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    .filter(isTrustedMechanicalComment);
  const conflictEncounter = getCurrentEncounter(conflictHistory, conflictEncounterId);
  return { title: conflictEncounter?.active ? conflictEncounter.title : '' };
}

async function assertNoConflictingEncounter(transaction, database, participants, currentEncounterKey) {
  const unique = [...new Map((Array.isArray(participants) ? participants : []).map(participant => {
    const descriptor = persistenceDescriptor(participant);
    return [recordKey(descriptor), { descriptor, participant }];
  })).values()];
  for (const { descriptor, participant } of unique) {
    // Nicht-persistente Eintraege (z.B. "scene-creature") sind geteilte Kreaturvorlagen: mehrere
    // gleichzeitige Instanzen (mehrere Draig Waffenknecht in einem Kampf, oder dieselbe Vorlage in
    // zwei verschiedenen Szenen) sind normal und sollen sich nicht gegenseitig blockieren, weil ihr
    // Kampfzustand ohnehin nie auf die geteilte Vorlage zurückgeschrieben wird.
    if (!descriptor.persistent) continue;
    const conflict = await findConflictingEncounter(transaction, database, descriptor, currentEncounterKey);
    if (!conflict) continue;
    const name = participant.name || 'Diese Figur';
    const titlePart = conflict.title ? `am Kampf "${conflict.title}"` : 'an einem anderen aktiven Kampf';
    fail(
      'failed-precondition',
      `${name} nimmt bereits ${titlePart} in einer anderen Szene teil. Entferne sie dort zuerst oder beende diesen Kampf, bevor du sie hier einträgst.`
    );
  }
}

function validateOperation(event, current) {
  const error = getEncounterValidationError(event, current);
  if (error) fail('failed-precondition', error);
}

export const commitCombatEncounter = onCall({
  region: 'europe-west1',
  maxInstances: 10,
  concurrency: 20,
  enforceAppCheck: false,
  timeoutSeconds: 30
}, request => commitCombatEncounterOperation(request));

export async function commitCombatEncounterOperation(request, {database = getFirestore(), now = Date.now()} = {}) {
  if (!request.auth) fail('unauthenticated', 'Eine Firebase-Anmeldung ist erforderlich.');
  const entryId = clean(request.data?.entryId, 240);
  const text = clean(request.data?.text);
  const metadata = JSON.parse(JSON.stringify(request.data?.metadata || {}));
  const requested = normalizeCombatEncounterEvent(metadata.combatEncounter || {});
  const layoutOnly = metadata.commentMode === 'battlefield';
  if (!entryId || !text || !layoutOnly && !requested.encounterId) fail('invalid-argument', 'Szene, Text und Kampfkennung sind erforderlich.');

  const joining = ['start', 'add'].includes(requested.operation);
  if (!layoutOnly && joining && requested.participants.some(participant => participant.godMode) && !canAssignGodMode(request.auth.token?.aleriaRole))
    fail('permission-denied','Nur die Spielleitung darf den GOD-Modus vergeben.');
  const commentRef = database.collection('comments').doc();
  let profileUpdates = [];
  let committedEvent = requested;

  await database.runTransaction(async transaction => {
    profileUpdates = [];
    await sessionAccess(database,transaction,entryId,request.auth,now,true);
    const threadSnapshot = await transaction.get(database.collection('comments').where('entryId', '==', entryId));
    const allHistory = sortSceneHistory(threadSnapshot.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() })));
    const history = allHistory.filter(isTrustedSceneContributionComment);
    if (layoutOnly) {
      saveFieldLayout({ transaction, commentRef, entryId, auth: request.auth, history, allHistory, metadata, now });
      committedEvent = null;
      return;
    }
    const current = getCurrentEncounter(history, requested.encounterId);
    if (requested.operation === 'start' && [...deriveCombatEncounterState(history).values()].some(encounter => encounter.active)) {
      fail('failed-precondition', 'In dieser Szene läuft bereits ein Kampf. Lade den aktuellen Stand.');
    }
    validateOperation(requested, current);

    const currentParticipants = current?.participants instanceof Map ? [...current.participants.values()] : [];
    let mergedParticipants = mergeEncounterParticipantUpdates(currentParticipants, requested);
    const participantsToLoad = requested.operation === 'start'
      ? requested.participants
      : [...mergedParticipants.values()];
    const descriptors = participantsToLoad.map(participant => ({ participant, descriptor: persistenceDescriptor(participant) }));
    const recordsToLoad = [...new Map(descriptors.map(({ descriptor }) => {
      const key = recordKey(descriptor);
      return [key, {
        ...descriptor,
        key,
        ref: database.collection(descriptor.kind === 'creature' ? 'creatures' : 'characters').doc(descriptor.recordId)
      }];
    })).values()];
    const recordSnapshots = await Promise.all(recordsToLoad.map(entry => transaction.get(entry.ref)));
    const records = new Map();
    recordsToLoad.forEach((entry, index) => {
      if (!recordSnapshots[index].exists) fail('not-found', `Das Profil ${entry.recordId} wurde nicht gefunden.`);
      records.set(entry.key, { ...(recordSnapshots[index].data() || {}), id: entry.recordId, _itemHolderKind: entry.kind === 'creature' ? 'creatures' : 'characters' });
    });
    const itemDefinitions = await readItemDefinitionIndex(database, transaction, [...records.values()]);
    for (const [key, record] of records) records.set(key, hydrateItemRecord(record, itemDefinitions, { requireEquipped: true, preserveLoadout: true }));

    const resolvedProfiles = new Map(participantsToLoad.map(participant => {
      const descriptor = persistenceDescriptor(participant);
      const record = records.get(recordKey(descriptor));
      return [participant.actorId, resolveCombatProfile({
        ...record,
        id: participant.actorId,
        entityType: descriptor.kind === 'creature' ? 'creature' : 'character'
      }, { definitions: itemDefinitions })];
    }));

    const sceneStates = deriveCombatStateFromComments(history);
    mergedParticipants = prepareEncounterParticipants(requested, current, resolvedProfiles, sceneStates);
    const battlefield = encounterField(request.auth, history, metadata.battlefield, mergedParticipants.values(), entryId);
    syncRiders(battlefield, id => resolvedProfiles.get(id));
    requested.combatType = current?.combatType || requested.combatType;
    requested.participants = requested.operation === 'end'
      ? [...mergedParticipants.values()]
      : requested.participants.map(participant => mergedParticipants.get(participant.actorId));
    requested.summary = requested.operation === 'end' ? buildCombatEncounterSummary({
      encounterId: requested.encounterId, participants: requested.participants, comments: history, states: sceneStates, profiles: resolvedProfiles
    }) : null;
    if (requested.operation === 'end' && requested.outcome !== 'victory') {
      requested.winningPartyId = '';
      requested.awardExperience = false;
    }

    const enteringActorIds = requested.operation === 'start' || requested.operation === 'add'
      ? requested.participants.filter(participant => participant.status === 'active').map(participant => participant.actorId)
      : [];
    requested.startApplications = buildCombatEncounterStartApplications(
      [...mergedParticipants.values()].map(participant => ({ ...participant, profile: resolvedProfiles.get(participant.actorId) })),
      { enteringActorIds }
    );
    requested.auraApplications = requested.operation === 'end' ? [] : buildCombatEncounterAuraApplications(
      [...mergedParticipants.values()]
        .filter(participant => participant.status === 'active')
        .map(participant => ({
          ...participant,
          profile: resolvedProfiles.get(participant.actorId)
        })),
      {
        encounterId: requested.encounterId,
        grantAllTemporaryHitPoints: requested.operation === 'start',
        grantTemporaryHitPointSourceIds: requested.operation === 'add' ? enteringActorIds : [],
        grantTemporaryHitPointTargetIds: requested.operation === 'add' ? enteringActorIds : []
      }
    );

    const encounterKey = `${entryId}:${requested.encounterId}`;
    let lockDescriptors = [];
    let locksActivated = true;
    if (requested.operation === 'start' || requested.operation === 'add') {
      await assertNoConflictingEncounter(transaction, database, requested.participants, encounterKey);
      lockDescriptors = requested.participants.map(persistenceDescriptor);
      locksActivated = true;
      updateCombatProfileLocks(transaction, database, lockDescriptors, encounterKey, true);
    } else if (requested.operation === 'remove') {
      lockDescriptors = getDescriptorsNoLongerActive([...mergedParticipants.values()], requested.participants);
      locksActivated = false;
      updateCombatProfileLocks(transaction, database, lockDescriptors, encounterKey, false);
    } else if (requested.operation === 'end') {
      lockDescriptors = [...mergedParticipants.values()].map(persistenceDescriptor);
      locksActivated = false;
      updateCombatProfileLocks(transaction, database, lockDescriptors, encounterKey, false);
    }

    let experience = { total: 0, awards: [] };
    const mechanicalUndo = {};
    const criticalLifecycle = requested.operation === 'end'
      ? expireCriticalTemporaryHitPoints(sceneStates, { combatEncounter: requested }) : [];
    if (requested.operation === 'end') {
      const endingParticipants = mergedParticipants;
      const awardPlan = requested.awardExperience
        ? buildEncounterExperienceAwards({ participants: [...endingParticipants.values()].map(participant => ({
          ...participant, eligibleForExperience: participant.eligibleForExperience !== false && participant.persistence?.kind === 'character'
        })) }, requested.winningPartyId)
        : { totalExperience: 0, awards: [] };
      const awards = [];
      for (const award of awardPlan.awards) {
        const participant = endingParticipants.get(award.actorId);
        if (!participant) continue;
        const descriptor = persistenceDescriptor(participant);
        if (!descriptor.persistent || descriptor.kind !== 'character') continue;
        const record = records.get(recordKey(descriptor));
        const progression = record.combatProfile?.progression || {};
        const change = applyExperienceAward(progression, award.experience);
        const target = recordsToLoad.find(entry => entry.key === recordKey(descriptor));
        const committed = withProtectedRecordRevisions(record, {
          'combatProfile.progression': change.after,
          'combatProfile.lastMechanicalCommentId': commentRef.id,
          updatedAt: new Date(now).toISOString()
        }, ['combatProfile'], now);
        transaction.update(target.ref, committed);
        mechanicalUndo[recordKey(descriptor)] = {
          kind: descriptor.kind,
          recordId: descriptor.recordId,
          before: { progression },
          previousMechanicalCommentId: record.combatProfile?.lastMechanicalCommentId || null
        };
        const availableLevel = getOrdinaryLevelForExperience(change.after.experience);
        const committedAward = {
          ...award,
          beforeExperience: change.before.experience,
          afterExperience: change.after.experience,
          levelUpAvailable: availableLevel > change.before.level,
          availableLevel
        };
        awards.push(committedAward);
        profileUpdates.push({
          kind: descriptor.kind,
          recordId: descriptor.recordId,
          combatProfileRevision: committed['combatProfile.revision'],
          progression: change.after,
          levelUpAvailable: committedAward.levelUpAvailable,
          availableLevel
        });
      }
      experience = { total: awardPlan.totalExperience, awards };
    }

    committedEvent = normalizeCombatEncounterEvent({ ...requested, experience,
      criticalEffectsVersion: requested.operation === 'start' ? 1 : 0 });
    const criticalUpdates = new Map();
    for (const event of criticalLifecycle) {
      const target = recordsToLoad.find(entry => entry.persistent && entry.recordId === event.actorId);
      if (!target) continue;
      const record = records.get(target.key);
      event.actorName = record.name || event.actorId;
      criticalUpdates.set(target.key, { entry: target, record, hitPoints: event.after });
    }
    {
      // Entry, departure and ending can also change other participants' aura
      // pools. Persist only an actual event-owned change, never a general replay
      // correction of somebody else's live HP or resources.
      const afterStates = deriveCombatStateFromComments([...history, { combatEncounter: committedEvent }]);
      for (const participant of mergedParticipants.values()) {
        const descriptor = persistenceDescriptor(participant);
        if (!descriptor.persistent) continue;
        const key = recordKey(descriptor), record = records.get(key);
        const state = afterStates.get(participant.actorId);
        const temporary = Number(state?.temporary) || 0;
        if (temporary === (Number(sceneStates.get(participant.actorId)?.temporary) || 0)) continue;
        if (!state || temporary === (Number(record.combatProfile?.hitPoints?.temporary) || 0)) continue;
        const entry = recordsToLoad.find(target => target.key === key);
        criticalUpdates.set(key, { entry, record, hitPoints: {
          current: record.combatProfile?.hitPoints?.current ?? null, maximum: state.maximum, temporary
        } });
      }
    }
    profileUpdates.push(...persistCriticalHitPointUpdates(transaction, criticalUpdates, commentRef.id, now, mechanicalUndo));
    transaction.create(commentRef, {
      entryId,
      charName: 'Erzähler',
      charTitle: '',
      portrait: null,
      text,
      deleteCodeHash: clean(request.data?.deleteCodeHash, 128),
      deleteCodeVersion: 1,
      narrator: true,
      characterId: '',
      avatarKind: 'narrator',
      commentMode: 'combat-encounter',
      commentKind: 'combat-encounter-event',
      commentSegments: null,
      combatEncounter: committedEvent,
      ...(battlefield ? { battlefield } : {}),
      ...(criticalLifecycle.length ? { criticalLifecycle } : {}),
      encounterTransaction: {
        schemaVersion: 1,
        transactionId: commentRef.id,
        atomicProfileUpdates: profileUpdates.length,
        validatedBy: 'commitCombatEncounter'
      },
      mechanicalUndo: Object.keys(mechanicalUndo).length ? mechanicalUndo : null,
      encounterLockUndo: lockDescriptors.length ? { encounterKey, locksActivated, descriptors: lockDescriptors } : null,
      serverValidatedMechanics: true,
      mechanicalAudit: true,
      createdBy: request.auth.uid,
      createdByRole: String(request.auth.token?.aleriaRole || 'player'),
      orderKey: nextMechanicalCommentOrderKey(allHistory, metadata.orderKey, now),
      createdAtClient: now,
      activityAtClient: now,
      activityAt: FieldValue.serverTimestamp(),
      schemaVersion: 3,
      ts: FieldValue.serverTimestamp()
    });
  });

  return { id: commentRef.id, combatEncounter: committedEvent, profileUpdates };
}

export const combatEncounterCommitInternals = Object.freeze({
  persistenceDescriptor,
  recordKey,
  getCurrentEncounter,
  validateOperation,
  nextEncounterOrderKey: nextMechanicalCommentOrderKey,
  combatProfileLockRef,
  updateCombatProfileLocks,
  getDescriptorsNoLongerActive,
  splitEncounterKey,
  findConflictingEncounter,
  assertNoConflictingEncounter
});
