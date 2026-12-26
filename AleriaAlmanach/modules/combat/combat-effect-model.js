import { applyCombatDamage, normalizeCombatHitPointState } from './combat-hit-point-state.js';
import { applyBerserkSurvival } from './combat-berserk-state.js';
import { consumeDamageGuard } from './combat-damage-guard.js';
import { resolveEquipmentDamageProtection } from '../character-equipment/equipment-damage-protection.js';
import { applyRegenerationFireExposure, applyTenebriumExposure, isMagicalCreature } from './combat-creature-traits.js';
import { normalizeConditionDuration, normalizeRuntimeCondition } from './combat-condition-duration.js?v=20260906-character-vitality-v1';
import { getCombatStoredConditions } from './combat-runtime-condition-projection.js';

export const COMBAT_EFFECT_TYPES = Object.freeze([
  'damage', 'healing', 'temporary-hit-points', 'apply-condition', 'remove-condition',
  'restore-resource', 'spend-resource', 'move', 'summon', 'buff', 'debuff', 'interrupt', 'narrative'
]);

const EFFECT_TYPES = new Set(COMBAT_EFFECT_TYPES);
const TARGETS = new Set(['self', 'target', 'allies', 'enemies', 'all', 'selected']);
const DAMAGE_RESPONSES = new Set(['normal', 'resistant', 'vulnerable', 'immune']);
const MAGIC_SCOPES = new Set(['any', 'magical', 'nonmagical']);

export function resolveCombatEffectDamageType(effect = {}, weapon = {}) {
  return (effect?.inheritWeaponDamageType ? weapon.damageType : (effect?.damageType || weapon.damageType)) || 'physisch';
}

// Pick the die at resolution time. A target can lose or regain HP after selecting the spell.
export function resolveCombatEffectFormula(effect, actor, target) {
  if (effect.scaling === 'hit-die-and-tenth-maximum') {
    return { ...effect, formula: `1d${actor.hitPoints?.hitDie || 8}+${Math.ceil(actor.maximumHitPoints / 10)}` };
  }
  if (effect.woundedFormula && target.currentHitPoints < target.maximumHitPoints) {
    return { ...effect, formula: effect.woundedFormula };
  }
  return effect;
}

function text(value, maximum = 240) {
  return String(value || '').trim().slice(0, maximum);
}

function number(value, fallback = 0, minimum = -999999, maximum = 999999) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(minimum, Math.min(maximum, parsed));
}

function boolean(value, fallback = false) {
  return value == null ? fallback : value === true || value === 'true' || value === 1 || value === '1';
}

export function normalizeDamageAffinity(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const response = text(source.response, 30);
  const magicScope = text(source.magicScope, 30);
  return {
    id: text(source.id || `damage-affinity-${index + 1}`, 160),
    damageType: text(source.damageType || source.type || 'all', 100).toLocaleLowerCase('de'),
    response: DAMAGE_RESPONSES.has(response) ? response : 'normal',
    magicScope: MAGIC_SCOPES.has(magicScope) ? magicScope : 'any',
    source: text(source.source, 180),
    notes: text(source.notes, 1000)
  };
}

export function normalizeCombatEffect(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const id = text(source.id || `effect-${index + 1}`, 160);
  const type = text(source.type, 40);
  const target = text(source.target, 30);
  const condition = source.condition && typeof source.condition === 'object'
    ? normalizeRuntimeCondition({
        ...source.condition,
        id: source.condition.id || id,
        // Let the runtime normalizer migrate legacy counters when no explicit
        // duration model exists; an empty permanent model would erase them.
        durationModel: source.condition.durationModel || source.durationModel
      })
    : null;
  return {
    id,
    type: EFFECT_TYPES.has(type) ? type : 'damage',
    target: TARGETS.has(target) ? target : 'target',
    amount: number(source.amount, 0, 0),
    ...(source.scaling === 'hit-die-and-tenth-maximum' ? { scaling: source.scaling } : {}),
    ...(type === 'healing' && source.target === 'self' && source.scaling === 'target-hit-points-lost'
      ? { scaling: source.scaling, ...(source.scalingFactor === 0.5 ? { scalingFactor: 0.5 } : {}) } : {}),
    ...(type === 'temporary-hit-points' && source.temporaryUntilOwnContribution === true ? { temporaryUntilOwnContribution: true } : {}),
    ...(['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'].includes(source.bonusAttribute) ? { bonusAttribute: source.bonusAttribute } : {}),
    formula: text(source.formula || source.amountFormula || source.damageFormula, 80),
    ...(type === 'damage' && source.woundedFormula ? { woundedFormula: text(source.woundedFormula, 80) } : {}),
    damageType: text(source.damageType || 'physisch', 100),
    inheritWeaponDamageType: boolean(source.inheritWeaponDamageType),
    magical: boolean(source.magical),
    on: ['always', 'hit', 'miss', 'save-success', 'save-failure'].includes(text(source.on, 30)) ? text(source.on, 30) : 'hit',
    resourceId: text(source.resourceId, 160),
    condition,
    conditionId: text(source.conditionId, 180),
    conditionTags: text(source.conditionTags, 500),
    movementMeters: number(source.movementMeters, 0, -9999, 9999),
    movementKind: ['push', 'pull', 'move'].includes(text(source.movementKind, 30)) ? text(source.movementKind, 30) : 'move',
    summon: source.summon && typeof source.summon === 'object' ? {
      creatureId: text(source.summon.creatureId, 180),
      name: text(source.summon.name, 180),
      count: Math.max(1, Math.trunc(number(source.summon.count, 1, 1, 50))),
      partyId: text(source.summon.partyId, 100),
      duration: normalizeConditionDuration(source.summon.duration)
    } : null,
    concentration: boolean(source.concentration),
    channelComments: Math.trunc(number(source.channelComments, 0, 0, 99)),
    nonlethal: boolean(source.nonlethal),
    notes: text(source.notes, 1600)
  };
}

export function normalizeCombatEffects(values = []) {
  return (Array.isArray(values) ? values : []).slice(0, 30).map(normalizeCombatEffect);
}

export function needsImplicitCombatDamage(action = {}, kind = '') {
  const effects = Array.isArray(action?.effects) ? action.effects : [];
  return !action?.nonDamaging && (!effects.length || (kind === 'weapon'
    && effects.some(effect => effect.condition?.presetId && ['apply-condition', 'buff', 'debuff'].includes(effect.type))
    && !effects.some(effect => effect.type === 'damage')));
}

export function inferCombatEffectTargetLimit(effects = []) {
  return effects.some(effect => ['selected', 'allies', 'enemies', 'all'].includes(effect.target)) ? 20 : 1;
}

const damageAliases = Object.freeze({ fire: 'feuer', lightning: 'blitz', elektrisch: 'blitz', elektrizität: 'blitz',
  thunder: 'schall', donner: 'schall', sonic: 'schall' });

function damageKind(value) {
  const key = text(value || 'physisch', 100).toLocaleLowerCase('de');
  return damageAliases[key] || key;
}

function affinityMatches(affinity, kinds, magical) {
  const types = Array.isArray(kinds) ? kinds : [damageKind(kinds)];
  if (affinity.damageType !== 'all' && !types.includes(damageKind(affinity.damageType))) return false;
  if (affinity.magicScope === 'magical' && !magical) return false;
  if (affinity.magicScope === 'nonmagical' && magical) return false;
  return true;
}

export function resolveDamageResponse(profile = {}, { damageType = 'physisch', magical = false, weaponMaterial = '', conditions } = {}) {
  if (profile.godMode) return { response:'immune', multiplier:0, sources:[{source:'GOD-Modus',response:'immune'}] };
  // One material weakness replaces the ordinary physical affinity for this
  // strike. Existing vulnerability cannot double the same blow a second time.
  if (weaponMaterial === 'tenebrit' && isMagicalCreature(profile))
    return { response:'vulnerable', multiplier:2, sources:[{source:'Tenebrit',damageType:'tenebrit',response:'vulnerable'}] };
  const conditionSources = conditions == null ? profile.conditions || [] : [...getCombatStoredConditions(profile), ...conditions];
  const traitAffinities = [...(profile.quirks || []), ...conditionSources].filter(q => q.active !== false)
    .flatMap(q => (q.mechanics?.damageAffinities || []).map(a => ({ ...a, source: q.name })));
  const matches = [...(Array.isArray(profile.damageAffinities) ? profile.damageAffinities : []), ...traitAffinities]
    .map(normalizeDamageAffinity)
    .filter(affinity => affinityMatches(affinity, [damageKind(damageType), weaponMaterial].filter(Boolean), magical));
  const response = matches.some(item => item.response === 'immune') ? 'immune'
    : (matches.some(item => item.response === 'resistant') && matches.some(item => item.response === 'vulnerable') ? 'normal'
      : (matches.some(item => item.response === 'resistant') ? 'resistant'
        : (matches.some(item => item.response === 'vulnerable') ? 'vulnerable' : 'normal')));
  return { response, sources: matches, multiplier: response === 'immune' ? 0 : (response === 'resistant' ? 0.5 : (response === 'vulnerable' ? 2 : 1)) };
}

export function applyTypedCombatDamage(state = {}, amount = 0, profile = {}, options = {}) {
  // Invulnerability wins even against a second GOD participant. An ordinary
  // target loses exactly the two remaining HP pools, independent of reductions.
  if (profile.godMode || options.godModeHit) {
    const incoming = profile.godMode ? 0 : (Number(state.current) || 0) + (Number(state.temporary) || 0);
    return { ...applyCombatDamage(state,incoming), conditions:options.conditions || profile.temporaryConditions || [],
      rawIncoming:incoming, damageResponse:profile.godMode ? resolveDamageResponse(profile,options)
        : {response:'normal',multiplier:1,sources:[]}, godMode:profile.godMode ? 'protected' : 'defeat' };
  }
  const damageResponse = resolveDamageResponse(profile, options);
  const adjusted = damageResponse.response === 'resistant'
    ? Math.floor(Math.max(0, Number(amount) || 0) / 2)
    : (damageResponse.response === 'vulnerable' ? Math.max(0, Number(amount) || 0) * 2
      : (damageResponse.response === 'immune' ? 0 : Math.max(0, Number(amount) || 0)));
  const bypass = Math.max(0, Number(options.reductionBypass) || 0);
  const guarded = consumeDamageGuard(options.conditions || profile.temporaryConditions || [], adjusted, { reductionBypass: bypass });
  const equipmentProtection = resolveEquipmentDamageProtection(profile, options.damageType, adjusted - guarded.reduction,
    { reductionBypass: Math.max(0, bypass - (guarded.bypassedReduction || 0)), magical: options.magical === true });
  const bypassed = (guarded.bypassedReduction || 0) + (equipmentProtection.bypassedReduction || 0);
  const protectedAmount = Math.max(0, adjusted - guarded.reduction - equipmentProtection.reduction);
  const loss = applyCombatDamage(state, protectedAmount);
  const bound = loss.defeated && profile.encounterTags?.includes('tenebrit-gebunden') && options.weaponMaterial !== 'tenebrit';
  const applied = applyBerserkSurvival(bound
    ? { ...applyCombatDamage(state, loss.absorbedByTemporary + loss.before.current - 1), protectedByMaterial:true }
    : loss, guarded.conditions);
  const fireState = applyRegenerationFireExposure(applied.conditions, profile, damageKind(options.damageType), protectedAmount, applied.after.temporary);
  return { ...applied, ...(bypassed ? { bypassedReduction: bypassed } : {}), ...(equipmentProtection.reduction > 0 ? { equipmentProtection } : {}),
    conditions: applyTenebriumExposure(fireState, profile, [damageKind(options.damageType), options.weaponMaterial], protectedAmount),
    ...(guarded.guard ? { damageGuard: guarded.guard } : {}), rawIncoming: Math.max(0, Number(amount) || 0), damageResponse };
}

export function applyCreatureBurnDamage(state, amount, conditions) {
  return { ...applyCombatDamage(state, amount), conditions, rawIncoming: amount,
    damageResponse: { response: 'normal', sources: [], multiplier: 1 } };
}

export function applyCombatHealing(state = {}, amount = 0) {
  const before = normalizeCombatHitPointState(state);
  const requested = Math.max(0, Number(amount) || 0);
  const restored = Math.min(requested, Math.max(0, before.maximum - before.current));
  return { before, after: { ...before, current: before.current + restored }, requested, restored };
}

export function applyTemporaryHitPoints(state = {}, amount = 0) {
  const before = normalizeCombatHitPointState(state);
  const offered = Math.max(0, Number(amount) || 0);
  const after = { ...before, temporary: Math.max(before.temporary, offered) };
  return { before, after, offered, granted: Math.max(0, after.temporary - before.temporary) };
}

export const combatEffectModelInternals = Object.freeze({ affinityMatches, DAMAGE_RESPONSES, MAGIC_SCOPES });
