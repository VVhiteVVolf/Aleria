import { getHealthTaskError, getMovementBlockingCondition } from '../character-health/health-trait-policy.js';

export const activeConditions = profile => [...(profile?.conditions || []), ...(profile?.temporaryConditions || [])]
  .filter(c => c.active !== false);
export function hasPosture(profile, ...ids) {
  return activeConditions(profile).some(c => ids.includes(c.presetId) || ids.includes(c.sourceConditionId) ||
    ids.includes('prone') && (c.prone || /(?:^|[,;·]\s*)(?:liegend|prone)(?:[,;·]|$)/i.test(c.tags || '')));
}

export function availableMovement(profile) {
  if (!profile || profile.currentHitPoints === 0 && !profile.combat?.canActAtZeroHitPoints) return 0;
  const conditions = activeConditions(profile);
  if (getMovementBlockingCondition(profile) || conditions.some(c => c.blocksMovement || c.mechanics?.blocksMovement || c.restraint) ||
      hasPosture(profile, 'stunned','sleeping','unconscious','paralyzed','petrified','restrained','festgehalten','frozen')) return 0;
  if (conditions.some(c => c.sourceConditionId === 'huehnerkralle' || c.id === 'huehnerkralle')) return 6;
  return Math.max(0, Number(profile.movement) || 0);
}

export const DODGE_CONDITION = 'base-dodge';

export function dodging(profile) {
  return activeConditions(profile).some(c => c.sourceConditionId === DODGE_CONDITION)
    && availableMovement(profile) > 0;
}

export function dodgesAttack(defender, attacker) {
  return dodging(defender) && !attacker.fieldConcealed && !hasPosture(defender, 'blinded')
    && !getHealthTaskError(defender, {sense:'vision'});
}
