import {applyTypedCombatDamage} from '../generated/combat/combat-effect-model.js';
import {normalizeCombatHitPointState} from '../generated/combat/combat-hit-point-state.js';

export function hazardReceipt(profile,exposure,persistence){
  const before=normalizeCombatHitPointState(profile);
  const conditions=profile.temporaryConditions||[];
  const result=applyTypedCombatDamage(before,exposure.damage,profile,{conditions,damageType:exposure.damageType});
  const after=result.after;
  return {actionType:'terrain',actionName:exposure.damageType,targetId:profile.characterId,targetName:profile.name,
    exposure,targetPersistence:persistence,targetSnapshot:{maximumHitPoints:before.maximum,
      hitPointsBefore:before.current,hitPointsAfter:after.current,temporaryHitPointsBefore:before.temporary,
      temporaryHitPointsAfter:after.temporary},targetConditionSnapshot:{before:conditions,after:result.conditions}};
}
