import { prepareTorchHand } from './combat-torch-inventory.js';
import { applyCombatResourceCosts } from './combat-state-model.js?v=20260928-equipment-art-v4';
import { getCombatWeaponLoadout, normalizeCombatLoadout, validateCombatLoadout, usesCharacterWeaponLoadout } from './combat-weapon-loadout.js';
import { DEFAULT_MELEE_WEAPON, withEquippedCombatWeapon } from './combat-equipment-state.js';
import { normalizeCombatProfileWeapons } from './combat-profile-model.js';
import { getCombatMounts, getCombatSupportEquipment, canCarryCombatShield, withCombatSupportEquipment } from './combat-support-equipment.js';
import { hasPairedCombatTraining } from './combat-paired-weapons.js';
import { getAutofilledCenyrCombatProfile } from '../classes/cenyr/cenyr-combat-profile-autofill.js';
import { reconcileClassDamageRevisions } from '../classes/class-damage-revisions.js';
import { getEquipmentPreparationCosts, describeEquipmentPreparationCosts } from '../character-equipment/equipment-preparation-costs.js';

export function prepareCombatEquipment(character, requested, { free = false, torchClock } = {}) {
  // A creature's named attacks are validated against its authoritative sheet.
  // They are not the character inventory's left/right hand loadout.
  if (!usesCharacterWeaponLoadout(character)) return { character, preparation: null };
  const loadout = normalizeCombatLoadout(requested);
  if (!loadout) return { character, preparation: null };
  const stored = character.combatProfile || {};
  const storedWeapons = Array.isArray(stored.weapons) ? stored.weapons : [];
  const needsDefault = !storedWeapons.some(weapon => weapon.equipped)
    || loadout.rightWeaponId === DEFAULT_MELEE_WEAPON.id && !storedWeapons.some(weapon => weapon.id === DEFAULT_MELEE_WEAPON.id);
  const profile = needsDefault ? { ...stored, weapons: normalizeCombatProfileWeapons(stored) } : stored;
  if (needsDefault) character = { ...character, combatProfile: profile };
  const before = getCombatWeaponLoadout(profile);
  const support = getCombatSupportEquipment(profile);
  const right = (profile.weapons || []).find(weapon => weapon.id === loadout.rightWeaponId);
  const shieldId = loadout.shieldId ?? (loadout.leftWeaponId || !canCarryCombatShield(right) ? '' : support.shieldId);
  const mountId = loadout.mountId ?? support.mountId;
  const shieldError = shieldId && (!(profile.armorItems || []).some(item => item.kind === 'shield' && item.id === shieldId)
    || loadout.leftWeaponId || !canCarryCombatShield(right)) ? 'Der Schild ist nicht verfügbar oder die linke Hand ist bereits belegt.' : '';
  const mountError = mountId && !getCombatMounts(character).some(mount => mount.id === mountId)
    ? 'Dieses Reittier gehört nicht zur verfügbaren Ausrüstung der Figur.' : '';
  const left = (profile.weapons || []).find(weapon => weapon.id === loadout.leftWeaponId);
  const pairError = left && !hasPairedCombatTraining(getAutofilledCenyrCombatProfile(reconcileClassDamageRevisions(profile)), right, left)
    ? 'Für den Kampf mit zwei Waffen fehlt eine passende erlernte Zweiwaffentechnik.' : '';
  const torch = prepareTorchHand(character.inventory,loadout,left || shieldId || !canCarryCombatShield(right),torchClock);
  const error = validateCombatLoadout(profile, loadout) || pairError || shieldError || mountError || torch.error;
  if (error) return { character, preparation: { error, costs: [] } };
  const supportChanged = support.shieldId !== shieldId || support.mountId !== mountId;
  const changed = before.rightWeaponId !== loadout.rightWeaponId || before.leftWeaponId !== loadout.leftWeaponId || supportChanged;
  if (!changed && !torch.inventory) return { character, preparation: null };
  const equipped = torch.inventory ? {...character,inventory:torch.inventory} : character;
  const enteringShield = support.shieldId !== shieldId ? (profile.armorItems || []).find(item => item.id === shieldId && item.kind === 'shield') : null;
  return {
    character: withCombatSupportEquipment(withEquippedCombatWeapon(equipped, loadout.rightWeaponId, loadout.leftWeaponId), { shieldId, mountId }),
    preparation: {
      ...(torch.inventory ? {torchBefore:character.inventory} : {}),
      before: { ...torch.before, rightWeaponId: before.rightWeaponId, leftWeaponId: before.leftWeaponId, ...support }, after: { ...loadout, shieldId, mountId },
      free, error: '', costs: free ? [] : getEquipmentPreparationCosts(enteringShield)
    }
  };
}

export function reserveCombatEquipment(profile, preparation) {
  if (!preparation) return profile;
  const payment = applyCombatResourceCosts(profile.resources || [], preparation.costs);
  const error = preparation.error || (!payment.sufficient ? `Für den Ausrüstungswechsel fehlen ${describeEquipmentPreparationCosts(preparation.costs)}. Hebe den Wechsel auf oder passe frühere Abschnitte an.` : '');
  return { ...profile, resources: error ? profile.resources : payment.after,
    equipmentPreparation: { ...preparation, error, resourcesBefore: profile.resources || [] } };
}

export function attachCombatEquipmentPreparation(resolution, actor) {
  const preparation = actor.equipmentPreparation;
  if (!preparation || preparation.error) return resolution;
  return { ...resolution,
    equipmentPreparation: { before: preparation.before, after: preparation.after, free: preparation.free, costs: preparation.costs },
    actorResourceSnapshot: { after: actor.resources, ...resolution.actorResourceSnapshot, before: preparation.resourcesBefore },
    actorEquippedWeaponSnapshot: {
      before: preparation.before.rightWeaponId, after: preparation.after.rightWeaponId,
      offHandBefore: preparation.before.leftWeaponId, offHandAfter: preparation.after.leftWeaponId,
      supportBefore: { shieldId: preparation.before.shieldId, mountId: preparation.before.mountId },
      supportAfter: { shieldId: preparation.after.shieldId, mountId: preparation.after.mountId }
    }
  };
}
