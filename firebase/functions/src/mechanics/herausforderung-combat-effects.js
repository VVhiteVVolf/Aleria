import { HttpsError } from 'firebase-functions/v2/https';
import { getActiveCombatEncounter, deriveCombatEncounterState } from '../generated/combat/combat-encounter-model.js';
import { resolveCombatProfile } from '../generated/combat/combat-profile-resolver.js';
import { overlayCombatHitPointState } from '../generated/combat/combat-state-model.js';
import { getPersistentCombatResources, recoverDailyCombatResources } from '../generated/combat/combat-action-economy.js';
import { reconcileConcentrationConditions } from '../generated/combat/combat-condition-lifecycle.js';
import { applyChallengeCombatBenefits, applyChallengeCombatSnapshots } from '../generated/herausforderung/herausforderung-combat-effects.js';
import { getChallengeCombatParticipants, challengeCombatTargetIds, getChallengeCombatBindingError, challengeRequiresCombat } from '../generated/herausforderung/herausforderung-combat-context.js';
import { isTrustedMechanicalComment, sortSceneHistory } from './trusted-scene-history.js';
import { ProvidedDiceAdapter } from './provided-dice-adapter.js';
import { ServerCombatDiceAdapter } from './server-combat-dice.js';
import { resolveChallengeWeaponManeuver } from '../generated/herausforderung/herausforderung-weapon-maneuver.js';
import { weaponResponseOn } from '../generated/battlefield/field-actions.js';
import { challengeWeaponManeuverActorIds } from '../generated/herausforderung/herausforderung-weapon-maneuver-model.js';
import { deriveSceneItems } from '../generated/scene-items/scene-items-model.js';
import { withEquippedCombatWeapon } from '../generated/combat/combat-equipment-state.js';
import { randomInt } from 'node:crypto';

export async function bindHerausforderungCombatContext(database, transaction, event, entryId, { encounterId = '' } = {}) {
  if (event.audience.mode === 'selected') for (const actorId of event.audience.actorIds) {
    if (actorId.includes('/')) throw new HttpsError('invalid-argument', 'Eine Figuren-ID ist ungültig.');
    const character = await transaction.get(database.collection('characters').doc(actorId));
    if (!character.exists) {
      const creature = await transaction.get(database.collection('creatures').doc(actorId));
      if (!creature.exists) throw new HttpsError('invalid-argument', 'Eine Figur der Zielgruppe ist nicht verfügbar.');
    }
  }
  const targetIds = [...new Set(event.approaches.flatMap(challengeCombatTargetIds))];
  const requiresCombat = event.combatBound || challengeRequiresCombat(event.approaches);
  event.combatContext = { encounterId: '' };
  if (!requiresCombat) return;
  const snapshot = await transaction.get(database.collection('comments').where('entryId', '==', entryId));
  const history = sortSceneHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))).filter(isTrustedMechanicalComment);
  const encounter = encounterId ? deriveCombatEncounterState(history).get(encounterId) : getActiveCombatEncounter(history);
  if (!encounter) throw new HttpsError('failed-precondition', 'Für diese Herausforderung ist ein aktiver Kampf erforderlich.');
  const participants = encounterId ? [...encounter.participants.values()] : getChallengeCombatParticipants(encounter);
  if (targetIds.some(id => !participants.some(participant => participant.actorId === id))) throw new HttpsError('invalid-argument', 'Kampfwirkungen dürfen nur aktive Teilnehmer dieses Kampfes treffen.');
  event.combatBound = true;
  event.combatContext = { encounterId: encounter.encounterId };
}

export function challengeCombatDescriptors(challenge, encounter) {
  return challengeCombatTargetIds(challenge).map(actorId => {
    const participant = getChallengeCombatParticipants(encounter).find(participant => participant.actorId === actorId);
    if (!participant) throw new HttpsError('failed-precondition', 'Ein Empfänger ist nicht mehr im aktiven Kampf.');
    return { role: 'challenge-effect', actorId, persistence: participant.persistence };
  });
}

export async function stageHerausforderungCombatBenefits({ challenge, actorId, benefits, identity, encounter, submitted, descriptors, battlefield,
  records, recordEntries, workingStates, persistentUpdates, workingInventories, recoveryDayKey, history = [], rulePeriods = {}, usedRuleFrequencyKeys = new Set(), usedConsequenceKeys = new Set(), maneuverDice, itemDefinitions }) {
  const error = getChallengeCombatBindingError(challenge, encounter, actorId);
  if (error) throw new HttpsError('failed-precondition', error);
  const recipients = new Map();
  for (const id of new Set([actorId, ...[...(benefits.effects || []), ...(benefits.combatEffects || [])].flatMap(effect => [effect.targetActorId, ...challengeWeaponManeuverActorIds(effect)]).filter(Boolean)])) {
    const descriptor = descriptors.find(descriptor => descriptor.actorId === id);
    if (!descriptor) throw new HttpsError('failed-precondition', 'Die Profilquelle einer Kampfwirkung fehlt.');
    const key = `${descriptor.persistence.kind}:${descriptor.persistence.recordId}`;
    const record = records.get(key);
    const state = workingStates.get(id) || {};
    const inventory = (descriptor.persistence.persistent ? workingInventories?.get(key) : state.inventory) || record.inventory;
    const actor = withEquippedCombatWeapon({ ...record, inventory, id, entityType: descriptor.persistence.kind },
      state.equippedWeaponId, state.offHandWeaponId, state.supportEquipment);
    const profile = overlayCombatHitPointState(resolveCombatProfile(actor, { definitions: itemDefinitions }), { ...state, inventory });
    profile.resources = recoverDailyCombatResources(profile.resources, recoveryDayKey);
    recipients.set(id, { profile, state: { ...state, resources: profile.resources }, descriptor, key, record });
  }
  let combat;
  const sceneItems = deriveSceneItems(history);
  const serverDice = maneuverDice || new ServerCombatDiceAdapter();
  try {
    combat = await applyChallengeCombatBenefits({ actorId, benefits, recipients, identity, encounterId: encounter?.encounterId || '',
      dice: new ProvidedDiceAdapter({ effectResults: submitted.herausforderungCombatResults || [], secondarySaves: submitted.herausforderungCombatSaves || [] }),
      resolveWeaponManeuver: (effect, getContext) => resolveChallengeWeaponManeuver({ effect, getContext, sceneItems, dice: serverDice,
        projectResponse: weaponResponseOn(battlefield, workingStates),
        encounter, periods: rulePeriods, usedKeys: usedRuleFrequencyKeys, usedConsequenceKeys,
        rollCritical: () => serverDice.rollDie ? serverDice.rollDie(20) : randomInt(1, 21), identity }) });
  } catch (error) { throw error instanceof HttpsError ? error : new HttpsError('failed-precondition', error.message); }
  applyChallengeCombatSnapshots(workingStates, combat.snapshots);
  reconcileConcentrationConditions(workingStates);
  for (const snapshot of combat.snapshots) {
    const recipient = recipients.get(snapshot.actorId);
    if (!recipient.descriptor.persistence.persistent) continue;
    const update = persistentUpdates.get(recipient.key) || { entry: recordEntries.find(entry => entry.key === recipient.key), record: recipient.record };
    const hp = value => JSON.stringify([value.current, value.maximum, value.temporary]);
    if (hp(snapshot.before) !== hp(snapshot.after)) update.hitPoints = { current: snapshot.after.current, maximum: snapshot.after.maximum, temporary: snapshot.after.temporary };
    if (JSON.stringify(snapshot.before.resources) !== JSON.stringify(snapshot.after.resources)) update.resources = getPersistentCombatResources(recipient.profile.resources, snapshot.after.resources);
    if (JSON.stringify(snapshot.before.inventory) !== JSON.stringify(snapshot.after.inventory) && snapshot.after.inventory) {
      update.inventory = snapshot.after.inventory;
      workingInventories?.set(recipient.key, update.inventory);
    }
    if (update.hitPoints || update.resources || update.inventory) persistentUpdates.set(recipient.key, update);
  }
  return combat;
}
