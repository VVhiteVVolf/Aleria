import { resolvePreparedWeaponAttackProfile } from './combat-weapon-response.js';
import { consumeCombatAmmunition } from './combat-ammunition.js';
import { validateCombatActorProfile } from './combat-profile-resolver.js';
import { compactCombatResolution } from './combat-resolution-storage.js';
import { resolveTechniqueDamageFormula } from './combat-technique-damage.js';
import { resolveTechniqueSaveDc } from './combat-technique-save-dc.js';
import { getConditionArmorBonus } from './combat-armor-stances.js';
import { getJungdracheSharedCounterOrigin } from '../combat-styles/drachentanz/techniques/jungdrache-shared-techniques.js?v=20261103-curriculum-v1';

function afterProfile(profile, result, role) {
  const conditions = result[`${role}ConditionSnapshot`]?.after || profile.temporaryConditions || [];
  const oldTemporary = new Set((profile.temporaryConditions || []).map(condition => condition.id));
  const combinedConditions = (profile.conditions || []).filter(c => !oldTemporary.has(c.id)).concat(conditions);
  const beforeArmor = getConditionArmorBonus(profile.conditions);
  const afterArmor = getConditionArmorBonus(combinedConditions);
  const hp = role === 'target' ? { current: result.targetSnapshot.hitPointsAfter, temporary: result.targetSnapshot.temporaryHitPointsAfter }
    : result.actorHitPointSnapshot?.after;
  return { ...profile, currentHitPoints: hp?.current ?? profile.currentHitPoints, temporaryHitPoints: hp?.temporary ?? profile.temporaryHitPoints,
    droppedWeapons: [...(profile.droppedWeapons || []), ...(result.sceneItemEvents || [])
      .filter(event => event.operation === 'drop' && event.sourceActorId === profile.characterId)],
    ...(result[`${role}SupportEquipmentSnapshot`]?.after?.mountId === '' ? { combat: { ...profile.combat, mounted: false, mountId: '' } } : {}),
    conditions: combinedConditions, temporaryConditions: conditions,
    totalDefense: profile.totalDefense - beforeArmor + afterArmor,
    resources: result[`${role}ResourceSnapshot`]?.after || profile.resources,
    inventory: result[`${role}InventorySnapshot`]?.after || profile.inventory,
    concentration: result[`${role}ConcentrationSnapshot`] ? result[`${role}ConcentrationSnapshot`].after : profile.concentration,
    channeling: result[`${role}ChannelingSnapshot`] ? result[`${role}ChannelingSnapshot`].after : profile.channeling };
}

export function resolvePreparedCounterProfile(defender, stance) {
  const prepared = resolvePreparedWeaponAttackProfile(defender, { rollMode: 'advantage' });
  if (!prepared) return null;
  const heldAction = { ...prepared.selectedAction, secondarySave: stance.counterAttack.secondarySave
    ? { ...stance.counterAttack.secondarySave, dc: resolveTechniqueSaveDc(stance.counterAttack.secondarySave, defender, prepared.weapon) } : null };
  const model = stance.counterAttack.damageModel;
  const origin = getJungdracheSharedCounterOrigin(stance);
  const formula = model ? resolveTechniqueDamageFormula({ ...origin, damageModel: model }, heldAction.weapon, defender) : heldAction.weapon.damageFormula;
  const action = model ? { ...heldAction, formula, weapon: { ...heldAction.weapon, damageFormula: formula } } : heldAction;
  return { ...prepared, weapon: action.weapon, selectedAction: action };
}

function mergeCounterResult(result, counter, originalActor) {
  const hpBefore = result.actorHitPointSnapshot?.before || { current: originalActor.currentHitPoints, maximum: originalActor.maximumHitPoints, temporary: originalActor.temporaryHitPoints || 0 };
  result.actorHitPointSnapshot = { before: hpBefore, after: { current: counter.targetSnapshot.hitPointsAfter,
    maximum: counter.targetSnapshot.maximumHitPoints, temporary: counter.targetSnapshot.temporaryHitPointsAfter } };
  if (counter.actorHitPointSnapshot) {
    result.targetSnapshot.hitPointsAfter = counter.actorHitPointSnapshot.after.current;
    result.targetSnapshot.temporaryHitPointsAfter = counter.actorHitPointSnapshot.after.temporary;
  }
  for (const [outer, inner] of [['actor', 'target'], ['target', 'actor']]) {
    for (const kind of ['Condition', 'Resource', 'Inventory', 'Concentration', 'Channeling', 'SupportEquipment']) {
      const snapshot = counter[`${inner}${kind}Snapshot`];
      if (!snapshot) continue;
      const key = `${outer}${kind}Snapshot`;
      result[key] = { ...snapshot, before: result[key]?.before ?? snapshot.before };
    }
  }
  // Counter rules have their own actor/target orientation and remain nested in their receipt.
  result.usedRuleFrequencyKeys = [...new Set([...(result.usedRuleFrequencyKeys || []), ...(counter.usedRuleFrequencyKeys || [])])];
  for (const kind of ['ruleResourceSnapshots', 'ruleAbilitySnapshots']) {
    result[kind] = [...(result[kind] || []), ...(counter[kind] || [])];
  }
  result.sceneItemEvents = [...(result.sceneItemEvents || []), ...(counter.sceneItemEvents || [])];
}

/** One prepaid stance, one response; resolve uses the ordinary combat pipeline without recursion. */
export async function attachPreparedCounter(result, actor, target, options, resolve) {
  if (options.counterAttack || !['weapon', 'technique'].includes(result.profileActionKind)
    || result.resolutionMode !== 'weapon-attack' || actor.characterId === target.characterId) return result;
  const missed = [result.attack, ...(result.followUpAttacks || []).map(entry => entry.attack)].some(attack => attack?.hit === false);
  if (!missed) return result;
  const targetAfter = afterProfile(target, result, 'target');
  const blocked = targetAfter.temporaryConditions.find(condition => condition.active !== false && condition.blockPreparedCounter);
  if (blocked) {
    result.mechanicNotes = [...(result.mechanicNotes || []), `${blocked.name}: Automatische Konter sind vorübergehend gesperrt.`];
    return result;
  }
  const stance = targetAfter.temporaryConditions.find(condition => condition.active !== false && condition.counterAttack?.enabled);
  if (!stance) return result;
  const actorAfter = afterProfile(actor, result, 'actor');
  targetAfter.temporaryConditions = targetAfter.temporaryConditions.filter(condition => condition.id !== stance.id);
  targetAfter.conditions = targetAfter.conditions.filter(condition => condition.id !== stance.id);
  const counterActor = resolvePreparedCounterProfile(targetAfter, stance);
  let unavailable = !counterActor ? 'Keine geführte, verfügbare Waffe.' : '';
  if (counterActor && !validateCombatActorProfile(counterActor).ready) unavailable = 'Die Figur kann nicht mehr gegenangreifen.';
  if (actorAfter.currentHitPoints <= 0) unavailable = 'Das angreifende Ziel ist bereits kampfunfähig.';
  const spatial = !unavailable && options.projectResponse?.(counterActor, actorAfter);
  if (spatial?.error) {
    // The prepaid stance still waits for a valid opening until its normal expiry.
    result.counterAttacks = [{ stance: stance.name, actorName: target.name, skipped: spatial.error }];
    return result;
  }
  result.targetConditionSnapshot = { before: result.targetConditionSnapshot?.before || target.temporaryConditions || [], after: targetAfter.temporaryConditions };
  if (!unavailable) {
    try { consumeCombatAmmunition(counterActor.inventory, counterActor.weapon.ammunition); }
    catch (error) { unavailable = error.message; }
  }
  if (unavailable) { result.counterAttacks = [{ stance: stance.name, actorName: target.name, skipped: unavailable }]; return result; }
  const counter = await resolve(spatial?.actor ?? counterActor, spatial?.target ?? actorAfter, spatial?.distance);
  mergeCounterResult(result, counter, actor);
  result.counterAttacks = [{ stance: stance.name, actorName: target.name, targetName: actor.name, resolution: compactCombatResolution(counter) }];
  return result;
}
