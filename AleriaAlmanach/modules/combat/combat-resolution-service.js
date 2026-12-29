import { failedSaveMovement, measuredTrigger } from '../combat-styles/martial-field-effects.js';
import { resolveTorch, rollTorchIgnition } from './combat-torch-resolution.js';
import { checkTorchTarget } from './combat-torch-actions.js';
import { TORCH } from './combat-torch-inventory.js';
import { checkBaseTarget } from './combat-base-actions.js';
import { encounterCombatant, godModeAttack } from './combat-god-mode.js';
import { getConditionUsageBenefits, consumeConditionUsage } from './combat-condition-usage.js?v=20261015-graded-challenges-v1';
import { resolveTechniqueSecondarySave } from './combat-technique-secondary-save.js';
import { resolveMountedHits } from './combat-mounted-hit.js';
import { resolveFollowUpAttacks } from './combat-follow-up-resolution.js?v=20261015-graded-challenges-v1';
import { attachPreparedCounter } from './combat-counter-resolution.js';
import { attachTechniqueDisarm } from './combat-technique-disarm.js';
import { trackTemporaryHitPoints } from '../combat-critical/combat-critical-lifecycle.js';
import { getActionPaymentCosts } from './combat-action-economy.js';
import { applyCombatAbilityUse } from './combat-ability-uses.js';
import {
  getCombatAttackNumbers, evaluateCombatAttackRoll, evaluateSavingThrowRoll, applyOutcome,
  getFirstHitDefenseRule, resolveFirstHitDefenseUse
} from './combat-attack-evaluation.js?v=20261015-graded-challenges-v1';
import { appliesCondition, bindActionDuration, createTimedActionMarker } from './combat-scene-effects.js';
import { targetSpellEffects, validateSpellCatalogTarget } from '../spell-catalog/spell-catalog-targets.js';
import { buildAttackNotation, buildDamageNotation, combineDamageFormulas, evaluateAttackRoll } from './rules/combat-mvp-rules.js?v=20260905-party-combat-v1';
import { rollProfileD20, naturalRollReceipt } from './combat-natural-roll-policy.js';
import {
  getAuraTargetMechanics,
  getBonusDamageFormulas,
  getUniversalDamageBonus,
  getCombatEffectAttributeModifier,
  getEffectiveCombatAttribute,
  getAttributeModifier,
  getSavingThrowTotal,
  getActiveRollModes,
  getSavingThrowRollModes,
  resolveSavingThrowRollMode
} from './combat-profile-model.js?v=20260928-equipment-art-v4';
import { mergeRollModes, mergeRestrictedRollModes } from './combat-roll-mode.js?v=20260906-effect-rolls-v1';
import {
  getCombatActorValidationMessage,
  validateCombatActorProfile,
  validateCombatTargetProfile
} from './combat-profile-resolver.js?v=20260928-equipment-art-v4';
import {
  applyCombatResourceCosts,
  patchResolutionResourceState
} from './combat-state-model.js?v=20260928-equipment-art-v4';
import {
  applyCreatureBurnDamage,
  applyCombatHealing,
  applyTemporaryHitPoints,
  applyTypedCombatDamage,
  needsImplicitCombatDamage,
  resolveCombatEffectDamageType,
  resolveCombatEffectFormula,
  normalizeCombatEffect,
  normalizeCombatEffects
} from './combat-effect-model.js?v=20260928-equipment-art-v4';
import { normalizeRuntimeCondition } from './combat-condition-duration.js?v=20260906-character-vitality-v1';
import { hasActiveBerserk, markBerserkActivity } from './combat-berserk-state.js';
import { isSkjaldrBerserkAbility } from '../classes/aldrimar/skjaldr-combat-profile.js';
import { consumeCombatAmmunition } from './combat-ammunition.js?v=20260804-referee-v2';
import { consumeCombatRuleResources, createCombatReactionBudget } from './combat-rule-consumption.js?v=20260928-equipment-art-v4';
import { resolveCombatWard } from './combat-ward-resolution.js?v=20260906-character-vitality-v1';
import { conditionsAfterHealing, refreshRuntimeCondition } from './combat-condition-lifecycle.js?v=20260906-character-vitality-v1';
import { getActionLockPrevention } from './combat-action-lock-recovery.js';
import { getPhysicalConditionProtection } from './combat-condition-protection.js';
import { resolveCombatConcentration } from './combat-concentration-resolution.js?v=20260928-equipment-art-v4';
import {
  collectApplicableCombatRules,
  markCombatRuleApplications,
  mergeCombatRuleEffects
} from './combat-trigger-rules.js?v=20260928-equipment-art-v4';

import { attachCombatEquipmentPreparation } from './combat-equipment-preparation.js?v=20260928-equipment-art-v4';
import { getCombatWeaponLoadout } from './combat-weapon-loadout.js';
import { prepareCombatTurnStart, attachCombatTurnStart } from './combat-turn-start.js?v=20260928-equipment-art-v4';
import { isVoluntaryCombatMove, withCurrentCombatPermissionState } from './combat-action-permission.js';
import { getMovementBlockingCondition } from '../character-health/health-trait-policy.js';
import { normalizeCombatDistance } from './combat-rule-distance.js';
import { nextChannelProgress } from './combat-action-targeting.js';
import { buildSupportAuraApplications } from './combat-support-aura.js';
import { getDerwynChannelingFocus } from '../classes/combat-passives/derwyn-passives.js';
import { getCombatPassiveClassId } from '../classes/combat-passives/class-passive-curriculum.js';
import { classEquipmentTransitionEffects } from '../classes/combat-passives/vennyr-weapon-passives.js';
import { attachCreatureEscape, hasOwnHold, prepareCreatureTurnEnd } from './combat-creature-actions.js';
import { getRegenerationTrait, isActivelyBurning, weaponMetal } from './combat-creature-traits.js';

export const COMBAT_EVALUATION_RULES_VERSION = 'combat-evaluation-19';

function normalizeRollMode(value) {
  return ['advantage', 'disadvantage'].includes(value) ? value : 'normal';
}

function createResolutionId() {
  return globalThis.crypto?.randomUUID?.() || `combat-evaluation-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeRuleSources(actor, target, relationship, distanceMeters, supplied = []) {
  const selfTarget = Boolean(actor.characterId) && actor.characterId === target.characterId;
  const sources = [{
    actorId: actor.characterId,
    actorName: actor.name,
    profile: actor,
    sourceRole: 'actor',
    relationToActor: 'self',
    relationToTarget: selfTarget ? 'self' : relationship,
    distanceToActor: 0,
    distanceToTarget: selfTarget ? 0 : distanceMeters,
    selectedRuleIds: []
  }];
  if (!selfTarget) sources.push({
    actorId: target.characterId,
    actorName: target.name,
    profile: target,
    sourceRole: 'target',
    relationToActor: relationship,
    relationToTarget: 'self',
    distanceToActor: distanceMeters,
    distanceToTarget: 0,
    selectedRuleIds: []
  });
  (Array.isArray(supplied) ? supplied : []).forEach(source => {
    const actorId = String(source?.actorId || '');
    const existing = sources.find(item => String(item.actorId) === actorId);
    if (existing) {
      existing.selectedRuleIds = source.selectedRuleIds || [];
      existing.ruleSelections = source.ruleSelections;
    } else if (source?.profile && actorId) sources.push({ passiveRulesAllowed: false, ...source });
  });
  return sources;
}

function createRuleLedger(applications = [], phaseBefore = {}, phaseAfter = {}) {
  return applications.map(application => ({
    ...application,
    before: { ...phaseBefore },
    after: { ...phaseAfter }
  }));
}


function effectApplies(effect, attack, savingThrowMode, halfDamageOnSave = false) {
  if (effect.on === 'always') return true;
  if (effect.on === 'miss') return attack.hit === false;
  if (effect.on === 'save-success') return savingThrowMode && attack.saveSucceeded === true;
  if (effect.on === 'save-failure') return savingThrowMode && attack.saveSucceeded === false;
  // Ein 'hit'-Schadenseffekt greift regulär bei misslungenem Rettungswurf. Ist die Aktion als
  // "halber Schaden bei bestandenem Rettungswurf" markiert, muss derselbe Effekt auch beim
  // bestandenen Rettungswurf gefunden und angewendet werden (dann später halbiert).
  if (savingThrowMode && halfDamageOnSave && effect.type === 'damage' && effect.target !== 'self' && attack.hit === false) return true;
  return attack.hit === true;
}

function triggeredResultEffects(applications, onMap = false) {
  return applications.flatMap(application => normalizeCombatEffects(application.resultEffects || []).map(effect => ({ ...(onMap ? measuredTrigger(application,effect) : effect),
    conditionSource: { name: application.entryName || application.ruleName, actorId: application.sourceActorId } })));
}

function hasHostileEffects(effects = []) {
  return effects.some(effect => ['damage', 'debuff'].includes(effect.type));
}

function updateResource(resources = [], resourceId = '', amount = 0, restore = false, reserved = 0) {
  const before = (Array.isArray(resources) ? resources : []).map(resource => ({ ...resource }));
  let changed = null;
  const after = before.map(resource => {
    if (String(resource.id || '') !== String(resourceId || '')) return resource;
    const current = Number(resource.current) || 0;
    const maximum = Math.max(0, Number(resource.maximum) || 0);
    const nextCurrent = restore
      ? Math.min(maximum, current + Math.max(0, Number(amount) || 0))
      : Math.max(reserved, current - Math.max(0, Number(amount) || 0));
    changed = { resourceId: resource.id, name: resource.name, before: current, after: nextCurrent, maximum };
    return { ...resource, current: nextCurrent };
  });
  return { before, after, changed };
}

function actionResourceCosts(actor, options) {
  if (options.skipResourceCosts) return [];
  if (actor.selectedAction?.spendAllRegularActions) return getActionPaymentCosts(actor.selectedAction, actor.paymentMode, actor);
  return actor.resourceCosts || [];
}

function buildChannelingResolution(actor, target, description, rollMode, requiredComments, commentKey = '') {
  const actionId = String(actor.profileActionId || '');
  const before = actor.channeling && String(actor.channeling.actionId || '') === actionId
    ? { ...actor.channeling }
    : null;
  if (commentKey && before?.lastProgressCommentKey === commentKey) {
    throw new Error('Die Kanalisierung kann pro Gesamtbeitrag nur einmal fortschreiten. Setze sie im nächsten Beitrag fort.');
  }
  const progress = nextChannelProgress(actor, requiredComments);
  if (progress >= requiredComments) return null;
  const after = {
    actionId,
    actionName: actor.selectedAction?.name || actor.weapon?.name || 'Handlung',
    progress,
    requiredComments,
    lastProgressCommentKey: commentKey,
    startedByActorId: actor.characterId
  };
  return {
    schemaVersion: 4,
    rulesVersion: COMBAT_EVALUATION_RULES_VERSION,
    resolutionId: createResolutionId(),
    actionType: 'channeling',
    resolutionMode: 'channeling',
    actorId: actor.characterId,
    actorName: actor.name,
    targetId: target.characterId,
    targetName: target.name,
    actorPersistence: actor.persistence || null,
    targetPersistence: target.persistence || null,
    weapon: { ...(actor.weapon || {}) },
    weaponGrip: actor.weaponGrip || 'one-handed',
    profileActionId: actionId,
    ...(actor.selectedAction?.catalogReference ? { catalogReference: { ...actor.selectedAction.catalogReference } } : {}),
    profileActionKind: actor.profileActionKind || 'ability',
    resourceCosts: [],
    actorResourceSnapshot: null,
    actorChannelingSnapshot: { before, after },
    actorCombatProfile: actor.aiSnapshot || null,
    targetCombatProfile: target.aiSnapshot || null,
    originalDescription: String(description || '').slice(0, 5000),
    secondarySaves: [],
    followUpAttacks: [],
    effectResults: [],
    ruleApplications: [],
    ruleResourceSnapshots: [],
    ruleConflicts: [],
    usedRuleFrequencyKeys: [],
    attack: {
      notation: '', naturalRoll: null, diceResults: [], keptDice: [], modifier: 0, total: 0,
      targetDefense: Number(target.totalDefense) || 0, resolutionMode: 'channeling', rollOwner: 'actor',
      saveAttribute: '', saveSucceeded: null, forcedSuccess: false,
      rollMode: normalizeRollMode(rollMode), criticalSuccess: false, criticalFailure: false,
      hit: false, visualMode: 'automatic', rollId: ''
    },
    damage: null,
    targetSnapshot: {
      currentHitPoints: target.currentHitPoints,
      hitPointsBefore: target.currentHitPoints,
      hitPointsAfter: target.currentHitPoints,
      temporaryHitPointsBefore: target.temporaryHitPoints || 0,
      temporaryHitPointsAfter: target.temporaryHitPoints || 0,
      defeated: false,
      maximumHitPoints: target.maximumHitPoints,
      defense: Number(target.totalDefense) || 0,
      armorName: target.armor?.name || ''
    },
    resolvedAt: new Date().toISOString()
  };
}

export function getCombatRollContext(actor, target = {}, options = {}) {
  // Freie Wurfart-Vorgaben sind keine Regelquelle; die aufgelöste Technik darf eine vorgeben.
  const requestedRollMode = normalizeRollMode(actor.forcedRollMode);
  const relationship = options.relationship === 'ally' ? 'ally' : 'enemy';
  const distanceMeters = actor.characterId && actor.characterId === target.characterId ? 0 : normalizeCombatDistance(options.distanceMeters);
  const auraContext = { relation: relationship, distanceMeters };
  const actorAuraOnTarget = getAuraTargetMechanics(actor, { ...auraContext, recipientProfile: target });
  const targetAuraOnActor = getAuraTargetMechanics(target, { ...auraContext, recipientProfile: actor });
  const resolutionMode = actor.actionResolutionMode || 'weapon-attack';
  const savingThrowMode = resolutionMode === 'saving-throw';
  const automaticMode = resolutionMode === 'automatic';
  const ruleSources = normalizeRuleSources(actor, target, relationship, distanceMeters, options.ruleSources);
  const usedRuleFrequencyKeys = options.usedRuleFrequencyKeys instanceof Set
    ? new Set(options.usedRuleFrequencyKeys)
    : new Set(Array.isArray(options.usedRuleFrequencyKeys) ? options.usedRuleFrequencyKeys : []);
  const rulePeriods = options.rulePeriods || {};
  const actionKind = actor.profileActionKind || 'weapon';
  const profileActionId = actor.profileActionId || '';
  const actorPartyId = options.encounter?.participants?.get(actor.characterId)?.partyId || '';
  const reactionBudget = ruleSources.some(source => source.selectedRuleIds?.length) ? createCombatReactionBudget(ruleSources, {
    actorId: actor.characterId,
    actorResources: options.actorResourcesAfter || applyCombatResourceCosts(actor.resources, actionResourceCosts(actor, options)).after,
    actorAbilities: applyCombatAbilityUse(actor.abilities, options.skipResourceCosts ? '' : profileActionId, rulePeriods.day).abilities,
    dayKey: rulePeriods.day
  }) : null;
  const primarySaveState = savingThrowMode ? {
    saveAttribute: actor.actionSaveAttribute,
    saveContext: { actionKind, effects: (actor.selectedAction?.effects || []).filter(effect => effect.target !== 'self'
      && ['hit', 'save-failure'].includes(effect.on)) }
  } : {};
  const ruleProfileState = { actorProfile: actor, targetProfile: target, distanceMeters, actorPartyId,
    continuingAction: !!options.startedAction, charge: actor.fieldPosition ? actor.fieldCharge === true : options.charge === true, reactionBudget, ...primarySaveState };
  const ruleCache = new WeakMap();
  const supportAuras = buildSupportAuraApplications(ruleSources, actionKind, actor, target);
  const preRollApplications = collectApplicableCombatRules({
    phase: 'pre-roll', actionKind, profileActionId, sources: ruleSources, periods: rulePeriods,
    usedFrequencyKeys: usedRuleFrequencyKeys, state: ruleProfileState, ruleCache
  }).concat(supportAuras);
  markCombatRuleApplications(preRollApplications, usedRuleFrequencyKeys);
  const firstHitDefenseRule = savingThrowMode || automaticMode ? null : getFirstHitDefenseRule(actor, rulePeriods, usedRuleFrequencyKeys);
  if (firstHitDefenseRule) preRollApplications.push(firstHitDefenseRule);
  const preRollEffects = mergeCombatRuleEffects(preRollApplications);
  const conditionUsage = getConditionUsageBenefits(actor, target, { enabled: !savingThrowMode && !automaticMode, startedAction: options.startedAction });
  const fieldModes = savingThrowMode || automaticMode ? [] : (actor.fieldPosition || []).map(e => e.mode);
  const profileRollModes = [requestedRollMode, ...fieldModes, ...(savingThrowMode
    ? getSavingThrowRollModes(target, actor.actionSaveAttribute)
    : getActiveRollModes(actor)), ...conditionUsage.rollModes];
  const profileRollMode = mergeRollModes(profileRollModes);
  const auraRollMode = savingThrowMode ? actorAuraOnTarget.attackRollMode : targetAuraOnActor.attackRollMode;
  const safeRollMode = mergeRestrictedRollModes(options.counterAttack ? ['advantage', ...fieldModes]
    : [profileRollModes, auraRollMode, preRollApplications.map(application => application.effects?.rollMode)], preRollEffects);
  return { relationship, distanceMeters, auraContext, actorAuraOnTarget, targetAuraOnActor,
    resolutionMode, savingThrowMode, automaticMode, ruleSources, usedRuleFrequencyKeys, rulePeriods,
    actionKind, profileActionId, ruleProfileState, preRollApplications, preRollEffects,
    profileRollModes, profileRollMode, auraRollMode, safeRollMode, ruleCache, conditionUsage, firstHitDefenseRule, supportAuras };
}


export class CombatResolutionService {
  constructor(diceAdapter) {
    this.dice = diceAdapter;
  }

  async resolveAttack({ actor, target, description = '', rollMode = 'normal', projectResponse } = {}, options = {}) {
    // Targets at 0 HP remain rollable in every encounter type. Damage receipts
    // retain the full result; the shared damage model clamps remaining HP at 0.
    if (actor.selectedAction?.kind === 'wait' && actor.characterId !== target.characterId) throw Error('Diese Handlung gilt für die eigene Figur.');
    if (actor.selectedAction?.requiresOwnHold && !hasOwnHold(actor, target)) throw Error('Der Biss ist nur gegen das selbst festgehaltene Ziel möglich.');
    const distance = normalizeCombatDistance(options.distanceMeters);
    const inContact = actor.fieldContact ?? (distance == null || distance <= 1.5);
    if ((actor.selectedAction?.holdAction || actor.selectedAction?.requiresOwnHold) && !inContact) {
      throw Error(actor.fieldContact === false ? 'Für diese Handlung muss das Ziel im Nachbarfeld sein.' : 'Für diese Handlung muss das Ziel höchstens 1,5 m entfernt sein.');
    }
    const ending = actor.selectedAction?.creatureTurnEnd ? prepareCreatureTurnEnd(actor) : null;
    const prepared = ending || await prepareCombatTurnStart(actor, this.dice, options);
    const resolved = await this.resolvePreparedAttack({ actor: prepared.actor,
      target: actor.characterId === target.characterId ? prepared.actor : target, description, rollMode, projectResponse }, options);
    let resolution = attachCombatTurnStart(resolved, actor, prepared.turnStart);
    if (ending) resolution = { ...resolution, turnEnd: ending.turnEnd };
    else if (actor.selectedAction?.kind === 'wait') resolution = await attachCreatureEscape(resolution, actor, this.dice, options);
    return options.skipResourceCosts ? resolution : attachCombatEquipmentPreparation(resolveTorch(resolution,actor,target), actor);
  }

  async resolvePreparedAttack({ actor, target, description = '', rollMode = 'normal', projectResponse } = {}, options = {}) {
    checkBaseTarget(actor, target, options.encounter,options.distanceMeters);
    checkTorchTarget(actor,target,options);
    actor = encounterCombatant(actor,options.encounter);
    target = encounterCombatant(target,options.encounter);
    if (isSkjaldrBerserkAbility(actor?.profileActionId) && hasActiveBerserk(actor.conditions || [])) {
      throw new Error('Der Berserkergang ist bereits aktiv. Eine erneute Aktivierung ist erst nach seinem Ende möglich.');
    }
    const actorCheck = validateCombatActorProfile(actor, { startedAction: options.startedAction });
    if (!actorCheck.ready) throw new Error(getCombatActorValidationMessage(actor, actorCheck));
    const targetCheck = validateCombatTargetProfile(target);
    if (!targetCheck.ready) throw new Error('Für das Ziel fehlt die Verteidigung in den Kampfdaten.');
    // A verified, empty template has a payer but no creature to validate.
    // The projected action has no target effects and still pays its full cost.
    if (!actor.fieldAreaOnly) validateSpellCatalogTarget(actor.selectedAction, target, actor);
    const structuredEffects = normalizeCombatEffects(targetSpellEffects(actor.selectedAction,target))
      .map(effect => resolveCombatEffectFormula(effect, actor, target));
    const actionEffects = needsImplicitCombatDamage(actor.selectedAction, actor.profileActionKind) ? [...normalizeCombatEffects([{
      id: 'implicit-weapon-damage',
      type: 'damage',
      target: 'target',
      formula: actor.weapon?.damageFormula,
      damageType: actor.weapon?.damageType || 'physisch',
      magical: ['spell', 'prayer', 'song'].includes(actor.profileActionKind),
      on: 'hit'
    }]), ...structuredEffects] : structuredEffects;
    const effectiveEffects = options.skipSelfEffects
      ? actionEffects.filter(effect => effect.target !== 'self')
      : actionEffects;
    const sustainsConcentration = actor.selectedAction?.concentration
      || effectiveEffects.some(effect => effect.concentration || effect.condition?.durationModel?.kind === 'concentration');
    const concentrationInstanceId = sustainsConcentration
      ? (options.skipSelfEffects ? actor.concentration?.instanceId : createResolutionId()) : '';
    // A source may explicitly pay a health cost or inflict a self-directed
    // penalty. Ordinary hostile target effects must still reject self-targets.
    if (actor.characterId === target.characterId && actor.fieldAreaExposure !== true && hasHostileEffects(effectiveEffects.filter(effect => effect.target !== 'self'))) {
      throw new Error('Diese schädliche Handlung kann nicht gegen die handelnde Figur selbst gerichtet werden.');
    }

    const requiredChannelComments = options.skipChanneling ? 0 : Math.max(0, Math.trunc(Number(actor.selectedAction?.channelComments) || 0));
    if (requiredChannelComments > 0) {
      const channelingResolution = buildChannelingResolution(actor, target, description, 'normal', requiredChannelComments, String(options.rulePeriods?.comment || ''));
      if (channelingResolution) return channelingResolution;
    }

    const weapon = actor.weapon;
    const weaponMaterial = ['weapon', 'technique'].includes(actor.profileActionKind)
      ? weaponMetal(weapon) : '';
    const ammunition = options.skipAmmunition || actor.actionResolutionMode === 'automatic'
      ? { changed: false, before: actor.inventory || { items: [] }, after: actor.inventory || { items: [] }, use: null }
      : consumeCombatAmmunition(actor.inventory || { items: [] }, weapon?.ammunition || null);
    const effectiveResourceCosts = actionResourceCosts(actor, options);
    const resourceCheck = patchResolutionResourceState({ resourceCosts: effectiveResourceCosts }, actor.resources || []);
    if (!resourceCheck.applied.sufficient) {
      const missing = resourceCheck.applied.missing;
      throw new Error(`${actor.name} hat nicht genug ${missing?.name || 'Ressourcen'} für diesen Angriff.`);
    }
    if (actor.selectedAction?.kind === 'equipment-switch') {
      const targetWeaponId = String(actor.selectedAction.equipmentSwitchTargetId || '');
      const beforeWeaponId = String(actor.activeWeaponId || (Array.isArray(actor.weapons) ? actor.weapons : []).find(item => item.equipped)?.id || '');
      const conditions = actor.temporaryConditions || [];
      const transition = getCombatPassiveClassId(actor) === 'ceidwyn' && Number(actor.progression?.level) >= 7
        ? classEquipmentTransitionEffects(actor, targetWeaponId)[0]?.condition : null;
      const condition = transition ? normalizeRuntimeCondition({ ...transition, id: `${transition.id}-${createResolutionId()}`,
        sourceConditionId: transition.id, sourceActorId: actor.characterId }) : null;
      return {
        schemaVersion: 4,
        rulesVersion: COMBAT_EVALUATION_RULES_VERSION,
        resolutionId: createResolutionId(),
        actionType: 'equipment-switch',
        resolutionMode: 'automatic',
        actorId: actor.characterId,
        actorName: actor.name,
        targetId: target.characterId,
        targetName: target.name,
        actorPersistence: actor.persistence || null,
        targetPersistence: target.persistence || null,
        weapon: { ...weapon },
        weaponGrip: actor.weaponGrip || 'one-handed',
        attack: {
          naturalRoll: 20, diceResults: [], modifier: 0, total: 0, targetDefense: 0,
          hit: true, criticalSuccess: false, criticalFailure: false, rollMode: 'normal', rollId: ''
        },
        secondarySaves: [],
        followUpAttacks: [],
        ...(condition ? { actorConditionSnapshot: { before: conditions, after: refreshRuntimeCondition(conditions, condition) } } : {}),
        actorResourceSnapshot: { before: actor.resources || [], after: resourceCheck.applied.after },
        actorEquippedWeaponSnapshot: { before: beforeWeaponId, after: targetWeaponId,
          offHandBefore: getCombatWeaponLoadout(actor).leftWeaponId,
          offHandAfter: getCombatWeaponLoadout({ weapons: actor.weapons.map(item => ({ ...item, equipped: item.id === targetWeaponId })) }).leftWeaponId },
        effectResults: [],
        ruleApplications: [],
        ruleConflicts: []
      };
    }
    const rollContext = getCombatRollContext(actor, target, { ...options, actorResourcesAfter: resourceCheck.applied.after });
    const { relationship, distanceMeters, auraContext, actorAuraOnTarget, targetAuraOnActor,
    resolutionMode, savingThrowMode, automaticMode, ruleSources, usedRuleFrequencyKeys, rulePeriods,
    actionKind, profileActionId, ruleProfileState, preRollApplications, preRollEffects,
    profileRollModes, profileRollMode, auraRollMode, safeRollMode, firstHitDefenseRule, supportAuras } = rollContext;
    const { attackModifier, targetDefense } = getCombatAttackNumbers(actor, target, rollContext);
    const attackNotation = buildAttackNotation(attackModifier, safeRollMode);

    options.onPhase?.({ phase: savingThrowMode ? 'saving-throw' : 'attack', notation: attackNotation, actor, target, weapon });
    const attackRoll = automaticMode ? {
      natural: 20,
      dice: [],
      keptDice: [],
      total: targetDefense,
      visualMode: 'automatic',
      id: ''
    } : await rollProfileD20(this.dice, 'rollAttack', {
      checkType: savingThrowMode ? 'saving-throw' : 'attack',
      modifier: attackModifier,
      rollMode: safeRollMode,
      actorName: savingThrowMode ? target.name : actor.name,
      targetName: savingThrowMode ? actor.name : target.name,
      container: options.container
    }, savingThrowMode ? target : actor);
    const godModeHit = godModeAttack(actor,target,effectiveEffects,options);
    const evaluated = evaluateCombatAttackRoll(actor, target, attackRoll, { ...rollContext,godModeHit }, { attackModifier, targetDefense });
    let { attack } = evaluated;
    const { cheatEnabled, baseAttackState, postRollAttackState, postHitAttackState, preDamageAttackState,
      postRollApplications, postHitApplications, preDamageApplications, postHitEffects, preDamageEffects,
      postAttackModifier, postDefenseModifier } = evaluated;
    let allRuleApplications = [preRollApplications, postRollApplications, postHitApplications, preDamageApplications].flat();
    const followRuleConflicts = [];
    let damageRoll = null;
    let reductionBypass = Math.max(0, postHitEffects.damageReductionBypass + preDamageEffects.damageReductionBypass);
    const secondarySaves = [];
    const followUpAttacks = [];
    const existingTemporaryConditions = Array.isArray(target.temporaryConditions)
      ? target.temporaryConditions.map(condition => ({ ...condition }))
      : [];
    let appliedTemporaryCondition = null;
    const primaryWard = await resolveCombatWard({
      attack, conditions: existingTemporaryConditions, dice: this.dice,
      actor, target, container: options.container, enabled: !savingThrowMode && !godModeHit && !target.godMode
        && actor.characterId !== target.characterId
        && hasHostileEffects(effectiveEffects.filter(effect => effect.target !== 'self'))
    });
    attack = primaryWard.attack;
    resolveFirstHitDefenseUse(firstHitDefenseRule, attack.hit, usedRuleFrequencyKeys);
    const hitDamageApplications = collectApplicableCombatRules({ phase: 'pre-hit-damage', actionKind, profileActionId,
      sources: ruleSources, periods: rulePeriods, usedFrequencyKeys: usedRuleFrequencyKeys,
      state: { ...ruleProfileState, ...attack, naturalRoll: Number(attackRoll.natural) } });
    markCombatRuleApplications(hitDamageApplications, usedRuleFrequencyKeys);
    allRuleApplications.push(...hitDamageApplications);
    const hitDamageEffects = mergeCombatRuleEffects(hitDamageApplications);
    reductionBypass += hitDamageEffects.damageReductionBypass;
    let preWardTargetConditions = primaryWard.conditions;
    const wardResolution = primaryWard.wardResolution;
    const applicableDamageEffects = effectiveEffects.filter(effect => effect.type === 'damage'
      && effectApplies(effect, attack, savingThrowMode, actor.actionHalfDamageOnSave));
    // A health cost is independent of the hostile hit, including when authored first.
    const primaryDamageEffect = applicableDamageEffects.find(effect => effect.target !== 'self')
      || applicableDamageEffects[0] || null;

    if (primaryDamageEffect && (attack.hit || (savingThrowMode && actor.actionHalfDamageOnSave))) {
      const baseEffectFormula = primaryDamageEffect.formula || (primaryDamageEffect.amount > 0 ? '' : weapon.damageFormula);
      const fixedTechniqueDamage = actor.selectedAction?.fixedDamageEffectId === primaryDamageEffect.id;
      // Aktive Boni wie Rage-Schaden hängen einen echten Extrawürfel an, statt einen festen
      // Zahlenbonus zu addieren - nur wenn es überhaupt eine Würfelformel zum Anhängen gibt.
      const bonusDamageFormulas = (baseEffectFormula && !fixedTechniqueDamage && primaryDamageEffect.target !== 'self'
        && actor.selectedAction?.inheritBonusDamage !== false) ? getBonusDamageFormulas(actor) : [];
      const effectFormula = combineDamageFormulas([baseEffectFormula, ...bonusDamageFormulas]);
      const ruleDamageBonus = preRollEffects.damageModifier + postHitEffects.damageModifier + preDamageEffects.damageModifier + hitDamageEffects.damageModifier;
      const weaponDamageBonus = Number(actor.damageModifier || 0) + Number(targetAuraOnActor.damage || 0) + ruleDamageBonus;
      const attributedDamage = getCombatEffectAttributeModifier(actor, primaryDamageEffect);
      const fixedDamageBonus = attributedDamage + (primaryDamageEffect.target === 'self' ? 0
        : getUniversalDamageBonus(actor) + (fixedTechniqueDamage ? ruleDamageBonus : 0));
      const rolledDamageBonus = fixedTechniqueDamage ? fixedDamageBonus
        : attributedDamage + (primaryDamageEffect.target === 'self' ? 0 : weaponDamageBonus);
      const criticalDamage = primaryDamageEffect.target !== 'self' && attack.criticalSuccess && options.damageMultiplier !== 2;
      const damageNotation = effectFormula ? buildDamageNotation(effectFormula, rolledDamageBonus, criticalDamage) : '';
      options.onPhase?.({ phase: 'damage', notation: damageNotation, actor, target, weapon });
      damageRoll = effectFormula ? await this.dice.rollDamage({
        damageFormula: effectFormula,
        bonus: rolledDamageBonus,
        critical: criticalDamage,
        actorName: actor.name,
        targetName: target.name,
        container: options.container
      }) : {
        notation: `${primaryDamageEffect.amount}${fixedDamageBonus ? `${fixedDamageBonus > 0 ? '+' : ''}${fixedDamageBonus}` : ''}`,
        keptDice: [],
        modifier: fixedDamageBonus,
        total: Math.max(0, Number(primaryDamageEffect.amount) + fixedDamageBonus),
        id: '',
        visualMode: 'automatic'
      };
      if (primaryDamageEffect.target !== 'self' && !attack.hit && actor.actionHalfDamageOnSave) {
        damageRoll = { ...damageRoll, rawTotal: Number(damageRoll.total), total: Math.floor(Number(damageRoll.total) / 2), halvedBySave: true };
      }
      // Explicit double-normal-damage maneuvers multiply the ordinary rolled
      // pool and flat bonus once, before any reduction. A natural critical hit
      // still hits automatically but cannot turn this into fourfold damage.
      if (options.damageMultiplier === 2 && primaryDamageEffect.target !== 'self') damageRoll = {
        ...damageRoll, unmultipliedTotal: damageRoll.total, damageMultiplier: 2, total: damageRoll.total * 2
      };
      const ruleReduction = primaryDamageEffect.target === 'self' ? 0
        : Math.max(0, postHitEffects.damageReduction + preDamageEffects.damageReduction + hitDamageEffects.damageReduction);
      const reduction = Math.max(0, ruleReduction - reductionBypass);
      reductionBypass = Math.max(0, reductionBypass - ruleReduction);
      if (reduction > 0) {
        const beforeReduction = Number(damageRoll.total) || 0;
        damageRoll = {
          ...damageRoll,
          rawTotal: damageRoll.rawTotal == null ? beforeReduction : damageRoll.rawTotal,
          total: Math.max(0, beforeReduction - reduction),
          damageReduction: Math.min(beforeReduction, reduction)
        };
      }
    }
    const saveContext = { dice: this.dice, actor, target, ruleSources, ruleProfileState, actionKind,
      profileActionId, rulePeriods, usedRuleFrequencyKeys, options,
      savingThrowAuraModifier: Number(actorAuraOnTarget.savingThrow || 0) + supportAuras.reduce((sum, aura) =>
        sum + Number(aura.effects.savingThrowModifier || 0), 0) };
    const primarySave = await resolveTechniqueSecondarySave({ ...saveContext, attack, timing: 'after-hit' });
    if (primarySave.save) secondarySaves.push(primarySave.save);
    allRuleApplications.push(...primarySave.applications);
    appliedTemporaryCondition = primarySave.targetCondition;
    const followResult = godModeHit ? {attacks:[], conflicts:[], applications:[], conditions:preWardTargetConditions} : await resolveFollowUpAttacks({ dice: this.dice, actor, target, weapon, attack, secondarySaves,
      ruleSources, ruleProfileState, actionKind, profileActionId, rulePeriods, usedRuleFrequencyKeys,
      profileRollModes, auraRollMode, targetAuraOnActor, actorAuraOnTarget, supportAuras, targetConditions: preWardTargetConditions, options });
    followUpAttacks.push(...followResult.attacks);
    followRuleConflicts.push(...followResult.conflicts);
    allRuleApplications.push(...followResult.applications);
    preWardTargetConditions = followResult.conditions;
    const sequenceSave = await resolveTechniqueSecondarySave({ ...saveContext,
      attack: followUpAttacks.at(-1)?.attack || attack, timing: 'after-sequence' });
    if (sequenceSave.save) secondarySaves.push(sequenceSave.save);
    allRuleApplications.push(...sequenceSave.applications);
    appliedTemporaryCondition ||= sequenceSave.targetCondition;
    if (actor.selectedAction?.followUpAttack?.allHitsStun && attack.hit && followUpAttacks.length === 3
      && followUpAttacks.every(result => result.attack.hit)) {
      appliedTemporaryCondition = { id: `four-fangs-${actor.characterId}`, sourceConditionId: 'four-fangs-stun',
        sourceActorId: actor.characterId, name: 'Benommen', description: 'Im naechsten eigenen Beitrag keine Aktion; Bonusaktion und Reaktion bleiben verfuegbar.',
        active: true, blockedResource: 'action', durationModel: { kind: 'actor-comments', remainingActorComments: 1 } };
    }

    let targetHitPoints = {
      current: target.currentHitPoints,
      maximum: target.maximumHitPoints,
      temporary: target.temporaryHitPoints || 0
    };
    const targetResourceBaseline = actor.characterId === target.characterId
      ? resourceCheck.applied.after
      : target.resources;
    let targetResources = (Array.isArray(targetResourceBaseline) ? targetResourceBaseline : []).map(resource => ({ ...resource }));
    let targetConditions = preWardTargetConditions;
    let actorHitPoints = {
      current: actor.currentHitPoints,
      maximum: actor.maximumHitPoints,
      temporary: actor.temporaryHitPoints || 0
    };
    let actorResources = resourceCheck.applied.after.map(resource => ({ ...resource }));
    const existingActorConditions = Array.isArray(actor.temporaryConditions)
      ? actor.temporaryConditions.map(condition => ({ ...condition }))
      : [];
    let actorConditions = existingActorConditions.map(normalizeRuntimeCondition);
    for (const condition of [primarySave.actorCondition, sequenceSave.actorCondition].filter(Boolean)) {
      actorConditions = refreshRuntimeCondition(actorConditions, normalizeRuntimeCondition(condition));
    }
    const isAttackAttempt = !automaticMode && (resolutionMode === 'weapon-attack' || resolutionMode === 'spell-attack');
    if (isAttackAttempt) actorConditions = markBerserkActivity(actorConditions);
    const effectResults = [];
    let consumedPrimaryDamage = false;
    const applyEffectList = async effects => {
      for (const effect of effects) {
      if (!effectApplies(effect, attack, savingThrowMode, actor.actionHalfDamageOnSave)) continue;
      const appliesToActor = effect.target === 'self' && String(actor.characterId) !== String(target.characterId);
      let recipientHitPoints = appliesToActor ? actorHitPoints : targetHitPoints;
      let recipientResources = appliesToActor ? actorResources : targetResources;
      let recipientConditions = appliesToActor ? actorConditions : targetConditions;
      const recipient = appliesToActor ? 'actor' : 'target';
      if (actor.profileActionId === TORCH.strike && effect.id === 'torch-burn') {
        const ignition = await rollTorchIgnition(this.dice,actor,target,options.container);
        effectResults.push(ignition);
        if (!ignition.applied) continue;
      }
      if (isVoluntaryCombatMove(effect)) {
        const profile = withCurrentCombatPermissionState(actor, actorHitPoints,
          actor.characterId === target.characterId ? targetConditions : actorConditions);
        const hindered = getMovementBlockingCondition(profile);
        if (hindered) {
          effectResults.push({ effect, applied: false, recipient, prevented: `${hindered.name}: Eigenständige Bewegung ist gesperrt.` });
          continue;
        }
      }
      let amount = Math.max(0, (Number(effect.amount) || 0) + getCombatEffectAttributeModifier(actor, effect));
      let roll = null;
      if (effect.formula && !(effect === primaryDamageEffect && !consumedPrimaryDamage && damageRoll)) {
        roll = await this.dice.rollDamage({
          damageFormula: effect.formula,
          bonus: getCombatEffectAttributeModifier(actor, effect),
          critical: effect.type === 'damage' && effect.target !== 'self' && attack.criticalSuccess,
          actorName: actor.name,
          targetName: target.name,
          container: options.container
        });
        amount = Number(roll.total) || 0;
      }
      if (effect.type === 'damage') {
        if (effect === primaryDamageEffect && !consumedPrimaryDamage && damageRoll) {
          amount = Number(damageRoll.total) || 0;
          roll = damageRoll;
          consumedPrimaryDamage = true;
        } else if (effect.target !== 'self') amount = Math.max(0, amount + getUniversalDamageBonus(actor));
        // Every typed component shares the successful save, not only the first
        // damage roll (e.g. hail's bludgeoning and cold components).
        if (effect.target !== 'self' && roll !== damageRoll && savingThrowMode && !attack.hit && actor.actionHalfDamageOnSave) {
          const rawTotal = amount;
          amount = Math.floor(amount / 2);
          if (roll) roll = { ...roll, rawTotal, total: amount, halvedBySave: true };
        }
        if (actor.selectedAction?.shadowDivisor && primarySave.save?.succeeded && effect.target !== 'self') {
          const before = amount;
          amount = Math.floor(amount / actor.selectedAction.shadowDivisor);
          if (roll) {
            Object.assign(roll,{ beforeShadowSave:before, total:amount, shadowDivisor:actor.selectedAction.shadowDivisor });
          }
        }
        const damageType = resolveCombatEffectDamageType(effect, weapon);
        const applied = effect.id === 'creature-turn-fire' && actor.selectedAction?.creatureTurnEnd && !actor.godMode
          ? applyCreatureBurnDamage(recipientHitPoints, amount, recipientConditions)
          : applyTypedCombatDamage(recipientHitPoints, amount, appliesToActor ? actor : target, {
          damageType, godModeHit:godModeHit && attack.hit && !appliesToActor,
          magical: effect.magical, conditions: recipientConditions, weaponMaterial: appliesToActor || effect.magical ? '' : weaponMaterial,
          reductionBypass: !appliesToActor && roll === damageRoll ? reductionBypass : 0
        });
        if (appliesToActor) { actorHitPoints = applied.after; actorConditions = applied.conditions; }
        else { targetHitPoints = applied.after; targetConditions = applied.conditions; }
        effectResults.push({ effect: { ...effect, damageType }, amount, roll, applied, recipient });
        continue;
      }
      if (effect.type === 'healing') {
        // A drain transfers only regular HP lost to the preceding damage, after mitigation.
        if (effect.scaling === 'target-hit-points-lost') {
          const lost = Math.max(0, target.currentHitPoints - targetHitPoints.current);
          amount = Math.min(amount, Math.floor(lost * (effect.scalingFactor ?? 1)));
        }
        const applied = applyCombatHealing(recipientHitPoints, amount);
        const afterHealing = conditionsAfterHealing(recipientConditions, applied.before, applied.after);
        const removed = recipientConditions.filter(condition => !afterHealing.includes(condition));
        recipientConditions = afterHealing;
        if (appliesToActor) { actorHitPoints = applied.after; actorConditions = recipientConditions; }
        else { targetHitPoints = applied.after; targetConditions = recipientConditions; }
        effectResults.push({ effect, amount, roll, applied, recipient, ...(removed.length ? { removed } : {}) });
        continue;
      }
      if (effect.type === 'temporary-hit-points') {
        const applied = applyTemporaryHitPoints(recipientHitPoints, amount);
        recipientConditions = trackTemporaryHitPoints(recipientConditions, applied, effect, actor.characterId, createResolutionId);
        if (appliesToActor) { actorHitPoints = applied.after; actorConditions = recipientConditions; }
        else { targetHitPoints = applied.after; targetConditions = recipientConditions; }
        effectResults.push({ effect, amount, roll, applied, recipient });
        continue;
      }
      if (['apply-condition', 'buff', 'debuff'].includes(effect.type) && effect.condition) {
        const prevented = getPhysicalConditionProtection(recipientConditions, recipientHitPoints.temporary, effect.condition,
          { martial: actionKind === 'weapon' || actionKind === 'technique' })
          || getActionLockPrevention(recipientConditions, effect.condition);
        if (prevented) { effectResults.push({ effect, applied: false, prevented, recipient }); continue; }
        // Ein effect.formula (z.B. "1w4") wird einmalig gewürfelt und als negativer
        // Angriffsmalus in die Zustandsmechanik eingebacken - für Effekte wie Spottvers,
        // deren Stärke variabel ist statt eines festen Werts.
        const rolledMechanics = roll
          ? { ...effect.condition.mechanics, attack: (Number(effect.condition.mechanics?.attack) || 0) - Number(roll.total || 0) }
          : effect.condition.mechanics;
        const condition = normalizeRuntimeCondition({
          ...effect.condition,
          ...(rolledMechanics ? { mechanics: rolledMechanics } : {}),
          id: `${effect.condition.id || effect.id}-${createResolutionId()}`,
          sourceConditionId: effect.condition.id || effect.id,
          sourceActorId: effect.conditionSource?.actorId || actor.characterId,
          ...(effect.condition.creatureMark && ruleProfileState.actorPartyId ? { creatureMarkParty: ruleProfileState.actorPartyId } : {}),
          source: effect.conditionSource?.name || actor.selectedAction?.name || actor.weapon?.name || actor.name,
          active: true,
          ...(sustainsConcentration
            ? { concentrationOwnerId: actor.characterId, concentrationInstanceId }
            : {})
        });
        recipientConditions = refreshRuntimeCondition(recipientConditions, condition);
        if (appliesToActor) actorConditions = recipientConditions;
        else targetConditions = recipientConditions;
        effectResults.push({ effect, condition, roll, applied: true, recipient });
        continue;
      }
      if (effect.type === 'remove-condition') {
        const before = recipientConditions;
        const tags = new Set(String(effect.conditionTags || '').toLocaleLowerCase('de').split(/[,;·]/).map(value => value.trim()).filter(Boolean));
        recipientConditions = recipientConditions.filter(condition => {
          if (effect.conditionId && [condition.id, condition.sourceConditionId, condition.presetId].includes(effect.conditionId)) return false;
          if (!tags.size) return true;
          const conditionTags = new Set(String(condition.tags || '').toLocaleLowerCase('de').split(/[,;·]/).map(value => value.trim()).filter(Boolean));
          return ![...tags].some(tag => conditionTags.has(tag));
        });
        if (appliesToActor) actorConditions = recipientConditions;
        else targetConditions = recipientConditions;
        effectResults.push({ effect, removed: before.filter(condition => !recipientConditions.includes(condition)), recipient });
        continue;
      }
      if (['restore-resource', 'spend-resource'].includes(effect.type) && effect.resourceId) {
        const recipientId = appliesToActor ? actor.characterId : target.characterId;
        const reserved = ruleProfileState.reactionBudget?.getReservedAmount(recipientId, effect.resourceId);
        const applied = updateResource(recipientResources, effect.resourceId, amount, effect.type === 'restore-resource', reserved);
        if (appliesToActor) actorResources = applied.after;
        else targetResources = applied.after;
        ruleProfileState.reactionBudget?.updateResources(recipientId, applied.after);
        effectResults.push({ effect, amount, applied, recipient });
        continue;
      }
      effectResults.push({ effect, amount, roll, applied: effect.type !== 'narrative', recipient });
      }
    };
    const timedAction = bindActionDuration(actor.selectedAction, effectiveEffects, options);
    await applyEffectList(timedAction.effects);
    const displacement = failedSaveMovement(actor,primarySave);
    if (displacement) await applyEffectList([displacement]);
    // A successful offensive manoeuvre can carry a condition instead of an
    // authored damage effect. Resolve its GOD hit through the same HP ledger.
    if (godModeHit && attack.hit && !effectResults.some(result => result.effect?.type === 'damage' && result.recipient === 'target')) {
      await applyEffectList([{ id: 'god-mode-hit', type: 'damage', target: 'target', on: 'hit', amount: 0 }]);
    }
    if (timedAction.markerDuration && attack.hit && effectiveEffects.length) {
      const marker = createTimedActionMarker(actor, timedAction.markerDuration, createResolutionId(), concentrationInstanceId);
      const onlySelf = effectiveEffects.every(effect => effect.target === 'self');
      if (onlySelf && actor.characterId !== target.characterId) actorConditions = refreshRuntimeCondition(actorConditions, marker);
      else targetConditions = refreshRuntimeCondition(targetConditions, marker);
    }
    // Structured consequences from the attack phases share the same result
    // pipeline as late rules and are each applied once.
    await applyEffectList(triggeredResultEffects(allRuleApplications, !!actor.fieldPosition));
    const mountedHits = [];
    if (target.combat?.mounted && (attack.hit || (savingThrowMode && actor.actionHalfDamageOnSave))) {
      mountedHits.push({ index: 0, damage: effectResults.filter(entry => entry.effect.type === 'damage'
        && entry.recipient === 'target' && entry.effect.target !== 'self').map(entry => entry.applied) });
    }
    followUpAttacks.forEach((followUpResult, index) => {
      if (!followUpResult.damage || !followUpResult.attack?.hit) return;
      const effect = normalizeCombatEffect({
        id: `follow-up-damage-${index + 1}`,
        type: 'damage',
        target: 'target',
        on: 'hit',
        damageType: followUpResult.damage.damageType,
        magical: false,
        notes: 'Vollständig geprüfter Folgeangriff'
      });
      const applied = applyTypedCombatDamage(targetHitPoints, followUpResult.damage.total, target, {
        damageType: effect.damageType, weaponMaterial,
        magical: effect.magical, conditions: targetConditions, reductionBypass: followUpResult.damage.reductionBypass || 0
      });
      targetHitPoints = applied.after;
      targetConditions = applied.conditions;
      effectResults.push({ effect, amount: followUpResult.damage.total, roll: followUpResult.damage, applied });
      if (target.combat?.mounted) mountedHits.push({ index: index + 1, damage: [applied] });
    });
    const burningBonus = getRegenerationTrait(target)?.regeneration.incomingBurningBonus;
    if (burningBonus && !godModeHit && !target.godMode && actor.characterId !== target.characterId && isActivelyBurning(target.conditions || [])) {
      const mainHit = attack.hit && effectResults.some(result => result.effect?.type === 'damage' && result.recipient === 'target' && result.applied);
      const hits = Number(mainHit) + followUpAttacks.filter(result => result.attack?.hit && result.damage).length;
      for (let index = 0; index < hits; index += 1) {
        const roll = await this.dice.rollDamage({ damageFormula: burningBonus, actorName: actor.name, targetName: target.name, container: options.container });
        const amount = Math.max(0, Number(roll.total) || 0);
        const applied = applyCreatureBurnDamage(targetHitPoints, amount, targetConditions);
        targetHitPoints = applied.after;
        effectResults.push({ effect: { id: `creature-burning-hit-${index + 1}`, type: 'damage', target: 'target', damageType: 'Feuer',
          notes: 'Zusatzschaden durch Brennend' }, amount, roll, applied, recipient: 'target' });
      }
    }
    if (appliedTemporaryCondition) {
      const prevented = getPhysicalConditionProtection(targetConditions, targetHitPoints.temporary, appliedTemporaryCondition, { martial: true })
        || getActionLockPrevention(targetConditions, appliedTemporaryCondition);
      if (prevented) {
        effectResults.push({ effect: { type: 'apply-condition' }, applied: false, prevented, recipient: 'target' });
        appliedTemporaryCondition = null;
      } else targetConditions = refreshRuntimeCondition(targetConditions, normalizeRuntimeCondition(appliedTemporaryCondition));
    }
    const riding = await resolveMountedHits(saveContext, mountedHits, targetConditions);
    targetConditions = riding.conditions;
    secondarySaves.push(...riding.saves);
    allRuleApplications.push(...riding.applications);
    if (riding.condition) effectResults.push({ effect: { type: 'apply-condition', target: 'target' },
      condition: riding.condition, applied: true, recipient: 'target' });
    await applyEffectList(triggeredResultEffects(riding.applications));
    let damageEffectResults = effectResults.filter(result => result.effect?.type === 'damage' && result.applied && result.recipient !== 'actor');
    let totalDamageApplied = damageEffectResults.reduce((sum, result) => sum + Number(result.applied.incoming || 0), 0);
    let rawDamageRolled = damageEffectResults.reduce((sum, result) => sum + Number(result.applied.rawIncoming ?? result.amount ?? 0), 0);
    const healed = effectResults.reduce((sum, result) => sum + Number(result.applied?.restored || 0), 0);
    const conditionsApplied = effectResults.filter(result => result.condition).length + (appliedTemporaryCondition ? 1 : 0);
    const conditionsRemoved = effectResults.reduce((sum, result) => sum + (Array.isArray(result.removed) ? result.removed.length : 0), 0);
    const decisive = damageEffectResults.some(result=>result.applied.godMode === 'defeat');
    const targetCanBeDefeated = !target.godMode && (decisive ||
      (target.combat?.canActAtZeroHitPoints !== true && Number(target.currentHitPoints) > 0));
    let defeated = targetCanBeDefeated && targetHitPoints.current === 0;
    let nonlethalDefeat = defeated && damageEffectResults.some(result => result.effect?.nonlethal === true);
    let targetConcentrationSnapshot = null;
    const channelingFocus = sustainsConcentration ? getDerwynChannelingFocus(actor, actor.selectedAction) : '';
    const establishedHold = !actor.selectedAction?.holdAction || effectResults.some(result => result.condition?.restraint && result.applied);
    let actorConcentrationSnapshot = sustainsConcentration && establishedHold && !options.skipSelfEffects ? {
      before: actor.concentration || null,
      after: { actionId: actor.profileActionId || '',
        actionName: actor.selectedAction?.name || actor.weapon?.name || 'Wirkung',
        ownerActorId: actor.characterId, instanceId: concentrationInstanceId,
        ...(channelingFocus ? { focusWeaponId: channelingFocus } : {}),
        tracksConditions: Boolean(timedAction.markerDuration) || effectiveEffects.some(appliesCondition),
        startedAtResolution: true },
      reason: actor.concentration ? 'replaced' : 'started'
    } : null;
    let actorChannelingSnapshot = (actor.channeling || requiredChannelComments > 0)
      ? { before: actor.channeling || null, after: null, reason: requiredChannelComments > 0 ? 'completed' : 'interrupted' } : null;
    let targetChannelingSnapshot = null;
    const lateResultEffects = [];
    const currentPermissionProfiles = () => [
      withCurrentCombatPermissionState(actor, actorHitPoints, actorConditions),
      withCurrentCombatPermissionState(target, targetHitPoints, targetConditions)
    ];
    const checkConcentrationEffects = async (results, allowResultEffects) => {
      const selfTarget = String(actor.characterId) === String(target.characterId);
      for (const recipient of selfTarget ? ['target'] : ['target', 'actor']) {
        const affected = results.filter(result => (result.recipient || 'target') === recipient);
        const ownerIsActor = recipient === 'actor' || selfTarget;
        const owner = ownerIsActor ? actor : target;
        const previousSnapshot = ownerIsActor ? actorConcentrationSnapshot : targetConcentrationSnapshot;
        const hitPoints = recipient === 'actor' ? actorHitPoints : targetHitPoints;
        const interrupted = affected.some(result => result.effect?.type === 'interrupt' && result.applied !== false);
        if (owner.channeling && (interrupted || hitPoints.current <= 0)
          && (ownerIsActor ? actorChannelingSnapshot : targetChannelingSnapshot)?.after !== null) {
          const snapshot = { before: owner.channeling, after: null, reason: interrupted ? 'interrupted' : 'defeated' };
          if (ownerIsActor) actorChannelingSnapshot = snapshot;
          else targetChannelingSnapshot = snapshot;
        }
        const result = await resolveCombatConcentration({
          profile: { ...owner, concentration: previousSnapshot ? previousSnapshot.after : owner.concentration,
            resources: recipient === 'actor' ? actorResources : targetResources },
          counterpart: ownerIsActor ? target : actor, hitPoints,
          conditions: recipient === 'actor' ? actorConditions : targetConditions,
          damage: affected.filter(entry => entry.effect?.type === 'damage').reduce((sum, entry) => sum + Number(entry.applied?.incoming || 0), 0),
          interrupted, dice: this.dice, container: options.container, allowResultEffects,
          context: { actorId: actor.characterId, actionKind, profileActionId, ruleSources, rulePeriods, usedRuleFrequencyKeys, attack,
            reactionBudget: ruleProfileState.reactionBudget, reactionProfiles: currentPermissionProfiles() }
        });
        if (result.snapshot) {
          const snapshot = { ...result.snapshot, before: previousSnapshot ? previousSnapshot.before : result.snapshot.before };
          if (ownerIsActor) actorConcentrationSnapshot = snapshot;
          else targetConcentrationSnapshot = snapshot;
        }
        if (recipient === 'actor') actorConditions = result.conditions;
        else targetConditions = result.conditions;
        secondarySaves.push(...result.saves);
        allRuleApplications.push(...result.applications);
        lateResultEffects.push(...result.resultEffects);
        if (result.conflicts.length) followRuleConflicts.push({ phase: 'on-concentration-check', applications: result.conflicts });
      }
    };
    await checkConcentrationEffects(effectResults, true);
    const latePhases = [
      ...(totalDamageApplied > 0 ? ['on-damaged', 'post-damage'] : []),
      ...(healed > 0 ? ['on-heal'] : []),
      ...(conditionsApplied > 0 ? ['on-condition-applied'] : []),
      ...(conditionsRemoved > 0 ? ['on-condition-removed'] : []),
      ...((resourceCheck.applied.changes.length || effectResults.some(result => (
        result.effect?.type === 'spend-resource' && result.applied?.changed
          && result.applied.changed.before > result.applied.changed.after
      ))) ? ['on-resource-spent'] : []),
      ...(defeated ? ['on-defeat'] : [])
    ];
    latePhases.forEach(phase => {
      const applications = collectApplicableCombatRules({
        phase, actionKind, profileActionId, sources: ruleSources, periods: rulePeriods,
        usedFrequencyKeys: usedRuleFrequencyKeys,
        state: { ...ruleProfileState, ...attack, damage: totalDamageApplied, healed, conditionsApplied, conditionsRemoved, defeated,
          reactionProfiles: currentPermissionProfiles() }
      });
      markCombatRuleApplications(applications, usedRuleFrequencyKeys);
      allRuleApplications = allRuleApplications.concat(applications);
      lateResultEffects.push(...triggeredResultEffects(applications));
      const conflicts = mergeCombatRuleEffects(applications).conflicts;
      if (Array.isArray(conflicts) && conflicts.length) followRuleConflicts.push({ phase, applications: conflicts });
    });
    // Result effects are applied once after all triggering phases have been
    // collected. They do not recursively trigger another phase in the same
    // resolution; this prevents reaction loops while keeping the full ledger.
    const lateEffectStart = effectResults.length;
    await applyEffectList(lateResultEffects);
    // Core lifecycle checks still apply to late damage and interruption. Their
    // reactions cannot recursively add another generation of result effects.
    await checkConcentrationEffects(effectResults.slice(lateEffectStart), false);
    damageEffectResults = effectResults.filter(result => result.effect?.type === 'damage' && result.applied && result.recipient !== 'actor');
    totalDamageApplied = damageEffectResults.reduce((sum, result) => sum + Number(result.applied.incoming || 0), 0);
    rawDamageRolled = damageEffectResults.reduce((sum, result) => sum + Number(result.applied.rawIncoming ?? result.amount ?? 0), 0);
    defeated = targetCanBeDefeated && targetHitPoints.current === 0;
    nonlethalDefeat = defeated && effectResults
      .filter(result => result.effect?.type === 'damage' && result.recipient !== 'actor')
      .some(result => result.effect?.nonlethal === true);
    const ruleResourceSnapshots = consumeCombatRuleResources(allRuleApplications, ruleSources, {
      actorId: actor.characterId,
      resourcesByActor: new Map([
        [String(actor.characterId), actorResources],
        [String(target.characterId), targetResources]
      ])
    });
    const preRollLedger = createRuleLedger(preRollApplications, {
      attackModifier: attackModifier - (savingThrowMode ? preRollEffects.savingThrowModifier : preRollEffects.attackModifier),
      targetDefense: targetDefense - (savingThrowMode ? preRollEffects.spellSaveDcModifier : preRollEffects.defenseModifier),
      rollMode: mergeRollModes(profileRollMode, auraRollMode)
    }, { attackModifier, targetDefense, rollMode: safeRollMode });
    const postRollLedger = createRuleLedger(postRollApplications, {
      attackTotal: Number(attackRoll.total), targetDefense, hit: baseAttackState.hit
    }, {
      attackTotal: Number(attackRoll.total) + postAttackModifier,
      targetDefense: targetDefense + postDefenseModifier,
      hit: postRollAttackState.hit
    });
    const postHitLedger = createRuleLedger(postHitApplications, {
      hit: postRollAttackState.hit,
      damage: damageRoll?.rawTotal ?? damageRoll?.total ?? null
    }, { hit: postHitAttackState.hit, damage: damageRoll?.total ?? null });
    const preDamageLedger = createRuleLedger(preDamageApplications, {
      hit: postHitAttackState.hit,
      damage: damageRoll?.rawTotal ?? damageRoll?.total ?? null
    }, { hit: preDamageAttackState.hit, damage: damageRoll?.total ?? null });
    const firstDamageResult = damageEffectResults[0];
    const summaryDamageRoll = damageRoll || (firstDamageResult && (firstDamageResult.roll || {
      notation: String(firstDamageResult.amount), keptDice: [], modifier: 0, total: firstDamageResult.amount
    }));
    const baseResolution = {
      schemaVersion: 4,
      rulesVersion: COMBAT_EVALUATION_RULES_VERSION,
      resolutionId: createResolutionId(),
      actionType: 'attack',
      resolutionMode,
      actorId: actor.characterId,
      actorName: actor.name,
      targetId: target.characterId,
      targetName: target.name,
      actorPersistence: actor.persistence || null,
      targetPersistence: target.persistence || null,
      weapon: { ...weapon },
      weaponGrip: actor.weaponGrip || 'one-handed',
      ...(actor.selectedAction?.nonDamaging ? { nonDamaging: true } : {}),
      mechanicNotes: Array.isArray(actor.selectedAction?.mechanicNotes) ? actor.selectedAction.mechanicNotes.slice(0, 8) : [],
      secondarySaves,
      ...(riding.checks.length ? { mountedHitChecks: riding.checks } : {}),
      ...(riding.snapshot ? { targetSupportEquipmentSnapshot: riding.snapshot } : {}),
      followUpAttacks,
      wardResolution,
      targetConditionSnapshot: JSON.stringify(targetConditions) !== JSON.stringify(existingTemporaryConditions) ? {
        before: existingTemporaryConditions,
        after: targetConditions,
        applied: appliedTemporaryCondition ?? null
      } : null,
      actorConditionSnapshot: JSON.stringify(actorConditions) !== JSON.stringify(existingActorConditions) ? {
        before: existingActorConditions,
        after: actorConditions
      } : null,
      actorHitPointSnapshot: JSON.stringify(actorHitPoints) !== JSON.stringify({
        current: actor.currentHitPoints,
        maximum: actor.maximumHitPoints,
        temporary: actor.temporaryHitPoints || 0
      }) ? {
        before: {
          current: actor.currentHitPoints,
          maximum: actor.maximumHitPoints,
          temporary: actor.temporaryHitPoints || 0
        },
        after: actorHitPoints
      } : null,
      targetResourceSnapshot: JSON.stringify(targetResources) !== JSON.stringify(targetResourceBaseline || []) ? {
        before: targetResourceBaseline || [],
        after: targetResources
      } : null,
      effectResults,
      ...(actor.fieldAreaOnly ? {fieldAreaOnly:true} : {}),
      profileActionId: actor.profileActionId || '',
      ...(actor.selectedAction?.catalogReference ? { catalogReference: { ...actor.selectedAction.catalogReference } } : {}),
      profileActionKind: actor.profileActionKind || 'weapon',
      castLevel: actor.selectedAction?.castLevel ?? actor.selectedAction?.spellLevel ?? null,
      resourceCosts: effectiveResourceCosts.map(cost => ({ ...cost })),
      actorResourceSnapshot: JSON.stringify(actorResources) !== JSON.stringify(resourceCheck.applied.before) ? {
        before: resourceCheck.applied.before,
        after: actorResources,
        changes: resourceCheck.applied.changes
      } : null,
      actorInventorySnapshot: ammunition.changed ? {
        before: ammunition.before,
        after: ammunition.after,
        ammunitionUse: ammunition.use
      } : null,
      actorChannelingSnapshot,
      actorConcentrationSnapshot,
      targetConcentrationSnapshot,
      targetChannelingSnapshot,
      defeat: defeated ? {
        occurred: true,
        ...(decisive ? {godMode:true} : {}),
        status: 'incapacitated',
        nonlethal: nonlethalDefeat,
        dead: false,
        requiresNarrativeDecision: true
      } : null,
      ruleApplications: [...preRollLedger, ...postRollLedger, ...postHitLedger, ...preDamageLedger, ...allRuleApplications.filter(application => ![...preRollApplications, ...postRollApplications, ...postHitApplications, ...preDamageApplications].includes(application))],
      ruleConflicts: [
        ['pre-roll', preRollEffects.conflicts],
        ['post-roll', evaluated.postRollConflicts],
        ['post-hit', postHitEffects.conflicts],
        ['pre-damage', preDamageEffects.conflicts]
      ].filter(([, conflicts]) => Array.isArray(conflicts) && conflicts.length).map(([phase, conflicts]) => ({
        phase,
        applications: conflicts
      })).concat(followRuleConflicts, secondarySaves.filter(save => save.conflicts?.length)
        .map(save => ({ phase: 'post-secondary-save', applications: save.conflicts }))),
      ruleResourceSnapshots,
      usedRuleFrequencyKeys: [...usedRuleFrequencyKeys],
      actorCombatProfile: actor.aiSnapshot || null,
      targetCombatProfile: target.aiSnapshot || null,
      auraContext: {
        relationship,
        distanceMeters,
        actorOnTarget: actorAuraOnTarget,
        targetOnActor: targetAuraOnActor
      },
      originalDescription: String(description || '').slice(0, 5000),
      attack: {
        ...naturalRollReceipt(attackRoll),
        ...(actor.fieldPosition?.length && !savingThrowMode && !automaticMode ? { fieldPosition: actor.fieldPosition } : {}),
        notation: attackNotation,
        naturalRoll: Number(attackRoll.natural),
        diceResults: Array.isArray(attackRoll.dice) ? attackRoll.dice.slice() : [],
        keptDice: Array.isArray(attackRoll.keptDice) ? attackRoll.keptDice.slice() : [],
        modifier: attackModifier + postAttackModifier,
        total: Number(attackRoll.total) + postAttackModifier,
        targetDefense: targetDefense + postDefenseModifier,
        resolutionMode,
        rollOwner: savingThrowMode ? 'target' : 'actor',
        saveAttribute: savingThrowMode ? actor.actionSaveAttribute : '',
        saveSucceeded: attack.saveSucceeded,
        forcedSuccess: cheatEnabled,
        ...(godModeHit ? {godModeHit:true} : {}),
        ...(target.godMode && damageEffectResults.length ? {godModeProtected:true} : {}),
        rollMode: safeRollMode,
        criticalSuccess: attack.criticalSuccess,
        criticalFailure: attack.criticalFailure,
        hit: attack.hit,
        visualMode: attackRoll.visualMode || 'text',
        rollId: attackRoll.id || ''
      },
      damage: summaryDamageRoll ? {
        rollSource: damageRoll ? 'primary' : 'effect',
        notation: summaryDamageRoll.notation,
        diceResults: Array.isArray(summaryDamageRoll.keptDice) ? summaryDamageRoll.keptDice.slice() : [],
        modifier: Number(summaryDamageRoll.modifier) || 0,
        ...(summaryDamageRoll.criticalDamage ? { criticalDamage: summaryDamageRoll.criticalDamage } : {}),
        ...(summaryDamageRoll.damageMultiplier ? { damageMultiplier: summaryDamageRoll.damageMultiplier, unmultipliedTotal: summaryDamageRoll.unmultipliedTotal } : {}),
        total: totalDamageApplied,
        primaryTotal: summaryDamageRoll.primaryTotal == null ? Number(summaryDamageRoll.total) : Number(summaryDamageRoll.primaryTotal),
        rawTotal: rawDamageRolled,
        damageReduction: Number(summaryDamageRoll.damageReduction || 0) + damageEffectResults.reduce((sum, result) => sum + Number(result.applied?.equipmentProtection?.reduction || 0), 0),
        halvedBySave: !!summaryDamageRoll.halvedBySave,
        damageType: resolveCombatEffectDamageType(primaryDamageEffect || firstDamageResult?.effect, weapon),
        damageResponse: damageEffectResults[0]?.applied?.damageResponse || null,
        visualMode: summaryDamageRoll.visualMode || 'text',
        rollId: summaryDamageRoll.id || ''
      } : null,
      targetSnapshot: {
        currentHitPoints: target.currentHitPoints,
        hitPointsBefore: target.currentHitPoints,
        hitPointsAfter: targetHitPoints.current,
        temporaryHitPointsBefore: target.temporaryHitPoints || 0,
        temporaryHitPointsAfter: targetHitPoints.temporary,
        defeated,
        maximumHitPoints: target.maximumHitPoints,
        defense: targetDefense,
        armorName: target.armor?.name || ''
      },
      resolvedAt: new Date().toISOString()
    };
    if (rollContext.conditionUsage.actorIds.length) {
      const before = baseResolution.actorConditionSnapshot?.before || actor.temporaryConditions || [];
      const after = baseResolution.actorConditionSnapshot?.after || actorConditions;
      baseResolution.actorConditionSnapshot = { before, after: consumeConditionUsage(after, rollContext.conditionUsage.actorIds) };
    }
    if (rollContext.conditionUsage.targetIds.length) {
      const before = baseResolution.targetConditionSnapshot?.before || target.temporaryConditions || [];
      const after = baseResolution.targetConditionSnapshot?.after || targetConditions;
      baseResolution.targetConditionSnapshot = { ...baseResolution.targetConditionSnapshot, before, after: consumeConditionUsage(after, rollContext.conditionUsage.targetIds) };
    }
    if (rollContext.conditionUsage.actorIds.length || rollContext.conditionUsage.targetIds.length) baseResolution.conditionUsage = { actorConditionIds: rollContext.conditionUsage.actorIds, targetConditionIds: rollContext.conditionUsage.targetIds };
    attachTechniqueDisarm(baseResolution, target);
    if (options.opportunityAttack) return baseResolution;
    return attachPreparedCounter(baseResolution, actor, target, { ...options, projectResponse }, (counterActor, counterTarget, distance) => {
      const dice = this.dice.forCounter?.(0) || this.dice;
      return new CombatResolutionService(dice).resolvePreparedAttack({ actor: counterActor, target: counterTarget }, {
        counterAttack: true, skipResourceCosts: true, skipChanneling: true, encounter: options.encounter,
        relationship: options.relationship, distanceMeters: distance ?? options.distanceMeters,
        rulePeriods: options.rulePeriods, usedRuleFrequencyKeys: new Set(baseResolution.usedRuleFrequencyKeys)
      });
    });
  }
}

export const combatResolutionInternals = Object.freeze({ normalizeRollMode, evaluateSavingThrowRoll });
