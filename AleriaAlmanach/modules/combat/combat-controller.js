import { syncRiders } from '../battlefield/field-metric.js';
import { checkSpellFacts, factTargets } from './combat-spell-delivery.js';
import { disengageReceipt } from '../battlefield/field-opportunity.js';
import { areaPolicy, checkAreaSelection } from '../battlefield/field-targets.js';
import { visibleSelection } from '../battlefield/field-area-receipt.js';
import { renderFieldMove, visibleFieldResults } from '../battlefield/field-board.js';
import { fieldTargetChoices, mountFieldComposer, previewRoll } from '../battlefield/field-composer.js';
import { fieldFromHistory, fieldActor } from '../battlefield/field-state.js';
import { beginFieldTurn, draftFieldAction } from '../battlefield/field-turn.js';
import { BASE_ACTION } from './combat-base-actions.js';
import { fieldRoll } from '../battlefield/field-actions.js';
import { checkDraftPickup } from '../battlefield/field-pickup.js';
import { finishAction } from '../battlefield/field-surfaces.js';
import { getCommentActorIds } from './combat-condition-duration.js';
import { normalizeCombatDistance } from './combat-rule-distance.js';
import { getCombatSupportAuraOptions } from './combat-support-aura.js';
import { withClassPassivePeriods } from '../classes/combat-passives/class-passive-periods.js';
import { getClassPassiveSupportOption } from '../classes/combat-passives/class-passive-rules.js';
import { bindCombatTooltips } from './ui/combat-tooltips.js?v=20261015-skill-challenges-v2';
import { beginCombatContribution, conditionsAtContributionStart } from './combat-contribution-start.js';
import { getLatestCombatPhase, getCombatPhaseClock } from '../combat-phase-counter/combat-phase-model.js';
import { applySkillRuntimeSnapshots } from '../skill-checks/skill-runtime-state.js';
import { collectChallengeGrantKeys } from '../herausforderung/herausforderung-combat-preview.js?v=20261015-graded-challenges-v1';
import { TORCH } from './combat-torch-inventory.js';
import { previewTorchInventory } from './combat-torch-resolution.js';
import { prepareCombatEquipment, reserveCombatEquipment } from './combat-equipment-preparation.js?v=20260928-equipment-art-v4';
import { beginCriticalContribution } from '../combat-critical/combat-critical-lifecycle.js';
import { applyPeriodicConditionDamage } from './combat-condition-periodic.js';
import { estimateCombatHitChance } from './combat-action-estimates.js?v=20260928-equipment-art-v4';
import { getActorsWithCombatPosts, normalizeCombatLoadout, isPairedCombatWeapon, canUseCombatOffHand } from './combat-weapon-loadout.js';
import { applyDismountSnapshots, canCarryCombatShield } from './combat-support-equipment.js';
import { combatRulePhaseLabels } from './ui/combat-rule-presentation.js';
import { CombatDiceAdapter } from './combat-dice-adapter.js?v=20260905-party-combat-v1';
import { hasEscapeChoice, getCommentCreatureEscapePreviews, mountCommentConditionTracker, releaseCommentConditionTracker } from '../comments/comments-condition-tracker.js?v=20261121-encounter-cards-v1';
import { hasCreatureContribution, withCreatureContribution } from './combat-creature-contribution.js';
import { CREATURE_TURN_END_ID, getEscapeActionId, getHeldCondition, rollCreatureEscape } from './combat-creature-actions.js';
import { COMBAT_WAIT_ACTION } from './combat-wait-action.js';
import { reconcileConcentrationConditions } from './combat-condition-lifecycle.js';
import { prioritizeCombatTargets } from './ui/combat-target-picker.js?v=20261215-handbuch-v2';
import { narrateCombatResolution } from './combat-narration-service.js?v=20260806-agency-v1';
import {
  CombatProfileResolver,
  getCombatActorValidationMessage
} from './combat-profile-resolver.js?v=20260928-equipment-art-v4';
import { CombatResolutionService, getCombatRollContext } from './combat-resolution-service.js?v=20261015-graded-challenges-v1';
import {
  applyCombatResourceCosts,
  deriveCombatStateFromComments,
  getResolutionActorChannelingState,
  getResolutionActorConcentrationState,
  getResolutionActorConditionState,
  getResolutionActorEquippedWeaponState,
  getResolutionActorLoadoutState,
  getResolutionActorHitPointState,
  getResolutionActorInventoryState,
  getResolutionTargetInventoryState,
  getResolutionActorResourceState,
  getResolutionHitPointState,
  getResolutionTargetConditionState,
  getResolutionTargetChannelingState,
  getResolutionTargetConcentrationState,
  getResolutionTargetResourceState,
  overlayCombatHitPointState
} from './combat-state-model.js?v=20261014-herausforderung-combat-v1';
import {
  DEFAULT_MELEE_WEAPON, getReservedEquipmentSwitchWeaponId,
  withEquippedCombatWeapon
} from './combat-equipment-state.js?v=20260905-combat-weapon-slots-v1';
import {
  canUseAuraPayment,
  canUseManaSubstitutePayment,
  getActionPaymentCosts,
  recoverDailyCombatResources,
  resetCommentScopedResources
} from './combat-action-economy.js?v=20260905-resource-balance-v2';
import { applyCombatAbilityUse, getCombatAbilityAtDay } from './combat-ability-uses.js?v=20260803-action-economy-v1';
import { consumeCombatRuleAbilityUses } from './combat-rule-consumption.js?v=20260928-equipment-art-v4';
import { getSceneRecoveryDayKey } from '../scene-time/scene-recovery-day.js';
import { previewZornkappeSegment } from '../inventory-use/zornkappe-effects.js';
import { previewSubstanceItem } from '../character-health/substance-preview.js';
import { advanceTimedCombatState } from './combat-scene-effects.js';
import { getSceneConditionClock, sceneClockBeforeSegment } from '../scene-time/scene-condition-clock.js';
import { deriveSceneItems, applySceneItemEvent, applyDroppedWeaponsToStates } from '../scene-items/scene-items-model.js';
import { applySceneItemInteraction } from '../scene-items/scene-item-interaction.js?v=20260928-equipment-art-v4';
import {
  ensureCombatResolutionDialog,
  mountCombatComposer,
  renderCombatEvaluation,
  setCombatResolutionStatus
} from './ui/combat-ui.js?v=20261218-oekonomie-v1';
import { filterCombatTargets } from './ui/combat-composer-view-state.js?v=20261218-oekonomie-v1';
import {
  collectCombatTriggerRules,
  deriveCombatRuleFrequencyKeys
} from './combat-trigger-rules.js?v=20260928-equipment-art-v4';
import { countActiveHostileOpponents, getCombatEncounterPartyMap, getActiveCombatPartyMap, getActiveCombatEncounter } from './combat-encounter-model.js?v=20260928-equipment-art-v4';
import { getEncounterActionValidationError } from './combat-encounter-lifecycle.js';
import { getCombatSegmentMode, isCombatSegment, getEffectiveCombatSegmentKind } from './combat-segment-model.js';
import { createCombatProfileCache } from './combat-profile-cache.js';
import { getCombatPreviewActorIds, createCombatTargetSummary } from './combat-composer-roster.js?v=20260928-equipment-art-v4';
import { combatTargetLimit, actionAllowsSelfTarget, getCombatTargetSelection, isSelfTargetAction } from './combat-action-targeting.js';
import { getSceneCombatDocumentation } from '../combat-status/combat-scene-documentation.js';
import { getCombatConditionGroups } from '../combat-status/combat-status-model.js';
import { projectCombatEquipmentFromInventory } from '../character-equipment/character-equipment-sync.js';
import { projectSceneCreatureActors, resolveSceneCreatureSource } from '../creatures/creature-scene-source.js';
import { loadInventoryItemVersions } from '../item-definitions/item-definition-client.js';

const profileResolver = new CombatProfileResolver();
const resolutionService = new CombatResolutionService(new CombatDiceAdapter());
const resolvedCombatProfileCache = createCombatProfileCache();
let resolvedCombatTargetCache = new WeakMap();
let latestComposerContext = null;

function getProfileCacheOwner(character = {}) {
  return character;
}

function getProfileOptionCacheKey(options = {}) {
  return [
    options.actionId || '',
    options.segmentKind || '',
    options.paymentMode || 'standard',
    options.weaponGrip || 'one-handed',
    options.castLevel || 0, options.spellChoice || '',
    options.hostileOpponentCount ?? '', options.torchScene, options.fieldActive,
    options.includeAiSnapshot !== false
  ].join('|');
}

function resolveCachedCombatProfile(character, options = {}) {
  const owner = getProfileCacheOwner(character);
  if (!owner || typeof owner !== 'object') return profileResolver.resolve(character, options);
  const key = getProfileOptionCacheKey(options);
  return resolvedCombatProfileCache.get(owner, key, () => profileResolver.resolve(character, options));
}

function resolveCachedCombatTarget(character) {
  const owner = getProfileCacheOwner(character);
  if (!owner || typeof owner !== 'object') return profileResolver.resolveTarget(character);
  if (!resolvedCombatTargetCache.has(owner)) {
    resolvedCombatTargetCache.set(owner, profileResolver.resolveTarget(character));
  }
  return resolvedCombatTargetCache.get(owner);
}

function hasStoredCombatRules(character = {}) {
  const profile = character.combatProfile;
  return !!profile && typeof profile === 'object' && Object.keys(profile).length > 0;
}
function getCharacters() {
  if (typeof globalThis.getAvailableCommentCharacters !== 'function') return [];
  try {
    return globalThis.getAvailableCommentCharacters();
  } catch {
    return [];
  }
}

function getCharacterById(characterId) {
  const safeId = String(characterId || '').trim();
  if (!safeId) return null;
  if (typeof globalThis.getAvailableCommentCharacterById === 'function') {
    try {
      const character = globalThis.getAvailableCommentCharacterById(safeId);
      if (character) return character;
    } catch {
      // Some classic comment dependencies can still be initializing immediately after navigation.
    }
  }
  const creature = globalThis.AleriaCreatures?.getById?.(safeId);
  return creature || getCharacters().find(item => String(item?.id || '').trim() === safeId) || null;
}

function mergeCombatActors(characters = [], sceneActors = []) {
  const sourceIds = new Set(sceneActors.map(actor => String(actor.sourceCreatureId || '')).filter(Boolean));
  const merged = new Map();
  characters
    .filter(actor => !(actor.entityType === 'creature' && sourceIds.has(String(actor.id || ''))))
    .forEach(actor => merged.set(String(actor.id || ''), actor));
  projectSceneCreatureActors(sceneActors, characters).forEach(actor => merged.set(String(actor.id || ''), actor));
  return [...merged.values()];
}

function applyEncounterParties(characters, partyMap) {
  if (!partyMap.size) return characters;
  return characters.map(character => partyMap.has(String(character.id || ''))
    ? { ...character, combatTeam: partyMap.get(String(character.id || '')) }
    : character);
}

function getCombatRelationship(first = {}, second = {}) {
  const firstTeam = String(first.combatTeam || first.fraktion || first.faction || '').trim().toLocaleLowerCase('de');
  const secondTeam = String(second.combatTeam || second.fraktion || second.faction || '').trim().toLocaleLowerCase('de');
  return firstTeam && secondTeam && firstTeam === secondTeam ? 'ally' : 'enemy';
}

function getStoredCombatStates(threadId = '', position = {}) {
  const comments = globalThis.getCachedCommentsForThread?.(threadId) || [];
  return deriveCombatStateFromComments(comments, {
    commentId: position.timelineCommentId || '',
    segmentIndex: Number.isInteger(position.timelineSegmentIndex) ? position.timelineSegmentIndex : null
  });
}

function getCombatRecoveryDayKey(threadId = '') {
  const comments = globalThis.getCachedCommentsForThread?.(threadId) || [];
  return getSceneRecoveryDayKey(threadId, comments);
}

function relationMatchesRule(rule, relation) {
  return rule.sourceRelation === 'any' || rule.sourceRelation === relation;
}

function buildCombatRuleOptions({ characters, actorCharacter, actor, targetCharacter, segment, storedStates, recoveryDayKey, profileOverrides } = {}) {
  if (!actorCharacter || !targetCharacter) return [];
  const selections = Array.isArray(segment?.combatRuleSelections) ? segment.combatRuleSelections : [];
  const actionKind = String(actor?.profileActionKind || 'weapon');
  return characters.filter(character => hasStoredCombatRules(character)
    && !profileOverrides?.get(String(character.id))?.previewPending).flatMap(character => {
    const source = profileOverrides?.get(String(character.id)) || resolveActorProfile(character, {
      actorId: character.id,
      storedStates,
      recoveryDayKey
    });
    const relationToActor = String(character.id) === String(actorCharacter.id)
      ? 'self'
      : getCombatRelationship(character, actorCharacter);
    const relationToTarget = String(character.id) === String(targetCharacter.id)
      ? 'self'
      : getCombatRelationship(character, targetCharacter);
    const reactionOptions = collectCombatTriggerRules(source)
      .filter(rule => rule.activation === 'reaction')
      .filter(rule => !rule.actionKinds.length || rule.actionKinds.includes(actionKind))
      .filter(rule => !rule.requiredActionId || rule.requiredActionId === String(actor?.profileActionId || ''))
      .filter(rule => relationMatchesRule(rule, rule.recipient === 'actor' ? relationToActor : relationToTarget))
      .map(rule => {
        const selected = selections.find(item => String(item.sourceActorId) === String(source.characterId) && String(item.ruleId) === String(rule.id));
        return {
          sourceActorId: source.characterId,
          sourceActorName: source.name,
          persistence: source.persistence || null,
          ruleId: rule.id,
          ruleName: rule.name || rule.entryName,
          costs: rule.costs,
          selected: !!selected,
          recipient: rule.recipient,
          supportDistance: rule.radiusMeters != null && source.characterId !== actorCharacter.id && source.characterId !== targetCharacter.id,
          distanceMeters: normalizeCombatDistance(selected?.distanceMeters),
          phaseLabel: combatRulePhaseLabels[rule.phase] || ''
        };
      });
    const auraOptions = getCombatSupportAuraOptions({
      actorId: source.characterId, actorName: source.name, profile: source, sourceRole: 'support', relationToActor, relationToTarget,
      ruleSelections: selections.filter(selection => selection.sourceActorId === source.characterId)
    }, actionKind, actor, profileOverrides?.get(String(targetCharacter.id)));
    const cover = relationToActor === 'enemy' && getClassPassiveSupportOption(source, relationToTarget,
      profileOverrides?.get(String(targetCharacter.id)) || targetCharacter);
    if (cover) {
      const selection = selections.find(item => item.sourceActorId === source.characterId && item.ruleId === cover.ruleId);
      reactionOptions.push({ ...cover, sourceActorId: source.characterId, sourceActorName: source.name,
        persistence: source.persistence || null, selected: Boolean(selection), distanceMeters: normalizeCombatDistance(selection?.distanceMeters) });
    }
    return reactionOptions.concat(auraOptions);
  });
}

function buildCombatRuleSources({ characters, actorCharacter, targetCharacter, segment, stateContext, profileOverrides } = {}) {
  const selections = Array.isArray(segment?.combatRuleSelections) ? segment.combatRuleSelections : [];
  const selectedByActor = new Map();
  selections.forEach(selection => {
    const actorId = String(selection.sourceActorId || '');
    if (!selectedByActor.has(actorId)) selectedByActor.set(actorId, []);
    selectedByActor.get(actorId).push(selection);
  });
  return characters
    .filter(character => selectedByActor.has(String(character.id || ''))
      || String(character.id) === String(actorCharacter.id)
      || String(character.id) === String(targetCharacter.id))
    .map(character => {
      const source = profileOverrides?.get(String(character.id)) || resolveActorProfile(character, {
        actorId: character.id,
        storedStates: stateContext.storedStates,
        workingStates: stateContext.workingStates,
        resetCommentResources: false,
        recoveryDayKey: stateContext.recoveryDayKey
      });
      const ruleSelections = selectedByActor.get(String(character.id)) || [];
      return {
        actorId: source.characterId,
        actorName: source.name,
        profile: source,
        sourceRole: String(character.id) === String(actorCharacter.id)
          ? 'actor'
          : (String(character.id) === String(targetCharacter.id) ? 'target' : 'support'),
        relationToActor: String(character.id) === String(actorCharacter.id) ? 'self' : getCombatRelationship(character, actorCharacter),
        relationToTarget: String(character.id) === String(targetCharacter.id) ? 'self' : getCombatRelationship(character, targetCharacter),
        passiveRulesAllowed: [String(actorCharacter.id), String(targetCharacter.id)].includes(String(character.id)),
        selectedRuleIds: ruleSelections.map(selection => selection.ruleId),
        ruleSelections
      };
    });
}

function sceneProfileInput(character, options) {
  const actorId = String(options.actorId || character.id || '');
  const stored = options.storedStates?.get(actorId);
  const state = options.workingStates?.get(actorId) || stored;
  // A live character's current stock comes from its record. Historical and
  // temporary scene actors can still use the inventory captured in the scene.
  const creatureInstance = character.sourceCreatureId || (character.entityType === 'creature' && actorId !== character.id);
  const inventory = options.historical || creatureInstance || state?.inventory !== stored?.inventory
    ? state?.inventory : null;
  const current = inventory ? { ...character, inventory } : character;
  const equipped = state?.equippedWeaponId || state?.supportEquipment || options.loadout
    ? projectCombatEquipmentFromInventory(current) : current;
  return { actorId, state: state ? { ...state, inventory } : null,
    character: withEquippedCombatWeapon(equipped, state?.equippedWeaponId, state?.offHandWeaponId, state?.supportEquipment) };
}

function getSceneContextActor(context, actorId) {
  const actor = context?.sceneActors?.find(candidate => String(candidate.id) === actorId);
  return actor ? resolveSceneCreatureSource(actor, getCharacterById(actor.sourceCreatureId)) : getCharacterById(actorId);
}

function resolveActorProfile(character, options = {}) {
  // Ein späterer "Ausrüstung wechseln"-Kommentar bestimmt, welche Waffe/welches Instrument
  // ab jetzt als aktiv gilt - muss vor der Profilauflösung angewendet werden, weil aktiveWeapon
  // und Technik-Kompatibilität bereits innerhalb von profileResolver.resolve entschieden werden.
  const { actorId, state, character: equippedCharacter } = sceneProfileInput(character, options);
  const prepared = prepareCombatEquipment(equippedCharacter, options.loadout, { free: options.freeEquipment,torchScene:options.torchScene });
  const effectiveCharacter = prepared.character;
  const profile = resolveCachedCombatProfile(effectiveCharacter, {
    actionId: options.actionId,
    torchScene:options.torchScene, fieldActive:options.fieldActive, segmentKind: options.segmentKind,
    paymentMode: options.paymentMode,
    weaponGrip: options.weaponGrip,
    castLevel: options.castLevel, spellChoice:options.spellChoice,
    hostileOpponentCount: options.hostileOpponentCount,
    includeAiSnapshot: options.includeAiSnapshot
  });
  const resetActors = options.commentResourceResetActors;
  const firstInContribution = options.resetCommentResources && !resetActors?.has(actorId);
  const expiresAtStart = firstInContribution && !options.phaseClock?.deferConditionTime;
  let effectiveResources = state?.resources || profile.resources;
  if (firstInContribution) effectiveResources = resetCommentScopedResources(effectiveResources, Array.isArray(state?.resources) ? options.phaseClock : undefined);
  if (firstInContribution) resetActors?.add(actorId);
  effectiveResources = recoverDailyCombatResources(effectiveResources, options.recoveryDayKey);
  const effectiveState = state || firstInContribution || options.recoveryDayKey
    ? { ...(state || {}), resources: effectiveResources,
      ...(prepared.preparation?.torchBefore ? {inventory:effectiveCharacter.inventory} : {}),
      ...(prepared.preparation?.after ? { supportEquipment: prepared.preparation.after } : {}),
      ...(expiresAtStart && state?.temporaryConditions ? { temporaryConditions: conditionsAtContributionStart(state.temporaryConditions) } : {}) }
    : null;
  return reserveCombatEquipment(overlayCombatHitPointState(profile, effectiveState), prepared.preparation);
}

function resolveTargetPickerProfile(character, options = {}) {
  const { state, character: equippedCharacter } = sceneProfileInput(character, options);
  return overlayCombatHitPointState(resolveCachedCombatTarget(equippedCharacter), state);
}

function clearFieldAim(segment) {
  if (!segment.battlefieldOrder?.aim) return;
  delete segment.battlefieldOrder.aim;
  delete segment.battlefieldOrder.additionalAims;
  if (!segment.battlefieldOrder.path?.length && !segment.battlefieldOrder.opportunity) delete segment.battlefieldOrder;
  segment.combatTargetIds = [];
  segment.combatTargetId = '';
}

function synchronizeSegmentTargets(segment, actor, map) {
  if (!actor) return;
  if (map?.enabled && areaPolicy(actor.selectedAction)) {
    // The map includes allies and the caster when a blast catches them.
    if (!segment.battlefieldOrder?.aim) segment.combatTargetIds = [];
    segment.combatTargetId = segment.combatTargetIds?.[0] || '';
    return;
  }
  segment.combatTargetIds = getCombatTargetSelection(actor.selectedAction, actor.characterId,
    segment.combatTargetIds?.length ? segment.combatTargetIds : [segment.combatTargetId]);
  segment.combatTargetId = segment.combatTargetIds[0] || '';
}

function activateResolutionDialog() {
  const overlay = ensureCombatResolutionDialog();
  overlay.setAttribute('aria-hidden', 'false');
  if (typeof globalThis.activateDialog === 'function') {
    globalThis.activateDialog(overlay.id, { initialFocus: '[data-combat-resolution-status]' });
  } else {
    overlay.classList.add('active');
  }
  return overlay;
}

function closeResolutionDialog() {
  const overlay = document.getElementById('combat-resolution-overlay');
  if (!overlay) return;
  if (typeof globalThis.deactivateDialog === 'function') globalThis.deactivateDialog(overlay.id);
  else overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
}

function previewConsumedItem(segment, characters, fallbackActorId, workingStates, storedStates, options = {}) {
  advanceTimedCombatState(workingStates, options.sceneClockSeconds, options.sceneId);
  if (!['consume', 'interact'].includes(String(segment.kind || segment.commentKind))) return;
  const actorId = String(segment.actorId || segment.sceneActorId || segment.inventoryUse?.actorId || fallbackActorId || '');
  const character = characters.find(entry => String(entry.id) === actorId);
  if (!character) return;
  const state = workingStates.get(actorId) || storedStates.get(actorId) || {};
  if (segment.inventorySource === 'scene' || segment.inventoryUse?.source === 'scene') {
    const sceneItems = options.sceneItems;
    const entry = sceneItems?.get(segment.sceneItemId || segment.inventoryUse?.sceneItemId);
    if (!entry) return;
    const actor = resolveActorProfile(character, { actorId, storedStates, workingStates, resetCommentResources: true,
      commentResourceResetActors: options.resourceResetActors, recoveryDayKey: options.recoveryDayKey, phaseClock: options.phaseClock });
    const applied = applySceneItemInteraction({ entry, actor,
      sourceActor: characters.find(source => source.id === entry.sourceActorId),
      operation: (segment.kind || segment.commentKind) === 'consume' ? 'consume' : entry.operation === 'drop' ? 'pickup' : segment.inventoryOperation || 'use',
      paymentResource: segment.inventoryPaymentResource, usageId: segment.inventoryUse?.usageId || `preview:${segment.id}` });
    workingStates.set(actorId, previewSubstanceItem(segment, character, { ...state, inventory: applied.inventory, resources: applied.resources },
      { item: entry.item, quantity: applied.inventoryUse.quantity, seconds: options.sceneClockSeconds, sceneId: options.sceneId }));
    applySceneItemEvent(sceneItems, applied.inventoryUse.sceneItemEvent);
    for (const item of sceneItems.values()) if (item.sourceActorId && !workingStates.has(item.sourceActorId)) {
      workingStates.set(item.sourceActorId, { ...(storedStates.get(item.sourceActorId) || {}) });
    }
    applyDroppedWeaponsToStates(workingStates, sceneItems);
    return;
  }
  if (String(segment.kind || segment.commentKind) !== 'consume') return;
  workingStates.set(actorId, previewSubstanceItem(segment, character, previewZornkappeSegment(segment, character, state),
    { seconds: options.sceneClockSeconds, sceneId: options.sceneId }));
}

function reserveDisengage(segment, characters, fallback, context) {
  // The explicit action pays through its ordinary combat receipt. Only the
  // independent map shortcut needs a separate reservation.
  if (draftFieldAction(segment) === BASE_ACTION.disengage) {
    context.disengaged.add(fieldActor(segment,fallback));
    return;
  }
  const order = segment.battlefieldOrder;
  if (!order?.disengage || !order.path?.length) return;
  const actorId = fieldActor(segment,fallback);
  if (context.disengaged.has(actorId)) return;
  const actor = characters.find(c=>String(c.id) === actorId);
  if (!actor) throw Error('Die Figur für den Rückzug fehlt.');
  const profile = resolveActorProfile(actor,{ ...context, actorId, resetCommentResources:true, includeAiSnapshot:false });
  const receipt = disengageReceipt(profile);
  const old = context.workingStates.get(actorId) || {};
  context.workingStates.set(actorId,{...old,resources:receipt.actorResourceSnapshot.after});
  context.disengaged.add(actorId);
}

function mountComposers(context = {}, paidSegment = null) {
  latestComposerContext = context;
  const segments = Array.isArray(context.segments) ? context.segments : [];
  mountCommentConditionTracker(context, actorId => {
    const character = getSceneContextActor(context, actorId);
    return character ? resolveActorProfile(character, { actorId, storedStates: getStoredCombatStates(context.threadId || ''), includeAiSnapshot: false }) : null;
  }, (profile, method) => rollCreatureEscape(profile, method, new CombatDiceAdapter().forCounter()));
  const cachedComments = globalThis.getCachedCommentsForThread?.(context.threadId || '') || [];
  const encounter = getActiveCombatEncounter(cachedComments);
  const battlefield = mountFieldComposer(context, cachedComments, encounter, actorId => {
    const character = getSceneContextActor(context, actorId);
    return character && resolveActorProfile(character, { actorId, storedStates: getStoredCombatStates(context.threadId), includeAiSnapshot: false });
  });
  if (!segments.some(isCombatSegment)) {
    if (battlefield) segments.forEach(battlefield.advance);
    return;
  }
  const activeEncounterPartyMap = getCombatEncounterPartyMap(encounter);
  const characters = applyEncounterParties(mergeCombatActors(getCharacters(), context.sceneActors || []), activeEncounterPartyMap);
  const storedStates = getStoredCombatStates(context.threadId || '');
  const recoveryDayKey = getCombatRecoveryDayKey(context.threadId || '');
  const composerStates = new Map(storedStates);
  const phaseClock = getCombatPhaseClock(getLatestCombatPhase(cachedComments));
  const conditionClock = getSceneConditionClock(cachedComments);
  const actorsWithPosts = getActorsWithCombatPosts(cachedComments);
  const previewRulePeriods = withClassPassivePeriods(
    { comment: `draft:${context.threadId || ''}`, scene: context.threadId || '', day: recoveryDayKey }, cachedComments,
    { characterId: context.selectedCharacterId, commentSegments: segments });
  const previewFrequencyKeys = deriveCombatRuleFrequencyKeys(cachedComments, previewRulePeriods);
  const composerResourceResets = new Set();
  const disengaged = new Set();
  const composerSceneItems = deriveSceneItems(cachedComments);
  const targetCharacters = characters;
  const previewActorIds = getCombatPreviewActorIds({ segments, characters, selectedCharacterId: context.selectedCharacterId,
    participantIds: activeEncounterPartyMap, states: storedStates });
  const targetProfiles = new Map(targetCharacters.map(character => [
    String(character.id || ''),
    previewActorIds.has(String(character.id))
      ? resolveTargetPickerProfile(character, { actorId: character.id, storedStates }) : createCombatTargetSummary(character)
  ]));

  segments.forEach((segment, segmentIndex) => {
    try {
      reserveDisengage(segment,characters,context.selectedCharacterId,{disengaged,workingStates:composerStates,
        storedStates,commentResourceResetActors:composerResourceResets,recoveryDayKey,phaseClock});
      previewConsumedItem(segment, characters, context.selectedCharacterId, composerStates, storedStates,
      { sceneItems: composerSceneItems, resourceResetActors: composerResourceResets, recoveryDayKey,
        sceneClockSeconds: sceneClockBeforeSegment(conditionClock, segments, segmentIndex), sceneId: context.threadId }); }
    catch { /* Invalid consumption is rejected explicitly during submission. */ }
    const fieldFrame = battlefield?.advance(segment, segmentIndex);
    if (!isCombatSegment(segment)) return;
    segment.combatRollMode = 'normal';
    const actorId = String(segment.actorId || context.selectedCharacterId || '');
    const actorCharacter = characters.find(character => String(character.id || '') === actorId) || null;
    const runtime = { beforeStates: storedStates, afterStates: composerStates };
    const encounterError = actorCharacter
      ? getEncounterActionValidationError({ actorId, encounterId: encounter?.encounterId || '' }, encounter, runtime) : '';
    const fieldMap = fieldFrame?.map;
    const actor = actorCharacter ? resolveActorProfile(actorCharacter, {
      fieldActive:!!fieldMap,
      actionId: segment.combatActionId,
      loadout: segment.combatLoadout, torchScene:context.threadId,
      freeEquipment: !actorsWithPosts.has(actorId),
      actorId,
      storedStates,
      workingStates: composerStates,
      commentResourceResetActors: composerResourceResets,
      phaseClock,
      resetCommentResources: true,
      segmentKind: getEffectiveCombatSegmentKind(segment),
      paymentMode: segment.combatPaymentMode,
      weaponGrip: segment.combatWeaponGrip,
      castLevel: segment.combatCastLevel, spellChoice:segment.combatSpellChoice,
      hostileOpponentCount: countActiveHostileOpponents(actorId,
        getCombatEncounterPartyMap(encounter, runtime)),
      includeAiSnapshot: false,
      recoveryDayKey
    }) : null;
    if (actor?.equipmentPreparation && !actor.equipmentPreparation.error) {
      const previous = composerStates.get(actorId) || storedStates.get(actorId) || {};
      composerStates.set(actorId, { ...previous, resources: actor.resources,
        ...(actor.equipmentPreparation.torchBefore ? {inventory:actor.inventory} : {}),
        equippedWeaponId: actor.equipmentPreparation.after.rightWeaponId, offHandWeaponId: actor.equipmentPreparation.after.leftWeaponId,
        supportEquipment: { shieldId: actor.equipmentPreparation.after.shieldId, mountId: actor.equipmentPreparation.after.mountId } });
    }
    const actorValidation = actor ? profileResolver.validateActor(actor) : { ready: false, missingFields: [] };
    const abilityReservation = actor
      ? applyCombatAbilityUse(actor.abilities, actor.profileActionId, recoveryDayKey)
      : { sufficient: true, changed: false, abilities: [] };
    if (actor?.selectedAction?.choice) segment.combatSpellChoice = actor.selectedAction.choice;
    const actorReady = actorValidation.ready && abilityReservation.sufficient && !encounterError;
    const actorProblem = encounterError || (!abilityReservation.sufficient
      ? `${actor?.name || 'Die handelnde Figur'} hat keine Nutzung von ${abilityReservation.missing?.name || 'dieser Fähigkeit'} mehr übrig.`
      : (actor ? getCombatActorValidationMessage(actor, actorValidation) : ''));
    const auraPaymentAvailable = actor ? canUseAuraPayment(actor.selectedAction, actor) : false;
    const manaSubstitutePaymentAvailable = actor ? canUseManaSubstitutePayment(actor.selectedAction, actor) : false;
    const paymentOptions = actor ? [
      'standard',
      ...(auraPaymentAvailable ? ['aura'] : []),
      ...(manaSubstitutePaymentAvailable ? ['mana-substitute'] : [])
    ].map(mode => {
      const costs = getActionPaymentCosts(actor.selectedAction || {}, mode, actor);
      return { mode, costs, payment: applyCombatResourceCosts(actor.resources, costs) };
    }) : [];
    const selectedPaymentOption = paymentOptions.find(option => option.mode === segment.combatPaymentMode) || paymentOptions[0] || null;
    if (selectedPaymentOption && segment.combatPaymentMode !== selectedPaymentOption.mode) segment.combatPaymentMode = selectedPaymentOption.mode;
    const payment = selectedPaymentOption?.payment || null;
    let paymentConfirmed = !!segment.combatPaymentConfirmed || !!actor?.cheats?.enabled;
    if (paymentConfirmed && !actor?.cheats?.enabled && !payment?.sufficient) {
      segment.combatPaymentConfirmed = false;
      paymentConfirmed = false;
    }
    const reserved = actor && actorReady && paymentConfirmed && payment?.sufficient;
    if (reserved) {
      const previous = composerStates.get(actorId) || storedStates.get(actorId) || {};
      const equippedWeaponId = getReservedEquipmentSwitchWeaponId(actor, paymentConfirmed);
      composerStates.set(actorId, {
        ...previous,
        resources: payment.after,
        ...(abilityReservation.changed ? { abilities: abilityReservation.abilities } : {}),
        ...(equippedWeaponId ? { equippedWeaponId } : {})
      });
    }
    synchronizeSegmentTargets(segment, actor, fieldMap);
    const previewProfiles = new Map(targetProfiles);
    for (const character of targetCharacters) {
      if (composerStates.has(String(character.id))) previewProfiles.set(String(character.id), resolveTargetPickerProfile(character, {
        storedStates, workingStates: composerStates
      }));
    }
    if (actor) previewProfiles.set(actorId, actor);
    const torchLight = reserved && actor.selectedAction?.kind === 'torch'
      ? previewTorchInventory(actor,previewProfiles.get(segment.combatTargetId),segment,composerStates) : null;
    const shots=fieldFrame?.shotsFor(actor);
    const choices = fieldTargetChoices(fieldMap, actor, targetCharacters);
    const targets = prioritizeCombatTargets(choices
      .filter(character => isSelfTargetAction(actor?.selectedAction)
        ? String(character.id || '') === actorId
        : actionAllowsSelfTarget(actor?.selectedAction) || String(character.id || '') !== actorId)
      .map(character => {
        const target = previewProfiles.get(String(character.id || ''));
        const shotLabel=shots?.target(String(character.id))?.label;
        if (target?.previewPending) return shotLabel ? {...target,shotLabel} : target;
        const sources = actor && target ? buildCombatRuleSources({ characters, actorCharacter, targetCharacter: character, segment,
          stateContext: { storedStates, workingStates: composerStates, recoveryDayKey }, profileOverrides: previewProfiles }) : [];
        const projected = previewRoll(fieldMap, actor, target, segment, sources, composerStates, fieldFrame?.approach);
        return target ? { ...target, shotLabel, hitChance: projected?.error ? null : estimateCombatHitChance(projected?.actor || actor, projected?.target || target, {
          encounter, relationship: actorCharacter ? getCombatRelationship(actorCharacter, character) : 'enemy',
          distanceMeters: projected ? projected.distance : segment.combatDistanceMeters, ruleSources: projected?.sources || sources,
          rulePeriods: previewRulePeriods, usedRuleFrequencyKeys: previewFrequencyKeys
        }) } : null;
      })
      .filter(Boolean), activeEncounterPartyMap);
    const indicated = visibleSelection(fieldMap,actor,segment);
    const targetCharacter = choices.find(character => String(character.id || '') === String(indicated?.[0] || '')) || null;
    const ruleOptions = buildCombatRuleOptions({
      characters,
      actorCharacter,
      actor,
      targetCharacter,
      segment,
      storedStates,
      recoveryDayKey,
      profileOverrides: previewProfiles
    });
    const card = context.list?.querySelector?.(`[data-segment-id="${CSS.escape(String(segment.id || ''))}"]`);
    const previewTarget = targetCharacter ? previewProfiles.get(String(targetCharacter.id)) : {};
    const previewRules = actorCharacter && targetCharacter ? buildCombatRuleSources({ characters, actorCharacter, targetCharacter, segment,
      stateContext: { storedStates, workingStates: composerStates, recoveryDayKey }, profileOverrides: previewProfiles }) : undefined;
    const measured = previewRoll(fieldMap, actor, previewTarget, segment, previewRules, composerStates, fieldFrame?.approach);
    const rollPreview = actor ? getCombatRollContext(measured?.actor || actor, measured?.target || previewTarget, {
      relationship: targetCharacter ? getCombatRelationship(actorCharacter, targetCharacter) : 'enemy',
      distanceMeters: measured ? measured.distance : segment.combatDistanceMeters, ruleSources: measured?.sources || previewRules,
      usedRuleFrequencyKeys: previewFrequencyKeys, rulePeriods: previewRulePeriods
    }) : null;
    mountCombatComposer({
      card,
      segment: { ...segment, kind: getEffectiveCombatSegmentKind(segment) },
      actor,
      fieldActive: !!fieldMap && !!actor,
      fieldArea: !!fieldMap && !!actor && !!areaPolicy(actor.selectedAction),
      indicated,
      freeEquipment: !actorsWithPosts.has(actorId),
      rollModes: rollPreview ? [rollPreview.profileRollModes, rollPreview.auraRollMode, ...rollPreview.preRollApplications.map(application => application.effects?.rollMode)] : [],
      targets,
      ruleOptions,
      actorReady,
      actorProblem,
      payment,
      paymentOptions,
      paymentConfirmed,
      auraPaymentAvailable,
      manaSubstitutePaymentAvailable
    });
    fieldFrame?.decorate({ actor, ruleOptions, measured, paymentConfirmed, reserved, torchLight,
      startSelection:paidSegment === segment && actorReady && paymentConfirmed });
  });
}

function updateEquipmentSelection(segmentId, field, value, composer) {
  const segment = latestComposerContext?.segments?.find(item => String(item.id) === String(segmentId));
  if (!segment) return;
  const actorId = String(segment.actorId || latestComposerContext.selectedCharacterId || '');
  const character = getSceneContextActor(latestComposerContext, actorId);
  if (!character) return;
  const weapons = character.combatProfile?.weapons || [];
  const view = composer.querySelector('[data-current-right]');
  let rightWeaponId = view?.dataset.currentRight || '';
  let leftWeaponId = view?.dataset.currentLeft || '';
  const supportView = composer.querySelector('[data-current-shield]');
  let shieldId = supportView?.dataset.currentShield || '';
  let mountId = supportView?.dataset.currentMount || '';
  if (field === 'right') {
    rightWeaponId = value;
    const right = weapons.find(weapon => weapon.id === rightWeaponId);
    if (isPairedCombatWeapon(right || {})) leftWeaponId = rightWeaponId;
    else if (!canUseCombatOffHand(right || {}) || rightWeaponId === leftWeaponId) leftWeaponId = '';
  }
  if (field === 'left') leftWeaponId = value;
  if (field === 'dual') {
    const right = weapons.find(weapon => weapon.id === rightWeaponId);
    leftWeaponId = value ? (isPairedCombatWeapon(right || {}) ? rightWeaponId
      : weapons.find(weapon => weapon.id !== rightWeaponId && canUseCombatOffHand(weapon))?.id || '') : '';
  }
  if (field === 'shield') { shieldId = shieldId === value ? '' : String(value); leftWeaponId = ''; }
  if (field === 'mount') mountId = mountId === value ? '' : String(value);
  if (leftWeaponId || !canCarryCombatShield(weapons.find(weapon => weapon.id === rightWeaponId))) shieldId = '';
  const torch = view?.querySelector('[data-combat-loadout="torch"]');
  let choice = torch?.value || '';
  if (field === 'torch' && choice) {
    shieldId = leftWeaponId = '';
    if (!canCarryCombatShield(weapons.find(w=>w.id === rightWeaponId))) rightWeaponId = DEFAULT_MELEE_WEAPON.id;
  } else if (shieldId || leftWeaponId || !canCarryCombatShield(weapons.find(w=>w.id === rightWeaponId))) choice = '';
  const colon = choice.indexOf(':');
  segment.combatLoadout = field === 'cancel' ? null : {rightWeaponId,leftWeaponId,shieldId,mountId,
    ...(torch ? {torchId:choice.slice(colon+1),torchHand:choice.slice(0,colon)} : {})};
  segment.combatActionId = field === 'torch' && choice ? TORCH.light : '';
  delete segment.combatIntent;
  clearFieldAim(segment);
  segment.combatWeaponGrip = 'one-handed';
  segment.combatPaymentConfirmed = false;
  globalThis.persistCommentDraft?.();
  mountComposers(latestComposerContext);
}

function updateSegmentSetting(segmentId, field, value) {
  const segment = latestComposerContext?.segments?.find(item => String(item.id || '') === String(segmentId || ''));
  if (!segment) return;
  if (['targetId','targetIds','actionId','spellChoice','castLevel'].includes(field)) delete segment.combatSpellFactFor;
  if (field === 'actionId' && segment.combatActionId !== value) {
    delete segment.combatCircumstance;
    delete segment.combatClarify;
    delete segment.combatIntent;
  }
  if (field === 'intent') {
    if (value === 'incapacitate') segment.combatIntent = value;
    else delete segment.combatIntent;
  }
  if (field === 'clarify') segment.combatClarify = value === true;
  if (field === 'circumstance') segment.combatCircumstance = String(value).slice(0,320);
  if (field === 'spellFact') segment.combatSpellFactFor = value ? factTargets(segment.combatTargetIds) : '';
  // The chosen push changes neither the area nor its cost and keeps the selected source.
  if (field === 'spellPush') segment.combatSpellChoice = String(value || '0');
  if (field === 'spellChoice') {
    segment.combatSpellChoice = String(value || '');
    clearFieldAim(segment);
    segment.combatTargetIds = [];
    segment.combatTargetId = '';
    segment.combatPaymentConfirmed = false;
  }
  if (field === 'targetId') {
    segment.combatTargetId = String(value || '');
    segment.combatTargetIds = segment.combatTargetId ? [segment.combatTargetId] : [];
  }
  if (field === 'targetIds') {
    segment.combatTargetIds = [...new Set((Array.isArray(value) ? value : []).map(String).filter(Boolean))];
    segment.combatTargetId = segment.combatTargetIds[0] || '';
  }
  if (field === 'actionId') {
    delete segment.combatSpellChoice;
    segment.combatActionId = String(value || '');
    if (segment.combatActionId === BASE_ACTION.disengage && segment.battlefieldOrder) delete segment.battlefieldOrder.disengage;
    clearFieldAim(segment);
    segment.combatTargetIds = segment.combatTargetId ? [segment.combatTargetId] : [];
    segment.combatWeaponGrip = 'one-handed';
    segment.combatCastLevel = 0;
    segment.combatPaymentConfirmed = false;
  }
  if (field === 'rollMode') return; // Wurfarten kommen ausschließlich aus aktiven Regelquellen.
  if (field === 'weaponGrip') segment.combatWeaponGrip = String(value || '') === 'two-handed' ? 'two-handed' : 'one-handed';
  if (field === 'castLevel') {
    clearFieldAim(segment);
    segment.combatCastLevel = Math.max(0, Math.min(10, Number(value) || 0));
    segment.combatPaymentConfirmed = false;
  }
  if (field === 'distanceMeters') segment.combatDistanceMeters = normalizeCombatDistance(value);
  if (field === 'paymentMode') {
    clearFieldAim(segment);
    segment.combatPaymentMode = ['aura', 'mana-substitute', 'cheat'].includes(value) ? value : 'standard';
    segment.combatPaymentConfirmed = false;
  }
  if (['actionId', 'spellChoice', 'spellPush', 'spellFact', 'paymentMode', 'weaponGrip', 'castLevel', 'targetId', 'targetIds', 'distanceMeters'].includes(field)) mountComposers(latestComposerContext || {});
  globalThis.persistCommentDraft?.();
}

function setSegmentPaymentConfirmation(segmentId, confirmed) {
  const segment = latestComposerContext?.segments?.find(item => String(item.id || '') === String(segmentId || ''));
  if (!segment || !isCombatSegment(segment)) return;
  segment.combatPaymentConfirmed = !!confirmed;
  if (!confirmed) clearFieldAim(segment);
  globalThis.persistCommentDraft?.();
  mountComposers(latestComposerContext || {}, confirmed ? segment : null);
}

function chooseSegmentPayment(segmentId, paymentMode) {
  const segment = latestComposerContext?.segments?.find(item => String(item.id || '') === String(segmentId || ''));
  if (!segment || !isCombatSegment(segment)) return;
  const normalizedMode = ['aura', 'mana-substitute'].includes(paymentMode) ? paymentMode : 'standard';
  const releasesCurrent = segment.combatPaymentConfirmed && segment.combatPaymentMode === normalizedMode;
  segment.combatPaymentMode = normalizedMode;
  setSegmentPaymentConfirmation(segmentId, !releasesCurrent);
}

function updateRuleSelection(segmentId, field, checked = null) {
  const segment = latestComposerContext?.segments?.find(item => String(item.id || '') === String(segmentId || ''));
  if (!segment || !isCombatSegment(segment)) return;
  if (!Array.isArray(segment.combatRuleSelections)) segment.combatRuleSelections = [];
  const sourceActorId = String(field.dataset.sourceActorId || '');
  const ruleId = String(field.dataset.ruleId || '');
  const index = segment.combatRuleSelections.findIndex(item => String(item.sourceActorId) === sourceActorId && String(item.ruleId) === ruleId);
  if (field.matches('[data-combat-rule-toggle]')) {
    if (checked && index < 0) {
      const kind = String(field.dataset.persistenceKind || '');
      segment.combatRuleSelections.push({
        sourceActorId,
        ruleId,
        distanceMeters: null,
        sourcePersistence: kind === 'scene-creature'
          ? { kind, sourceCreatureId: String(field.dataset.sourceCreatureId || '') }
          : { kind, recordId: String(field.dataset.recordId || '') }
      });
    }
    if (!checked && index >= 0) segment.combatRuleSelections.splice(index, 1);
  } else if (index >= 0) {
    segment.combatRuleSelections[index].distanceMeters = normalizeCombatDistance(field.value);
  }
  globalThis.persistCommentDraft?.();
  mountComposers(latestComposerContext || {});
}

function buildNarrationFacts(resolution) {
  return {
    actorId: resolution.actorId,
    targetId: resolution.targetId,
    actor: resolution.actorName,
    target: resolution.targetName,
    weapon: resolution.weapon?.name || '',
    hit: resolution.attack?.hit === true,
    critical: resolution.attack?.criticalSuccess === true,
    criticalFailure: resolution.attack?.criticalFailure === true,
    damage: resolution.damage?.total ?? null,
    attack: resolution.attack || null,
    damageRoll: resolution.damage || null,
    targetSnapshot: resolution.targetSnapshot || null,
    actorResourceSnapshot: resolution.actorResourceSnapshot || null,
    actorAbilitySnapshot: resolution.actorAbilitySnapshot || null,
    actorInventorySnapshot: resolution.actorInventorySnapshot || null,
    actorHitPointSnapshot: resolution.actorHitPointSnapshot || null,
    actorConditionSnapshot: resolution.actorConditionSnapshot || null,
    abilityUse: resolution.abilityUse || null,
    auraContext: resolution.auraContext || null,
    ruleApplications: resolution.ruleApplications || [],
    ruleResourceSnapshots: resolution.ruleResourceSnapshots || [],
    ruleAbilitySnapshots: resolution.ruleAbilitySnapshots || [],
    secondarySaves: resolution.secondarySaves || [],
    mountedHitChecks: resolution.mountedHitChecks || [],
    followUpAttacks: resolution.followUpAttacks || [],
    counterAttacks: resolution.counterAttacks || [],
    sceneItemEvents: resolution.sceneItemEvents || [],
    mechanicNotes: resolution.mechanicNotes || [],
    targetConditionSnapshot: resolution.targetConditionSnapshot || null,
    targetResourceSnapshot: resolution.targetResourceSnapshot || null,
    effectResults: resolution.effectResults || [],
    ruleConflicts: resolution.ruleConflicts || [],
    actorChannelingSnapshot: resolution.actorChannelingSnapshot || null,
    actorConcentrationSnapshot: resolution.actorConcentrationSnapshot || null,
    targetConcentrationSnapshot: resolution.targetConcentrationSnapshot || null,
    targetChannelingSnapshot: resolution.targetChannelingSnapshot || null,
    defeat: resolution.defeat || null,
    originalDescription: resolution.originalDescription,
    actorCombatProfile: resolution.actorCombatProfile,
    targetCombatProfile: resolution.targetCombatProfile
  };
}

async function narrateCommittedMechanics(mechanics = {}) {
  const resolutions = (Array.isArray(mechanics.commentSegments) ? mechanics.commentSegments : [])
    .flatMap(segment => Array.isArray(segment?.combatResolutions)
      ? segment.combatResolutions
      : [segment?.combatResolution])
    .filter(resolution => resolution?.serverValidated === true && resolution?.resolutionId);
  const entries = [];
  for (const resolution of resolutions) {
    entries.push({
      resolutionId: resolution.resolutionId,
      narration: await narrateCombatResolution(buildNarrationFacts(resolution))
    });
  }
  return entries;
}

async function resolveCombatTarget(segment, characters, index, total, fallbackActorId = '', stateContext = {}, resolutionOptions = {}) {
  const actorId = String(segment.sceneActorId || segment.actorId || segment.characterId || fallbackActorId || '');
  const actorCharacter = characters.find(character => String(character.id || '') === actorId);
  if (!actorCharacter) throw new Error('Die handelnde Figur dieser Kampfbeschreibung ist nicht mehr verfügbar.');
  const actor = resolveActorProfile(actorCharacter, {
    actionId: segment.combatActionId,
    loadout: resolutionOptions.primary === false ? null : segment.combatLoadout,
    torchScene:stateContext.torchScene,
    freeEquipment: !stateContext.actorsWithPosts?.has(actorId),
    actorId,
    storedStates: stateContext.storedStates,
    workingStates: stateContext.workingStates,
    commentResourceResetActors: stateContext.commentResourceResetActors,
    phaseClock: stateContext.phaseClock,
    resetCommentResources: true,
    fieldActive: !!stateContext.fieldTurn?.map?.enabled,
    segmentKind: getEffectiveCombatSegmentKind(segment),
    paymentMode: segment.combatPaymentMode,
    weaponGrip: segment.combatWeaponGrip,
    castLevel: segment.combatCastLevel, spellChoice:segment.combatSpellChoice,
    hostileOpponentCount: resolutionOptions.hostileOpponentCount,
    recoveryDayKey: stateContext.recoveryDayKey
  });
  const maximumTargets = combatTargetLimit(actor.selectedAction);
  if (Math.max(1, Number(resolutionOptions.targetCount) || 1) > maximumTargets) {
    throw new Error(`${actor.selectedAction?.name || 'Diese Technik'} erlaubt höchstens ${maximumTargets} Ziele.`);
  }
  if (!segment.combatPaymentConfirmed && !actor.cheats?.enabled) {
    const effectiveKind = getEffectiveCombatSegmentKind(segment);
    const actionLabel = effectiveKind === 'spell' ? 'Zauberformel' : (effectiveKind === 'prayer' ? 'Gebetsaktion' : (effectiveKind === 'song' ? 'Gesangsaktion' : 'Kampfhandlung'));
    throw new Error(`${actor.name} muss die Kosten dieser ${actionLabel} zuerst reservieren.`);
  }
  const actorValidation = profileResolver.validateActor(actor, { startedAction: resolutionOptions.startedAction });
  if (!actorValidation.ready) {
    throw new Error(getCombatActorValidationMessage(actor, actorValidation));
  }
  const targetId = String(resolutionOptions.targetId || segment.combatTargetId || '');
  if (!targetId) throw new Error('Wähle für jede Kampfbeschreibung ein Ziel.');
  const targetCharacter = characters.find(character => String(character.id || '') === targetId);
  if (!targetCharacter) throw new Error('Das gewählte Kampfziel ist nicht mehr verfügbar.');
  const target = resolveActorProfile(targetCharacter, {
    actorId: targetId,
    storedStates: stateContext.storedStates,
    workingStates: stateContext.workingStates,
    recoveryDayKey: stateContext.recoveryDayKey
  });
  const ruleSources = buildCombatRuleSources({ characters, actorCharacter, targetCharacter, segment, stateContext });
  checkSpellFacts(actor.selectedAction,segment.combatSpellFactFor,target,actor,segment.combatTargetIds);
  const spatial = stateContext.fieldTurn && fieldRoll(stateContext.fieldTurn.map, actor, target, segment, ruleSources, segment.combatTargetIds, stateContext.workingStates, resolutionOptions.exposure, stateContext.fieldTurn.approach(actorId));
  const stage = document.getElementById('combat-dice-stage');
  const unseen = spatial?.info.terrainOnly || !visibleFieldResults(stateContext.fieldTurn?.map, [{actorId, targetId}]).length;
  const rollTarget = spatial?.target || target;
  setCombatResolutionStatus(
    total > 1 ? `Kampfauswertung ${index + 1} von ${total} …` : 'Angriffswurf …',
    unseen ? 'Wirkungsfläche' : `${actor.name} gegen ${target.name}`
  );
  const resolution = await resolutionService.resolveAttack({
    actor: spatial?.actor || actor,
    target: unseen ? {...rollTarget,name:'Wirkungsfläche'} : rollTarget,
    projectResponse: spatial?.projectResponse,
    description: segment.text,
    rollMode: segment.combatRollMode
  }, {
    container: stage,
    sceneId: stateContext.sceneId,
    sceneClockSeconds: stateContext.sceneClockSeconds,
    encounter: stateContext.encounter,
    relationship: getCombatRelationship(actorCharacter, targetCharacter),
    distanceMeters: spatial ? spatial.distance : segment.combatDistanceMeters,
    ruleSources: spatial?.sources || ruleSources,
    rulePeriods: stateContext.rulePeriods,
    usedRuleFrequencyKeys: stateContext.usedRuleFrequencyKeys,
    escapePreview: stateContext.escapePreviews?.get(actorId),
    startedAction: resolutionOptions.startedAction,
    skipResourceCosts: resolutionOptions.primary === false,
    skipAmmunition: resolutionOptions.primary === false,
    skipSelfEffects: resolutionOptions.primary === false,
    skipChanneling: resolutionOptions.primary === false,
    onPhase: phase => setCombatResolutionStatus(
      phase.phase === 'damage'
        ? 'Treffer – Schaden wird gewürfelt …'
        : (phase.phase === 'saving-throw' ? 'Das Ziel würfelt seinen Rettungswurf …' : 'Angriffswurf …'),
      phase.notation
    )
  });
  const abilityUse = resolution.actionType === 'channeling' || resolutionOptions.primary === false
    ? { changed: false, abilities: actor.abilities, beforeAbilities: actor.abilities, use: null, sufficient: true }
    : applyCombatAbilityUse(actor.abilities, actor.profileActionId, stateContext.recoveryDayKey);
  if (!abilityUse.sufficient) {
    throw new Error(`${actor.name} hat keine Nutzung von ${abilityUse.missing?.name || 'dieser Fähigkeit'} mehr übrig.`);
  }
  if (resolution.actionType !== 'channeling' && abilityUse.changed) {
    resolution.abilityUse = abilityUse.use;
    resolution.actorAbilitySnapshot = {
      before: abilityUse.beforeAbilities,
      after: abilityUse.abilities,
      change: abilityUse.use
    };
  }
  setCombatResolutionStatus('Würfelbeleg erfasst …', 'Der Server prüft Profilwerte und endgültigen Zustand beim Speichern.');
  const nextTargetInventory = getResolutionTargetInventoryState(resolution);
  const nextTargetState = getResolutionHitPointState(resolution);
  const nextTargetConditions = getResolutionTargetConditionState(resolution);
  const nextTargetResources = getResolutionTargetResourceState(resolution);
  const nextTargetConcentration = getResolutionTargetConcentrationState(resolution);
  const nextTargetChanneling = getResolutionTargetChannelingState(resolution);
  if (nextTargetInventory || nextTargetState || nextTargetConditions || nextTargetResources || nextTargetConcentration !== undefined || nextTargetChanneling !== undefined) {
    const previous = stateContext.workingStates?.get(targetId) || stateContext.storedStates?.get(targetId) || {};
    stateContext.workingStates?.set(targetId, {
      ...previous,
      ...(nextTargetState || {}),
      ...(nextTargetInventory ? { inventory: nextTargetInventory } : {}),
      ...(nextTargetConditions ? { temporaryConditions: nextTargetConditions } : {}),
      ...(nextTargetResources ? { resources: nextTargetResources } : {}),
      ...(nextTargetConcentration !== undefined ? { concentration: nextTargetConcentration } : {}),
      ...(nextTargetChanneling !== undefined ? { channeling: nextTargetChanneling } : {})
    });
  }
  const nextActorResources = getResolutionActorResourceState(resolution);
  const nextActorInventory = getResolutionActorInventoryState(resolution);
  const nextActorHitPoints = getResolutionActorHitPointState(resolution);
  const nextActorConditions = getResolutionActorConditionState(resolution);
  const nextActorEquippedWeaponId = getResolutionActorEquippedWeaponState(resolution);
  const nextActorChanneling = getResolutionActorChannelingState(resolution);
  const nextActorConcentration = getResolutionActorConcentrationState(resolution);
  if (nextActorResources || nextActorInventory || nextActorHitPoints || nextActorConditions || nextActorEquippedWeaponId
    || (resolution.actionType !== 'channeling' && abilityUse.changed)
    || nextActorChanneling !== undefined || nextActorConcentration !== undefined) {
    const previous = stateContext.workingStates?.get(actorId) || stateContext.storedStates?.get(actorId) || {};
    stateContext.workingStates?.set(actorId, {
      ...previous,
      ...(nextActorResources ? { resources: nextActorResources } : {}),
      ...(nextActorInventory ? { inventory: nextActorInventory } : {}),
      ...(nextActorHitPoints || {}),
      ...(nextActorConditions ? { temporaryConditions: nextActorConditions } : {}),
      ...getResolutionActorLoadoutState(resolution),
      ...(resolution.actionType !== 'channeling' && abilityUse.changed ? { abilities: abilityUse.abilities } : {}),
      ...(nextActorChanneling !== undefined ? { channeling: nextActorChanneling } : {}),
      ...(nextActorConcentration !== undefined ? { concentration: nextActorConcentration } : {})
    });
  }
  applyDismountSnapshots(stateContext.workingStates, resolution, stateContext.actorsWithPosts);
  const reactionUses = consumeCombatRuleAbilityUses(resolution.ruleApplications, ruleSources, {
    dayKey: stateContext.recoveryDayKey, states: stateContext.workingStates, perTrigger: true
  });
  if (reactionUses.length) resolution.ruleAbilitySnapshots = reactionUses;
  for (const snapshot of reactionUses) {
    const previous = stateContext.workingStates?.get(snapshot.sourceActorId) || stateContext.storedStates?.get(snapshot.sourceActorId) || {};
    stateContext.workingStates?.set(snapshot.sourceActorId, { ...previous, abilities: snapshot.after });
  }
  (Array.isArray(resolution.ruleResourceSnapshots) ? resolution.ruleResourceSnapshots : []).forEach(snapshot => {
    const previous = stateContext.workingStates?.get(String(snapshot.sourceActorId)) || stateContext.storedStates?.get(String(snapshot.sourceActorId)) || {};
    stateContext.workingStates?.set(String(snapshot.sourceActorId), { ...previous, resources: snapshot.after });
  });
  for (const event of resolution.sceneItemEvents || []) applySceneItemEvent(stateContext.sceneItems, event);
  if (resolution.sceneItemEvents?.length) applyDroppedWeaponsToStates(stateContext.workingStates, stateContext.sceneItems);
  reconcileConcentrationConditions(stateContext.workingStates);
  stateContext.usedRuleFrequencyKeys = new Set(resolution.usedRuleFrequencyKeys || []);
  resolution.multiTargetIndex = Math.max(0, Number(resolutionOptions.targetIndex) || 0);
  resolution.multiTargetCount = Math.max(1, Number(resolutionOptions.targetCount) || 1);
  if (spatial) stateContext.fieldHits.push({ info: spatial.info, action: actor.selectedAction, resolution, order: segment.battlefieldOrder });
  return resolution;
}

async function resolveCombatSegment(segment, characters, index, total, fallbackActorId = '', stateContext = {}) {
  const actorId = String(segment.sceneActorId || segment.actorId || segment.characterId || fallbackActorId || '');
  const { encounter, storedStates, workingStates } = stateContext;
  const runtime = { beforeStates: storedStates, afterStates: workingStates };
  const error = getEncounterActionValidationError({ actorId, encounterId: encounter?.encounterId || '' }, encounter, runtime);
  if (error) throw new Error(error);
  const held = getHeldCondition(workingStates?.get(actorId) || {});
  const escapePreview = stateContext.escapePreviews?.get(actorId);
  if (segment.combatActionId === COMBAT_WAIT_ACTION.id && held?.id && escapePreview?.conditionId === held.id
    && held.restraint.lastAttempt !== stateContext.rulePeriods?.comment) {
    segment.combatActionId = getEscapeActionId(escapePreview.method);
  }
  const hostileOpponentCount = countActiveHostileOpponents(actorId, getCombatEncounterPartyMap(encounter, runtime));
  const character = characters.find(entry => String(entry.id || '') === actorId);
  const actor = character && resolveActorProfile(character, {
    actionId: segment.combatActionId, actorId, segmentKind: getEffectiveCombatSegmentKind(segment),
    castLevel: segment.combatCastLevel, spellChoice:segment.combatSpellChoice, weaponGrip: segment.combatWeaponGrip,
    storedStates: stateContext.storedStates, workingStates: stateContext.workingStates, includeAiSnapshot: false
  });
  const map = stateContext.fieldTurn?.map;
  synchronizeSegmentTargets(segment, actor, map);
  const targetIds = [...new Set((Array.isArray(segment.combatTargetIds) && segment.combatTargetIds.length
    ? segment.combatTargetIds
    : [segment.combatTargetId]).map(String).filter(Boolean))].slice(0, 20);
  let exposure;
  if (map?.enabled && actor && areaPolicy(actor.selectedAction)) {
    if (!segment.combatPaymentConfirmed && !actor.cheats?.enabled) throw Error('Reserviere zuerst die Zauberkosten.');
    exposure = checkAreaSelection(map, actor, segment.battlefieldOrder, targetIds);
  }
  if (!targetIds.length) throw new Error('Wähle für jede Kampfbeschreibung mindestens ein Ziel.');
  const resolutions = [];
  for (let targetIndex = 0; targetIndex < targetIds.length; targetIndex += 1) {
    const resolution = await resolveCombatTarget(
      segment,
      characters,
      index,
      total,
      fallbackActorId,
      stateContext,
      { exposure, targetId: targetIds[targetIndex], targetIndex, targetCount: targetIds.length, primary: targetIndex === 0,
        startedAction: resolutions[0], hostileOpponentCount }
    );
    resolutions.push(resolution);
    if (resolution.actionType === 'channeling') break;
  }
  if (stateContext.fieldTurn) finishAction(stateContext.fieldTurn.map, stateContext.fieldHits.splice(0));
  return resolutions;
}

function creatureContributionContext(threadId) {
  const cachedComments = globalThis.getCachedCommentsForThread?.(threadId || '') || [];
  const encounter = getActiveCombatEncounter(cachedComments);
  const partyMap = getCombatEncounterPartyMap(encounter);
  const composer = latestComposerContext?.threadId === threadId ? latestComposerContext : null;
  const characters = applyEncounterParties(
    mergeCombatActors(getCharacters(), composer?.sceneActors || []), partyMap
  );
  const storedStates = getStoredCombatStates(threadId || '');
  const profileFor = actorId => {
    if (!partyMap.has(actorId)) return null;
    const character = characters.find(entry => String(entry.id) === actorId);
    return character ? resolveActorProfile(character, { actorId, storedStates, includeAiSnapshot: false }) : null;
  };
  return { cachedComments, encounter, characters, storedStates, profileFor, composer, phaseClock: getCombatPhaseClock(getLatestCombatPhase(cachedComments)) };
}

function hasCombatContribution(segments, { threadId = '', characterId = '' } = {}) {
  if ((segments || []).some(isCombatSegment)) return true;
  if (!threadId) return false;
  const { profileFor, phaseClock, composer } = creatureContributionContext(threadId);
  return hasCreatureContribution(segments || [], characterId, profileFor, phaseClock,
    (id, condition) => hasEscapeChoice(composer?.list, id, condition));
}

function skipAutomaticCreatureSegment(segment, { workingStates, rulePeriods }) {
  if (!segment.creatureAutomatic) return false;
  const state = workingStates.get(segment.actorId);
  if (state?.current === 0) return true;
  if (segment.combatActionId === CREATURE_TURN_END_ID) return false;
  const held = getHeldCondition(state || {});
  return !held || held.restraint.lastAttempt === rulePeriods.comment;
}

async function handleSubmission(submission = {}) {
  const sourceSegments = Array.isArray(submission.commentSegments) ? submission.commentSegments : [];
  const { cachedComments, encounter, characters, storedStates, profileFor, composer, phaseClock } = creatureContributionContext(submission.threadId || '');
  const escapePreviews = await getCommentCreatureEscapePreviews(composer?.list);
  const segments = withCreatureContribution(sourceSegments, submission.characterId, profileFor, escapePreviews, phaseClock);
  const combatSegments = segments.filter(isCombatSegment);
  const hasOrder = segments.some(s => s.battlefieldOrder);
  const usesSceneItem = segments.some(s => s.sceneItemId || s.inventoryUse?.source === 'scene');
  const map = (encounter || usesSceneItem) && fieldFromHistory(cachedComments, encounter);
  syncRiders(map,profileFor);
  if (hasOrder && (!encounter || !map?.enabled)) throw new Error('Die Kampfkarte ist nicht mehr aktiv. Entferne den Bewegungsplan.');
  const sceneItems = usesSceneItem || combatSegments.length ? deriveSceneItems(cachedComments) : null;
  function verifyPickup(segment) {
    if (!map?.enabled || !(segment.sceneItemId || segment.inventoryUse?.sceneItemId)) return;
    const id=fieldActor(segment,submission.characterId);
    const character=characters.find(entry=>String(entry.id)===id);
    const actor=character && resolveActorProfile(character,{actorId:id,storedStates,includeAiSnapshot:false});
    checkDraftPickup(map,id,segment,actor,sceneItems,cachedComments,encounter);
  }
  if (!combatSegments.length) {
    if (hasOrder || map?.enabled && usesSceneItem) {
      const field = beginFieldTurn(map, segments, submission.characterId, profileFor);
      segments.forEach((s, i) => {
        field.advance(i);
        verifyPickup(s);
      });
    }
    return { handled: false, published: false };
  }
  const encounterId = encounter?.encounterId || '';
  const conditionClock = getSceneConditionClock(cachedComments);
  const stateContext = {
    encounter,
    sceneId: submission.threadId || submission.entryId,
    sceneItems,
    storedStates,
    escapePreviews,
    workingStates: new Map(),
    commentResourceResetActors: new Set(), disengaged:new Set(),
    phaseClock,
    recoveryDayKey: getCombatRecoveryDayKey(submission.threadId || ''),
    actorsWithPosts: getActorsWithCombatPosts(globalThis.getCachedCommentsForThread?.(submission.threadId || submission.entryId || '') || []),
    rulePeriods: withClassPassivePeriods({
      comment: `draft:${String(submission.threadId || '')}:${Date.now()}`,
      scene: String(submission.threadId || ''),
      day: getCombatRecoveryDayKey(submission.threadId || '')
    }, cachedComments, submission)
  };
  stateContext.usedRuleFrequencyKeys = deriveCombatRuleFrequencyKeys(
    cachedComments,
    stateContext.rulePeriods
  );
  stateContext.workingStates = new Map(stateContext.storedStates);
  if (map?.enabled && encounter) {
    stateContext.fieldHits = [];
    stateContext.fieldTurn = beginFieldTurn(map, segments, submission.characterId, actorId => {
      const character = characters.find(c => String(c.id) === actorId);
      return character && resolveActorProfile(character, { actorId, storedStates, workingStates: stateContext.workingStates, includeAiSnapshot: false });
    });
  }
  const contribution = { characterId: submission.characterId, commentSegments: segments };
  beginCombatContribution(stateContext.workingStates, contribution, stateContext.phaseClock);
  for (const actorId of getCommentActorIds({ characterId: submission.characterId, commentSegments: segments })) {
    if (Array.isArray(stateContext.workingStates.get(actorId)?.resources)) stateContext.commentResourceResetActors.add(actorId);
  }
  beginCriticalContribution(stateContext.workingStates, contribution, stateContext.phaseClock);
  applyPeriodicConditionDamage(stateContext.workingStates, contribution, profileFor, stateContext.phaseClock);

  activateResolutionDialog();
  try {
    const resolutionGroups = [];
    const skippedCreatureSegments = new Set();
    const skillResolutions = new Map();
    const skillContext = {
      comments: cachedComments,
      grantedKeys: collectChallengeGrantKeys(cachedComments),
      rulePeriods: stateContext.rulePeriods,
      usedRuleFrequencyKeys: stateContext.usedRuleFrequencyKeys,
      profileResolver: {
        resolve: actor => {
          const profile = resolveActorProfile(actor, {
            actorId: actor.id, storedStates: stateContext.storedStates, workingStates: stateContext.workingStates,
            resetCommentResources: true, commentResourceResetActors: stateContext.commentResourceResetActors,
            phaseClock: stateContext.phaseClock,
            recoveryDayKey: stateContext.recoveryDayKey
          });
          const previous = stateContext.workingStates.get(actor.id) || {};
          stateContext.workingStates.set(actor.id, { ...previous, resources: profile.resources });
          return profile;
        },
        appendResolution: resolution => applySkillRuntimeSnapshots(stateContext.workingStates, resolution)
      }
    };
    for (const [segmentIndex, segment] of segments.entries()) {
      stateContext.sceneClockSeconds = sceneClockBeforeSegment(conditionClock, segments, segmentIndex);
      stateContext.torchScene = submission.threadId || submission.entryId;
      stateContext.fieldTurn?.advance(segmentIndex);
      if (stateContext.fieldTurn) reserveDisengage(segment,characters,submission.characterId,stateContext);
      verifyPickup(segment);
      previewConsumedItem(segment, characters, submission.characterId, stateContext.workingStates, stateContext.storedStates,
        { sceneItems: stateContext.sceneItems, resourceResetActors: stateContext.commentResourceResetActors, recoveryDayKey: stateContext.recoveryDayKey,
          phaseClock: stateContext.phaseClock, torchScene:stateContext.torchScene,
          sceneClockSeconds: stateContext.sceneClockSeconds, sceneId: stateContext.sceneId });
      if (String(segment.mechanicMode) === 'skill') {
        if (!globalThis.AleriaSkillChecks?.resolveDraftSegment) throw Error('Die Fertigkeitsauswertung ist noch nicht geladen.');
        skillContext.usedRuleFrequencyKeys = stateContext.usedRuleFrequencyKeys;
        const resolution = await globalThis.AleriaSkillChecks.resolveDraftSegment(segment, submission, skillContext);
        skillResolutions.set(segment, resolution);
        stateContext.usedRuleFrequencyKeys = skillContext.usedRuleFrequencyKeys;
      }
      if (!isCombatSegment(segment)) continue;
      if (skipAutomaticCreatureSegment(segment, stateContext)) { skippedCreatureSegments.add(segment); continue; }
      resolutionGroups.push(await resolveCombatSegment(
        segment,
        characters,
        resolutionGroups.length,
        combatSegments.length,
        submission.characterId,
        stateContext
      ));
    }

    let resolutionIndex = 0;
    const enhancedSegments = segments.filter(segment => !skippedCreatureSegments.has(segment)).map(segment => {
      const { clientSegmentId, ...storedSegment } = segment;
      if (skillResolutions.has(segment)) return { ...storedSegment, skillResolution: skillResolutions.get(segment) };
      if (!isCombatSegment(storedSegment)) return storedSegment;
      const combatResolutions = resolutionGroups[resolutionIndex++] || [];
      const combatResolution = combatResolutions[0];
      return {
        ...storedSegment,
        mechanicMode: getCombatSegmentMode(storedSegment),
        combatAction: {
          schemaVersion: 4,
          encounterId,
          actionType: 'attack',
          presentationKind: storedSegment.commentKind || storedSegment.kind,
          actorId: combatResolution.actorId,
          targetId: combatResolution.targetId,
          targetIds: combatResolution.actionType === 'channeling' && storedSegment.battlefieldOrder?.aim
            ? segment.combatTargetIds.slice() : combatResolutions.map(resolution => resolution.targetId),
          profileActionId: combatResolution.profileActionId || storedSegment.combatActionId || '',
          profileActionKind: combatResolution.profileActionKind || '',
          rollMode: combatResolution.attack.rollMode,
          loadout: normalizeCombatLoadout(storedSegment.combatLoadout),
          weaponGrip: combatResolution.weaponGrip || storedSegment.combatWeaponGrip || 'one-handed',
          ...(storedSegment.combatCircumstance?.trim() ? {circumstance:storedSegment.combatCircumstance.trim().slice(0,320)} : {}),
          ...(storedSegment.combatClarify === true ? {clarify:true} : {}),
          ...(storedSegment.combatIntent === 'incapacitate' ? {intent:'incapacitate'} : {}),
          ...(storedSegment.combatSpellChoice ? {spellChoice:storedSegment.combatSpellChoice} : {}),
          ...(storedSegment.combatSpellFactFor ? {spellFactFor:storedSegment.combatSpellFactFor} : {}),
          castLevel: combatResolution.castLevel ?? storedSegment.combatCastLevel ?? 0,
          paymentMode: storedSegment.combatPaymentMode || 'standard',
          resourceCosts: combatResolution.resourceCosts || [],
          ruleSelections: Array.isArray(storedSegment.combatRuleSelections) ? storedSegment.combatRuleSelections.map(selection => ({ ...selection })) : [],
          originalDescription: storedSegment.text
        },
        combatResolution,
        ...(combatResolutions.length > 1 ? { combatResolutions } : {})
      };
    });
    setCombatResolutionStatus('Kampfauswertung abgeschlossen.', 'Der Beitrag wird gespeichert …');
    closeResolutionDialog();
    return {
      handled: true,
      published: false,
      commentMetadata: {
        commentSegments: enhancedSegments,
        combatRecoveryDayKey: stateContext.recoveryDayKey,
        combatAction: combatSegments.length === 1 ? enhancedSegments.find(segment => segment.combatAction)?.combatAction || null : null,
        combatResolution: combatSegments.length === 1 && resolutionGroups[0]?.length === 1 ? resolutionGroups[0][0] : null
      }
    };
  } catch (error) {
    closeResolutionDialog();
    throw error;
  }
}

document.addEventListener('change', event => {
  const loadoutField = event.target?.closest?.('[data-combat-loadout]');
  if (loadoutField) {
    const composer = loadoutField.closest('[data-combat-composer]');
    updateEquipmentSelection(composer?.dataset.combatSegmentId, loadoutField.dataset.combatLoadout,
      loadoutField.type === 'checkbox' ? loadoutField.checked : loadoutField.value, composer);
    return;
  }
  const ruleField = event.target?.closest?.('[data-combat-rule-toggle], [data-combat-rule-distance]');
  if (ruleField) {
    const composer = ruleField.closest('[data-combat-composer]');
    updateRuleSelection(composer?.dataset.combatSegmentId, ruleField, ruleField.type === 'checkbox' ? ruleField.checked : null);
    return;
  }
  const field = event.target?.closest?.('[data-combat-input]');
  if (!field) return;
  const composer = field.closest('[data-combat-composer]');
  updateSegmentSetting(composer?.dataset.combatSegmentId, field.dataset.combatInput, field.multiple
    ? [...field.selectedOptions].map(option => option.value).filter(Boolean)
    : field.type === 'checkbox' ? field.checked : field.value);
});

document.addEventListener('click', event => {
  const trigger = event.target?.closest?.('[data-combat-controller-action]');
  if (!trigger) return;
  const composer = trigger.closest('[data-combat-composer]');
  const segmentId = composer?.dataset.combatSegmentId || '';
  if (trigger.dataset.combatControllerAction === 'choose-payment') chooseSegmentPayment(segmentId, trigger.dataset.paymentMode);
  if (trigger.dataset.combatControllerAction === 'select-weapon') updateEquipmentSelection(segmentId, 'right', trigger.dataset.weaponId, composer);
  if (trigger.dataset.combatControllerAction === 'select-shield') updateEquipmentSelection(segmentId, 'shield', trigger.dataset.equipmentId, composer);
  if (trigger.dataset.combatControllerAction === 'select-mount') updateEquipmentSelection(segmentId, 'mount', trigger.dataset.equipmentId, composer);
  if (trigger.dataset.combatControllerAction === 'cancel-equipment') updateEquipmentSelection(segmentId, 'cancel', '', composer);
  if (trigger.dataset.combatControllerAction === 'confirm-payment') setSegmentPaymentConfirmation(segmentId, true);
  if (trigger.dataset.combatControllerAction === 'release-payment') setSegmentPaymentConfirmation(segmentId, false);
});

document.addEventListener('input', event => {
  const search = event.target?.closest?.('[data-combat-target-search]');
  if (!search) return;
  filterCombatTargets(search.closest('[data-combat-composer]'), search.value);
});

let composerRefreshQueued = false;
const profileInputEvents = ['aleria:combat-profile-committed', 'aleria:characters-changed', 'aleria:creatures-changed', 'aleria:item-definitions-changed'];
for (const name of [...profileInputEvents, 'aleria:comments-updated', 'aleria:inventory-use-selection-changed']) document.addEventListener(name, () => {
  if (profileInputEvents.includes(name)) {
    resolvedCombatProfileCache.clear();
    resolvedCombatTargetCache = new WeakMap();
  }
  if (composerRefreshQueued || !latestComposerContext?.list?.isConnected || latestComposerContext.list.closest('[aria-hidden="true"]')) return;
  composerRefreshQueued = true;
  requestAnimationFrame(() => {
    composerRefreshQueued = false;
    if (latestComposerContext?.list?.isConnected && !latestComposerContext.list.closest('[aria-hidden="true"]')) mountComposers(latestComposerContext);
  });
});

globalThis.AleriaCombat = Object.freeze({
  getSceneConditions(characterId, { actorId, storedStates, recoveryDayKey }) {
    const state = storedStates.get(actorId);
    const character = getCharacterById(characterId);
    if (!character?.combatProfile?.magic?.enabled) return state?.temporaryConditions || [];
    const profile = resolveActorProfile(character, { actorId, storedStates, recoveryDayKey, includeAiSnapshot: false });
    return getCombatConditionGroups(profile).temporary;
  },
  getProfile(characterId, options = {}) {
    const character = getCharacterById(characterId);
    if (!character) return null;
    void loadInventoryItemVersions([character]).catch(error => console.warn('Itemregeln konnten nicht geladen werden:', error));
    const actorId = String(options.actorId || characterId || '');
    const threadId = options.threadId || '';
    const historical = !!options.timelineCommentId;
    const comments = globalThis.getCachedCommentsForThread?.(threadId) || [];
    const liveScene = threadId && !historical;
    const recoveryDayKey = liveScene ? getSceneRecoveryDayKey(threadId, comments) : '';
    const profile = resolveActorProfile(character, {
      actorId, storedStates: getStoredCombatStates(threadId, options), historical, recoveryDayKey,
      hostileOpponentCount: liveScene ? countActiveHostileOpponents(actorId, getActiveCombatPartyMap(comments)) : null
    });
    return {
      ...profile,
      ...(recoveryDayKey ? { abilities: profile.abilities.map(ability => getCombatAbilityAtDay(ability, recoveryDayKey)) } : {}),
      sceneDocumentation: getSceneCombatDocumentation(profile, comments, threadId)
    };
  },
  mountComposer(list, context = {}) {
    mountComposers({
      list,
      onFieldChange: context.onFieldChange, onFieldPickup: context.onFieldPickup,
      segments: Array.isArray(context.segments) ? context.segments : [],
      selectedCharacterId: String(context.selectedCharacterId || ''),
      sceneActors: Array.isArray(context.sceneActors) ? context.sceneActors : [],
      threadId: String(context.threadId || '')
    });
  },
  releaseComposer(list) {
    if (!list) return;
    releaseCommentConditionTracker(list);
    list.querySelectorAll('[data-combat-composer], .bf-segment').forEach(composer => composer.remove());
    if (latestComposerContext?.list === list) latestComposerContext = null;
    resolvedCombatProfileCache.clear();
    resolvedCombatTargetCache = new WeakMap();
  },
  handleSubmission,
  hasCombatSegments: hasCombatContribution,
  narrateCommittedMechanics,
  renderFieldMove, visibleFieldResults,
  renderEvaluation: renderCombatEvaluation
});
bindCombatTooltips(document);
