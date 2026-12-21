import { encounterCombatant, godModeAttack } from './combat-god-mode.js';
import { resolvePreparedCounterProfile } from './combat-counter-resolution.js';
import { getCombatRollContext } from './combat-resolution-service.js?v=20260928-equipment-art-v4';
import { getCombatAttackNumbers, evaluateCombatAttackRoll } from './combat-attack-evaluation.js?v=20260928-equipment-art-v4';
import { parseDamageFormula, combineDamageFormulas, buildDamageNotation } from './rules/combat-mvp-rules.js';
import { getBonusDamageFormulas, getUniversalDamageBonus, getCombatEffectAttributeModifier } from './combat-profile-model.js?v=20260928-equipment-art-v4';
import { resolveCombatEffectDamageType } from './combat-effect-model.js';
import { getNaturalRollDistribution } from './combat-natural-roll-policy.js';
import { getNaturalRollPolicy } from './combat-profile-model.js';

export function estimateCombatHitChance(actor, target, options = {}) {
  if (!actor || !target || actor.selectedAction?.compatible === false || actor.equipmentPreparation?.error
    || target.totalDefense == null || actor.selectedAction?.kind === 'equipment-switch') return null;
  actor = encounterCombatant(actor, options.encounter);
  if (godModeAttack(actor, target, actor.selectedAction?.effects, options))
    return { probability:1, label:'Treffer', rollMode:'normal', godModeHit:true };
  const context = getCombatRollContext(actor, target, options);
  if (context.automaticMode) return { probability: 1, label: 'Automatisch', rollMode: 'normal' };
  const numbers = getCombatAttackNumbers(actor, target, context);
  const { attackModifier } = numbers;
  let probability = 0;
  const roller = context.savingThrowMode ? target : actor;
  for (const { natural, weight } of getNaturalRollDistribution(roller, context.safeRollMode)) {
    const trial = { ...context, usedRuleFrequencyKeys: new Set(context.usedRuleFrequencyKeys),
      ruleProfileState: { ...context.ruleProfileState, reactionBudget: context.ruleProfileState.reactionBudget?.fork() } };
    const { attack } = evaluateCombatAttackRoll(actor, target, { natural, total: natural + attackModifier, naturalRollPolicy: getNaturalRollPolicy(roller) }, trial, numbers);
    if (attack.hit) probability += weight;
  }
  return { probability: Math.max(0, Math.min(1, probability)), label: context.savingThrowMode ? 'Wirkung' : 'Treffer', rollMode: context.safeRollMode };
}

// Bounded sum distribution also handles negative bonuses and the zero damage floor.
export function averageDamageFormula(formula, bonus = 0) {
  const parsed = parseDamageFormula(formula);
  const terms = parsed.terms || [parsed];
  const modifier = parsed.fixedModifier + (Number(bonus) || 0);
  const minimum = terms.reduce((sum, term) => sum + term.diceCount, 0) + modifier;
  if (minimum >= 0) return terms.reduce((sum, term) => sum + term.diceCount * (term.sides + 1) / 2, modifier);
  let distribution = [1];
  for (const term of terms) for (let die = 0; die < term.diceCount; die += 1) {
    const next = Array(distribution.length + term.sides).fill(0);
    distribution.forEach((weight, sum) => { for (let face = 1; face <= term.sides; face += 1) next[sum + face] += weight / term.sides; });
    distribution = next;
  }
  return distribution.reduce((sum, weight, value) => sum + weight * Math.max(0, value + modifier), 0);
}

// Formula and mean describe the same normal main hit as the damage resolver.
// Structured effects take precedence over the legacy weapon/roll formula.
function getPrimaryDamagePreview(actor = {}, selectedEffect = null, secondary = false) {
  if (actor.selectedAction?.kind === 'equipment-switch') return null;
  const effects = actor.selectedAction?.effects || [];
  const primary = selectedEffect || effects.find(effect => effect.type === 'damage' && !['miss', 'save-success'].includes(effect.on) && effect.target !== 'self');
  if (effects.length && !primary) return null;
  const damageType = resolveCombatEffectDamageType(primary, actor.weapon);
  if (primary?.amount > 0 && !primary.formula) {
    const modifier = getUniversalDamageBonus(actor) + getCombatEffectAttributeModifier(actor, primary);
    const average = Math.max(0, Number(primary.amount) + modifier);
    return { notation: String(average), modifier, damageType, average };
  }
  const formula = primary?.formula || actor.weapon?.damageFormula;
  if (!formula) return null;
  const fixedBase = primary && actor.selectedAction?.fixedDamageEffectId === primary.id;
  const formulas = [formula, ...(secondary || fixedBase || actor.selectedAction?.inheritBonusDamage === false ? [] : getBonusDamageFormulas(actor))];
  const modifier = (secondary || fixedBase ? getUniversalDamageBonus(actor) : (Number(actor.damageModifier) || 0)) + getCombatEffectAttributeModifier(actor, primary);
  try {
    const combined = combineDamageFormulas(formulas);
    return { notation: buildDamageNotation(combined, modifier), modifier, damageType, average: averageDamageFormula(combined, modifier) };
  } catch {
    // Invalid imported formulas remain visible for correction, without a guessed mean.
    return { notation: `${formulas.join('+')}${modifier ? `${modifier > 0 ? '+' : ''}${modifier}` : ''}`, modifier, damageType, average: null };
  }
}

export function getCombatDamagePreview(actor = {}) {
  const damageEffects = (actor.selectedAction?.effects || []).filter(effect => effect.type === 'damage'
    && !['miss', 'save-success'].includes(effect.on) && effect.target !== 'self');
  if (damageEffects.length < 2) return getPrimaryDamagePreview(actor);
  const parts = damageEffects.map((effect, index) => getPrimaryDamagePreview(actor, effect, index > 0)).filter(Boolean);
  if (!parts.length) return null;
  return {
    notation: parts.map(part => part.notation).join(' + '),
    damageType: parts.map(part => part.damageType).join(' + '),
    modifier: parts.reduce((sum, part) => sum + part.modifier, 0),
    average: parts.every(part => part.average != null) ? parts.reduce((sum, part) => sum + part.average, 0) : null,
    parts
  };
}

export function estimateCombatDamage(actor = {}) {
  return getCombatDamagePreview(actor)?.average ?? null;
}

export function getExplicitAttackSequencePreview(actor = {}) {
  const follow = actor.selectedAction?.followUpAttack;
  if (!follow?.enabled || !follow.steps?.length) return [];
  const primary = getCombatDamagePreview(actor);
  const modifier = Number(actor.damageModifier || 0) + (actor.selectedAction.inheritDamageModifier === false
    ? Number(actor.unscaledDamageModifier ?? actor.selectedAction.unscaledDamageModifier ?? 0) : 0);
  return [primary, ...follow.steps.map(step => {
    const formula = combineDamageFormulas([step.damageFormula, ...(step.inheritBonusDamage === false ? [] : getBonusDamageFormulas(actor))]);
    const bonus = (step.inheritDamageModifier === false ? 0 : modifier) + Number(follow.damageBonus || 0);
    return { notation: buildDamageNotation(formula, bonus), modifier: bonus, average: averageDamageFormula(formula, bonus) };
  })].filter(Boolean);
}

export function formatCombatChance(chance) {
  if (!chance) return '';
  if (chance.label === 'Automatisch') return 'Automatisch';
  return `${(chance.probability * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} % ${chance.label}`;
}

// Preview uses the exact trigger resolver; switching weapons/grip later changes
// the counter's eventual values, never the already paid preparation.
export function getPreparedCounterPreview(profile) {
  const condition = profile.selectedAction?.effects?.map(effect => effect.condition).find(c => c?.counterAttack?.enabled);
  if (!condition) return null;
  const counter = resolvePreparedCounterProfile(profile, condition);
  if (!counter) return null;
  return { attackModifier: counter.attackModifier, damage: getCombatDamagePreview(counter),
    secondarySave: counter.selectedAction.secondarySave, rollMode: 'advantage' };
}
