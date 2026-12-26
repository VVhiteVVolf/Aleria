import { normalizeCombatResourceCosts } from './combat-action-economy.js?v=20260905-resource-balance-v2';
import { canUseEquippedCombatShield } from './combat-weapon-loadout.js';
import { normalizeCombatEffects, resolveCombatEffectDamageType } from './combat-effect-model.js?v=20260928-equipment-art-v4';
import { getCombatResolutionTree, getCommentCombatResolutionGroups } from './combat-resolution-tree.js';
import { getCombatAttackRange } from './combat-attack-range.js';
import { getCombatSupportEquipment } from './combat-support-equipment.js';
import { getCombatReactionBlock } from './combat-action-permission.js';
import { getCombatRuleDistance } from './combat-rule-distance.js';
import { getCombatStoredConditions } from './combat-runtime-condition-projection.js';
import { withManaDizziness } from './combat-mana-dizziness.js';
import '../scene-regeneration/scene-regeneration-policy.js';

export const COMBAT_RULE_PHASES = Object.freeze([
  'pre-roll', 'pre-secondary-save', 'post-secondary-save', 'post-roll', 'post-hit', 'pre-damage', 'pre-hit-damage', 'on-damaged', 'post-damage',
  'on-heal', 'on-condition-applied', 'on-condition-removed', 'on-resource-spent',
  'on-defeat', 'on-concentration-check', 'on-channel-progress', 'on-combat-start', 'on-combat-end'
]);
const RULE_PHASES = new Set(COMBAT_RULE_PHASES);
const RULE_RECIPIENTS = new Set(['actor', 'target']);
const RULE_RELATIONS = new Set(['self', 'ally', 'enemy', 'any']);
const RULE_ACTIVATIONS = new Set(['passive', 'reaction']);
const RULE_FREQUENCIES = new Set(['always', 'comment', 'scene', 'day']);
const RULE_CONDITIONS = new Set(['always', 'would-hit', 'would-miss', 'critical-hit', 'critical-failure', 'save-failed', 'save-succeeded']);
const RULE_OUTCOMES = new Set([
  'none', 'force-hit', 'force-miss', 'force-critical-hit',
  'force-save-success', 'force-save-failure', 'force-skill-success', 'force-skill-failure'
]);
const ROLL_MODES = new Set(['normal', 'advantage', 'disadvantage']);
const ACTION_KINDS = new Set(['weapon', 'technique', 'ability', 'spell', 'prayer', 'song', 'skill']);
const ACTION_SCOPES = new Set(['entry', 'global']);
const ACTION_RESOURCE_IDS = new Set(['action', 'bonus-action', 'reaction', 'special-action']);
const RULE_AUTHORITIES = new Set(['normal', 'passive', 'timed', 'reaction', 'absolute']);
const RULE_AUTHORITY_RANK = Object.freeze({ normal: 100, passive: 200, timed: 300, reaction: 400, absolute: 500 });

function text(value, maximum = 160) {
  return String(value || '').trim().slice(0, maximum);
}

function number(value, fallback = 0, minimum = -999, maximum = 999) {
  if (value === '' || value == null) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(minimum, Math.min(maximum, Math.trunc(parsed)));
}

function optionalNumber(value, minimum = 0, maximum = 9999) {
  if (value === '' || value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(minimum, Math.min(maximum, parsed));
}

function boolean(value, fallback = false) {
  if (value == null) return fallback;
  if (typeof value === 'string') return ['true', '1', 'on'].includes(value);
  return Boolean(value);
}

function normalizedList(value, maximum = 20) {
  const source = Array.isArray(value) ? value : String(value || '').split(',');
  return [...new Set(source
    .map(item => text(item, 120).toLocaleLowerCase('de'))
    .filter(Boolean))].slice(0, maximum);
}

function tagKey(value) {
  return text(value, 160)
    .toLocaleLowerCase('de')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function collectProfileTags(profile = {}) {
  const values = [...(profile.encounterTags || [])];
  const genus = [profile.creatureType, profile.creatureSpecies, profile.creatureGenus].join(' ');
  if (/\b(?:tiere?|haustier|reittier|pferde?|hunde?|katzen?|vögel|vogel|wölfe|wolf|warg[e]?|bär(?:en)?|reptilien)\b/i.test(genus)) values.push('tier');
  const conditions = [...getCombatStoredConditions(profile), ...(Array.isArray(profile.temporaryConditions) ? profile.temporaryConditions : [])];
  [profile.quirks, conditions, profile.abilities].forEach(entries => {
    (Array.isArray(entries) ? entries : []).forEach(entry => {
      if (entry?.active === false) return;
      values.push(entry?.name);
      values.push(...String(entry?.tags || '').split(/[,;·]/));
    });
  });
  return new Set(values.map(tagKey).filter(Boolean));
}

export function sanitizeCombatRuleEffects(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const rollMode = text(source.rollMode || source.attackRollMode, 24);
  const outcome = text(source.outcome, 40);
  return {
    attackModifier: number(source.attackModifier ?? source.attack, 0, -99, 99),
    defenseModifier: number(source.defenseModifier ?? source.armorClass, 0, -99, 99),
    savingThrowModifier: number(source.savingThrowModifier ?? source.savingThrow, 0, -99, 99),
    spellSaveDcModifier: number(source.spellSaveDcModifier ?? source.spellSaveDc, 0, -99, 99),
    skillModifier: number(source.skillModifier ?? source.skill, 0, -99, 99),
    damageModifier: number(source.damageModifier ?? source.damage, 0, -999, 999),
    damageReduction: number(source.damageReduction, 0, 0, 9999),
    damageReductionBypass: number(source.damageReductionBypass, 0, 0, 9999),
    ...(source.preventAdvantage === true ? { preventAdvantage: true } : {}),
    rollMode: ROLL_MODES.has(rollMode) ? rollMode : 'normal',
    outcome: RULE_OUTCOMES.has(outcome) ? outcome : 'none'
  };
}

export function sanitizeCombatTriggerRule(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const phase = text(source.phase, 30);
  const recipient = text(source.recipient, 30);
  const sourceRelation = text(source.sourceRelation || source.relation, 30);
  const activation = text(source.activation, 30);
  const frequency = text(source.frequency || source.firstPer, 30);
  const condition = text(source.condition || source.when, 40);
  const actionScope = text(source.actionScope, 30);
  const authority = text(source.authority, 30);
  const actionKinds = (Array.isArray(source.actionKinds) ? source.actionKinds : String(source.actionKinds || '').split(','))
    .map(value => text(value, 30))
    .filter(value => ACTION_KINDS.has(value));
  return {
    id: text(source.id, 120) || `combat-rule-${index + 1}`,
    name: text(source.name, 140),
    enabled: boolean(source.enabled, true),
    phase: RULE_PHASES.has(phase) ? phase : 'post-roll',
    recipient: RULE_RECIPIENTS.has(recipient) ? recipient : 'actor',
    sourceRelation: RULE_RELATIONS.has(sourceRelation) ? sourceRelation : 'self',
    activation: RULE_ACTIVATIONS.has(activation) ? activation : 'passive',
    frequency: RULE_FREQUENCIES.has(frequency) ? frequency : 'always',
    condition: RULE_CONDITIONS.has(condition) ? condition : 'always',
    actionScope: ACTION_SCOPES.has(actionScope) ? actionScope : '',
    consumeReaction: boolean(source.consumeReaction, true),
    costs: normalizeCombatResourceCosts(source.costs),
    actionKinds: [...new Set(actionKinds)].slice(0, 12),
    ...(source.weaponAttackOnly === true ? { weaponAttackOnly: true } : {}),
    ...(['melee', 'ranged'].includes(source.attackRange) ? { attackRange: source.attackRange } : {}),
    ...(source.requiredActorId ? { requiredActorId: text(source.requiredActorId, 180) } : {}),
    ...(source.requiredTargetId ? { requiredTargetId: text(source.requiredTargetId, 180) } : {}),
    ...(source.saveAttributes ? { saveAttributes: normalizedList(source.saveAttributes) } : {}),
    skillIds: normalizedList(source.skillIds),
    ...(source.damageTypes ? { damageTypes: normalizedList(source.damageTypes) } : {}),
    requiredTargetTags: normalizedList(source.requiredTargetTags),
    ...(source.requiredOtherMark ? { requiredOtherMark: tagKey(source.requiredOtherMark) } : {}),
    radiusMeters: optionalNumber(source.radiusMeters, 0, 9999),
    priority: number(source.priority, 0, -99, 99),
    authority: RULE_AUTHORITIES.has(authority)
      ? authority
      : (activation === 'reaction' ? 'reaction' : 'passive'),
    description: text(source.description, 1000),
    effects: sanitizeCombatRuleEffects(source.effects),
    resultEffects: normalizeCombatEffects(source.resultEffects)
  };
}

function normalizeRules(value) {
  const rules = Array.isArray(value?.triggerRules)
    ? value.triggerRules
    : (value?.triggerRule ? [value.triggerRule] : []);
  return rules.slice(0, 20).map(sanitizeCombatTriggerRule);
}

export function sanitizeCombatTriggerRules(value) {
  return normalizeRules({ triggerRules: value });
}

function entryCollections(profile = {}) {
  return [
    ['quirk', profile.quirks],
    ['condition', withManaDizziness(profile.conditions, profile)],
    ['ability', profile.abilities],
    ['technique', profile.techniques],
    ['weapon', profile.weapons],
    ['armor', (profile.armorItems || []).filter(item => item.kind !== 'shield'
      || (canUseEquippedCombatShield(profile)
        && (item.armorRuleVersion !== 2 || item.id === getCombatSupportEquipment(profile).shieldId)))]
  ];
}

function getEntryProfileActionId(entryKind, entry = {}) {
  const entryId = text(entry?.id, 120);
  if (!entryId) return '';
  if (entryKind === 'technique') return `technique:${entryId}`;
  if (entryKind === 'ability' && entry?.combatUsable === true) return `ability:${entryId}`;
  return '';
}

function getReactionCosts(rule, entryCosts = []) {
  if (rule.activation !== 'reaction') return [];
  const explicit = normalizeCombatResourceCosts(rule.costs);
  const inherited = normalizeCombatResourceCosts(entryCosts);
  let costs = explicit.length
    ? explicit
    : inherited.filter(cost => !ACTION_RESOURCE_IDS.has(cost.resourceId) || cost.resourceId === 'reaction');
  if (rule.consumeReaction === false) return costs.filter(cost => cost.resourceId !== 'reaction');
  if (!costs.some(cost => cost.resourceId === 'reaction')) {
    costs = costs.concat({
      id: `reaction-${rule.id}`,
      resourceId: 'reaction',
      name: 'Reaktion',
      amount: 1,
      scope: 'comment'
    });
  }
  return normalizeCombatResourceCosts(costs);
}

export function collectCombatTriggerRules(profile = {}) {
  const result = [];
  entryCollections(profile).forEach(([entryKind, entries]) => {
    (Array.isArray(entries) ? entries : []).forEach((entry, entryIndex) => {
      if (entry?.active === false) return;
      if (['weapon', 'armor'].includes(entryKind) && entry?.equipped !== true) return;
      normalizeRules(entry).forEach((rule, ruleIndex) => {
        if (!rule.enabled) return;
        const entryId = text(entry?.id, 120) || `${entryKind}-${entryIndex + 1}`;
        const entryActionId = getEntryProfileActionId(entryKind, entry);
        const actionScope = rule.actionScope || (entryActionId ? 'entry' : 'global');
        result.push({
          ...rule,
          entryKind,
          entryId,
          entryName: text(entry?.name, 140) || rule.name || 'Unbenannte Regel',
          actionScope,
          requiredActionId: actionScope === 'entry' ? entryActionId : '',
          requiredWeaponId: entryKind === 'weapon' ? entryId : '',
          requiredInventoryItemId: entryKind === 'weapon' ? text(entry.inventoryItemId, 120) : '',
          ruleIndex,
          costs: getReactionCosts(rule, entry?.costs),
          abilityUsesCurrent: entryKind === 'ability' ? number(entry?.usesCurrent, 0, 0, 999) : null,
          abilityUsesMaximum: entryKind === 'ability' ? number(entry?.usesMaximum, 0, 0, 999) : null
        });
      });
    });
  });
  return result.sort((first, second) => first.priority - second.priority || first.entryName.localeCompare(second.entryName, 'de'));
}

function relationAllows(rule, source = {}) {
  const relation = rule.recipient === 'actor' ? source.relationToActor : source.relationToTarget;
  return ['self', 'ally', 'enemy'].includes(relation)
    && (rule.sourceRelation === 'any' || rule.sourceRelation === relation);
}

function distanceAllows(rule, source = {}) {
  if (rule.radiusMeters == null) return true;
  const distance = getCombatRuleDistance(source, rule.id, rule.recipient, `${rule.entryKind}:${rule.entryId}:${rule.id}`);
  return distance != null && distance <= rule.radiusMeters;
}

function conditionAllows(rule, state = {}) {
  if (rule.condition === 'save-failed') return state.saveSucceeded === false;
  if (rule.condition === 'save-succeeded') return state.saveSucceeded === true;
  if (rule.condition === 'would-hit') return state.hit === true;
  if (rule.condition === 'would-miss') return state.hit === false;
  if (rule.condition === 'critical-hit') return state.criticalSuccess === true;
  if (rule.condition === 'critical-failure') return state.criticalFailure === true;
  return true;
}

function phaseAllows(rule, phase, state) {
  const saveOutcome = rule.effects.outcome.startsWith('force-save-');
  const explicitSave = saveOutcome || rule.condition === 'save-failed' || rule.condition === 'save-succeeded';
  if (phase === 'post-secondary-save' && rule.phase === 'post-roll') return explicitSave || !!rule.saveAttributes?.length;
  if (rule.phase !== phase) return false;
  return !saveOutcome || !!state.saveAttribute || state.saveSucceeded != null
    || state.actorProfile?.actionResolutionMode === 'saving-throw' || phase === 'on-concentration-check';
}

function actionAllows(rule, actionKind, profileActionId = '', state = {}) {
  if (rule.requiredActorId && rule.requiredActorId !== state.actorProfile?.characterId) return false;
  if (rule.requiredTargetId && rule.requiredTargetId !== state.targetProfile?.characterId) return false;
  if (rule.saveAttributes?.length && !rule.saveAttributes.includes(state.saveAttribute
    || (state.actorProfile?.actionResolutionMode === 'saving-throw' ? state.actorProfile.actionSaveAttribute : ''))) return false;
  if (rule.weaponAttackOnly && state.actorProfile?.actionResolutionMode !== 'weapon-attack') return false;
  if (rule.attackRange && rule.attackRange !== getCombatAttackRange(state.actorProfile)) return false;
  if (rule.damageTypes?.length) {
    const actor = state.actorProfile || {}, weapon = actor.weapon || {};
    const effects = normalizeCombatEffects(Array.isArray(actor.selectedAction?.effects) ? actor.selectedAction.effects : actor.actionEffects || []);
    const damageEffects = effects.filter(effect => effect.type === 'damage' && effect.target !== 'self');
    const effectTypes = damageEffects.map(effect => resolveCombatEffectDamageType(effect, weapon));
    // Match the resolver: structured effects replace implicit weapon damage.
    // An empty legacy action retains its base unless explicitly non-damaging.
    const hasBaseDamage = effects.length === 0 && !actor.selectedAction?.nonDamaging;
    const types = state.saveContext && Object.hasOwn(state.saveContext, 'damageType') ? [state.saveContext.damageType]
      : [...(hasBaseDamage ? [weapon.damageType] : []), ...effectTypes];
    const damageTypes = types.filter(Boolean).map(type => String(type).toLowerCase());
    if (!rule.damageTypes.some(type => damageTypes.includes(type))) return false;
  }
  if (rule.requiredWeaponId) {
    if (!['weapon', 'technique'].includes(actionKind)) return false;
    const weapon = state.actorProfile?.weapon;
    if (weapon?.id !== rule.requiredWeaponId
      && !(rule.requiredInventoryItemId && weapon?.inventoryItemId === rule.requiredInventoryItemId)) return false;
  }
  if (rule.actionKinds.length && !rule.actionKinds.includes(actionKind)
    && !(actionKind === 'saving-throw' && rule.saveAttributes?.length && rule.actionKinds.includes(state.saveContext?.actionKind))) return false;
  if (rule.skillIds.length && (actionKind !== 'skill' || !rule.skillIds.includes(String(state.skillId || '').toLocaleLowerCase('de')))) return false;
  if (rule.actionScope === 'entry' && !rule.requiredActionId) return false;
  return !rule.requiredActionId || rule.requiredActionId === String(profileActionId || '');
}

function targetTagsAllow(rule, state = {}) {
  if (rule.requiredOtherMark && !(state.targetProfile?.temporaryConditions || []).some(condition => condition.active !== false
    && tagKey(condition.creatureMark) === rule.requiredOtherMark && condition.sourceActorId
    && condition.sourceActorId !== state.actorProfile?.characterId
    && (!condition.creatureMarkParty || !state.actorPartyId || condition.creatureMarkParty === state.actorPartyId))) return false;
  if (!rule.requiredTargetTags.length) return true;
  const available = state.targetTags instanceof Set
    ? new Set([...state.targetTags].map(tagKey).filter(Boolean))
    : collectProfileTags(state.targetProfile || {});
  return rule.requiredTargetTags.every(required => available.has(tagKey(required)));
}

export function getCombatRuleApplicationKey(source = {}, rule = {}) {
  return [source.actorId, rule.entryKind, rule.entryId, rule.id].map(value => text(value, 160)).join(':');
}

function frequencyKey(source, rule, periods = {}) {
  if (rule.entryKind === 'class-passive') return rule.classUsedKey;
  if (rule.frequency === 'always') return '';
  const period = text(periods[rule.frequency], 240);
  return `${getCombatRuleApplicationKey(source, rule)}@${rule.frequency}:${period}`;
}

function usedInPeriod(source, rule, context = {}) {
  const key = frequencyKey(source, rule, context.periods);
  if (!key) return false;
  return context.usedFrequencyKeys?.has(key) || false;
}

function selectedRule(source, rule) {
  const selected = new Set(Array.isArray(source.selectedRuleIds) ? source.selectedRuleIds.map(String) : []);
  return selected.has(String(rule.id)) || selected.has(`${rule.entryKind}:${rule.entryId}:${rule.id}`);
}

export function collectApplicableCombatRules({
  phase,
  actionKind = 'weapon',
  profileActionId = '',
  state = {},
  sources = [],
  periods = {},
  usedFrequencyKeys = new Set(),
  ruleCache = null
} = {}) {
  const context = { periods, usedFrequencyKeys };
  const applications = [];
  sources.forEach(source => {
    const rules = ruleCache?.get(source.profile) || collectCombatTriggerRules(source.profile);
    if (ruleCache && source.profile) ruleCache.set(source.profile, rules);
    const sourceActorId = String(source.actorId || '');
    const currentPermissionProfile = (sourceActorId && [...(state.reactionProfiles || []), state.actorProfile, state.targetProfile]
      .find(profile => profile && String(profile.characterId || '') === sourceActorId)) || source.profile;
    const reactionBlocked = getCombatReactionBlock(currentPermissionProfile);
    const derived = getClassCombatPassiveRules({
      source, currentProfile: currentPermissionProfile, phase, state, periods, usedFrequencyKeys, sources
    }).map(rule => ({
      ...sanitizeCombatTriggerRule(rule), ...rule, effects: sanitizeCombatRuleEffects(rule.effects),
      resultEffects: normalizeCombatEffects(rule.resultEffects), requiredActionId: ''
    }));
    rules.concat(derived).forEach(rule => {
      if (!phaseAllows(rule, phase, state) || !actionAllows(rule, actionKind, profileActionId, state) || !targetTagsAllow(rule, state)) return;
      if (!relationAllows(rule, source) || !distanceAllows(rule, source) || !conditionAllows(rule, state)) return;
      if (rule.activation === 'reaction' && (reactionBlocked || !selectedRule(source, rule))) return;
      if (rule.supportEvidence && reactionBlocked) return;
      if (rule.activation === 'passive' && source.passiveRulesAllowed === false && !rule.supportEvidence) return;
      if (usedInPeriod(source, rule, context)) return;
      const applicationKey = getCombatRuleApplicationKey(source, rule);
      const usedKey = frequencyKey(source, rule, periods);
      applications.push({
        applicationKey,
        usedKey,
        sourceActorId: text(source.actorId, 160),
        sourceActorName: text(source.actorName, 160),
        sourceRole: text(source.sourceRole, 40),
        relationToActor: text(source.relationToActor, 20),
        relationToTarget: text(source.relationToTarget, 20),
        entryKind: rule.entryKind,
        entryId: rule.entryId,
        entryName: rule.entryName,
        ruleId: rule.id,
        ruleName: rule.name || rule.entryName,
        phase: rule.phase,
        activation: rule.activation,
        frequency: rule.frequency,
        condition: rule.condition,
        recipient: rule.recipient,
        sourceRelation: rule.sourceRelation,
        priority: rule.priority,
        authority: rule.authority,
        authorityRank: RULE_AUTHORITY_RANK[rule.authority] || RULE_AUTHORITY_RANK.normal,
        effects: { ...rule.effects },
        resultEffects: rule.resultEffects.map(effect => ({ ...effect })),
        costs: rule.activation === 'reaction' ? rule.costs.map(cost => ({ ...cost })) : [],
        consumesAbilityUse: rule.activation === 'reaction' && rule.entryKind === 'ability' && rule.abilityUsesMaximum > 0
      });
    });
  });
  const sorted = applications.sort((first, second) => first.priority - second.priority || first.ruleName.localeCompare(second.ruleName, 'de')
    || first.sourceActorId.localeCompare(second.sourceActorId));
  const classSupport = sorted.filter(rule => rule.entryKind === 'class-passive' && rule.sourceRole === 'support');
  const strongest = classSupport.length > 1 ? classSupport.reduce((best, rule) =>
    Math.max(rule.effects.damageReduction, rule.effects.savingThrowModifier) > Math.max(best.effects.damageReduction, best.effects.savingThrowModifier)
      ? rule : best) : null;
  const eligible = strongest ? sorted.filter(rule => !classSupport.includes(rule) || rule === strongest) : sorted;
  return state.reactionBudget ? eligible.filter(rule => state.reactionBudget.tryReserve(rule)) : eligible;
}

export function mergeCombatRuleEffects(applications = []) {
  const effects = sanitizeCombatRuleEffects();
  const rollModes = [];
  let outcome = 'none';
  applications.forEach(application => {
    const current = sanitizeCombatRuleEffects(application.effects);
    Object.keys(effects).forEach(key => {
      if (['rollMode', 'outcome', 'preventAdvantage'].includes(key)) return;
      effects[key] += Number(current[key] || 0);
    });
    if (current.rollMode !== 'normal') rollModes.push(current.rollMode);
    if (current.preventAdvantage) effects.preventAdvantage = true;
    // Outcome forcing is resolved below using explicit authority, not array order.
  });
  const advantage = rollModes.includes('advantage');
  const disadvantage = rollModes.includes('disadvantage');
  effects.rollMode = advantage === disadvantage ? 'normal' : (advantage ? 'advantage' : 'disadvantage');
  const forcing = applications
    .map(application => ({
      application,
      outcome: sanitizeCombatRuleEffects(application.effects).outcome,
      rank: Number(application.authorityRank) || RULE_AUTHORITY_RANK[application.authority] || RULE_AUTHORITY_RANK.normal,
      priority: Number(application.priority) || 0
    }))
    .filter(item => item.outcome !== 'none')
    .sort((left, right) => right.rank - left.rank || right.priority - left.priority);
  const highestRank = forcing[0]?.rank ?? null;
  const highestPriority = forcing.find(item => item.rank === highestRank)?.priority ?? null;
  const finalists = forcing.filter(item => item.rank === highestRank && item.priority === highestPriority);
  const finalistOutcomes = [...new Set(finalists.map(item => item.outcome))];
  const conflicts = finalistOutcomes.length > 1 ? finalists.map(item => ({
    outcome: item.outcome,
    sourceActorId: item.application.sourceActorId,
    sourceActorName: item.application.sourceActorName,
    ruleName: item.application.ruleName,
    authority: item.application.authority,
    priority: item.priority
  })) : [];
  outcome = conflicts.length ? 'none' : (finalistOutcomes[0] || 'none');
  effects.outcome = outcome;
  effects.conflicts = conflicts;
  return effects;
}

export function markCombatRuleApplications(applications = [], usedFrequencyKeys = new Set()) {
  applications.forEach(application => {
    if (application.usedKey) usedFrequencyKeys.add(application.usedKey);
  });
  return usedFrequencyKeys;
}

export function deriveCombatRuleFrequencyKeys(comments = []) {
  const keys = new Set();
  const owners = new Map();
  (Array.isArray(comments) ? comments : []).forEach(comment => {
    if (globalThis.AleriaSceneRegenerationPolicy.isComment(comment)) {
      const regenerated = new Set(comment.sceneRegeneration.participants.map(participant => String(participant?.actorId || '')).filter(Boolean));
      for (const [key, actorId] of owners) if (regenerated.has(actorId)) {
        keys.delete(key);
        owners.delete(key);
      }
      return;
    }
    const skills = (comment.commentSegments || []).map(segment => segment?.skillResolution).filter(Boolean);
    const maneuverSaves = skills.flatMap(skill => (skill.herausforderungCombatResults || [])
      .filter(result => result?.type === 'weapon-maneuver' && result.save).map(result => result.save));
    const roots = [...getCommentCombatResolutionGroups(comment).flat(), ...skills, ...maneuverSaves, comment.sceneElementDetection].filter(Boolean);
    for (const root of roots) for (const { resolution } of getCombatResolutionTree(root)) {
      for (const application of resolution.ruleApplications || []) {
        const storedKey = text(application.usedKey, 500);
        if (!storedKey) continue;
        keys.add(storedKey);
        // Modern receipts carry the owning source explicitly, including support
        // rules. Older used-key-only receipts retain it before the entry kind.
        const owner = text(application.sourceActorId, 160)
          || storedKey.match(/^(.*?):(?:quirk|condition|ability|technique|weapon|armor):/)?.[1] || '';
        owners.set(storedKey, owner);
      }
    }
  });
  return keys;
}

export const combatTriggerRuleInternals = Object.freeze({
  frequencyKey,
  conditionAllows,
  actionAllows,
  distanceAllows,
  relationAllows,
  RULE_AUTHORITY_RANK
});
import { getClassCombatPassiveRules } from '../classes/combat-passives/class-passive-rules.js';
