// Occupied hands describe equipment. Training decides joint damage; holding
// two weapons alone never grants an extra attack.
import { applyDismountSnapshots, canCarryCombatShield } from './combat-support-equipment.js';
import { getCommentCombatResolutionGroups, getStoredCriticalConsequences } from './combat-resolution-tree.js';

export function canUseEquippedCombatShield(profile = {}) {
  const loadout = getCombatWeaponLoadout(profile);
  return !loadout.dualWield && canCarryCombatShield(loadout.right || {});
}

export function isPairedCombatWeapon(weapon = {}) {
  return /^dual-/.test(weapon.weaponProfileId || '') || /\bpaar\b|beidhändig/i.test(`${weapon.name || ''} ${weapon.properties || ''}`);
}

export function canUseCombatOffHand(weapon = {}) {
  return !['unarmed', 'natural', 'bow', 'crossbow', 'firearm', 'shield', 'polearm', 'spear'].includes(weapon.weaponType)
    && !/gro(?:ß|ss)(?:schwert|axt)|zweihänder|langbogen|kurzbogen|armbrust|hellebarde|lanze|partisane|dreizack/i.test(`${weapon.name || ''} ${weapon.properties || ''}`)
    && (Boolean(weapon.versatileDamageFormula) || !/zweihändig/i.test(`${weapon.name || ''} ${weapon.properties || ''}`));
}

export function hasEquippedCombatShield(profile = {}) {
  return Number(profile.armorClass?.shieldBonus) > 0
    || (profile.armorItems || []).some(item => item.equipped && item.kind === 'shield')
    || (profile.weapons || []).some(item => item.weaponType === 'shield'
      && (item.equipped || item.id === profile.combat?.offHandWeaponId));
}

export function getCombatWeaponLoadout(profile = {}) {
  const weapons = Array.isArray(profile.weapons) ? profile.weapons : [];
  const right = weapons.find(weapon => weapon.equipped) || weapons[0] || null;
  const requestedLeft = profile.combat?.offHandWeaponId;
  const leftId = requestedLeft == null ? (isPairedCombatWeapon(right || {}) ? right?.id : '') : String(requestedLeft);
  const left = weapons.find(weapon => weapon.id === leftId) || null;
  const validLeft = right && left && canUseCombatOffHand(right) && canUseCombatOffHand(left)
    && (left.id !== right.id || isPairedCombatWeapon(right));
  return { right, left: validLeft ? left : null, rightWeaponId: right?.id || '', leftWeaponId: validLeft ? left.id : '', dualWield: !!validLeft };
}

export function normalizeCombatLoadout(value) {
  if (!value || typeof value !== 'object') return null;
  return { rightWeaponId: String(value.rightWeaponId || '').trim().slice(0, 180), leftWeaponId: String(value.leftWeaponId || '').trim().slice(0, 180),
    ...(value.torchId != null ? {torchId:String(value.torchId).trim().slice(0,180),torchHand:String(value.torchHand || '').trim().slice(0,5)} : {}),
    ...(value.shieldId != null ? { shieldId: String(value.shieldId).trim().slice(0, 180) } : {}),
    ...(value.mountId != null ? { mountId: String(value.mountId).trim().slice(0, 180) } : {}) };
}

export function validateCombatLoadout(profile, value) {
  const requested = normalizeCombatLoadout(value);
  const weapons = Array.isArray(profile.weapons) ? profile.weapons : [];
  const right = weapons.find(weapon => weapon.id === requested?.rightWeaponId);
  const left = weapons.find(weapon => weapon.id === requested?.leftWeaponId);
  if (!right) return 'Die gewählte rechte Waffe gehört nicht zur Ausrüstung.';
  if (requested.leftWeaponId && !left) return 'Die gewählte linke Waffe gehört nicht zur Ausrüstung.';
  if (left && (!canUseCombatOffHand(right) || !canUseCombatOffHand(left))) return 'Diese Waffe benötigt beide Hände oder eignet sich nicht als zweite Handwaffe.';
  if (left && left.id === right.id && !isPairedCombatWeapon(right)) return 'Eine einzelne Waffe kann nicht gleichzeitig in beiden Händen als Waffenpaar geführt werden.';
  return '';
}

export function getCombatTechniqueWeapon(loadout) {
  const weapon = loadout.right;
  if (!weapon) return null;
  const blade = item => ['sword', 'dagger'].includes(item?.weaponType);
  if (loadout.dualWield && blade(weapon) && blade(loadout.left)) {
    return { ...weapon, weaponProfileId: weapon.weaponType === 'dagger' ? 'dual-daggers' : 'dual-swords', versatileDamageFormula: '' };
  }
  if (isPairedCombatWeapon(weapon) && !loadout.dualWield) return { ...weapon, weaponProfileId: weapon.weaponType === 'dagger' ? 'dagger' : weapon.weaponType };
  return loadout.dualWield ? { ...weapon, versatileDamageFormula: '' } : weapon;
}

// A new declared encounter starts a new opening. Without a declaration the scene
// history supplies that boundary. Server callers pass trusted history only.
export function getActorsWithCombatPosts(comments = []) {
  const actors = new Set();
  for (const comment of comments) {
    if (comment.combatEncounter?.operation === 'start') actors.clear();
    for (const resolution of getCommentCombatResolutionGroups(comment).flat()) {
      if (resolution.actorId) actors.add(String(resolution.actorId));
      applyDismountSnapshots(null, resolution, actors);
      for (const consequence of getStoredCriticalConsequences(resolution)) if (consequence.dismount) actors.add(consequence.actorId);
    }
  }
  return actors;
}
export function usesCharacterWeaponLoadout(character = {}) {
  return character.entityType !== 'creature' && !character.sourceCreatureId;
}
