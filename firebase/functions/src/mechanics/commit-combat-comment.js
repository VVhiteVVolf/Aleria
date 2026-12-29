import {encounterCombatant} from '../generated/combat/combat-god-mode.js';
import {sessionAccess} from '../scene-elements/field-session.js';
import { checkSpellFacts } from '../generated/combat/combat-spell-delivery.js';
import { readEntryFields, requireReadyToWalk } from '../scene-elements/scene-element-traversal.js';
import { reactionDescriptors, reactionDice } from './battlefield-reactions.js';
import { interruptedContribution } from './interrupted-contribution.js';
import { combatTargetLimit } from '../generated/combat/combat-action-targeting.js';
import { fieldMoveDescriptors, fieldTransaction, partySightDescriptors } from './battlefield-transaction.js';
import { prepareCombatEquipment, reserveCombatEquipment } from '../generated/combat/combat-equipment-preparation.js';
import { normalizeCombatDistance } from '../generated/combat/combat-rule-distance.js';
import { withClassPassivePeriods } from '../generated/classes/combat-passives/class-passive-periods.js';
import { getSceneConditionClock, sceneClockBeforeSegment } from '../generated/scene-time/scene-condition-clock.js';
import { advanceTimedCombatState } from '../generated/combat/combat-scene-effects.js';
import { readItemDefinitionIndex, hydrateItemRecord, prepareUniqueItemClaims } from '../items/item-definition-repository.js';
import { transferredEquipmentProfile } from '../items/item-transfer-equipment.js';
import { removeTransferredSceneEquipment } from '../generated/scene-items/scene-item-equipment.js';
import { prepareCriticalCommentLifecycle } from './critical-comment-lifecycle.js';
import { getLatestCombatPhase, getCombatPhaseClock } from '../generated/combat-phase-counter/combat-phase-model.js';
import { getActorsWithCombatPosts } from '../generated/combat/combat-weapon-loadout.js';
import { applyDismountSnapshots } from '../generated/combat/combat-support-equipment.js';
import { randomUUID, randomInt, createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { attachCriticalConsequences } from '../generated/combat-critical/combat-critical-resolution.js';
import { CRITICAL_CONSEQUENCE_DIE } from '../generated/combat-critical/combat-critical-catalog.js';
import { deriveSceneItems, applySceneItemEvent, applyDroppedWeaponsToStates } from '../generated/scene-items/scene-items-model.js';
import { applySceneItemInteraction } from '../generated/scene-items/scene-item-interaction.js';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { withProtectedRecordRevisions } from './protected-record-revisions.js';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { getPersistentCombatResources, recoverDailyCombatResources, resetCommentScopedResources } from '../generated/combat/combat-action-economy.js';
import { applyCombatAbilityUse } from '../generated/combat/combat-ability-uses.js';
import { consumeCombatRuleAbilityUses } from '../generated/combat/combat-rule-consumption.js';
import { reconcileConcentrationConditions } from '../generated/combat/combat-condition-lifecycle.js';
import { CREATURE_TURN_END_ID, hasCreatureTurnEnd } from '../generated/combat/combat-creature-actions.js';
import { resolveCombatProfile } from '../generated/combat/combat-profile-resolver.js';
import { withEquippedCombatWeapon } from '../generated/combat/combat-equipment-state.js';
import { CombatResolutionService } from '../generated/combat/combat-resolution-service.js';
import { deriveCombatStateFromComments, getResolutionActorChannelingState, getResolutionActorConcentrationState, getResolutionActorConditionState, getResolutionActorEquippedWeaponState, getResolutionActorLoadoutState, getResolutionActorHitPointState, getResolutionActorInventoryState, getResolutionTargetInventoryState, getResolutionActorResourceState, getResolutionHitPointState, getResolutionTargetChannelingState, getResolutionTargetConditionState, getResolutionTargetConcentrationState, getResolutionTargetResourceState, overlayCombatHitPointState } from '../generated/combat/combat-state-model.js';
import { deriveCombatRuleFrequencyKeys } from '../generated/combat/combat-trigger-rules.js';
import { countActiveHostileOpponents, getCombatEncounterPartyMap, getActiveCombatEncounter } from '../generated/combat/combat-encounter-model.js';
import { getEncounterActionValidationError } from '../generated/combat/combat-encounter-lifecycle.js';
import { nextMechanicalCommentOrderKey } from './mechanical-comment-order.js';
import { getEffectiveCombatSegmentKind } from '../generated/combat/combat-segment-model.js';
import {
  applyInventoryUseAbilityEffects,
  applyInventoryUseToInventory,
  inferInventoryUseMode,
  normalizeInventoryUse
} from '../generated/inventory-use/inventory-use-model.js';
import { ProvidedDiceAdapter } from './provided-dice-adapter.js';
import { getTrustedSceneDay, isTrustedHerausforderungComment, isTrustedMechanicalComment, isTrustedSceneContributionComment, isTrustedSkillChallengeComment, sortSceneHistory } from './trusted-scene-history.js';
import { skillSegments, validateSkillCommentSegments, persistSkillChallengeClaims } from './skill-comment-validator.js';
import { compactMechanicalSegmentsForStorage } from './mechanical-resolution-storage.js';
import { undoInventoryFingerprint } from './mechanical-undo-inventory.js';
import { normalizeCommentSceneStartDate } from '../comments/comment-scene-date.js';

const RECORD_KINDS = new Set(['character', 'creature']);
const MAX_COMMENT_BYTES = 700_000;

function fail(code, message) {
  throw new HttpsError(code, message);
}

function cleanText(value, maximum = 250000) {
  return String(value || '').trim().slice(0, maximum);
}

function clonePayload(value) {
  try {
    const serialized = JSON.stringify(value || {});
    if (Buffer.byteLength(serialized, 'utf8') > MAX_COMMENT_BYTES) fail('invalid-argument', 'Der mechanische Beitrag ist zu groß.');
    return JSON.parse(serialized);
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    fail('invalid-argument', 'Der mechanische Beitrag enthält ungültige Daten.');
  }
}

function normalizePersistence(value = {}, actorId = '') {
  const kind = String(value?.kind || '');
  if (RECORD_KINDS.has(kind) && value.recordId) {
    if (String(actorId) !== String(value.recordId)) {
      fail('failed-precondition', 'Persistente Figuren-ID und Profilquelle stimmen nicht \u00fcberein.');
    }
    return { kind, recordId: String(value.recordId), stateKey: String(actorId), persistent: true };
  }
  if (kind === 'scene-creature' && value.sourceCreatureId) {
    return { kind: 'creature', recordId: String(value.sourceCreatureId), stateKey: String(actorId), persistent: false };
  }
  fail('failed-precondition', 'Die beteiligte Figur besitzt keine serverseitig prüfbare Profilquelle.');
}

function ruleSelectionDescriptors(entry) {
  const selections = Array.isArray(entry?.segment?.combatAction?.ruleSelections)
    ? entry.segment.combatAction.ruleSelections
    : [];
  if (selections.length > 20) fail('invalid-argument', 'Ein Kampfabschnitt unterstützt höchstens 20 ausgewählte Unterstützungsregeln. Entferne überzählige Auswahlen.');
  return selections.map(selection => ({
    role: 'rule-source',
    actorId: cleanText(selection?.sourceActorId, 240),
    ruleId: cleanText(selection?.ruleId, 160),
    distanceMeters: normalizeCombatDistance(selection?.distanceMeters),
    persistence: normalizePersistence(selection?.sourcePersistence, selection?.sourceActorId)
  }));
}

function collectionFor(kind) {
  return kind === 'creature' ? 'creatures' : 'characters';
}

function combatSegments(metadata) {
  return (Array.isArray(metadata?.commentSegments) ? metadata.commentSegments : [])
    .flatMap((segment, index) => {
      const rawSubmissions = Array.isArray(segment?.combatResolutions) && segment.combatResolutions.length
        ? segment.combatResolutions
        : [segment?.combatResolution];
      const seenTargets = new Set();
      const submissions = rawSubmissions.filter(submitted => {
        const targetId = cleanText(submitted?.targetId, 240);
        if (!targetId || seenTargets.has(targetId)) return false;
        seenTargets.add(targetId);
        return true;
      });
      if (submissions.length > 20) fail('invalid-argument', 'Ein Kampfabschnitt unterstützt höchstens 20 unterschiedliche Ziele. Entferne überzählige Ziele vor dem Speichern.');
      return submissions.map((submitted, targetIndex) => ({
        segment,
        index,
        submitted,
        targetIndex,
        targetCount: submissions.length,
        primary: targetIndex === 0
      }));
    })
    .filter(entry => entry.submitted?.resolutionId && entry.segment?.combatAction);
}

function inventorySegments(metadata) {
  return (Array.isArray(metadata?.commentSegments) ? metadata.commentSegments : [])
    .map((segment, index) => ({ segment, index, submitted: segment?.inventoryUse }))
    .filter(entry => entry.submitted?.item?.id);
}

function inventoryDescriptor(entry) {
  const submitted = normalizeInventoryUse(entry.submitted);
  if (['character', 'creature'].includes(submitted.actorPersistence?.kind) && submitted.actorPersistence.recordId) {
    return {
      role: 'inventory-actor',
      actorId: submitted.actorId,
      persistence: normalizePersistence(submitted.actorPersistence, submitted.actorId)
    };
  }
  const sourceCreatureId = cleanText(entry.segment?.sceneActorSourceId || entry.segment?.creatureId, 160);
  if (submitted.mode !== 'consume' && sourceCreatureId) {
    return {
      role: 'inventory-actor',
      actorId: submitted.actorId,
      persistence: { kind: 'creature', recordId: sourceCreatureId, stateKey: String(submitted.actorId), persistent: false }
    };
  }
  fail('failed-precondition', 'Inventarnutzungen brauchen eine serverseitig pr\u00fcfbare Profilquelle.');
}

function makeCharacter(record, persistence, actorId) {
  return {
    ...record,
    id: String(actorId),
    entityType: persistence.kind === 'creature' ? 'creature' : 'character'
  };
}

function makeCharacterWithCombatState(record, persistence, actorId, state = null) {
  return withEquippedCombatWeapon(makeCharacter(record, persistence, actorId), state?.equippedWeaponId, state?.offHandWeaponId, state?.supportEquipment);
}

function currentCombatInventory(record, persistence, state, workingInventories) {
  const current = persistence.persistent
    ? workingInventories.get(`${persistence.kind}:${persistence.recordId}`)
    : state?.inventory;
  return current || record?.inventory || {};
}

function relationshipBetween(first = {}, second = {}) {
  const firstTeam = String(first.combatTeam || first.fraktion || first.faction || '').trim().toLocaleLowerCase('de');
  const secondTeam = String(second.combatTeam || second.fraktion || second.faction || '').trim().toLocaleLowerCase('de');
  return firstTeam && secondTeam && firstTeam === secondTeam ? 'ally' : 'enemy';
}

function collectSceneActorTeams(comments, currentSegments, encounterParties) {
  const teams = new Map(encounterParties);
  const remember = segment => {
    const actorId = cleanText(segment?.sceneActorId || segment?.actorId, 240);
    const team = cleanText(segment?.combatTeam, 80);
    if (actorId && team && !teams.has(actorId)) teams.set(actorId, team);
  };
  comments.forEach(comment => (Array.isArray(comment?.commentSegments) ? comment.commentSegments : []).forEach(remember));
  currentSegments.forEach(remember);
  return teams;
}

function relationshipForActors(firstRecord, secondRecord, firstActorId, secondActorId, sceneTeams) {
  return relationshipBetween(
    { ...firstRecord, combatTeam: sceneTeams.get(String(firstActorId)) || firstRecord?.combatTeam },
    { ...secondRecord, combatTeam: sceneTeams.get(String(secondActorId)) || secondRecord?.combatTeam }
  );
}

function applyStoredState(profile, state) {
  if (!state) return profile;
  return overlayCombatHitPointState(profile, { ...state, inventory: profile.inventory });
}

function getEffectiveCommentResources(profileResources = [], stateResources = null, recoveryDayKey = '') {
  return recoverDailyCombatResources(
    Array.isArray(stateResources) ? stateResources : resetCommentScopedResources(profileResources),
    recoveryDayKey
  );
}

function consumeAbilityUse(sourceAbilities, resolution, recoveryDayKey = '') {
  const applied = applyCombatAbilityUse(sourceAbilities, resolution.profileActionId, recoveryDayKey);
  if (!applied.sufficient) {
    fail('failed-precondition', `${applied.missing?.name || 'Diese Fähigkeit'} hat keine Nutzung mehr übrig.`);
  }
  return applied;
}

export async function commitCombatCommentOperation(request, {
  database = getFirestore(), rollOpportunityDie, rollCritical = () => randomInt(1, CRITICAL_CONSEQUENCE_DIE + 1), nowClient = Date.now()
} = {}) {
  if (!request.auth) fail('unauthenticated', 'Eine Firebase-Anmeldung ist erforderlich.');
  const payload = clonePayload(request.data);
  const entryId = cleanText(payload.entryId, 240);
  const text = cleanText(payload.text);
  const metadata = clonePayload(payload.metadata);
  const entries = combatSegments(metadata);
  // Stable across Firestore retries, never chosen by the submitting browser.
  const criticalRolls = new Map();
  const dice = reactionDice(rollOpportunityDie);
  const inventoryEntries = inventorySegments(metadata);
  const skillEntries = skillSegments(metadata);
  const moves = Array.isArray(metadata.commentSegments) && metadata.commentSegments.some(s => s?.battlefieldOrder?.path?.length || s?.battlefieldOrder?.opportunity);
  if (!entryId || !text || (!entries.length && !inventoryEntries.length && !skillEntries.length && !moves)) {
    fail('invalid-argument', 'Beitrag und mindestens ein mechanischer Vorgang sind erforderlich.');
  }

  const operationId = String(metadata.operationId || '');
  if (operationId && !/^[\w:.-]{1,180}$/.test(operationId)) fail('invalid-argument', 'Die Beitragskennung ist ungültig.');
  const requestFingerprint = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const requestKey = operationId ? createHash('sha256').update(`${request.auth.uid}:${operationId}`).digest('hex') : '';
  const commentRef = requestKey ? database.collection('comments').doc(`mechanical-${requestKey}`) : database.collection('comments').doc();
  const requestReceiptRef = requestKey ? database.collection('mechanical_comment_transactions').doc(requestKey) : null;
  let committedComment;
  let profileUpdates = [];
  let responseSegments = [];
  let deferredSegmentIndexes = [];
  let criticalLifecycle = [];

  await database.runTransaction(async transaction => {
    if (requestReceiptRef) {
      const prior = await transaction.get(requestReceiptRef);
      if (prior.exists) {
        if (prior.data().fingerprint !== requestFingerprint) fail('already-exists', 'Dieser Beitrag wurde bereits mit anderem Inhalt verarbeitet.');
        const comment = await transaction.get(commentRef);
        if (!comment.exists) fail('already-exists', 'Dieser Vorgang wurde bereits ausgeführt und anschließend zurückgenommen.');
        committedComment = comment.data(); responseSegments = committedComment.commentSegments || []; profileUpdates = [];
        deferredSegmentIndexes = prior.data().deferredSegmentIndexes || [];
        return;
      }
    }
    const threadSnapshot = await transaction.get(database.collection('comments').where('entryId', '==', entryId));
    const allHistory = sortSceneHistory(threadSnapshot.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() })));
    const trustedHistory = allHistory.filter(isTrustedMechanicalComment);
    const encounter = getActiveCombatEncounter(trustedHistory);
    const encounterParties = getCombatEncounterPartyMap(encounter);
    const sceneItems = deriveSceneItems(trustedHistory);
    const actorsWithPosts = getActorsWithCombatPosts(trustedHistory);
    const contributionHistory = allHistory.filter(isTrustedSceneContributionComment);
    const historyStates = deriveCombatStateFromComments(contributionHistory);
    const sceneActorTeams = collectSceneActorTeams(trustedHistory, metadata.commentSegments, encounterParties);
    const sceneDay = getTrustedSceneDay(allHistory);
    const recoveryDayKey = `scene:${entryId}:day-${sceneDay}`;
    const rulePeriods = withClassPassivePeriods({ comment: commentRef.id, scene: entryId, day: recoveryDayKey }, contributionHistory, metadata);
    let usedRuleFrequencyKeys = deriveCombatRuleFrequencyKeys(trustedHistory, rulePeriods);
    const usedConsequenceKeys = new Set();

    const movers = fieldMoveDescriptors(metadata, encounter, normalizePersistence);
    const reactors = reactionDescriptors(trustedHistory,encounter,movers,normalizePersistence);
    const fieldActors = new Map([...reactors,...movers]);
    const descriptors = entries.flatMap(({ submitted }) => [
      { role: 'actor', actorId: submitted.actorId, persistence: normalizePersistence(submitted.actorPersistence, submitted.actorId) },
      { role: 'target', actorId: submitted.targetId, persistence: normalizePersistence(submitted.targetPersistence, submitted.targetId) }
    ]).concat(entries.flatMap(ruleSelectionDescriptors), inventoryEntries.map(inventoryDescriptor), [...fieldActors.values()]);
    inventoryEntries.forEach(({ submitted }) => {
      const item = sceneItems.get(submitted.sceneItemId);
      if (submitted.source === 'scene' && item?.sourceActorId) descriptors.push({ role: 'item-source', actorId: item.sourceActorId,
        persistence: normalizePersistence(item.sourcePersistence, item.sourceActorId) });
    });
    for(const entry of descriptors){
      if(['actor','target'].includes(entry.role)&&!fieldActors.has(entry.actorId))fieldActors.set(entry.actorId,entry);
    }
    for (const observer of partySightDescriptors(trustedHistory,encounter,fieldActors,normalizePersistence)) {
      descriptors.push(observer);
      fieldActors.set(observer.actorId,observer);
    }
    const uniqueRecords = new Map();
    descriptors.forEach(descriptor => {
      const key = `${descriptor.persistence.kind}:${descriptor.persistence.recordId}`;
      if (!uniqueRecords.has(key)) uniqueRecords.set(key, {
        ...descriptor.persistence,
        observerOnly:descriptor.role==='observer',
        key,
        ref: database.collection(collectionFor(descriptor.persistence.kind)).doc(descriptor.persistence.recordId)
      });
    });
    const recordEntries = [...uniqueRecords.values()];
    const snapshots = await Promise.all(recordEntries.map(entry => transaction.get(entry.ref)));
    const records = new Map();
    recordEntries.forEach((entry, index) => {
      if (entry.observerOnly && !snapshots[index].exists) return;
      if (!snapshots[index].exists) fail('not-found', `Das Profil ${entry.recordId} wurde nicht gefunden.`);
      records.set(entry.key, { ...(snapshots[index].data() || {}), id: entry.recordId, _itemHolderKind: collectionFor(entry.kind) });
    });
    const itemDefinitions = await readItemDefinitionIndex(database, transaction,
      [...records.values(), { items: [...sceneItems.values()].map(entry => entry.item) }]);
    const rawRecords = new Map(records);
    for (const [key, record] of records) records.set(key, hydrateItemRecord(record, itemDefinitions, { requireEquipped: entries.length > 0 && !uniqueRecords.get(key).observerOnly, preserveLoadout: true }));

    const workingStates = new Map(historyStates);
    const sceneHistory = allHistory.filter(isTrustedSceneContributionComment);
    const conditionClock = getSceneConditionClock(sceneHistory);
    const contribution = interruptedContribution(metadata.commentSegments, metadata.characterId);
    const workingInventories = new Map();
    const profileFor = actorId => {
      if (!fieldActors.has(actorId)) return null;
      const { persistence } = fieldActors.get(actorId);
      const record = records.get(`${persistence.kind}:${persistence.recordId}`);
      if (!record) return null;
      const state = workingStates.get(actorId);
      const inventory = currentCombatInventory(record,persistence,state,workingInventories);
      const base=resolveCombatProfile(makeCharacterWithCombatState({ ...record,inventory },persistence,actorId,state),
        {definitions:itemDefinitions,includeAiSnapshot:false});
      return encounterCombatant(applyStoredState(base,state),encounter);
    };
    const fieldDirector=(movers.size||inventoryEntries.some(e=>e.submitted.source==='scene'))&&await sessionAccess(database,transaction,entryId,request.auth,nowClient);
    for (const {persistence} of movers.values()) {
      const record = records.get(`${persistence.kind}:${persistence.recordId}`);
      if (record.ownerUid && record.ownerUid !== request.auth.uid && !fieldDirector) {
        fail('permission-denied', 'Diese Figur wird von einer anderen Person geführt.');
      }
    }
    const entryFields = movers.size || entries.length && trustedHistory.some(c=>c.battlefield) ? await readEntryFields(database,transaction,entryId,encounter) : [];
    for (const id of movers.keys()) requireReadyToWalk(trustedHistory,id,encounter);
    const field = fieldTransaction({ entryFields, history: allHistory, encounter, states:workingStates, profileFor, entries,
      metadata: { ...metadata, commentSegments: contribution.segments }, onStop: contribution.stop });
    const advanceToSegment = async (index, deferWalk=false) => {
      await field?.advanceWithReactions(deferWalk ? index - 1 : index, cursor => advanceTimedCombatState(workingStates,
        sceneClockBeforeSegment(conditionClock, contribution.segments, cursor), entryId), reactionContext);
      const seconds = sceneClockBeforeSegment(conditionClock, contribution.segments, index);
      advanceTimedCombatState(workingStates, seconds, entryId);
      return seconds;
    };
    const persistentUpdates = new Map();
    const phaseClock = getCombatPhaseClock(getLatestCombatPhase(contributionHistory));
    const lifecycle = await prepareCriticalCommentLifecycle({ database, transaction, states: workingStates, metadata,
      records, entries: uniqueRecords, updates: persistentUpdates, clock: phaseClock });
    const combatResolutionsBySegment = new Map();
    let enhancedSegments = metadata.commentSegments.map(segment => {
      const clean = { ...segment };
      delete clean.sceneItemEvent;
      delete clean.combatResolution;
      delete clean.combatResolutions;
      delete clean.inventoryUse;
      return clean;
    });
    const skillClaimWrites = [];
    const uniqueItemMoves = [];
    const locallyClaimedSkills = new Set();
    const resolveSkillEntry = async entry => {
      await advanceToSegment(entry.index);
      if (interrupted(entry.index)) return;
      const validated = await validateSkillCommentSegments({ database, transaction, request,
        battlefield: field?.map,
        metadata: { ...metadata, commentSegments: contribution.timed(enhancedSegments) }, history: trustedHistory, sceneClock: conditionClock,
        challengeHistory: allHistory.filter(comment => isTrustedSkillChallengeComment(comment) || isTrustedHerausforderungComment(comment)),
        rulePeriods, usedRuleFrequencyKeys, usedConsequenceKeys, entryId, workingStates, persistentUpdates, workingInventories,
        deferClaimWrites: true, segmentIndexes: new Set([entry.index]), locallyClaimed: locallyClaimedSkills });
      enhancedSegments = validated.commentSegments;
      usedRuleFrequencyKeys = validated.usedRuleFrequencyKeys;
      skillClaimWrites.push(...(validated.claimWrites || []));
    };

    const resolveInventoryEntry = async entry => {
      await advanceToSegment(entry.index);
      if (interrupted(entry.index)) return;
      const descriptor = inventoryDescriptor(entry);
      const recordKey = `${descriptor.persistence.kind}:${descriptor.persistence.recordId}`;
      const record = records.get(recordKey);
      const submittedUse = normalizeInventoryUse({
        ...entry.submitted,
        sceneItemEvent: null,
        resourceSnapshot: null,
        inventorySnapshot: null,
        conditionSnapshot: null,
        usageId: randomUUID(),
        actorId: descriptor.actorId,
        actorName: cleanText(entry.segment?.charName || entry.submitted?.actorName || record?.name, 160),
        actorPersistence: descriptor.persistence.persistent
          ? { kind: descriptor.persistence.kind, recordId: descriptor.persistence.recordId }
          : { kind: 'scene-actor', actorId: descriptor.actorId }
      });
      const actorState = workingStates.get(String(descriptor.actorId));
      const currentInventory = currentCombatInventory(record, descriptor.persistence, actorState, workingInventories);
      const actorBase = resolveCombatProfile(makeCharacterWithCombatState({ ...record, inventory: currentInventory }, descriptor.persistence, descriptor.actorId, actorState), { definitions: itemDefinitions });
      const actorResources = getEffectiveCommentResources(actorBase.resources, actorState?.resources, recoveryDayKey);
      const actorProfile = applyStoredState(actorBase, { ...(actorState || {}), resources: actorResources });
      const sceneItem = submittedUse.source === 'scene' ? sceneItems.get(submittedUse.sceneItemId) : null;
      if(field&&submittedUse.source==='scene'){
        if(record.ownerUid&&record.ownerUid!==request.auth.uid&&!fieldDirector)fail('permission-denied','Diese Figur wird von einer anderen Person geführt.');
        field.pickup(descriptor.actorId,submittedUse.sceneItemId,actorProfile,sceneItem,submittedUse,itemDefinitions);
      }
      const sourceDescriptor = sceneItem?.sourceActorId ? descriptors.find(candidate => candidate.role === 'item-source' && candidate.actorId === sceneItem.sourceActorId) : null;
      const sourceKey = sourceDescriptor ? `${sourceDescriptor.persistence.kind}:${sourceDescriptor.persistence.recordId}` : '';
      const sourceRecord = sourceKey ? records.get(sourceKey) : null;
      let applied;
      const kind = entry.segment.commentKind || entry.segment.kind;
      if (submittedUse.source === 'scene') {
        if (!descriptor.persistence.persistent) fail('failed-precondition', 'Aufheben benötigt einen gespeicherten Charakter.');
        if (submittedUse.operation === 'consume' && kind !== 'consume') fail('invalid-argument', 'Verbrauchsgüter gehören in die Konsumieren-Blase.');
        if (submittedUse.operation !== 'consume' && kind !== 'interact') fail('invalid-argument', 'Benutzen und Aufheben gehören in die Interagieren-Blase.');
        applied = applySceneItemInteraction({ entry: sceneItem, actor: actorProfile,
          sourceActor: sourceRecord ? { ...sourceRecord, id: sceneItem.sourceActorId,
            inventory: currentCombatInventory(sourceRecord, sourceDescriptor.persistence, workingStates.get(sceneItem.sourceActorId), workingInventories) } : null,
          operation: submittedUse.operation, paymentResource: submittedUse.paymentResource, usageId: submittedUse.usageId, definitions: itemDefinitions, recoveryDayKey });
        applySceneItemEvent(sceneItems, applied.inventoryUse.sceneItemEvent);
        applyDroppedWeaponsToStates(workingStates, sceneItems);
        actorProfile.resources = applied.resources;
        if (applied.sourceInventory) {
          if (sourceDescriptor.persistence.persistent) workingInventories.set(sourceKey, applied.sourceInventory);
          const sourceUpdate = persistentUpdates.get(sourceKey) || { entry: uniqueRecords.get(sourceKey), record: sourceRecord };
          sourceUpdate.inventory = applied.sourceInventory;
          const movedBinding = sourceRecord.combatProfile?.weapons?.find(weapon => weapon.id === sceneItem.weaponId)?.inventoryItemId || sceneItem.item.id;
          const sourceProfile = sourceUpdate.equipment || rawRecords.get(sourceKey)?.combatProfile || {};
          const hasStoredBinding = ['weapons', 'armorItems'].some(collection => (sourceProfile[collection] || [])
            .some(entry => entry.inventoryItemId === movedBinding || collection === 'weapons' && entry.id === sceneItem.weaponId));
          if (hasStoredBinding && !applied.sourceInventory.items.some(item => item.id === movedBinding)) {
            sourceUpdate.equipment = removeTransferredSceneEquipment(sourceProfile, {
              weaponId: sceneItem.weaponId, inventoryItemId: movedBinding
            });
          }
          if (sourceDescriptor.persistence.persistent) {
            persistentUpdates.set(sourceKey, sourceUpdate);
            records.set(sourceKey, { ...sourceRecord, inventory: applied.sourceInventory, combatProfile: applied.sourceCombatProfile });
          }
          const sourceState = workingStates.get(sceneItem.sourceActorId) || {};
          workingStates.set(sceneItem.sourceActorId, { ...sourceState, inventory: applied.sourceInventory });
        }
      } else {
        if ((actorState?.droppedWeapons || []).some(drop => drop.item.id === submittedUse.item.id)) fail('failed-precondition', 'Diese Waffe liegt in der Szene. Zuerst aufheben.');
        const item = (currentInventory.items || []).find(item => item.id === submittedUse.item.id);
        if (item && (inferInventoryUseMode(item, itemDefinitions) === 'consume') !== (kind === 'consume')) fail('invalid-argument', 'Verbrauchsgüter gehören unter „Konsumieren“, andere Gegenstände unter „Interagieren“.');
        if (kind === 'interact') submittedUse.mode = submittedUse.requestedMode = 'use';
        if (kind === 'consume') submittedUse.mode = submittedUse.requestedMode = 'consume';
        applied = applyInventoryUseToInventory(currentInventory, submittedUse, { definitions: itemDefinitions, recoveryDayKey });
      }
      if (descriptor.persistence.persistent) workingInventories.set(recordKey, applied.inventory);
      const usedItem = submittedUse.source === 'scene' ? sceneItem?.item : (currentInventory.items || []).find(item => item.id === submittedUse.item.id);
      const usedDefinition = usedItem?.definitionRef ? itemDefinitions.get(`${usedItem.definitionRef.id}@${usedItem.definitionRef.revision}`) : null;
      if (usedDefinition?.kind === 'unique' && (submittedUse.operation === 'pickup' || applied.inventoryUse.mode === 'consume')) {
        const moved = applied.inventory.items?.find(item => item.instanceId === usedItem.instanceId);
        const previousHolder = submittedUse.source === 'scene' ? sceneItem.sourceActorId
          ? { kind: sourceDescriptor?.persistence.kind === 'creature' ? 'creatures' : 'characters', recordId: sceneItem.sourceActorId, itemId: usedItem.id }
          : { kind: 'scene', recordId: entryId, itemId: sceneItem.sceneItemId }
          : { kind: descriptor.persistence.kind === 'creature' ? 'creatures' : 'characters', recordId: descriptor.persistence.recordId, itemId: usedItem.id };
        uniqueItemMoves.push({ definition: usedDefinition, instanceId: usedItem.instanceId || usedItem.id, quantity: 1, previousHolder,
          holder: applied.inventoryUse.mode === 'consume'
            ? { kind: 'consumed', recordId: commentRef.id, itemId: usedItem.instanceId || usedItem.id }
            : { kind: descriptor.persistence.kind === 'creature' ? 'creatures' : 'characters', recordId: descriptor.persistence.recordId, itemId: moved?.id || usedItem.id } });
      }
      const triggered = applyInventoryUseAbilityEffects(actorProfile, applied.inventoryUse, recoveryDayKey, { definitions: itemDefinitions,
        sceneClockSeconds: sceneClockBeforeSegment(conditionClock, contribution.segments, entry.index), sceneId: entryId });
      enhancedSegments[entry.index] = { ...enhancedSegments[entry.index], inventoryUse: triggered.inventoryUse };
      if (triggered.changed || applied.resources || applied.inventoryChanged) {
        workingStates.set(String(descriptor.actorId), {
          ...(workingStates.get(String(descriptor.actorId)) || actorState || {}),
          resources: triggered.resources,
          abilities: triggered.abilities,
          temporaryConditions: triggered.conditions,
          ...(triggered.hitPoints || {}),
          inventory: applied.inventory
        });
      }
      if (descriptor.persistence.persistent && (submittedUse.mode === 'consume' && submittedUse.source !== 'scene' || applied.inventoryChanged)) {
        const existing = persistentUpdates.get(recordKey) || { entry: uniqueRecords.get(recordKey), record };
        existing.inventory = applied.inventory;
        if (applied.combatProfile) {
          const equipment = transferredEquipmentProfile(existing.equipment || rawRecords.get(recordKey)?.combatProfile,
            applied.combatProfile, `scene:${sceneItem.sceneItemId}`, { preserveExisting: true });
          if (equipment) existing.equipment = equipment;
          records.set(recordKey, { ...record, inventory: applied.inventory, combatProfile: applied.combatProfile });
        }
        persistentUpdates.set(recordKey, existing);
      }
      if (descriptor.persistence.persistent && (triggered.changed || applied.resources)) {
        const existing = persistentUpdates.get(recordKey) || { entry: uniqueRecords.get(recordKey), record };
        existing.resources = getPersistentCombatResources(actorBase.resources, triggered.resources);
        existing.abilities = triggered.abilities;
        if (triggered.hitPoints) existing.hitPoints = triggered.hitPoints;
        persistentUpdates.set(recordKey, existing);
      }
    };

    const startedAreaActions = new Map();
    const pendingWeaponDrops = new Map();
    const withPendingDrops = profile => ({ ...profile, droppedWeapons: [
      ...(profile.droppedWeapons || []), ...(pendingWeaponDrops.get(profile.characterId) || [])] });
    function validateResult(resolution, actor, target, stamp) {
      usedRuleFrequencyKeys = new Set(resolution.usedRuleFrequencyKeys || []);
      resolution.resolutionId = randomUUID();
      const consequences = attachCriticalConsequences(resolution, { encounter, fieldActive: !!field, usedConsequenceKeys,
        rollFor({ path, index: attackIndex }) {
          const key = `${stamp}:${path.join('.')}:${attackIndex}`;
          if (!criticalRolls.has(key)) criticalRolls.set(key, rollCritical());
          return criticalRolls.get(key);
        }, id: `${commentRef.id}:${stamp}`,
        actor: withPendingDrops(actor), target: withPendingDrops(target) });
      for (const consequence of consequences) if (consequence.sceneItemEvent) {
        const event = consequence.sceneItemEvent;
        pendingWeaponDrops.set(event.sourceActorId, [...(pendingWeaponDrops.get(event.sourceActorId) || []), event]);
      }
      resolution.serverValidated = true;
      resolution.validatedAt = new Date(nowClient).toISOString();
      resolution.narration = null;
    }
    const reactionContext = { dice, profileFor, sceneItems, validateResult, encounter, entryId, periods:rulePeriods, reactors,
      descriptors:fieldActors, states:workingStates, updates:persistentUpdates, records, entries:uniqueRecords,
      inventories:workingInventories, usedKeys:()=>usedRuleFrequencyKeys };
    const interrupted = contribution.skipped;
    const precedingEntries = [...inventoryEntries.map(entry => ({ ...entry, mechanic: 'inventory' })),
      ...skillEntries.map(entry => ({ ...entry, mechanic: 'skill' }))].sort((a, b) => a.index - b.index);
    let nextPrecedingEntry = 0;
    let hostileOpponentCount = null;
    const creatureEndRequired = new Set();
    const creatureEndResolved = new Set();
    const resolvePreceding = async entry => entry.mechanic === 'skill' ? resolveSkillEntry(entry) : resolveInventoryEntry(entry);
    for (const { index, segment, submitted, targetIndex, targetCount, primary } of entries) {
      while (nextPrecedingEntry < precedingEntries.length && precedingEntries[nextPrecedingEntry].index <= index) {
        await resolvePreceding(precedingEntries[nextPrecedingEntry++]);
      }
      // Resolve and charge the movement action before crossing a trap or provoking a reaction.
      // The next advance (including the end of the comment) drains the pending path.
      const paysForWalk = !!segment.battlefieldOrder?.path?.length &&
        ['combat:dash','combat:disengage'].includes(segment.combatAction?.profileActionId || submitted.profileActionId);
      const sceneClockSeconds = await advanceToSegment(index,paysForWalk);
      if (interrupted(index)) continue;
      if (primary) {
        const runtime = { beforeStates: historyStates, afterStates: workingStates };
        const error = getEncounterActionValidationError({ ...segment.combatAction, actorId: submitted.actorId }, encounter, runtime);
        if (error) fail('failed-precondition', error);
        hostileOpponentCount = countActiveHostileOpponents(submitted.actorId, getCombatEncounterPartyMap(encounter, runtime));
      }
      const actorPersistence = normalizePersistence(submitted.actorPersistence, submitted.actorId);
      const targetPersistence = normalizePersistence(submitted.targetPersistence, submitted.targetId);
      const actorRecordKey = `${actorPersistence.kind}:${actorPersistence.recordId}`;
      const targetRecordKey = `${targetPersistence.kind}:${targetPersistence.recordId}`;
      const actorRecord = records.get(actorRecordKey);
      const targetRecord = records.get(targetRecordKey);

      const paymentMode = String(segment.combatAction?.paymentMode || 'standard');
      const actorState = workingStates.get(String(submitted.actorId));
      const targetState = workingStates.get(String(submitted.targetId));
      const actorInventory = currentCombatInventory(actorRecord, actorPersistence, actorState, workingInventories);
      const targetInventoryBefore = currentCombatInventory(targetRecord, targetPersistence, targetState, workingInventories);
      const equippedCharacter = makeCharacterWithCombatState({ ...actorRecord, inventory: actorInventory }, actorPersistence, submitted.actorId, actorState);
      const prepared = prepareCombatEquipment(equippedCharacter, primary ? segment.combatAction?.loadout : null, { free: !actorsWithPosts.has(String(submitted.actorId)),torchScene:entryId });
      if (prepared.preparation?.error) fail('failed-precondition', prepared.preparation.error);
      const actionId = String(segment.combatAction?.profileActionId || submitted.profileActionId || '');
      const actorBase = resolveCombatProfile(prepared.character, {
        fieldActive: !!field && !!encounter,
        torchScene:entryId,
        definitions: itemDefinitions,
        actionId,
        segmentKind: getEffectiveCombatSegmentKind(segment),
        paymentMode,
        hostileOpponentCount,
        weaponGrip: String(segment.combatAction?.weaponGrip || '') === 'two-handed' ? 'two-handed' : 'one-handed',
        spellChoice:segment.combatAction?.spellChoice,
        castLevel: Math.max(0, Math.min(10, Number(segment.combatAction?.castLevel) || 0))
      });
      if (actionId && actorBase.profileActionId !== actionId) {
        fail('failed-precondition', 'Die gewählte Kampfhandlung ist im aktuellen Bogen nicht mehr verfügbar. Bitte wähle sie erneut.');
      }
      const targetCharacter = makeCharacterWithCombatState({ ...targetRecord, inventory: targetInventoryBefore }, targetPersistence, submitted.targetId, targetState);
      const targetBase = resolveCombatProfile(targetCharacter, { definitions: itemDefinitions });
      const actorResources = getEffectiveCommentResources(actorBase.resources, actorState?.resources, recoveryDayKey);
      const actor = reserveCombatEquipment(applyStoredState(actorBase, {
        ...(actorState || {}),
        ...(prepared.preparation?.after ? { supportEquipment: prepared.preparation.after } : {}),
        resources: actorResources
      }), prepared.preparation);
      if (actor.equipmentPreparation?.error) fail('failed-precondition', actor.equipmentPreparation.error);
      const target = applyStoredState(targetBase, targetState);
      const targetIds = entries.filter(e => e.index === index).map(e => e.submitted.targetId);
      try { checkSpellFacts(actor.selectedAction,segment.combatAction?.spellFactFor,target,actor,targetIds); }
      catch (error) { fail('failed-precondition',error.message); }
      if (primary && hasCreatureTurnEnd(actor)) {
        if (actionId === CREATURE_TURN_END_ID) {
          if (phaseClock.deferConditionTime) fail('failed-precondition', 'Trollblut wird beim nächsten manuellen Phasenwechsel ausgewertet.');
          const actedLater = metadata.commentSegments.slice(index + 1).some(next =>
            String(next.sceneActorId || next.actorId || next.characterId || metadata.characterId || '') === String(submitted.actorId));
          if (actedLater || creatureEndResolved.has(submitted.actorId)) fail('failed-precondition', 'Trollblut wird einmal am Ende des eigenen Beitrags ausgewertet.');
          creatureEndResolved.add(submitted.actorId);
        } else if (!phaseClock.deferConditionTime) creatureEndRequired.add(submitted.actorId);
      }
      const maximumTargets = combatTargetLimit(actor.selectedAction);
      if (targetCount > maximumTargets) {
        fail('failed-precondition', `${actor.selectedAction?.name || 'Diese Technik'} erlaubt höchstens ${maximumTargets} Ziele.`);
      }
      const selectedRuleDescriptors = ruleSelectionDescriptors({ segment });
      const rulesBySource = Map.groupBy(selectedRuleDescriptors, descriptor => descriptor.actorId);
      const ruleSources = Array.from(rulesBySource.values(), selections => {
        const descriptor = selections[0];
        if (selections.some(selection => selection.persistence.kind !== descriptor.persistence.kind
          || selection.persistence.recordId !== descriptor.persistence.recordId)) {
          fail('invalid-argument', 'Die ausgewählten Reaktionen derselben Figur müssen aus derselben Figurenakte stammen.');
        }
        const recordKey = `${descriptor.persistence.kind}:${descriptor.persistence.recordId}`;
        const record = records.get(recordKey);
        if (!record) fail('not-found', 'Eine ausgew\u00e4hlte Reaktionsquelle wurde nicht gefunden.');
        const sourceState = workingStates.get(String(descriptor.actorId));
        const inventory = currentCombatInventory(record, descriptor.persistence, sourceState, workingInventories);
        const source = makeCharacterWithCombatState({ ...record, inventory }, descriptor.persistence, descriptor.actorId, sourceState);
        const sourceBase = resolveCombatProfile(source, { definitions: itemDefinitions });
        const sourceResources = getEffectiveCommentResources(sourceBase.resources, sourceState?.resources, recoveryDayKey);
        const sourceProfile = applyStoredState(sourceBase, {
          ...(sourceState || {}),
          resources: sourceResources
        });
        return {
          actorId: descriptor.actorId,
          actorName: sourceProfile.name,
          profile: sourceProfile,
          sourceRole: String(descriptor.actorId) === String(submitted.actorId)
            ? 'actor'
            : (String(descriptor.actorId) === String(submitted.targetId) ? 'target' : 'support'),
          relationToActor: String(descriptor.actorId) === String(submitted.actorId)
            ? 'self'
            : relationshipForActors(record, actorRecord, descriptor.actorId, submitted.actorId, sceneActorTeams),
          relationToTarget: String(descriptor.actorId) === String(submitted.targetId)
            ? 'self'
            : relationshipForActors(record, targetRecord, descriptor.actorId, submitted.targetId, sceneActorTeams),
          passiveRulesAllowed: [String(submitted.actorId), String(submitted.targetId)].includes(String(descriptor.actorId)),
          selectedRuleIds: selections.map(selection => selection.ruleId),
          ruleSelections: selections,
          persistence: descriptor.persistence
        };
      });
      const service = new CombatResolutionService(new ProvidedDiceAdapter(submitted));
      const spatial = field?.roll(actor, target, segment, ruleSources, targetIds);
      const distanceMeters = spatial ? spatial.distance : normalizeCombatDistance(segment.combatDistanceMeters);
      const resolution = await service.resolveAttack({
        actor: spatial?.actor ?? actor,
        target: spatial?.target ?? target,
        projectResponse: spatial?.projectResponse,
        description: String(segment.text || submitted.originalDescription || ''),
        rollMode: String(segment.combatAction?.rollMode || submitted.attack?.rollMode || 'normal')
      }, {
        encounter,
        relationship: relationshipForActors(actorRecord, targetRecord, submitted.actorId, submitted.targetId, sceneActorTeams),
        distanceMeters,
        ruleSources: spatial?.sources ?? ruleSources,
        rulePeriods,
        usedRuleFrequencyKeys,
        sceneId: entryId,
        sceneClockSeconds,
        startedAction: primary ? null : startedAreaActions.get(index),
        skipResourceCosts: !primary,
        skipAmmunition: !primary,
        skipSelfEffects: !primary,
        skipChanneling: !primary
      });
      resolution.multiTargetIndex = targetIndex;
      resolution.multiTargetCount = targetCount;
      validateResult(resolution,actor,target,index+':'+targetIndex);
      if (primary) startedAreaActions.set(index, resolution);

      const abilityUse = resolution.actionType === 'channeling' || !primary
        ? { changed: false, abilities: actor.abilities, beforeAbilities: actor.abilities, use: null }
        : consumeAbilityUse(actor.abilities, resolution, recoveryDayKey);
      if (abilityUse.use) {
        resolution.abilityUse = abilityUse.use;
        resolution.actorAbilitySnapshot = {
          before: abilityUse.beforeAbilities.map(ability => ({ ...ability })),
          after: abilityUse.abilities.map(ability => ({ ...ability })),
          change: abilityUse.use
        };
      }

      const targetInventory = getResolutionTargetInventoryState(resolution);
      const targetNext = getResolutionHitPointState(resolution);
      const targetConditions = getResolutionTargetConditionState(resolution);
      const targetResources = getResolutionTargetResourceState(resolution);
      const targetConcentration = getResolutionTargetConcentrationState(resolution);
      const targetChanneling = getResolutionTargetChannelingState(resolution);
      const actorNextResources = getResolutionActorResourceState(resolution);
      const actorNextInventory = getResolutionActorInventoryState(resolution);
      const actorNextHitPoints = getResolutionActorHitPointState(resolution);
      const actorNextConditions = getResolutionActorConditionState(resolution);
      const actorNextEquippedWeaponId = getResolutionActorEquippedWeaponState(resolution);
      const actorChanneling = getResolutionActorChannelingState(resolution);
      const actorConcentration = getResolutionActorConcentrationState(resolution);
      if (targetInventory || targetNext || targetConditions || targetResources || targetConcentration !== undefined || targetChanneling !== undefined) workingStates.set(String(submitted.targetId), {
        ...(targetState || {}),
        ...(targetNext || {}),
        ...(targetInventory ? { inventory: targetInventory } : {}),
        ...(targetConditions ? { temporaryConditions: targetConditions } : {}),
        ...(targetResources ? { resources: targetResources } : {}),
        ...(targetConcentration !== undefined ? { concentration: targetConcentration } : {}),
        ...(targetChanneling !== undefined ? { channeling: targetChanneling } : {})
      });
      if (actorNextResources || actorNextInventory || actorNextHitPoints || actorNextConditions || actorNextEquippedWeaponId || abilityUse.changed || actorChanneling !== undefined || actorConcentration !== undefined) workingStates.set(String(submitted.actorId), {
        ...(workingStates.get(String(submitted.actorId)) || actorState || {}),
        ...(actorNextResources ? { resources: actorNextResources } : {}),
        ...(actorNextInventory ? { inventory: actorNextInventory } : {}),
        ...(actorNextHitPoints || {}),
        ...(actorNextConditions ? { temporaryConditions: actorNextConditions } : {}),
        ...getResolutionActorLoadoutState(resolution),
        ...(abilityUse.changed ? { abilities: abilityUse.abilities } : {}),
        ...(actorChanneling !== undefined ? { channeling: actorChanneling } : {}),
        ...(actorConcentration !== undefined ? { concentration: actorConcentration } : {})
      });

      applyDismountSnapshots(workingStates, resolution, actorsWithPosts);
      for (const event of resolution.sceneItemEvents || []) applySceneItemEvent(sceneItems, event);
      if (resolution.sceneItemEvents?.length) applyDroppedWeaponsToStates(workingStates, sceneItems);
      reconcileConcentrationConditions(workingStates);
      const ruleAbilitySnapshots = consumeCombatRuleAbilityUses(resolution.ruleApplications, ruleSources, {
        dayKey: recoveryDayKey, states: workingStates, perTrigger: true, onError: message => fail('failed-precondition', message)
      });
      for (const snapshot of ruleAbilitySnapshots) {
        const sourceId = snapshot.sourceActorId;
        const source = ruleSources.find(item => String(item.actorId) === sourceId);
        const currentState = workingStates.get(sourceId) || {};
        workingStates.set(sourceId, { ...currentState, abilities: snapshot.after });
        if (source.persistence?.persistent) {
          const recordKey = `${source.persistence.kind}:${source.persistence.recordId}`;
          const sourceRecord = records.get(recordKey);
          const existing = persistentUpdates.get(recordKey) || { entry: uniqueRecords.get(recordKey), record: sourceRecord };
          existing.abilities = snapshot.after;
          persistentUpdates.set(recordKey, existing);
        }
      }
      if (ruleAbilitySnapshots.length) resolution.ruleAbilitySnapshots = ruleAbilitySnapshots;

      (Array.isArray(resolution.ruleResourceSnapshots) ? resolution.ruleResourceSnapshots : []).forEach(snapshot => {
        const sourceId = String(snapshot.sourceActorId || '');
        const source = ruleSources.find(item => String(item.actorId) === sourceId);
        if (!source) fail('failed-precondition', 'Die Ressourcenquelle einer Reaktion fehlt.');
        const currentState = workingStates.get(sourceId) || {};
        workingStates.set(sourceId, { ...currentState, resources: snapshot.after });
        if (source.persistence?.persistent) {
          const recordKey = `${source.persistence.kind}:${source.persistence.recordId}`;
          const sourceRecord = records.get(recordKey);
          const existing = persistentUpdates.get(recordKey) || { entry: uniqueRecords.get(recordKey), record: sourceRecord };
          existing.resources = getPersistentCombatResources(source.profile.resources, snapshot.after);
          persistentUpdates.set(recordKey, existing);
        }
      });

      const segmentResolutions = combatResolutionsBySegment.get(index) || [];
      segmentResolutions.push(resolution);
      combatResolutionsBySegment.set(index, segmentResolutions);
      enhancedSegments[index] = {
        ...enhancedSegments[index],
        combatResolution: segmentResolutions[0],
        ...(targetCount > 1 ? { combatResolutions: segmentResolutions } : {})
      };

      if (targetPersistence.persistent) {
        const existing = persistentUpdates.get(targetRecordKey) || { entry: uniqueRecords.get(targetRecordKey), record: targetRecord };
        existing.hitPoints = targetNext;
        if (targetInventory) { existing.inventory = targetInventory; workingInventories.set(targetRecordKey, targetInventory); }
        if (targetResources) existing.resources = getPersistentCombatResources(targetBase.resources,
          workingStates.get(String(submitted.targetId))?.resources || targetResources);
        persistentUpdates.set(targetRecordKey, existing);
      }
      if (actorPersistence.persistent) {
        const existing = persistentUpdates.get(actorRecordKey) || { entry: uniqueRecords.get(actorRecordKey), record: actorRecord };
        const actorFinalResources = workingStates.get(String(submitted.actorId))?.resources || actorNextResources || actorBase.resources;
        existing.resources = getPersistentCombatResources(actorBase.resources, actorFinalResources);
        if (abilityUse.changed) existing.abilities = workingStates.get(String(submitted.actorId)).abilities;
        if (actorNextInventory) { existing.inventory = actorNextInventory; workingInventories.set(actorRecordKey, actorNextInventory); }
        if (actorNextHitPoints) existing.hitPoints = actorNextHitPoints;
        persistentUpdates.set(actorRecordKey, existing);
      }
      field?.hit(spatial.info,actor.selectedAction,resolution,segment,targetIndex+1===targetCount,reactionContext);
    }

    while (nextPrecedingEntry < precedingEntries.length) await resolvePreceding(precedingEntries[nextPrecedingEntry++]);
    for (const actorId of creatureEndRequired) {
      if (!creatureEndResolved.has(actorId) && workingStates.get(String(actorId))?.current !== 0) {
        fail('failed-precondition', 'Die Auswertung von Trollblut am Beitragsende fehlt. Bitte lade die Seite neu.');
      }
    }
    if (field) await advanceToSegment(metadata.commentSegments.length);
    const fieldSnapshot = field?.finish(enhancedSegments);
    enhancedSegments = contribution.finish(enhancedSegments, fieldSnapshot?.battlefieldMoves);
    deferredSegmentIndexes = contribution.draftIndexes();
    const inventoryOperations = enhancedSegments.filter(segment => segment.inventoryUse).length;
    const commitUniqueMoves = await prepareUniqueItemClaims(database, transaction, uniqueItemMoves, { actorUid: request.auth.uid });
    criticalLifecycle = lifecycle.finish({ ...metadata, commentSegments: enhancedSegments, ...fieldSnapshot,
      serverValidatedMechanics:true, combatTransaction:{validatedBy:'commitCombatComment'} });
    persistSkillChallengeClaims(transaction, skillClaimWrites);
    commitUniqueMoves();
    const mechanicalUndo = {};
    profileUpdates = [...persistentUpdates.values()].map(update => {
      const values = { updatedAt: new Date(nowClient).toISOString() };
      const before = {};
      if (update.hitPoints) {
        before.hitPoints = update.record?.combatProfile?.hitPoints || null;
        values['combatProfile.hitPoints.current'] = update.hitPoints.current;
        values['combatProfile.hitPoints.temporary'] = update.hitPoints.temporary;
      }
      if (update.resources) {
        before.resources = update.record?.combatProfile?.resources || null;
        values['combatProfile.resources'] = update.resources;
      }
      if (update.abilities) {
        before.abilities = update.record?.combatProfile?.abilities || null;
        values['combatProfile.abilities'] = update.abilities;
      }
      if (update.inventory) {
        before.inventory = rawRecords.get(update.entry.key)?.inventory || null;
        values.inventory = update.inventory;
      }
      if (update.equipment) {
        const originalProfile = rawRecords.get(update.entry.key)?.combatProfile || update.record?.combatProfile;
        for (const collection of ['weapons', 'armorItems']) {
          if (isDeepStrictEqual(originalProfile?.[collection], update.equipment[collection])) continue;
          before[collection] = originalProfile?.[collection] || [];
          values[`combatProfile.${collection}`] = update.equipment[collection] || [];
        }
      }
      values['combatProfile.lastMechanicalCommentId'] = commentRef.id;
      mechanicalUndo[update.entry.key] = {
        kind: update.entry.kind,
        recordId: update.entry.recordId,
        before,
        ...(update.inventory ? { afterInventoryFingerprint: undoInventoryFingerprint(update.inventory) } : {}),
        previousMechanicalCommentId: update.record?.combatProfile?.lastMechanicalCommentId || null
      };
      const committed = withProtectedRecordRevisions(
        update.record || {},
        values,
        update.inventory ? ['combatProfile', 'inventory'] : ['combatProfile'],
        nowClient
      );
      transaction.update(update.entry.ref, committed);
      return {
        kind: update.entry.kind,
        recordId: update.entry.recordId,
        combatProfileRevision: committed['combatProfile.revision'],
        hitPoints: update.hitPoints || null,
        resources: update.resources || null,
        abilities: update.abilities || null,
        inventory: committed.inventory || null,
        equipment: update.equipment ? { weapons: update.equipment.weapons || [], armorItems: update.equipment.armorItems || [] } : null
      };
    });

    responseSegments = enhancedSegments;
    const storedSegments = compactMechanicalSegmentsForStorage(enhancedSegments);
    const resolutions = storedSegments.flatMap(segment => Array.isArray(segment?.combatResolutions)
      ? segment.combatResolutions
      : [segment?.combatResolution]).filter(Boolean);
    committedComment = {
      entryId,
      charName: cleanText(payload.charName, 160),
      charTitle: cleanText(payload.charTitle, 160),
      portrait: cleanText(payload.portrait, 2000) || null,
      text: deferredSegmentIndexes.length ? storedSegments.map(s => s.text).join('\n\n').trim() : text,
      deleteCodeHash: cleanText(payload.deleteCodeHash, 128),
      deleteCodeVersion: 1,
      narrator: payload.narrator === true,
      characterId: cleanText(metadata.characterId, 160),
      actorType: cleanText(metadata.actorType, 40),
      creatureId: cleanText(metadata.creatureId, 160),
      emoteIndex: Number.isInteger(metadata.emoteIndex) ? metadata.emoteIndex : null,
      imageSetId: cleanText(metadata.imageSetId, 48),
      avatarKind: cleanText(metadata.avatarKind, 40),
      commentMode: cleanText(metadata.commentMode, 40),
      commentKind: cleanText(metadata.commentKind, 80),
      commentSegments: storedSegments,
      ...fieldSnapshot,
      sceneStartDateAleria: normalizeCommentSceneStartDate(metadata.sceneStartDateAleria),
      combatAction: resolutions.length === 1 ? storedSegments.find(segment => segment?.combatAction)?.combatAction || null : null,
      combatResolution: resolutions.length === 1 ? resolutions[0] : null,
      combatRecoveryDayKey: recoveryDayKey,
      combatTransaction: {
        schemaVersion: 2,
        transactionId: commentRef.id,
        committedAtClient: nowClient,
        atomicProfileUpdates: persistentUpdates.size,
        validatedBy: 'commitCombatComment'
      },
      mechanicalUndo: Object.keys(mechanicalUndo).length ? mechanicalUndo : null,
      ...(commitUniqueMoves.undo.length ? { itemClaimUndo: commitUniqueMoves.undo } : {}),
      ...(inventoryOperations ? {
        inventoryTransaction: {
          schemaVersion: 2,
          transactionId: commentRef.id,
          operations: inventoryOperations,
          validatedBy: 'commitCombatComment'
        }
      } : {}),
      serverValidatedMechanics: true,
      ...(criticalLifecycle.length ? { criticalLifecycle } : {}),
      createdBy: request.auth.uid,
      createdByRole: String(request.auth.token?.aleriaRole || 'player'),
      orderKey: nextMechanicalCommentOrderKey(allHistory, metadata.orderKey, nowClient),
      createdAtClient: nowClient,
      activityAtClient: nowClient,
      activityAt: FieldValue.serverTimestamp(),
      schemaVersion: 3,
      ts: FieldValue.serverTimestamp()
    };
    transaction.create(commentRef, committedComment);
    if (requestReceiptRef) transaction.create(requestReceiptRef, { actorUid: request.auth.uid, fingerprint: requestFingerprint, operationId,
      ...(deferredSegmentIndexes.length ? { deferredSegmentIndexes } : {}),
      commentId: commentRef.id, entryId, at: new Date(nowClient).toISOString() });
  });

  return {
    id: commentRef.id,
    profileUpdates,
    mechanics: {
      ...(deferredSegmentIndexes.length ? { deferredSegmentIndexes } : {}),
      ...(committedComment.battlefieldMoves ? {battlefieldMoves:committedComment.battlefieldMoves} : {}),
      ...(criticalLifecycle.length ? { criticalLifecycle } : {}),
      commentSegments: responseSegments,
      combatResolution: responseSegments.map(segment => segment?.combatResolution).filter(Boolean).length === 1
        ? responseSegments.find(segment => segment?.combatResolution)?.combatResolution || null
        : null
    }
  };
}

export const commitCombatComment = onCall({ region: 'europe-west1', maxInstances: 20, concurrency: 20,
  enforceAppCheck: false, timeoutSeconds: 30 }, request => commitCombatCommentOperation(request));

export const combatCommentInternals = Object.freeze({ consumeAbilityUse, getEffectiveCommentResources, combatSegments, ruleSelectionDescriptors });
