import { baseMetres, storedPace, usesCreaturePace } from './combat-pace.js';
import { normalizeDevelopment } from '../character-development/development-state.js';
import { projectCombatRuntimeConditions } from './combat-runtime-condition-projection.js';
import { applyManaVolume } from './combat-mana-volume.js';
import { reconcileDevelopmentTraitRevision } from '../character-development/development-trait-revisions.js';
import { getRetiredDevelopmentTrait } from '../character-development/development-retired-traits.js';
import { isHealthTraitMechanicallyActive, resolveHealthWalkingMovement } from '../character-health/health-trait-policy.js';
import { isPsychologicalTraitMechanicallyActive } from '../character-development/development-psychological-policy.js';
import { isFamilyTraitMechanicallyActive } from '../character-development/development-family-policy.js';
import { resolveCombatAttributeEffects } from './combat-attribute-effects.js';
import { normalizeSubstanceState } from '../character-health/substance-profiles.js';
import { getSkillIdentity } from '../skill-checks/skill-definitions.js';
import { normalizeAdditionalClassSelections } from '../character-development/character-training-state.js';
import { YLVA_DUEL_OWNER_ID, describeYlvaTechniques } from '../characters/personal-techniques/ylva-technique-prose.js';
import { normalizeConditionDuration } from './combat-condition-duration.js';
import { withCombatConditionRules } from '../combat-status/combat-condition-rules.js';
import { conditionalWeaponModifier, conditionalSkillModifier, conditionalSaveModifier, personalWeaponAttribute, normalizeWeaponAttributeOverride } from './combat-personal-modifiers.js';
import { isCombatProfileReadModel, freezeCombatProfileReadModel } from './combat-profile-read-model.js';
import { reconcileClassDamageRevisions } from '../classes/class-damage-revisions.js?v=20260905-damage-balance-v1';
import { reconcileFrekiTechniques } from '../creatures/catalog/freki-actions.js';
import { normalizeSpellCatalogReference, resolveCatalogSpellSnapshot } from '../spell-catalog/spell-catalog.js';
import { reconcileSkjaldrCombatProfile } from '../classes/aldrimar/skjaldr-combat-profile.js';
import { reconcileClassSpecialManeuvers } from '../classes/class-special-maneuvers.js';
import { getAldrimarWeaponAttackBonus } from '../classes/aldrimar/aldrimar-combat-rules.js';
import { getCombatWeaponLoadout, canUseEquippedCombatShield } from './combat-weapon-loadout.js';
import { getCombatSupportEquipment } from './combat-support-equipment.js';
import { normalizeEquipmentDamageProtection } from '../character-equipment/equipment-damage-protection.js';
import { sanitizeProjectedEquipmentPassiveEffects } from '../character-equipment/equipment-passive-effects.js';
import { resolveEquipmentImage, projectEquipmentArtwork } from '../character-equipment/equipment-artwork.js?v=20260928-equipment-art-v4';
import { sanitizeRegeneration, getBurningArmorPenalty } from './combat-creature-traits.js';
import { getArmorRoutine, isArmorDexterityUnlocked } from '../classes/armor-routine.js?v=20260906-armor-routine-v1';
import { applyArmorBalance, getArmorDexterityRules } from '../character-equipment/equipment-armor-rules.js';
import { projectCombatEquipmentFromInventory } from '../character-equipment/character-equipment-sync.js';
import { DEFAULT_MELEE_WEAPON } from './combat-equipment-state.js';
import { materializeInventoryItem } from '../item-definitions/item-definition-resolver.js';
import { normalizeItemDefinitionRef } from '../item-definitions/item-definition-model.js';
import { normalizeEquipmentPreparationCosts } from '../character-equipment/equipment-preparation-costs.js';
import { getArmorStanceExcess } from './combat-armor-stances.js';
import { dodging } from './combat-movement.js';
import { mergeRollModes } from './combat-roll-mode.js?v=20260906-effect-rolls-v1';
import { HIT_POINT_VITALITY_VERSION, normalizeHitPointVitality, getStandardHitPointProgression, resolveHitPointProgression, preserveHitPointDeficit } from './combat-hit-point-progression.js?v=20260906-character-vitality-v1';
import {
  ensureCombatActionResources,
  getDefaultActivationCosts,
  normalizeCombatResourceCosts
} from './combat-action-economy.js?v=20260905-resource-balance-v2';
import { normalizeActionPoolChoices, fillActionPoolChoices, COMBAT_RESOURCE_RULES_VERSION } from './combat-action-progression.js?v=20260905-resource-balance-v2';
import {
  ensureSpellSlotResources,
  findSpellSlotResourceId,
  getOrderedSpellSlotResources,
  getSpellSlotLevel
} from './combat-spell-slots.js?v=20260803-character-creation-v1';
import { sanitizeCombatTriggerRules } from './combat-trigger-rules.js?v=20260928-equipment-art-v4';
import {
  normalizeCombatEffects,
  normalizeDamageAffinity
} from './combat-effect-model.js?v=20260928-equipment-art-v4';
import { inferCombatEffectTargetLimit } from './combat-effect-model.js';
import {
  CASTER_TIERS,
  MANA_BYPASS_RESOURCE_IDS,
  getAuraFocusMaximum,
  getCasterManaMaximum,
  getDivineOrInfernalPointsMaximum,
  getFocusMaximum,
  getHighestUnlockedSpellGrade,
  getPactPointsMaximum,
  getSpellManaCost
} from './combat-resource-progression.js?v=20260905-resource-balance-v2';

const PACT_POINTS_RESOURCE_ID = 'pact-points';

export const COMBAT_PROFILE_SCHEMA_VERSION = 11;

export const COMBAT_ATTRIBUTE_DEFINITIONS = Object.freeze([
  { key: 'strength', label: 'Kraft', shortLabel: 'KRF' },
  { key: 'dexterity', label: 'Geschick', shortLabel: 'GES' },
  { key: 'constitution', label: 'Konstitution', shortLabel: 'KON' },
  { key: 'intelligence', label: 'Intelligenz', shortLabel: 'INT' },
  { key: 'wisdom', label: 'Weisheit', shortLabel: 'WEI' },
  { key: 'charisma', label: 'Charisma', shortLabel: 'CHA' }
]);

const ATTRIBUTE_KEYS = new Set(COMBAT_ATTRIBUTE_DEFINITIONS.map(attribute => attribute.key));
const DEXTERITY_MODES = new Set(['full', 'capped', 'none']);
const PROFICIENCY_LEVELS = new Set(['none', 'trained', 'expertise']);
const ROLL_MODES = new Set(['normal', 'advantage', 'disadvantage']);
const RECOVERY_TYPES = new Set(['none', 'short-rest', 'long-rest', 'scene', 'combat', 'day', 'manual']);
const RESOURCE_SCOPES = new Set(['persistent', 'comment']);
const WEAPON_TYPES = new Set(['unarmed', 'sword', 'dagger', 'axe', 'mace', 'spear', 'polearm', 'bow', 'crossbow', 'firearm', 'staff', 'shield', 'improvised', 'natural', 'arcane', 'other']);
const WEAPON_TRAINING = new Set(['simple', 'martial', 'special']);
const ACTIVATION_TYPES = new Set(['action', 'bonus-action', 'reaction', 'special-action', 'passive']);
const ABILITY_DELIVERIES = new Set(['ability', 'weapon', 'spell', 'prayer', 'song']);
const SPELL_RESOLUTION_TYPES = new Set(['spell-attack', 'saving-throw', 'automatic']);
const SPELL_PRESENTATION_KINDS = new Set(['spell', 'prayer', 'song']);
export const COMBAT_WEAPON_TYPE_OPTIONS = Object.freeze([
  ['unarmed', 'Nahkampf / waffenlos'], ['sword', 'Schwert'], ['dagger', 'Dolch'], ['axe', 'Axt'],
  ['mace', 'Keule / Hammer'], ['spear', 'Speer'], ['polearm', 'Stangenwaffe'], ['bow', 'Bogen'],
  ['crossbow', 'Armbrust'], ['firearm', 'Feuerwaffe'], ['staff', 'Stab'], ['shield', 'Schild'],
  ['improvised', 'Improvisiert'], ['natural', 'Natürlicher Angriff'], ['arcane', 'Arkaner Fokus'], ['other', 'Sonstige']
].map(([id, label]) => ({ id, label })));
const DEFAULT_SKILLS = Object.freeze([
  ['Athletik', 'strength'], ['Akrobatik', 'dexterity'], ['Fingerfertigkeit', 'dexterity'],
  ['Heimlichkeit', 'dexterity'], ['Arkane Kunde', 'intelligence'], ['Geschichte', 'intelligence'],
  ['Nachforschungen', 'intelligence'], ['Naturkunde', 'intelligence'], ['Religion', 'intelligence'],
  ['Heilkunde', 'wisdom'], ['Mit Tieren umgehen', 'wisdom'], ['Motiv erkennen', 'wisdom'],
  ['Überleben', 'wisdom'], ['Wahrnehmung', 'wisdom'], ['Auftreten', 'charisma'],
  ['Einschüchtern', 'charisma'], ['Täuschen', 'charisma'], ['Überreden', 'charisma'],
  ['Flirten', 'charisma'], ['Körperbeherrschung', 'constitution']
].map(([name, attributeKey], index) => ({ id: `default-skill-${index + 1}`, name, attributeKey })));
const REQUIRED_SKILLS = Object.freeze([
  { id: 'default-skill-flirt', name: 'Flirten', attributeKey: 'charisma', aliases: ['flirten', 'verführen', 'verfuehren'] },
  { id: 'default-skill-body-control', name: 'Körperbeherrschung', attributeKey: 'constitution', aliases: ['körperbeherrschung', 'koerperbeherrschung'] }
]);
const DEFAULT_RESOURCES = Object.freeze([
  { id: 'inspiration', name: 'Inspiration', current: 0, maximum: 1, recovery: 'manual' },
  { id: 'mana-focus', name: 'Mana', current: 0, maximum: 0, recovery: 'day', scope: 'persistent', category: 'magic' },
  { id: 'focus', name: 'Fokus', current: 0, maximum: 0, recovery: 'day', scope: 'persistent', category: 'focus' },
  { id: 'celestial-points', name: 'Celestiale Punkte', current: 0, maximum: 0, recovery: 'day', scope: 'persistent', category: 'celestial' },
  { id: 'infernal-points', name: 'Infernale Punkte', current: 0, maximum: 0, recovery: 'day', scope: 'persistent', category: 'infernal' },
  { id: 'pact-points', name: 'Paktpunkte', current: 0, maximum: 0, recovery: 'day', scope: 'persistent', category: 'pact' }
]);
function normalizeText(value, maximumLength = 160) {
  return String(value || '').trim().slice(0, maximumLength);
}

function normalizeNumber(value, fallback = 0, minimum = -999, maximum = 9999) {
  if (value === '' || value == null) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(minimum, Math.min(maximum, Math.trunc(parsed)));
}

function normalizeOptionalNumber(value, minimum = 0, maximum = 9999) {
  if (value === '' || value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(minimum, Math.min(maximum, Math.trunc(parsed)));
}

function normalizeBoolean(value, fallback = false) {
  if (value == null) return fallback;
  if (typeof value === 'string') return value === 'true' || value === '1' || value === 'on';
  return Boolean(value);
}

function normalizeId(value, fallback) {
  return normalizeText(value, 120) || fallback;
}

export const COMBAT_PROFILE_ENTRY_LIMIT = 60;

function sanitizeList(value, sanitizer, maximumLength = COMBAT_PROFILE_ENTRY_LIMIT) {
  return (Array.isArray(value) ? value : []).slice(0, maximumLength).map(sanitizer);
}

function getAttributeKey(value, fallback = 'strength') {
  const key = normalizeText(value, 40).toLowerCase();
  return ATTRIBUTE_KEYS.has(key) ? key : fallback;
}

export function normalizeCombatDamageFormula(value) {
  return normalizeText(value, 40).toLowerCase().replace(/\s+/g, '').replace(/w/g, 'd');
}

function sanitizeAttributeKeyList(value) {
  return [...new Set((Array.isArray(value) ? value : [])
    .map(item => normalizeText(item, 20).toLowerCase())
    .filter(key => ATTRIBUTE_KEYS.has(key)))];
}

function sanitizeMechanicalModifiers(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const rollMode = normalizeText(source.attackRollMode || source.rollMode, 20);
  return {
    ...(source.attributeModifiers ? { attributeModifiers: sanitizeList(source.attributeModifiers, m => ({ attributeKey: getAttributeKey(m?.attributeKey, ''), bonus: normalizeNumber(m?.bonus, 0, -30, 30) })).filter(m => m.attributeKey) } : {}),
    ...(source.attributeCaps ? { attributeCaps: sanitizeList(source.attributeCaps, m => ({ attributeKey: getAttributeKey(m?.attributeKey, ''), maximum: normalizeOptionalNumber(m?.maximum, 1, 40) })).filter(m => m.attributeKey && m.maximum != null) } : {}),
    ...(source.dexterityWeaponTypes ? { dexterityWeaponTypes: source.dexterityWeaponTypes.filter(t => WEAPON_TYPES.has(t)) } : {}),
    ...(source.weaponModifiers ? { weaponModifiers: sanitizeList(source.weaponModifiers, m => ({
      weaponTypes: (m.weaponTypes || []).filter(t => WEAPON_TYPES.has(t)),
      ...(m.attackAttributes !== undefined ? { attackAttributes: sanitizeAttributeKeyList(m.attackAttributes) } : {}),
      attack: normalizeNumber(m.attack), damage: normalizeNumber(m.damage) })) } : {}),
    ...(source.skillModifiers ? { skillModifiers: sanitizeList(source.skillModifiers, m => ({ name: normalizeText(m.name), bonus: normalizeNumber(m.bonus) })) } : {}),
    ...(source.skillProficiencies ? { skillProficiencies: sanitizeList(source.skillProficiencies, m => ({ name: normalizeText(m.name), proficiency: PROFICIENCY_LEVELS.has(m.proficiency) ? m.proficiency : 'none' })) } : {}),
    ...(source.damageAffinities ? { damageAffinities: sanitizeList(source.damageAffinities, normalizeDamageAffinity) } : {}),
    ...(source.saveAttributeModifiers ? { saveAttributeModifiers: sanitizeList(source.saveAttributeModifiers, m => ({ attributeKey: getAttributeKey(m.attributeKey), bonus: normalizeNumber(m.bonus, 0, -99, 99) })) } : {}),
    ...(source.saveModifiers ? { saveModifiers: sanitizeList(source.saveModifiers, m => ({ kind: normalizeText(m.kind), bonus: normalizeNumber(m.bonus) })) } : {}),
    attack: normalizeNumber(source.attack, 0, -99, 99),
    ...(source.attackScope === 'weapon' ? { attackScope: 'weapon' } : {}),
    ...(typeof source.blocksActions === 'boolean' ? { blocksActions: source.blocksActions } : {}),
    ...(Number(source.strength) ? { strength: normalizeNumber(source.strength, 0, -30, 30) } : {}),
    damage: normalizeNumber(source.damage, 0, -99, 99),
    ...(source.damageScope === 'all-effects' ? { damageScope: 'all-effects' } : {}),
    armorClass: normalizeNumber(source.armorClass, 0, -99, 99),
    initiative: normalizeNumber(source.initiative, 0, -99, 99),
    skill: normalizeNumber(source.skill, 0, -99, 99),
    savingThrow: normalizeNumber(source.savingThrow, 0, -99, 99),
    ...(source.naturalOneReroll === true ? { naturalOneReroll: true } : {}),
    ...(Number(source.criticalFailureMaximum) > 1 ? { criticalFailureMaximum: Math.trunc(normalizeNumber(source.criticalFailureMaximum, 1, 1, 3)) } : {}),
    spellAttack: normalizeNumber(source.spellAttack, 0, -99, 99),
    spellSaveDc: normalizeNumber(source.spellSaveDc, 0, -99, 99),
    movement: normalizeNumber(source.movement, 0, -999, 999),
    maximumHitPoints: normalizeNumber(source.maximumHitPoints, 0, -9999, 9999),
    combatStartTemporaryHitPoints: normalizeNumber(source.combatStartTemporaryHitPoints, 0, 0, 9999),
    passivePerception: normalizeNumber(source.passivePerception, 0, -99, 99),
    attackRollMode: ROLL_MODES.has(rollMode) ? rollMode : 'normal',
    ...(ROLL_MODES.has(source.skillRollMode) && source.skillRollMode !== 'normal' ? { skillRollMode: source.skillRollMode } : {}),
    // Ein zusätzlicher Würfel (z.B. "1w6"), der on-hit an den regulären Schaden angehängt wird,
    // solange diese Quelle aktiv ist - anders als `damage` (fester Bonus) ist das ein echter
    // Extrawurf mit eigener Varianz, z.B. für Rage-Schaden.
    bonusDamageFormula: normalizeCombatDamageFormula(source.bonusDamageFormula),
    ...(source.weaponBonusDamageFormula ? { weaponBonusDamageFormula: normalizeCombatDamageFormula(source.weaponBonusDamageFormula) } : {}),
    // Attributspezifischer Vor-/Nachteil auf Rettungswürfe, unabhängig vom pauschalen `savingThrow`-Bonus.
    savingThrowAdvantageAttributes: sanitizeAttributeKeyList(source.savingThrowAdvantageAttributes),
    savingThrowDisadvantageAttributes: sanitizeAttributeKeyList(source.savingThrowDisadvantageAttributes)
  };
}

function sanitizeAttribute(value = {}, definition) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    key: definition.key,
    label: normalizeText(source.label || definition.label, 40),
    shortLabel: normalizeText(source.shortLabel || definition.shortLabel, 8),
    score: normalizeNumber(source.score, 10, 1, 40),
    modifierOverride: normalizeOptionalNumber(source.modifierOverride, -20, 20)
  };
}

function sanitizeSavingThrow(value = {}, definition) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    attributeKey: definition.key,
    proficient: normalizeBoolean(source.proficient),
    expertise: normalizeBoolean(source.expertise),
    bonus: normalizeNumber(source.bonus, 0, -99, 99)
  };
}

function sanitizeSkill(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const proficiency = normalizeText(source.proficiency, 20);
  return {
    id: normalizeId(source.id, `skill-${index + 1}`),
    name: normalizeText(source.name, 100),
    attributeKey: getAttributeKey(source.attributeKey || source.attribute, 'dexterity'),
    proficiency: PROFICIENCY_LEVELS.has(proficiency) ? proficiency : 'none',
    bonus: normalizeNumber(source.bonus, 0, -99, 99),
    notes: normalizeText(source.notes, 500)
  };
}

function normalizeSkillName(value = '') {
  return String(value || '').trim().toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function ensureRequiredSkills(skills = []) {
  const result = (Array.isArray(skills) ? skills : []).map(skill => ({ ...skill }));
  REQUIRED_SKILLS.forEach(definition => {
    const accepted = new Set(definition.aliases.map(normalizeSkillName));
    const existing = result.find(skill => accepted.has(normalizeSkillName(skill?.name)));
    if (existing) {
      existing.name = definition.name;
      existing.attributeKey ||= definition.attributeKey;
      return;
    }
    result.push({ id: definition.id, name: definition.name, attributeKey: definition.attributeKey });
  });
  return result;
}

function inferWeaponType(source = {}) {
  const explicit = normalizeText(source.weaponType || source.type, 30);
  if (WEAPON_TYPES.has(explicit)) return explicit;
  const text = `${source.name || ''} ${source.properties || ''}`.toLocaleLowerCase('de');
  if (/langschwert|kurzschwert|schwert|säbel|degen|rapier|klinge/.test(text)) return 'sword';
  if (/dolch|messer/.test(text)) return 'dagger';
  if (/axt|beil/.test(text)) return 'axe';
  if (/hammer|keule|morgenstern|streitkolben/.test(text)) return 'mace';
  if (/speer|lanze|dreizack/.test(text)) return 'spear';
  if (/hellebarde|partisane|glefe|stangenwaffe/.test(text)) return 'polearm';
  if (/armbrust/.test(text)) return 'crossbow';
  if (/bogen/.test(text)) return 'bow';
  if (/pistole|muskete|gewehr/.test(text)) return 'firearm';
  if (/stab|stock/.test(text)) return 'staff';
  if (/schild/.test(text)) return 'shield';
  if (/biss|klaue|kralle|stachel|schwanz/.test(text)) return 'natural';
  if (/zauber|arkan|magie/.test(text)) return 'arcane';
  return source.rangeType === 'ranged' ? 'bow' : 'unarmed';
}

function sanitizeWeapon(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const weaponType = inferWeaponType(source);
  const training = normalizeText(source.training || source.category, 30);
  const activationType = normalizeText(source.activationType, 30);
  return {
    id: normalizeId(source.id, `weapon-${index + 1}`),
    inventoryItemId: normalizeText(source.inventoryItemId, 120),
    name: normalizeText(source.name, 120),
    image: normalizeText(source.image || source.icon, 1000),
    weaponProfileId: normalizeText(source.weaponProfileId, 80).toLowerCase(),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules),
    weaponType: WEAPON_TYPES.has(weaponType) ? weaponType : (source.rangeType === 'ranged' ? 'bow' : 'unarmed'),
    training: WEAPON_TRAINING.has(training) ? training : 'simple',
    damageFormula: normalizeCombatDamageFormula(source.damageFormula),
    versatileDamageFormula: normalizeCombatDamageFormula(source.versatileDamageFormula),
    damageType: normalizeText(source.damageType || 'physisch', 80),
    attackAttribute: getAttributeKey(source.attackAttribute, source.rangeType === 'ranged' ? 'dexterity' : 'strength'),
    proficient: normalizeBoolean(source.proficient, true),
    attackBonus: normalizeNumber(source.attackBonus, 0, -99, 99),
    damageBonus: normalizeNumber(source.damageBonus, 0, -99, 99),
    range: normalizeText(source.range || (source.rangeType === 'ranged' ? 'Fernkampf' : 'Nahkampf'), 80),
    properties: normalizeText(source.properties, 500),
    notes: normalizeText(source.notes, 800),
    requirements: normalizeText(source.requirements, 1000),
    aiInstructions: normalizeText(source.aiInstructions, 1600),
    effects: normalizeCombatEffects(source.effects),
    ammunition: source.ammunition && typeof source.ammunition === 'object' ? {
      inventoryItemId: normalizeText(source.ammunition.inventoryItemId, 120),
      amountPerUse: normalizeNumber(source.ammunition.amountPerUse, 1, 1, 99),
      reloadAfter: normalizeNumber(source.ammunition.reloadAfter, 0, 0, 999),
      required: normalizeBoolean(source.ammunition.required)
    } : null,
    ...(source.spendAllRegularActions ? { spendAllRegularActions: true } : {}),
    activationType: ACTIVATION_TYPES.has(activationType) ? activationType : 'action',
    costs: normalizeCombatResourceCosts(source.costs?.length ? source.costs : getDefaultActivationCosts(activationType || 'action')),
    auraBypass: {
      allowed: normalizeBoolean(source.auraBypass?.allowed, true),
      resourceId: normalizeText(source.auraBypass?.resourceId, 120),
      cost: normalizeNumber(source.auraBypass?.cost, 1, 1, 999)
    },
    equipped: normalizeBoolean(source.equipped, index === 0)
  };
}

export function normalizeCombatProfileWeapons(profile = {}) {
  const weapons = sanitizeList(getLegacyWeapons(profile), sanitizeWeapon);
  const hasEquippedWeapon = weapons.some(weapon => weapon.equipped);
  const existingDefault = weapons.find(weapon => weapon.id === DEFAULT_MELEE_WEAPON.id)
    || weapons.find(weapon => weapon.weaponType === 'unarmed' && weapon.name.toLocaleLowerCase('de') === 'nahkampf');
  if (existingDefault) {
    if (!hasEquippedWeapon) existingDefault.equipped = true;
    return weapons;
  }
  if (weapons.length >= 60) weapons.length = 59;
  weapons.push(sanitizeWeapon({
    ...DEFAULT_MELEE_WEAPON,
    equipped: !hasEquippedWeapon
  }, weapons.length));
  return weapons;
}

function sanitizeArmor(value = {}, index = 0) {
  const source = applyArmorBalance(value && typeof value === 'object' ? value : {});
  const kind = normalizeText(source.kind, 20);
  const dexterityMode = normalizeText(source.dexterityMode, 20);
  return {
    ...(source.armorRuleVersion === 2 ? { armorRuleVersion: 2 } : {}),
    ...(source.equipCosts?.length ? { equipCosts: normalizeEquipmentPreparationCosts(source.equipCosts) } : {}),
    ...(normalizeItemDefinitionRef(source.definitionRef) ? { definitionRef: normalizeItemDefinitionRef(source.definitionRef), definitionTitle: normalizeText(source.definitionTitle, 180) } : {}),
    ...(source.mechanics ? { mechanics: sanitizeMechanicalModifiers(source.mechanics) } : {}),
    id: normalizeId(source.id, `armor-${index + 1}`),
    inventoryItemId: normalizeText(source.inventoryItemId, 120),
    name: normalizeText(source.name, 120),
    image: normalizeText(source.image || source.icon, 1000),
    kind: ['armor', 'shield', 'ward'].includes(kind) ? kind : 'armor',
    armorCategory: source.armorCategory || '',
    damageProtection: normalizeEquipmentDamageProtection(source.damageProtection),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules),
    baseArmorClass: normalizeOptionalNumber(source.baseArmorClass, 0, 99),
    armorClassBonus: normalizeNumber(source.armorClassBonus ?? source.defenseBonus, 0, -99, 99),
    dexterityMode: DEXTERITY_MODES.has(dexterityMode) ? dexterityMode : 'full',
    dexterityCap: normalizeNumber(source.dexterityCap, 2, -20, 20),
    dexterityUnlockLevel: normalizeNumber(source.dexterityUnlockLevel, 0, 0, 30),
    properties: normalizeText(source.properties, 500),
    notes: normalizeText(source.notes, 800),
    equipped: normalizeBoolean(source.equipped, index === 0)
  };
}

function sanitizeResource(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const recovery = normalizeText(source.recovery, 20);
  const scope = normalizeText(source.scope, 20);
  const spellLevel = normalizeOptionalNumber(source.spellLevel, 1, 10);
  return {
    id: normalizeId(source.id, `resource-${index + 1}`),
    name: normalizeText(source.name, 100),
    current: normalizeNumber(source.current, 0, -9999, 9999),
    maximum: normalizeNumber(source.maximum, 0, 0, 9999),
    ...(source.id === 'mana-focus' && source.manaVolumeAdjustment
      ? { manaVolumeAdjustment: normalizeNumber(source.manaVolumeAdjustment, 0, -99, 99) } : {}),
    recovery: RECOVERY_TYPES.has(recovery) ? recovery : 'manual',
    scope: RESOURCE_SCOPES.has(scope) ? scope : 'persistent',
    category: normalizeText(source.category, 40),
    ...(normalizeText(source.paymentRole, 40) ? { paymentRole: normalizeText(source.paymentRole, 40) } : {}),
    icon: normalizeText(source.icon, 1000),
    ...(spellLevel != null ? { spellLevel } : {}),
    ...(normalizeText(source.recoveryDayKey, 160) ? { recoveryDayKey: normalizeText(source.recoveryDayKey, 160) } : {}),
    notes: normalizeText(source.notes, 500)
  };
}

function ensureDefaultCoreResources(resources = []) {
  const result = (Array.isArray(resources) ? resources : []).map(resource => ({ ...resource }));
  const legacyFate = result.find(resource => resource.id === 'fate-points' || /schicksalspunkte/i.test(String(resource.name || '')));
  if (legacyFate && !result.some(resource => resource.id === 'celestial-points')) {
    legacyFate.id = 'celestial-points';
    legacyFate.name = 'Celestiale Punkte';
    legacyFate.recovery = 'day';
    legacyFate.scope = 'persistent';
    legacyFate.category = 'celestial';
  }
  DEFAULT_RESOURCES.forEach(definition => {
    const existing = result.find(resource => resource.id === definition.id);
    if (existing) {
      existing.name = definition.name;
      existing.recovery = definition.recovery;
      existing.scope = definition.scope;
      existing.category ||= definition.category;
      return;
    }
    result.push({ ...definition });
  });
  return result.filter((resource, index, source) => source.findIndex(candidate => candidate.id === resource.id) === index);
}

// Whenever a level-derived table implies a higher maximum than what was last persisted,
// treat the increase as a level-up top-up (mirrors how maximum hit points grow): raise the
// maximum and carry current up by the same delta, but never lower an already-higher value
// (e.g. a manually boosted resource, or a value the DM deliberately set higher).
function applyLevelDerivedResourceCeiling(resources, resourceId, targetMaximum) {
  const resource = resources.find(entry => entry.id === resourceId);
  if (!resource || targetMaximum <= resource.maximum) return;
  const delta = targetMaximum - resource.maximum;
  resource.maximum = targetMaximum;
  resource.current = Math.max(0, Math.min(targetMaximum, resource.current + delta));
}

function sanitizeTemplateSelections(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    ...normalizeAdditionalClassSelections(source),
    schemaVersion: normalizeNumber(source.schemaVersion, 1, 1, 99),
    ancestryId: normalizeText(source.ancestryId, 120),
    backgroundId: normalizeText(source.backgroundId, 120),
    classId: normalizeText(source.classId || source.archetypeId, 120),
    attributeMethod: ['standard-array', 'point-buy', 'rolled', 'free'].includes(normalizeText(source.attributeMethod, 30))
      ? normalizeText(source.attributeMethod, 30)
      : '',
    appliedAt: normalizeText(source.appliedAt, 80)
  };
}

function sanitizeProficiencies(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const list = (items, maximum = 80) => [...new Set((Array.isArray(items) ? items : [])
    .map(item => normalizeText(item, 120))
    .filter(Boolean))].slice(0, maximum);
  return {
    armor: list(source.armor),
    weapons: list(source.weapons),
    tools: list(source.tools),
    languages: list(source.languages),
    notes: normalizeText(source.notes, 1600)
  };
}

function sanitizeQuirk(value = {}, index = 0) {
  return reconcileDevelopmentTraitRevision(sanitizeQuirkFields(value, index), sanitizeQuirkFields);
}

function sanitizeQuirkFields(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const type = normalizeText(source.type, 20);
  return {
    id: normalizeId(source.id, `quirk-${index + 1}`),
    ...(source.developmentTraitId?{developmentTraitId:normalizeId(source.developmentTraitId,'')}:{}),
    ...(getRetiredDevelopmentTrait(source) && source.cost != null && source.cost !== '' && Number.isFinite(Number(source.cost))
      ? { cost: normalizeNumber(source.cost, 0, -99999, 99999) } : {}),
    ...(source.icon ? { icon: normalizeText(source.icon, 1000) } : {}),
    name: normalizeText(source.name, 100),
    type: ['quirk', 'trait', 'ideal', 'bond', 'flaw', 'rule'].includes(type) ? type : 'quirk',
    description: normalizeText(source.description, 1200),
    appliesWhen: normalizeText(source.appliesWhen, 500),
    trigger: normalizeText(source.trigger, 500),
    target: normalizeText(source.target || 'self', 80),
    duration: normalizeText(source.duration, 120),
    stacking: normalizeText(source.stacking || 'normal', 80),
    tags: normalizeText(source.tags, 500),
    limitations: normalizeText(source.limitations, 1000),
    aiInstructions: normalizeText(source.aiInstructions, 1600),
    priority: normalizeNumber(source.priority, 0, -99, 99),
    active: normalizeBoolean(source.active, true),
    mechanics: sanitizeMechanicalModifiers(source.mechanics),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules || (source.triggerRule ? [source.triggerRule] : []))
  };
}

function sanitizeConditionCapabilities(source) {
  return {
    ...(typeof source.blocksMovement === 'boolean' ? { blocksMovement: source.blocksMovement } : {}),
    ...(typeof source.blocksVoice === 'boolean' ? { blocksVoice: source.blocksVoice } : {}),
    ...(typeof source.blocksMagic === 'boolean' ? { blocksMagic: source.blocksMagic } : {}),
    ...(['', 'vision', 'hearing', 'smell', 'taste'].includes(source.blockedSense) ? { blockedSense: source.blockedSense } : {}),
    ...(['', 'action', 'bonus-action', 'reaction'].includes(source.blockedResource) ? { blockedResource: source.blockedResource } : {})
  };
}

function sanitizeCondition(value = {}, index = 0) {
  const source = withCombatConditionRules(value && typeof value === 'object' ? value : {}, { scene: false });
  return {
    ...(source.presetId ? { presetId: normalizeText(source.presetId, 80) } : {}),
    ...(source.statusKind ? { statusKind: normalizeText(source.statusKind, 30) } : {}),
    ...sanitizeConditionCapabilities(source),
    armorStance: source.armorStance === true,
    stanceGroup: normalizeText(source.stanceGroup, 120),
    tags: normalizeText(source.tags, 500),
    id: normalizeId(source.id, `condition-${index + 1}`),
    name: normalizeText(source.name, 100),
    duration: normalizeText(source.duration, 100),
    source: normalizeText(source.source, 160),
    ...(source.substance ? { substance: normalizeSubstanceState(source.substance) } : {}),
    description: normalizeText(source.description, 1200),
    active: normalizeBoolean(source.active, true),
    ...(source.berserk ? { berserk: { survivalCharges: normalizeNumber(source.berserk.survivalCharges, 0, 0, 1), activity: source.berserk.activity === true } } : {}),
    mechanics: sanitizeMechanicalModifiers(source.mechanics),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules || (source.triggerRule ? [source.triggerRule] : []))
  };
}

function sanitizeInventoryUseTrigger(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const itemTags = (Array.isArray(source.itemTags) ? source.itemTags : String(source.itemTags || '').split(','))
    .map(item => normalizeText(item, 80).toLocaleLowerCase('de'))
    .filter(Boolean);
  const restoreResources = (Array.isArray(source.restoreResources) ? source.restoreResources : [])
    .map((entry, index) => ({
      id: normalizeId(entry?.id, `inventory-restore-${index + 1}`),
      resourceId: normalizeText(entry?.resourceId, 120),
      amount: normalizeNumber(entry?.amount, 1, 1, 999)
    }))
    .filter(entry => entry.resourceId)
    .slice(0, 12);
  return {
    enabled: normalizeBoolean(source.enabled),
    itemTags: [...new Set(itemTags)].slice(0, 20),
    restoreResources,
    requireActualRecovery: normalizeBoolean(source.requireActualRecovery, true)
  };
}

function sanitizeAbility(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const recovery = normalizeText(source.recovery, 20);
  const activationType = normalizeText(source.activationType, 30);
  const delivery = normalizeText(source.delivery, 30);
  const resolutionType = normalizeText(source.resolutionType, 30);
  return {
    id: normalizeId(source.id, `ability-${index + 1}`),
    ...(source.catalogAbilityId || source.sourceAbilityId
      ? { catalogAbilityId: normalizeId(source.catalogAbilityId || source.sourceAbilityId, '') } : {}),
    ...(sanitizeRegeneration(source.regeneration) ? { regeneration: sanitizeRegeneration(source.regeneration) } : {}),
    name: normalizeText(source.name, 120),
    description: normalizeText(source.description, 1600),
    usesCurrent: normalizeNumber(source.usesCurrent, 0, 0, 999),
    usesMaximum: normalizeNumber(source.usesMaximum, 0, 0, 999),
    recovery: RECOVERY_TYPES.has(recovery) ? recovery : 'none',
    recoveryDayKey: normalizeText(source.recoveryDayKey, 160),
    rollFormula: normalizeCombatDamageFormula(source.rollFormula),
    damageType: normalizeText(source.damageType || 'physisch', 80),
    ...(source.spendAllRegularActions ? { spendAllRegularActions: true } : {}),
    activationType: ACTIVATION_TYPES.has(activationType) ? activationType : 'action',
    delivery: ABILITY_DELIVERIES.has(delivery) ? delivery : 'ability',
    ...(source.requiresVoice === true ? { requiresVoice: true } : {}),
    // Erlaubt Fähigkeiten wie Spells eine Rettungswurf-Auflösung (z.B. Arkaner Schrei gegen
    // Konstitution) statt nur automatischer oder angriffswurfbasierter Auflösung.
    resolutionType: SPELL_RESOLUTION_TYPES.has(resolutionType) ? resolutionType : '',
    saveAttribute: getAttributeKey(source.saveAttribute, 'dexterity'),
    ...(source.saveDc != null ? { saveDc: normalizeNumber(source.saveDc, 10, 1, 99) } : {}),
    ...(source.maximumTargets != null ? { maximumTargets: normalizeNumber(source.maximumTargets, 1, 1, 20) } : {}),
    ...(ROLL_MODES.has(source.forcedRollMode) ? { forcedRollMode: source.forcedRollMode } : {}),
    ...(source.holdAction === true ? { holdAction: true } : {}),
    ...(source.requiresOwnHold === true ? { requiresOwnHold: true } : {}),
    halfDamageOnSave: normalizeBoolean(source.halfDamageOnSave),
    combatUsable: normalizeBoolean(source.combatUsable),
    target: normalizeText(source.target, 160),
    range: normalizeText(source.range, 160),
    duration: normalizeText(source.duration, 160),
    requirements: normalizeText(source.requirements, 1000),
    tags: normalizeText(source.tags, 500),
    aiInstructions: normalizeText(source.aiInstructions, 1600),
    effects: normalizeCombatEffects(source.effects),
    concentration: normalizeBoolean(source.concentration),
    channelComments: normalizeNumber(source.channelComments, 0, 0, 99),
    costs: normalizeCombatResourceCosts(source.costs?.length ? source.costs : getDefaultActivationCosts(activationType || 'action')),
    auraBypass: {
      allowed: normalizeBoolean(source.auraBypass?.allowed, true),
      resourceId: normalizeText(source.auraBypass?.resourceId, 120),
      cost: normalizeNumber(source.auraBypass?.cost, 1, 1, 999)
    },
    active: normalizeBoolean(source.active, true),
    mechanics: sanitizeMechanicalModifiers(source.mechanics),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules || (source.triggerRule ? [source.triggerRule] : [])),
    inventoryUseTrigger: sanitizeInventoryUseTrigger(source.inventoryUseTrigger)
  };
}

function sanitizeSpell(value = {}, index = 0, manaResourceId = 'mana-focus') {
  const source = resolveCatalogSpellSnapshot(value && typeof value === 'object' ? value : {}, manaResourceId);
  const activationType = normalizeText(source.activationType, 30);
  const resolutionType = normalizeText(source.resolutionType, 30);
  const inferredLegacyLevel = getSpellSlotLevel({ id: source.slotResourceId, name: source.slotResourceId })
    || (Number(source.manaCost) > 0 || Number(source.slotCost) > 0 ? 1 : 0);
  const level = normalizeNumber(source.level, inferredLegacyLevel, 0, 10);
  const cantrip = level === 0;
  const id = normalizeId(source.id, `spell-${index + 1}`);
  const manaCost = getSpellManaCost(level);
  const resolvedManaResourceId = normalizeText(manaResourceId, 120) || 'mana-focus';
  const baseCosts = normalizeCombatResourceCosts(source.costs?.length ? source.costs : getDefaultActivationCosts(activationType || 'action'))
    .filter(cost => ![resolvedManaResourceId, 'mana-focus', 'pact-points'].includes(cost.resourceId));
  return {
    id,
    name: normalizeText(source.name, 120),
    school: normalizeText(source.school, 60),
    ...(normalizeSpellCatalogReference(source.catalogReference) ? { catalogReference: normalizeSpellCatalogReference(source.catalogReference) } : {}),
    ...(source.maximumTargets != null ? { maximumTargets: normalizeNumber(source.maximumTargets, 1, 1, 20) } : {}),
    ...(normalizeSpellCatalogReference(source.catalogOrigin) ? { catalogOrigin: normalizeSpellCatalogReference(source.catalogOrigin) } : {}),
    icon: normalizeText(source.icon, 1000),
    level,
    manaCost,
    slotResourceId: cantrip ? '' : normalizeText(source.slotResourceId, 120),
    slotCost: cantrip ? 0 : normalizeNumber(source.slotCost, 1, 1, 99),
    presentationKind: SPELL_PRESENTATION_KINDS.has(normalizeText(source.presentationKind, 20)) ? normalizeText(source.presentationKind, 20) : 'spell',
    ...(source.requiresVoice === true ? { requiresVoice: true } : {}),
    ...(source.spendAllRegularActions ? { spendAllRegularActions: true } : {}),
    activationType: ACTIVATION_TYPES.has(activationType) ? activationType : 'action',
    resolutionType: SPELL_RESOLUTION_TYPES.has(resolutionType) ? resolutionType : 'spell-attack',
    saveAttribute: getAttributeKey(source.saveAttribute, 'dexterity'),
    halfDamageOnSave: normalizeBoolean(source.halfDamageOnSave),
    damageType: normalizeText(source.damageType || 'Magie', 80),
    range: normalizeText(source.range || 'Zauber', 160),
    duration: normalizeText(source.duration, 160),
    requirements: normalizeText(source.requirements, 1000),
    tags: normalizeText(source.tags, 500),
    aiInstructions: normalizeText(source.aiInstructions, 1600),
    effects: normalizeCombatEffects(source.effects),
    concentration: normalizeBoolean(source.concentration),
    channelComments: normalizeNumber(source.channelComments, 0, 0, 99),
    upcast: source.upcast && typeof source.upcast === 'object' ? {
      enabled: normalizeBoolean(source.upcast.enabled),
      formulaPerLevel: normalizeCombatDamageFormula(source.upcast.formulaPerLevel),
      amountPerLevel: normalizeNumber(source.upcast.amountPerLevel, 0, 0, 999),
      maximumLevel: normalizeNumber(source.upcast.maximumLevel, 10, 1, 10)
    } : { enabled: false, formulaPerLevel: '', amountPerLevel: 0, maximumLevel: 10 },
    costs: [
      ...baseCosts,
      { id: `${id}-mana-cost`, resourceId: resolvedManaResourceId, name: resolvedManaResourceId === 'pact-points' ? 'Paktpunkte' : 'Mana', amount: manaCost, scope: 'persistent' }
    ],
    auraBypass: {
      allowed: normalizeBoolean(source.auraBypass?.allowed, true),
      resourceId: normalizeText(source.auraBypass?.resourceId, 120),
      cost: normalizeNumber(source.auraBypass?.cost, 1, 1, 999)
    },
    rollFormula: normalizeCombatDamageFormula(source.rollFormula),
    description: normalizeText(source.description, 1600),
    prepared: normalizeBoolean(source.prepared, true)
  };
}

function sanitizeTechniqueSecondarySave(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const failure = source.failureCondition && typeof source.failureCondition === 'object' ? source.failureCondition : {};
  return {
    enabled: normalizeBoolean(source.enabled),
    attributeKey: getAttributeKey(source.attributeKey, 'constitution'),
    dcBase: normalizeNumber(source.dcBase, 8, 0, 99),
    ...(source.useWeaponAttribute === true ? { useWeaponAttribute: true } : {}),
    ...(source.fixedDc != null ? { fixedDc: normalizeNumber(source.fixedDc, 15, 1, 99) } : {}),
    dcAttributeKey: getAttributeKey(source.dcAttributeKey, 'strength'),
    addProficiency: normalizeBoolean(source.addProficiency, true),
    ...(source.timing === 'after-sequence' ? { timing: 'after-sequence' } : {}),
    ...(source.requiresHit === false ? { requiresHit: false } : {}),
    ...(Array.isArray(source.saveTags) ? { saveTags: source.saveTags.map(tag => normalizeText(tag, 40)).filter(Boolean).slice(0, 12) } : {}),
    failureCondition: sanitizeTechniqueSaveCondition(failure),
    ...(source.actorFailureCondition ? { actorFailureCondition: sanitizeTechniqueSaveCondition(source.actorFailureCondition) } : {})
  };
}

function sanitizeTechniqueSaveCondition(failure = {}) {
  failure = withCombatConditionRules(failure);
  return {
    ...(failure.presetId ? { presetId: normalizeText(failure.presetId, 100) } : {}),
    ...(failure.tags ? { tags: normalizeText(failure.tags, 500) } : {}),
    ...(failure.stanceGroup ? { stanceGroup: normalizeText(failure.stanceGroup, 120) } : {}),
    ...(failure.armorStance ? { armorStance: true } : {}),
    ...(failure.triggerRules?.length ? { triggerRules: sanitizeCombatTriggerRules(failure.triggerRules) } : {}),
    id: normalizeId(failure.id, 'technique-save-condition'), name: normalizeText(failure.name, 120),
    duration: normalizeText(failure.duration, 160), description: normalizeText(failure.description, 1200),
    mechanics: sanitizeMechanicalModifiers(failure.mechanics),
    ...(failure.disarm === true ? { disarm: true } : {}),
    ...sanitizeConditionCapabilities(failure),
    ...(failure.periodicDamage ? { periodicDamage: failure.periodicDamage } : {}),
    ...(typeof failure.endsOnHealing === 'boolean' ? { endsOnHealing: failure.endsOnHealing } : {}),
    ...(failure.durationModel ? { durationModel: normalizeConditionDuration(failure.durationModel) } : {})
  };
}

function sanitizeTechniqueFollowUp(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    enabled: normalizeBoolean(source.enabled),
    ...(Array.isArray(source.steps) ? { steps: source.steps.slice(0, 5).map(step => ({
      damageFormula: normalizeCombatDamageFormula(step.damageFormula),
      inheritDamageModifier: step.inheritDamageModifier !== false,
      inheritBonusDamage: step.inheritBonusDamage !== false
    })).filter(step => step.damageFormula) } : {}),
    ...(source.afterMiss ? { afterMiss: true } : {}),
    ...(source.inheritWeapon ? { inheritWeapon: true } : {}),
    ...(source.alternateHands ? { alternateHands: true } : {}),
    ...(source.saveFailureBonus ? { saveFailureBonus: true } : {}),
    ...(source.allHitsStun ? { allHitsStun: true } : {}),
    sameTarget: normalizeBoolean(source.sameTarget, true),
    damageFormula: normalizeCombatDamageFormula(source.damageFormula),
    damageType: normalizeText(source.damageType, 80),
    attackBonus: normalizeNumber(source.attackBonus, 0, -99, 99),
    damageBonus: normalizeNumber(source.damageBonus, 0, -99, 99),
    inheritDamageModifier: normalizeBoolean(source.inheritDamageModifier, true),
    inheritBonusDamage: normalizeBoolean(source.inheritBonusDamage, true),
    // Wie oft dieser Folgeangriff separat gewürfelt wird (z.B. 2 für insgesamt drei Angriffe
    // in einer Handlung: Hauptangriff + zwei Folgeangriffe, jeder für sich Treffer/Fehlschlag).
    repeatCount: normalizeNumber(source.repeatCount, 1, 1, 5),
    triggerReactions: normalizeBoolean(source.triggerReactions, true),
    repeatPerAttackRules: normalizeBoolean(source.repeatPerAttackRules, true),
    triggerFurtherEffects: normalizeBoolean(source.triggerFurtherEffects, false)
  };
}

function sanitizeTechniqueDamageModel(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    mode: ['weapon-dice', 'none'].includes(source.mode) ? source.mode : 'fixed',
    weaponDiceMultiplier: normalizeNumber(source.weaponDiceMultiplier, 1, 1, 8),
    bonusFormula: normalizeCombatDamageFormula(source.bonusFormula),
    ...(source.bonusModifier != null ? { bonusModifier: normalizeNumber(source.bonusModifier, 0, -20, 20) } : {}),
    bonusWeaponDice: normalizeNumber(source.bonusWeaponDice, 0, 0, 3),
    bonusWeaponDieCap: [4, 6, 8, 10, 12].includes(Number(source.bonusWeaponDieCap)) ? Number(source.bonusWeaponDieCap) : 12,
    ...(source.baseDieCap ? { baseDieCap: normalizeNumber(source.baseDieCap, 4, 4, 12) } : {}),
    ...(source.inheritDamageModifier === false ? { inheritDamageModifier: false } : {}),
    ...(source.inheritBonusDamage === false ? { inheritBonusDamage: false } : {}),
    ...(source.lightAttack ? { lightAttack: true } : {}),
    ...(Array.isArray(source.weaponBonuses) ? { weaponBonuses: sanitizeList(source.weaponBonuses, group => ({
      diceCount: normalizeNumber(group?.diceCount, 0, 0, 12),
      dieCap: [4, 6, 8, 10, 12].includes(Number(group?.dieCap)) ? Number(group.dieCap) : 12
    }), 5).filter(group => group.diceCount > 0) } : {}),
    scalingSteps: sanitizeList(source.scalingSteps, step => ({
      level: normalizeNumber(step?.level, 1, 1, 30),
      formula: normalizeCombatDamageFormula(step?.formula)
    }), 6).filter(step => step.formula)
  };
}

function sanitizeCenyrTechniqueTraining(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const classWeaponProfiles = Object.fromEntries(Object.entries(source.classWeaponProfiles || {})
    .slice(0, 20)
    .map(([classId, profileIds]) => [
      normalizeText(classId, 80).toLowerCase(),
      sanitizeList(profileIds, item => normalizeText(item, 80).toLowerCase(), 20).filter(Boolean)
    ])
    .filter(([classId, profileIds]) => classId && profileIds.length));
  return {
    branchId: normalizeText(source.branchId, 120),
    weaponRuleSetId: normalizeText(source.weaponRuleSetId, 120),
    uchelwyrCompatible: normalizeBoolean(source.uchelwyrCompatible),
    requiresMounted: normalizeBoolean(source.requiresMounted),
    ...(normalizeBoolean(source.requiresDualWield) ? { requiresDualWield: true } : {}),
    ...(normalizeBoolean(source.requiresShield) ? { requiresShield: true } : {}),
    ...(normalizeBoolean(source.requiresTwoHands) ? { requiresTwoHands: true } : {}),
    ...(normalizeBoolean(source.singleTargetOnly) ? { singleTargetOnly: true } : {}),
    allowedClassIds: sanitizeList(source.allowedClassIds, item => normalizeText(item, 80).toLowerCase(), 20).filter(Boolean),
    classWeaponProfiles,
    slotBands: sanitizeList(source.slotBands, item => normalizeText(item, 80), 20).filter(Boolean),
    designNotes: normalizeText(source.designNotes, 1000),
    assignedSlotId: normalizeText(source.assignedSlotId, 120),
    selectedAtLevel: normalizeOptionalNumber(source.selectedAtLevel, 1, 20),
    sourceStatus: ['confirmed', 'draft'].includes(normalizeText(source.sourceStatus, 30))
      ? normalizeText(source.sourceStatus, 30)
      : ''
  };
}

function sanitizeCultureTechniqueTraining(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const ids = field => sanitizeList(source[field], item => normalizeText(item, 80).toLowerCase(), 20).filter(Boolean);
  return {
    schemaVersion: 1,
    cultureIds: ids('cultureIds'), allowedClassIds: ids('allowedClassIds'),
    branchId: normalizeText(source.branchId, 120),
    weaponProfileIds: ids('weaponProfileIds'), slotBands: ids('slotBands'),
    requiresMounted: normalizeBoolean(source.requiresMounted),
    requiresTwoHands: normalizeBoolean(source.requiresTwoHands),
    requiresDualWield: normalizeBoolean(source.requiresDualWield),
    requiresShield: normalizeBoolean(source.requiresShield)
  };
}

function sanitizeClassTraining(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const selections = sanitizeList(source.selections, (selection = {}) => ({
    kind: ['foundation', 'path', 'branch'].includes(normalizeText(selection.kind, 20)) ? normalizeText(selection.kind, 20) : '',
    selectionId: normalizeText(selection.selectionId, 120),
    selectedAtLevel: normalizeNumber(selection.selectedAtLevel, 1, 1, 20),
    spentTechniqueSlotId: normalizeText(selection.spentTechniqueSlotId, 120)
  }), 40).filter(selection => selection.kind && selection.selectionId);
  const techniqueSelections = sanitizeList(source.techniqueSelections, (selection = {}) => ({
    slotId: normalizeText(selection.slotId, 120),
    techniqueId: normalizeText(selection.techniqueId, 180),
    selectedAtLevel: normalizeNumber(selection.selectedAtLevel, 1, 1, 20)
  }), 40).filter(selection => selection.slotId && selection.techniqueId);
  return {
    schemaVersion: 2,
    curriculumId: normalizeText(source.curriculumId, 120),
    selections: selections.filter((selection, index) => selections.findIndex(candidate => (
      candidate.kind === selection.kind && (selection.kind === 'foundation' || candidate.selectionId === selection.selectionId)
    )) === index),
    techniqueSelections: techniqueSelections.filter((selection, index) => techniqueSelections.findIndex(candidate => (
      candidate.slotId === selection.slotId || candidate.techniqueId === selection.techniqueId
    )) === index)
  };
}

function sanitizeTechnique(value = {}, index = 0) {
  const source = value && typeof value === 'object' ? value : {};
  const activationType = normalizeText(source.activationType, 30);
  const rollMode = normalizeText(source.rollMode, 20);
  const weaponTypes = (Array.isArray(source.weaponTypes) ? source.weaponTypes : String(source.weaponTypes || '').split(','))
    .map(item => normalizeText(item, 30))
    .filter(item => WEAPON_TYPES.has(item));
  const effects = normalizeCombatEffects(source.effects);
  const inferredMaximumTargets = inferCombatEffectTargetLimit(effects);
  return {
    id: normalizeId(source.id, `technique-${index + 1}`),
    name: normalizeText(source.name, 140),
    status: ['confirmed', 'draft', 'deprecated'].includes(normalizeText(source.status, 30)) ? normalizeText(source.status, 30) : 'confirmed',
    ...(source.icon ? { icon: normalizeText(source.icon, 1000) } : {}),
    ...(source.weaponLabel ? { weaponLabel: normalizeText(source.weaponLabel, 160) } : {}),
    ...(source.cultureTraining ? { cultureTraining: sanitizeCultureTechniqueTraining(source.cultureTraining) } : {}),
    trainingForm: normalizeText(source.trainingForm, 140),
    ...(source.requiresVoice === true ? { requiresVoice: true } : {}),
    ...(normalizeText(source.combatStyleId, 120) ? { combatStyleId: normalizeText(source.combatStyleId, 120) } : {}),
    ...(source.catalogTechniqueId?{catalogTechniqueId:normalizeText(source.catalogTechniqueId,180)}:{}),
    ...(normalizeText(source.combatStyleFormId, 120) ? { combatStyleFormId: normalizeText(source.combatStyleFormId, 120) } : {}),
    minimumLevel: normalizeNumber(source.minimumLevel, 1, 1, 30),
    category: ['technique', 'form', 'reaction', 'bonus', 'special'].includes(normalizeText(source.category, 30))
      ? normalizeText(source.category, 30)
      : 'technique',
    description: normalizeText(source.description, 2000),
    effect: normalizeText(source.effect, 1600),
    ...(source.spendAllRegularActions ? { spendAllRegularActions: true } : {}),
    activationType: ACTIVATION_TYPES.has(activationType) ? activationType : 'action',
    weaponTypes: [...new Set(weaponTypes)].slice(0, 20),
    compatibleWeaponIds: sanitizeList(source.compatibleWeaponIds, item => normalizeText(item, 120), 40).filter(Boolean),
    damageFormula: normalizeCombatDamageFormula(source.damageFormula),
    damageModel: sanitizeTechniqueDamageModel(source.damageModel),
    ...((source.requiresDualWield || source.cultureTraining?.requiresDualWield) ? { requiresDualWield: true } : {}),
    ...((source.requiresTwoHands || source.cultureTraining?.requiresTwoHands) ? { requiresTwoHands: true } : {}),
    damageType: normalizeText(source.damageType, 80),
    attackBonus: normalizeNumber(source.attackBonus, 0, -99, 99),
    damageBonus: normalizeNumber(source.damageBonus, 0, -99, 99),
    targetDefenseModifier: normalizeNumber(source.targetDefenseModifier, 0, -99, 99),
    rollMode: ROLL_MODES.has(rollMode) ? rollMode : 'normal',
    criticalThreshold: normalizeNumber(source.criticalThreshold, 20, 2, 20),
    maximumTargets: normalizeNumber(source.maximumTargets, inferredMaximumTargets, 1, 20),
    range: normalizeText(source.range, 160),
    ...(['melee', 'ranged'].includes(source.attackRange) ? { attackRange: source.attackRange } : {}),
    target: normalizeText(source.target, 160),
    duration: normalizeText(source.duration, 160),
    requirements: normalizeText(source.requirements, 1200),
    tags: normalizeText(source.tags, 500),
    aiInstructions: normalizeText(source.aiInstructions, 1600),
    mechanicNotes: sanitizeList(source.mechanicNotes, item => normalizeText(item, 600), 8).filter(Boolean),
    effects,
    costs: normalizeCombatResourceCosts(source.costs?.length ? source.costs : getDefaultActivationCosts(activationType || 'action')),
    auraBypass: {
      allowed: normalizeBoolean(source.auraBypass?.allowed, true),
      resourceId: normalizeText(source.auraBypass?.resourceId, 120),
      cost: normalizeNumber(source.auraBypass?.cost, 1, 1, 999)
    },
    active: normalizeBoolean(source.active, true),
    mechanics: sanitizeMechanicalModifiers(source.mechanics),
    triggerRules: sanitizeCombatTriggerRules(source.triggerRules || (source.triggerRule ? [source.triggerRule] : [])),
    secondarySave: sanitizeTechniqueSecondarySave(source.secondarySave),
    followUpAttack: sanitizeTechniqueFollowUp(source.followUpAttack),
    cenyrTraining: sanitizeCenyrTechniqueTraining(source.cenyrTraining)
  };
}

function sanitizeAuraComponent(value = {}, defaults = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    enabled: normalizeBoolean(source.enabled, defaults.enabled ?? false),
    active: normalizeBoolean(source.active, defaults.active ?? false),
    name: normalizeText(source.name || defaults.name, 140),
    description: normalizeText(source.description, 2400),
    radius: normalizeText(source.radius, 160),
    target: normalizeText(source.target || defaults.target, 160),
    trigger: normalizeText(source.trigger, 600),
    duration: normalizeText(source.duration, 160),
    requirements: normalizeText(source.requirements, 1200),
    aiInstructions: normalizeText(source.aiInstructions, 1800),
    selfMechanics: sanitizeMechanicalModifiers(source.selfMechanics),
    allyMechanics: sanitizeMechanicalModifiers(source.allyMechanics),
    enemyMechanics: sanitizeMechanicalModifiers(source.enemyMechanics)
  };
}

function sanitizeAura(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    enabled: normalizeBoolean(source.enabled),
    name: normalizeText(source.name || 'Aura', 140),
    domain: normalizeText(source.domain, 600),
    focusResourceId: normalizeText(source.focusResourceId || 'aura-focus', 120),
    focusBypassCost: normalizeNumber(source.focusBypassCost, 1, 1, 999),
    notes: normalizeText(source.notes, 2400),
    activeForm: sanitizeAuraComponent(source.activeForm, { name: 'Aktive Form', target: 'Selbst und gewählte Ziele' }),
    latentPresence: sanitizeAuraComponent(source.latentPresence, { name: 'Latente Präsenz', target: 'Umgebung, Verbündete und Gegner', enabled: true, active: true })
  };
}

function getLegacyWeapons(source) {
  if (Array.isArray(source.weapons)) return source.weapons;
  const weapon = source.weapon || source.equippedWeapon;
  if (!weapon || (!weapon.name && !weapon.damageFormula && !weapon.inventoryItemId)) return [];
  return [{
    ...weapon,
    id: 'legacy-weapon',
    inventoryItemId: weapon.inventoryItemId || source.equippedWeaponId,
    proficient: weapon.proficient ?? false,
    equipped: true
  }];
}

function getLegacyArmor(source) {
  if (Array.isArray(source.armorItems)) return source.armorItems;
  if (Array.isArray(source.armor)) return source.armor;
  const armor = source.armor;
  if (!armor || (!armor.name && armor.defenseBonus == null && !armor.inventoryItemId)) return [];
  return [{ ...armor, id: 'legacy-armor', armorClassBonus: armor.defenseBonus, equipped: true }];
}

export function sanitizeCharacterCombatProfile(value = {}, options = {}) {
  const source = reconcileFrekiTechniques(reconcileClassSpecialManeuvers(reconcileSkjaldrCombatProfile(reconcileClassDamageRevisions(value && typeof value === 'object' ? value : {}))));
  const sourceAttributes = new Map((Array.isArray(source.attributes) ? source.attributes : [])
    .map(attribute => [getAttributeKey(attribute?.key, ''), attribute]));
  const sourceSaves = new Map((Array.isArray(source.savingThrows) ? source.savingThrows : [])
    .map(save => [getAttributeKey(save?.attributeKey, ''), save]));
  const progression = source.progression || {};
  const hitPoints = source.hitPoints || {};
  const armorClass = source.armorClass || {};
  const combat = source.combat || {};
  const magic = source.magic || {};
  const legacyMaximumHitPoints = normalizeOptionalNumber(source.maximumHitPoints, 1, 9999);
  const legacyBaseDefense = normalizeOptionalNumber(source.baseDefense ?? source.defense, 1, 999);
  const magicEnabled = normalizeBoolean(magic.enabled);
  const normalizedCasterTier = CASTER_TIERS.includes(normalizeText(magic.casterTier, 10)) ? normalizeText(magic.casterTier, 10) : 'full';
  const normalizedManaResourceId = normalizeText(magic.manaResourceId, 120) || 'mana-focus';
  const normalizedBypassResourceId = MANA_BYPASS_RESOURCE_IDS.includes(normalizeText(magic.bypassResourceId, 40))
    ? normalizeText(magic.bypassResourceId, 40)
    : '';
  const normalizedFocusEnabled = normalizeBoolean(magic.focusEnabled);
  const normalizedFocusResourceId = normalizeText(magic.focusResourceId, 120) || 'focus';
  const sanitizedSpells = (Array.isArray(magic.spells) ? magic.spells : [])
    .slice(0, COMBAT_PROFILE_ENTRY_LIMIT)
    .map((spell, index) => sanitizeSpell(spell, index, normalizedManaResourceId));
  const configuredSlotResourceIds = sanitizeList(magic.slotResourceIds, item => normalizeText(item, 120), 20).filter(Boolean);
  const normalizedNormalLevel = normalizeNumber(progression.level ?? source.level, 1, 1, 20);
  const normalizedSpecialLevels = normalizeNumber(progression.specialLevels ?? source.specialLevels, 0, 0, 10);
  const actionPoolChoices = Array.isArray(progression.actionPoolChoices)
    ? normalizeActionPoolChoices(progression.actionPoolChoices, normalizedNormalLevel)
    : fillActionPoolChoices([], normalizedNormalLevel);
  const resourceSources = ensureSpellSlotResources(
    ensureCombatActionResources(
      ensureDefaultCoreResources(Array.isArray(source.resources) ? source.resources : DEFAULT_RESOURCES),
      { level: normalizedNormalLevel, specialLevels: normalizedSpecialLevels, actionPoolChoices }
    ),
    {
      enabled: magicEnabled,
      spells: sanitizedSpells,
      slotResourceIds: configuredSlotResourceIds,
      always: options.ensureSpellSlots !== false
    }
  );
  const sanitizedResources = sanitizeList(resourceSources, sanitizeResource, 100);
  const sanitizedQuirks = sanitizeList(source.quirks || source.traits, sanitizeQuirk, 120);
  const auraFocus = sanitizedResources.find(resource => resource.id === 'aura-focus');
  if (auraFocus) {
    const spent = Math.max(0, auraFocus.maximum - auraFocus.current);
    auraFocus.maximum = getAuraFocusMaximum(normalizedNormalLevel, normalizedSpecialLevels);
    auraFocus.current = Math.max(0, auraFocus.maximum - spent);
  }
  const casterManaMaximum = magicEnabled && normalizedManaResourceId !== PACT_POINTS_RESOURCE_ID
    ? getCasterManaMaximum(normalizedCasterTier, normalizedNormalLevel, normalizedSpecialLevels) : 0;
  applyManaVolume(sanitizedResources, normalizedManaResourceId === 'mana-focus' ? casterManaMaximum : 0, sanitizedQuirks);
  if (magicEnabled) {
    // Paktpunkte (Hexer) replace Mana entirely rather than growing like a full/half caster
    // pool - they deliberately follow the smaller Celestial/Infernal-style curve for now.
    if (normalizedManaResourceId !== 'mana-focus') {
      const maximum = normalizedManaResourceId === PACT_POINTS_RESOURCE_ID
        ? getPactPointsMaximum(normalizedNormalLevel, normalizedSpecialLevels) : casterManaMaximum;
      applyLevelDerivedResourceCeiling(sanitizedResources, normalizedManaResourceId, maximum);
    }
    // Grades no longer gate casts by consuming a limited slot count - mana does - but the
    // slot resources stay as a simple "is this grade unlocked yet" flag (maximum >= 1),
    // which is also what the composer UI already checks to enable higher spell grades.
    const highestUnlockedGrade = getHighestUnlockedSpellGrade(normalizedCasterTier, normalizedNormalLevel);
    for (let grade = 1; grade <= 10; grade += 1) {
      const resource = sanitizedResources.find(entry => entry.id === `spell-slot-${grade}`);
      if (!resource) continue;
      resource.maximum = grade <= highestUnlockedGrade ? 1 : 0;
      resource.current = Math.min(resource.current, resource.maximum);
    }
  }
  if (normalizedBypassResourceId) {
    applyLevelDerivedResourceCeiling(
      sanitizedResources,
      normalizedBypassResourceId,
      getDivineOrInfernalPointsMaximum(normalizedNormalLevel, normalizedSpecialLevels)
    );
  }
  if (normalizedFocusEnabled) {
    // Fokus (Asket und ähnliche) ist strukturell von Mana getrennt: eigene Ressource, eigene
    // Wachstumskurve, unabhängig davon ob die Figur außerdem magic.enabled gesetzt hat.
    applyLevelDerivedResourceCeiling(
      sanitizedResources,
      normalizedFocusResourceId,
      getFocusMaximum(normalizedNormalLevel, normalizedSpecialLevels)
    );
  }
  const finalizedSpells = sanitizedSpells.map(spell => ({
    ...spell,
    slotResourceId: spell.level === 0
      ? ''
      : (spell.slotResourceId || findSpellSlotResourceId(sanitizedResources, spell.level))
  }));
  const spellSlotResourceIds = getOrderedSpellSlotResources(sanitizedResources, configuredSlotResourceIds)
    .map(resource => resource.id);

  return {
    schemaVersion: COMBAT_PROFILE_SCHEMA_VERSION,
    // Monotone Kennzahl gegen versehentliches Zurücküberschreiben durch veraltete Browser-Tabs
    // (z. B. ein Tab, der vor einem Charakterimport geladen wurde). saveCharacter() in firebase.js
    // vergleicht diesen Wert mit dem serverseitig gespeicherten, bevor ein Kampfprofil ersetzt wird.
    revision: Math.max(0, Math.trunc(Number(source.revision) || 0)),
    identity: {
      ancestry: normalizeText(source.identity?.ancestry || source.ancestry, 100),
      archetype: normalizeText(source.identity?.archetype || source.archetype, 120),
      background: normalizeText(source.identity?.background || source.background, 120)
    },
    ...(Array.isArray(source.encounterTags) ? { encounterTags: [...new Set(source.encounterTags.map(tag => normalizeText(tag, 60).toLowerCase()).filter(Boolean))].slice(0, 12) } : {}),
    templateSelections: sanitizeTemplateSelections(source.templateSelections || source.templates),
    proficiencies: sanitizeProficiencies(source.proficiencies),
    progression: {
      ...(progression.development?.mode === 'purchase' ? { development: normalizeDevelopment(progression.development) } : {}),
      level: normalizedNormalLevel,
      specialLevels: normalizedSpecialLevels,
      resourceRulesVersion: COMBAT_RESOURCE_RULES_VERSION,
      actionPoolChoices,
      experience: normalizeNumber(progression.experience ?? source.experience, 0, 0, 999999999),
      nextLevelExperience: normalizeOptionalNumber(progression.nextLevelExperience, 1, 999999999),
      experienceReward: normalizeOptionalNumber(progression.experienceReward, 0, 999999999),
      proficiencyBonusOverride: normalizeOptionalNumber(progression.proficiencyBonusOverride, -20, 30)
    },
    attributes: COMBAT_ATTRIBUTE_DEFINITIONS.map(definition =>
      sanitizeAttribute(sourceAttributes.get(definition.key), definition)),
    hitPoints: {
      ...(normalizeHitPointVitality(hitPoints.vitality) ? { vitality: normalizeHitPointVitality(hitPoints.vitality) } : {}),
      current: normalizeOptionalNumber(hitPoints.current ?? source.currentHitPoints, 0, 9999),
      temporary: normalizeNumber(hitPoints.temporary, 0, 0, 9999),
      // The shared schema also carries small creatures with W4 hit dice.
      hitDie: [4, 6, 8, 10, 12].includes(Number(hitPoints.hitDie)) ? Number(hitPoints.hitDie) : 8,
      averagePerLevelOverride: normalizeOptionalNumber(hitPoints.averagePerLevelOverride, 1, 999),
      maximumOverride: normalizeOptionalNumber(hitPoints.maximumOverride ?? legacyMaximumHitPoints, 1, 9999)
    },
    armorClass: {
      base: normalizeNumber(armorClass.base ?? legacyBaseDefense, 10, 0, 99),
      dexterityMode: DEXTERITY_MODES.has(armorClass.dexterityMode) ? armorClass.dexterityMode : 'full',
      dexterityCap: normalizeNumber(armorClass.dexterityCap, 2, -20, 20),
      shieldBonus: normalizeNumber(armorClass.shieldBonus, 0, -99, 99),
      magicModifier: normalizeNumber(armorClass.magicModifier, 0, -99, 99),
      otherModifier: normalizeNumber(armorClass.otherModifier, 0, -99, 99),
      override: normalizeOptionalNumber(armorClass.override, 0, 999),
      overrideMode: armorClass.overrideMode === 'base' ? 'base' : 'total'
    },
    combat: {
      ...(normalizeWeaponAttributeOverride(combat.weaponAttributeOverride)
        ? { weaponAttributeOverride: normalizeWeaponAttributeOverride(combat.weaponAttributeOverride) } : {}),
      movement: storedPace(combat.movement),
      initiativeBonus: normalizeNumber(combat.initiativeBonus, 0, -99, 99),
      attackBonus: normalizeNumber(combat.attackBonus ?? source.baseAttackBonus, 0, -99, 99),
      damageBonus: normalizeNumber(combat.damageBonus ?? source.baseDamageBonus, 0, -99, 99),
      passivePerceptionBonus: normalizeNumber(combat.passivePerceptionBonus, 0, -99, 99),
      canActAtZeroHitPoints: normalizeBoolean(combat.canActAtZeroHitPoints),
      mounted: normalizeBoolean(combat.mounted),
      ...(combat.mountId != null ? { mountId: normalizeText(combat.mountId, 180) } : {}),
      ...(combat.shieldId != null ? { shieldId: normalizeText(combat.shieldId, 180) } : {}),
      ...(combat.offHandWeaponId != null ? { offHandWeaponId: String(combat.offHandWeaponId).trim().slice(0, 180) } : {})
    },
    savingThrows: COMBAT_ATTRIBUTE_DEFINITIONS.map(definition =>
      sanitizeSavingThrow(sourceSaves.get(definition.key), definition)),
    skills: sanitizeList(options.ensureRequiredSkills === false
      ? (Array.isArray(source.skills) ? source.skills : [])
      : ensureRequiredSkills(Array.isArray(source.skills) ? source.skills : DEFAULT_SKILLS), sanitizeSkill),
    weapons: normalizeCombatProfileWeapons(source),
    armorItems: sanitizeList(getLegacyArmor(source), sanitizeArmor),
    resources: sanitizedResources,
    // Complete learned form arsenals exceed the default 60-entry list limit.
    // Keep a separate bounded budget for class techniques and personal moves.
    techniques: sanitizeList(source.techniques, sanitizeTechnique, 256),
    classTraining: sanitizeClassTraining(source.classTraining),
    quirks: sanitizedQuirks,
    conditions: sanitizeList(source.conditions, sanitizeCondition),
    damageAffinities: sanitizeList(source.damageAffinities, normalizeDamageAffinity, 100),
    ...(source.equipmentPassiveEffects?.length
      ? { equipmentPassiveEffects: sanitizeProjectedEquipmentPassiveEffects(source.equipmentPassiveEffects) } : {}),
    abilities: sanitizeList(source.abilities, sanitizeAbility),
    magic: {
      enabled: magicEnabled,
      casterTier: normalizedCasterTier,
      bypassResourceId: normalizedBypassResourceId,
      focusEnabled: normalizedFocusEnabled,
      focusResourceId: normalizedFocusResourceId,
      ...(magic.channelingFocusWeaponId ? { channelingFocusWeaponId: normalizeText(magic.channelingFocusWeaponId, 120) } : {}),
      castingAttribute: getAttributeKey(magic.castingAttribute, 'intelligence'),
      spellAttackOverride: normalizeOptionalNumber(magic.spellAttackOverride, -99, 99),
      spellSaveDcOverride: normalizeOptionalNumber(magic.spellSaveDcOverride, 0, 999),
      manaResourceId: normalizedManaResourceId,
      slotResourceIds: spellSlotResourceIds,
      notes: normalizeText(magic.notes, 1600),
      spells: finalizedSpells
    },
    aura: sanitizeAura(source.aura),
    cheats: {
      enabled: normalizeBoolean(source.cheats?.enabled),
      automaticCritical: normalizeBoolean(source.cheats?.automaticCritical)
    },
    notes: normalizeText(source.notes, 6000)
  };
}

export function getAttributeModifier(attribute = {}) {
  if (attribute.modifierOverride != null) return Number(attribute.modifierOverride) || 0;
  return Math.floor(((Number(attribute.score) || 10) - 10) / 2);
}

export function createCombatProfileReadModel(profile = {}) {
  if (isCombatProfileReadModel(profile)) return profile;
  return freezeCombatProfileReadModel({ ...profile, ...normalizeCalculationProfile(profile) });
}

function normalizeCalculationProfile(profile) {
  return projectCombatRuntimeConditions(profile, sanitizeCharacterCombatProfile, sanitizeCondition);
}

function getCalculationProfile(profile) {
  return isCombatProfileReadModel(profile) ? profile : normalizeCalculationProfile(profile);
}

export function getEffectiveCombatLevel(profile = {}) {
  const normalized = getCalculationProfile(profile);
  return normalized.progression.level + normalized.progression.specialLevels;
}

export function getProficiencyBonus(profile = {}) {
  const normalized = getCalculationProfile(profile);
  if (normalized.progression.proficiencyBonusOverride != null) return normalized.progression.proficiencyBonusOverride;
  return 2 + Math.floor((getEffectiveCombatLevel(normalized) - 1) / 4);
}

function getAttribute(profile, key) {
  const attribute = profile.attributes.find(attribute => attribute.key === key)
    || sanitizeAttribute({}, COMBAT_ATTRIBUTE_DEFINITIONS[0]);
  return resolveCombatAttributeEffects(attribute, collectActiveMechanicalSources(profile));
}

// Archive copies need the same spell rules before receiving a new instance ID.
// Keep unrelated archive metadata outside this normalized mechanical snapshot.
// Shared entry normalization for rule catalogs and read-only archive comparisons.
// These functions do not resolve a character or mutate its resources.
export function normalizeCombatAbility(value = {}) { return sanitizeAbility(value); }
export function normalizeCombatTechnique(value = {}) { return sanitizeTechnique(value); }
export function normalizeCombatTrait(value = {}) { return sanitizeQuirk(value); }

export function normalizeCombatSpell(value = {}, manaResourceId = 'mana-focus') {
  const revised = reconcileClassDamageRevisions({ magic: { spells: [value] } });
  return sanitizeSpell(revised.magic.spells[0], 0, manaResourceId);
}

export function getEffectiveCombatAttribute(profile = {}, key = 'strength') {
  return getAttribute(getCalculationProfile(profile), key);
}

export function getCombatEffectAttributeModifier(profile = {}, effect = {}) {
  return effect?.bonusAttribute ? getAttributeModifier(getEffectiveCombatAttribute(profile, effect.bonusAttribute)) : 0;
}

function isActiveEquippedArmor(profile, item) {
  if (!item.equipped) return false;
  if (item.kind !== 'shield') return true;
  return canUseEquippedCombatShield(profile)
    && (item.armorRuleVersion !== 2 || getCombatSupportEquipment(profile).shieldId === item.id);
}

function collectActiveMechanicalSources(profile) {
  const auraSources = [];
  if (profile.aura?.enabled && profile.aura.latentPresence?.enabled && profile.aura.latentPresence?.active) {
    auraSources.push({ active: true, mechanics: profile.aura.latentPresence.selfMechanics });
  }
  if (profile.aura?.enabled && profile.aura.activeForm?.enabled && profile.aura.activeForm?.active) {
    auraSources.push({ active: true, mechanics: profile.aura.activeForm.selfMechanics });
  }
  const equipmentSources = (profile.armorItems || []).filter(item => item.armorRuleVersion === 2 && isActiveEquippedArmor(profile, item))
    .map(item => ({ active: true, mechanics: item.mechanics }));
  return [...profile.quirks, ...profile.conditions, ...profile.abilities, ...auraSources, ...equipmentSources]
    .filter(entry => entry.active && isHealthTraitMechanicallyActive(entry, profile) && isPsychologicalTraitMechanicallyActive(entry, profile) && isFamilyTraitMechanicallyActive(entry, profile))
    .map(entry => entry.mechanics);
}

export function getCombatStartTemporaryHitPoints(profile = {}) {
  return Math.max(0, ...collectActiveMechanicalSources(getCalculationProfile(profile)).map(mechanics => Number(mechanics?.combatStartTemporaryHitPoints) || 0));
}

// Dice policies belong to the actual roller, including a defending spell target.
// Repeated sources never grant repeated rerolls or expand the failure range twice.
export function getNaturalRollPolicy(profile = {}) {
  const sources = collectActiveMechanicalSources(getCalculationProfile(profile));
  return {
    naturalOneReroll: sources.some(source => source?.naturalOneReroll === true),
    criticalFailureMaximum: Math.max(1, ...sources.map(source => Math.min(3, Math.trunc(Number(source?.criticalFailureMaximum) || 1))))
  };
}

const NON_NUMERIC_MECHANICAL_KEYS = new Set(['attackScope', 'damageScope', 'attackRollMode', 'skillRollMode', 'bonusDamageFormula', 'weaponBonusDamageFormula', 'savingThrowAdvantageAttributes', 'savingThrowDisadvantageAttributes', 'naturalOneReroll', 'criticalFailureMaximum']);

function mergeMechanicalModifiers(sources = []) {
  const merged = sources.reduce((result, source) => {
    [...Object.keys(sanitizeMechanicalModifiers()), 'strength'].forEach(key => {
      if (NON_NUMERIC_MECHANICAL_KEYS.has(key)) return;
      result[key] = (Number(result[key]) || 0) + (Number(source?.[key]) || 0);
    });
    result.bonusDamageFormula = [result.bonusDamageFormula, source?.bonusDamageFormula].filter(Boolean).join('+');
    result.weaponBonusDamageFormula = [result.weaponBonusDamageFormula, source?.weaponBonusDamageFormula].filter(Boolean).join('+');
    for (const key of ['attributeModifiers', 'attributeCaps']) if (source?.[key]?.length) result[key] = [...(result[key] || []), ...source[key]];
    result.savingThrowAdvantageAttributes = [...new Set([...(result.savingThrowAdvantageAttributes || []), ...(source?.savingThrowAdvantageAttributes || [])])];
    result.savingThrowDisadvantageAttributes = [...new Set([...(result.savingThrowDisadvantageAttributes || []), ...(source?.savingThrowDisadvantageAttributes || [])])];
    return result;
  }, sanitizeMechanicalModifiers());
  merged.attackRollMode = mergeRollModes(sources.map(source => source?.attackRollMode));
  if (sources.some(source => source?.skillRollMode)) merged.skillRollMode = mergeRollModes(sources.map(source => source?.skillRollMode));
  return merged;
}

export function getAuraOpponentMechanics(profile = {}) {
  return getAuraTargetMechanics(profile, { relation: 'enemy', ignoreRange: true });
}

export function parseAuraRadiusMeters(value) {
  const text = String(value || '').trim().toLocaleLowerCase('de').replace(',', '.');
  const match = text.match(/(\d+(?:\.\d+)?)\s*(m|meter|ft|fu(?:ß|ss))?/);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return ['ft', 'fuß', 'fuss'].includes(match[2]) ? amount * 0.3048 : amount;
}

function auraTargetAllowsRelation(target, relation) {
  const text = String(target || '').toLocaleLowerCase('de');
  if (!text) return true;
  const mentionsEnemy = /gegner|feind/.test(text);
  const mentionsAlly = /verbünd|verbuend|gefährt|gruppe/.test(text);
  const mentionsSelf = /selbst|eigene/.test(text);
  if (relation === 'self') return mentionsSelf || (!mentionsEnemy && !mentionsAlly);
  if (relation === 'ally') return mentionsAlly || (!mentionsEnemy && !mentionsSelf);
  return mentionsEnemy || (!mentionsAlly && !mentionsSelf);
}

export function getAuraTargetMechanics(profile = {}, context = {}) {
  const normalized = getCalculationProfile(profile);
  if (!normalized.aura.enabled) return sanitizeMechanicalModifiers();
  const recipient = context.recipientProfile;
  const sourceId = String(context.sourceActorId || profile.characterId || '');
  if (sourceId && recipient?.characterId === sourceId) return sanitizeMechanicalModifiers();
  const scenePresenceApplied = sourceId && recipient?.conditions?.some(condition =>
    condition.active !== false && condition.encounterAura === true && condition.auraSourceActorId === sourceId);
  const relation = ['self', 'ally', 'enemy'].includes(context.relation) ? context.relation : 'enemy';
  const distance = context.distanceMeters == null || context.distanceMeters === '' ? null : Number(context.distanceMeters);
  const sources = [normalized.aura.latentPresence, normalized.aura.activeForm]
    .filter(component => component.enabled && component.active)
    .filter(component => auraTargetAllowsRelation(component.target, relation))
    .filter(component => {
      const radius = parseAuraRadiusMeters(component.radius);
      // Encounter start already projected the scene-wide components into this
      // recipient's stats. A second component may still have a measured radius.
      if (radius == null) return !scenePresenceApplied;
      if (context.ignoreRange === true) return true;
      return Number.isFinite(distance) && distance >= 0 && distance <= radius;
    })
    .map(component => relation === 'self'
      ? component.selfMechanics
      : (relation === 'ally' ? component.allyMechanics : component.enemyMechanics));
  return mergeMechanicalModifiers(sources);
}

function sumMechanicalModifier(profile, key) {
  return collectActiveMechanicalSources(profile)
    .reduce((total, mechanics) => total + (Number(mechanics?.[key]) || 0), 0)
    - (key === 'armorClass' ? getArmorStanceExcess(profile.conditions) : 0);
}

export function getHitPointProgression(profile = {}) {
  const normalized = getCalculationProfile(profile);
  const constitutionModifier = getAttributeModifier(getAttribute(normalized, 'constitution'));
  const standard = getStandardHitPointProgression({ ...normalized.hitPoints,
    level: getEffectiveCombatLevel(normalized), constitutionModifier });
  return { ...resolveHitPointProgression(normalized.hitPoints, standard, sumMechanicalModifier(normalized, 'maximumHitPoints')), standard };
}

export function getMaximumHitPoints(profile = {}) {
  return getHitPointProgression(profile).maximum;
}

export function getCombatInitiative(profile = {}) {
  const normalized = getCalculationProfile(profile);
  return getAttributeModifier(getAttribute(normalized, 'dexterity')) + normalized.combat.initiativeBonus
    + sumMechanicalModifier(normalized, 'initiative');
}

export function getCombatMovement(profile = {}, creature = usesCreaturePace(profile)) {
  const normalized = getCalculationProfile(profile);
  return resolveHealthWalkingMovement(normalized, baseMetres(normalized.combat.movement, creature) + sumMechanicalModifier(normalized, 'movement'));
}

export function setCharacterHitPointMaximum(profile, maximum, vitalityBonus = getHitPointProgression(profile).vitality) {
  const standard = getHitPointProgression(profile).standard;
  profile.hitPoints.maximumOverride = maximum == null ? null : Math.max(1, Math.min(9999, Math.trunc(maximum)));
  if (profile.hitPoints.vitality) profile.hitPoints.vitality.overrideAnchor = maximum == null ? null
    : { base: standard.base, bonus: standard.bonus, vitality: vitalityBonus };
}

export function upgradeCharacterHitPoints(profile = {}) {
  const normalized = sanitizeCharacterCombatProfile(profile);
  if (normalized.hitPoints.vitality) return normalized;
  const before = getHitPointProgression(normalized);
  normalized.hitPoints.vitality = { version: HIT_POINT_VITALITY_VERSION, overrideAnchor: null };
  if (normalized.hitPoints.maximumOverride != null) {
    const bonus = Math.ceil(before.maximum / 4);
    setCharacterHitPointMaximum(normalized, before.maximum + bonus, bonus);
  }
  normalized.hitPoints.current = preserveHitPointDeficit(normalized.hitPoints.current, before.maximum, getMaximumHitPoints(normalized));
  normalized.hitPoints.vitality.legacyIncrease = getMaximumHitPoints(normalized) - before.maximum;
  return normalized;
}

export function restoreCharacterHitPointSnapshot(currentProfile, beforeHitPoints, beforeProgression = currentProfile.progression) {
  if (currentProfile.hitPoints?.vitality && !beforeHitPoints?.vitality) {
    return upgradeCharacterHitPoints({ ...currentProfile, progression: beforeProgression, hitPoints: beforeHitPoints }).hitPoints;
  }
  return beforeHitPoints;
}

function getAppliedDexterityModifier(modifier, mode, cap) {
  if (mode === 'none') return 0;
  if (mode === 'capped') return Math.min(modifier, cap);
  return modifier;
}

export function getArmorClass(profile = {}) {
  const normalized = getCalculationProfile(profile);
  if (normalized.armorClass.override != null && normalized.armorClass.overrideMode === 'total') {
    return normalized.armorClass.override - getBurningArmorPenalty(normalized);
  }
  const shieldAllowed = canUseEquippedCombatShield(normalized);
  const equipped = normalized.armorItems.filter(item => isActiveEquippedArmor(normalized, item));
  const bodyArmor = equipped
    .filter(item => item.kind === 'armor' && item.baseArmorClass != null)
    .sort((a, b) => b.baseArmorClass - a.baseArmorClass)[0] || null;
  const base = normalized.armorClass.override != null
    ? normalized.armorClass.override
    : (bodyArmor?.baseArmorClass ?? normalized.armorClass.base);
  const dexterityUnlocked = isArmorDexterityUnlocked(normalized, bodyArmor);
  const armorRules = getArmorDexterityRules(normalized, bodyArmor);
  const dexterityMode = armorRules?.mode ?? (dexterityUnlocked
    ? (bodyArmor?.dexterityMode ?? normalized.armorClass.dexterityMode)
    : 'none');
  const dexterityCap = armorRules?.cap ?? bodyArmor?.dexterityCap ?? normalized.armorClass.dexterityCap;
  const dexterityModifier = getAttributeModifier(getAttribute(normalized, 'dexterity'));
  const equipmentBonus = equipped.reduce((total, item) => total + item.armorClassBonus, 0);
  return base
    + getAppliedDexterityModifier(dexterityModifier, dexterityMode, dexterityCap)
    + equipmentBonus
    + (shieldAllowed ? normalized.armorClass.shieldBonus : 0)
    + normalized.armorClass.magicModifier
    + normalized.armorClass.otherModifier
    + sumMechanicalModifier(normalized, 'armorClass')
    - getBurningArmorPenalty(normalized);
}

export function getSavingThrowTotal(profile = {}, attributeKey, context = {}) {
  const normalized = getCalculationProfile(profile);
  const key = getAttributeKey(attributeKey);
  const save = normalized.savingThrows.find(entry => entry.attributeKey === key);
  const proficiencyMultiplier = save?.expertise ? 2 : (save?.proficient ? 1 : 0);
  return getAttributeModifier(getAttribute(normalized, key))
    + proficiencyMultiplier * getProficiencyBonus(normalized)
    + Number(save?.bonus || 0)
    + collectActiveMechanicalSources(normalized).flatMap(m=>m.saveAttributeModifiers||[]).filter(m=>m.attributeKey===key).reduce((sum,m)=>sum+m.bonus,0)
    + sumMechanicalModifier(normalized, 'savingThrow') + conditionalSaveModifier(normalized, context);
}

export function getSkillTotal(profile = {}, skillOrId = {}) {
  const normalized = getCalculationProfile(profile);
  const skill = typeof skillOrId === 'string'
    ? normalized.skills.find(entry => entry.id === skillOrId)
    : sanitizeSkill(skillOrId);
  if (!skill) return 0;
  const proficiency = getEffectiveSkillProficiency(normalized, skill);
  const proficiencyMultiplier = proficiency === 'expertise' ? 2 : proficiency === 'trained' ? 1 : 0;
  return getAttributeModifier(getAttribute(normalized, skill.attributeKey))
    + proficiencyMultiplier * getProficiencyBonus(normalized)
    + skill.bonus + conditionalSkillModifier(normalized, skill)
    + sumMechanicalModifier(normalized, 'skill');
}

export function getEffectiveSkillProficiency(profile = {}, skillOrId = {}) {
  const normalized = getCalculationProfile(profile);
  const skill = typeof skillOrId === 'string' ? normalized.skills.find(s=>s.id===skillOrId) : skillOrId;
  if (!skill) return 'none';
  const training = collectActiveMechanicalSources(normalized).flatMap(m=>m.skillProficiencies||[])
    .filter(m=>getSkillIdentity(m.name)===getSkillIdentity(skill.name)).map(m=>m.proficiency);
  return [skill.proficiency,...training].includes('expertise') ? 'expertise'
    : [skill.proficiency,...training].includes('trained') ? 'trained' : 'none';
}

export function getPassivePerception(profile = {}) {
  const normalized = getCalculationProfile(profile);
  const perception = normalized.skills.find(skill => skill.id === 'default-skill-14')
    || normalized.skills.find(skill => /wahrnehm/i.test(skill.name));
  const perceptionTotal = perception
    ? getSkillTotal(normalized, perception)
    : getSkillTotal(normalized, {
      id: 'derived-passive-perception',
      name: 'Wahrnehmung',
      attributeKey: 'wisdom',
      proficiency: 'none',
      bonus: 0
    });
  return 10 + perceptionTotal + normalized.combat.passivePerceptionBonus + sumMechanicalModifier(normalized, 'passivePerception');
}

export function getActiveRollModes(profile = {}, key = 'attackRollMode') {
  const normalized = getCalculationProfile(profile);
  return collectActiveMechanicalSources(normalized).map(mechanics => mechanics[key]).filter(mode => ROLL_MODES.has(mode) && mode !== 'normal');
}

export function resolveAttackRollMode(profile = {}, requestedMode = 'normal') {
  return mergeRollModes(requestedMode, getActiveRollModes(profile));
}

// Anders als resolveAttackRollMode ist das je Attribut unterschiedlich (z.B. Vorteil bei
// Stärke-Rettungswürfen, aber Nachteil bei Weisheit während desselben Zustands).
export function resolveSavingThrowRollMode(profile = {}, attributeKey, requestedMode = 'normal') {
  return mergeRollModes(requestedMode, getSavingThrowRollModes(profile, attributeKey));
}

export function getSavingThrowRollModes(profile = {}, attributeKey) {
  const normalized = getCalculationProfile(profile);
  const key = getAttributeKey(attributeKey);
  const sources = collectActiveMechanicalSources(normalized);
  if (key === 'dexterity' && dodging(profile)) sources.push({savingThrowAdvantageAttributes:['dexterity']});
  return sources.flatMap(mechanics => [
    (mechanics.savingThrowAdvantageAttributes || []).includes(key) ? 'advantage' : 'normal',
    (mechanics.savingThrowDisadvantageAttributes || []).includes(key) ? 'disadvantage' : 'normal'
  ]);
}

// Sammelt alle aktiven Bonus-Schadenswürfel-Formeln (z.B. Rage-Schaden), die zusätzlich zur
// regulären Waffen-/Technikformel gewürfelt werden, sobald ein Treffer bestätigt ist.
export function getBonusDamageFormulas(profile = {}, { weaponAttack = !['spell', 'prayer', 'song', 'ability', 'consumable'].includes(profile.profileActionKind) } = {}) {
  const normalized = getCalculationProfile(profile);
  return collectActiveMechanicalSources(normalized)
    .flatMap(mechanics => [mechanics.bonusDamageFormula, ...(weaponAttack ? [mechanics.weaponBonusDamageFormula] : [])])
    .filter(Boolean);
}

export function getUniversalDamageBonus(profile = {}) {
  return collectActiveMechanicalSources(getCalculationProfile(profile))
    .filter(mechanics => mechanics.damageScope === 'all-effects')
    .reduce((total, mechanics) => total + (Number(mechanics.damage) || 0), 0);
}

export function getWeaponAttackModifier(profile = {}, weaponOrId = {}) {
  const normalized = getCalculationProfile(profile);
  const weapon = typeof weaponOrId === 'string'
    ? normalized.weapons.find(entry => entry.id === weaponOrId)
    : sanitizeWeapon(weaponOrId);
  if (!weapon) return 0;
  return getAttributeModifier(getAttribute(normalized, personalWeaponAttribute(normalized, weapon)))
    + (weapon.proficient ? getProficiencyBonus(normalized) : 0)
    + weapon.attackBonus + conditionalWeaponModifier(normalized, weapon, 'attack')
    + getAldrimarWeaponAttackBonus(normalized, weapon)
    + normalized.combat.attackBonus
    + sumMechanicalModifier(normalized, 'attack');
}

export function getWeaponDamageModifier(profile = {}, weaponOrId = {}) {
  const normalized = getCalculationProfile(profile);
  const weapon = typeof weaponOrId === 'string'
    ? normalized.weapons.find(entry => entry.id === weaponOrId)
    : sanitizeWeapon(weaponOrId);
  if (!weapon) return 0;
  return getAttributeModifier(getAttribute(normalized, personalWeaponAttribute(normalized, weapon)))
    + weapon.damageBonus + conditionalWeaponModifier(normalized, weapon, 'damage')
    + normalized.combat.damageBonus
    + sumMechanicalModifier(normalized, 'damage');
}

export function getSpellcastingValues(profile = {}) {
  const normalized = getCalculationProfile(profile);
  const abilityModifier = getAttributeModifier(getAttribute(normalized, normalized.magic.castingAttribute));
  const proficiency = getProficiencyBonus(normalized);
  return {
    attack: normalized.magic.spellAttackOverride
      ?? abilityModifier + proficiency + collectActiveMechanicalSources(normalized)
        .filter(mechanics=>mechanics.attackScope!=='weapon').reduce((sum,mechanics)=>sum+Number(mechanics.attack||0),0)
        + sumMechanicalModifier(normalized, 'spellAttack'),
    saveDc: normalized.magic.spellSaveDcOverride
      ?? 8 + abilityModifier + proficiency + sumMechanicalModifier(normalized, 'spellSaveDc')
  };
}

export function isTechniqueCompatibleWithWeapon(technique = {}, weapon = {}) {
  const normalizedTechnique = sanitizeTechnique(technique);
  const normalizedWeapon = sanitizeWeapon(weapon);
  if (!normalizedTechnique.weaponTypes.length && !normalizedTechnique.compatibleWeaponIds.length) return true;
  if (normalizedTechnique.compatibleWeaponIds.includes(normalizedWeapon.id)) return true;
  return normalizedTechnique.weaponTypes.includes(normalizedWeapon.weaponType);
}

function getInventoryItems(character = {}) {
  return Array.isArray(character?.inventory?.items) ? character.inventory.items : [];
}

function matchesEquipmentKind(item = {}, kind) {
  const haystack = `${item.category || ''} ${item.type || ''} ${item.name || ''}`.toLowerCase();
  if (kind === 'weapon') return item.category === 'weapon' || /waffe|schwert|dolch|bogen|armbrust|speer|axt|keule|stab/.test(haystack);
  return item.category === 'armor' || /r[uü]stung|schild|panzer|harnisch|schutz/.test(haystack);
}

function readNamedAttribute(item = {}, pattern) {
  const attribute = (Array.isArray(item.attributes) ? item.attributes : [])
    .find(entry => pattern.test(String(entry?.label || '')));
  const parsed = Number(attribute?.value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getCharacterCombatInventoryOptions(character = {}, kind = 'weapon') {
  return getInventoryItems(character)
    .map(source => {
      if (!source.definitionRef) return matchesEquipmentKind(source, kind) ? source : null;
      const item = materializeInventoryItem(source);
      return item !== source && item.combatDefinition?.kind === kind ? item : null;
    }).filter(Boolean)
    .map((item, index) => {
      const combat = item.combatDefinition || item.combat || {};
      if (kind === 'weapon') {
        return sanitizeWeapon({
          ...combat,
          id: `inventory-weapon-${index + 1}`,
          inventoryItemId: item.id,
          name: item.name,
          image: resolveEquipmentImage(item, { characterId: character.id }),
          ...(item.definitionRef && combat.ammunition ? { ammunition: { ...combat.ammunition, inventoryItemId: item.itemState?.ammunitionItemId || '' } } : {}),
          notes: combat.notes || item.description,
          equipped: false
        }, index);
      }
      return sanitizeArmor({
        ...combat,
        id: `inventory-armor-${index + 1}`,
        inventoryItemId: item.id,
        name: item.name,
        image: resolveEquipmentImage(item, { characterId: character.id }),
        kind: combat.armorKind || combat.kind,
        ...(item.definitionRef ? { definitionRef: item.definitionRef, definitionTitle: item.definitionTitle } : {}),
        armorClassBonus: combat.armorClassBonus ?? combat.defenseBonus ?? readNamedAttribute(item, /schutz|verteidigung|r[uü]stung/i),
        notes: combat.notes || item.description,
        equipped: false
      }, index);
    });
}

export function resolveCharacterCombatProfile(character = {}, { definitions } = {}) {
  character = projectCombatEquipmentFromInventory(character, definitions);
  const sanitized = sanitizeCharacterCombatProfile(character.combatProfile, {
    ensureRequiredSkills: character.entityType !== 'creature',
    ensureSpellSlots: character.entityType !== 'creature'
  });
  const profile = projectEquipmentArtwork({ ...character, combatProfile: sanitized }).combatProfile;
  if (character.id === YLVA_DUEL_OWNER_ID) profile.techniques = describeYlvaTechniques(profile.techniques);
  profile.weapons = profile.weapons.map(weapon => ({
    ...weapon, attackAttribute: personalWeaponAttribute(profile, weapon)
  }));
  const activeWeapon = profile.weapons.find(weapon => weapon.equipped) || profile.weapons[0] || sanitizeWeapon({});
  const equippedArmor = profile.armorItems.filter(item => item.equipped);
  const primaryArmor = equippedArmor[0] || profile.armorItems[0] || sanitizeArmor({});
  const calculation = createCombatProfileReadModel(profile);
  const maximumHitPoints = getMaximumHitPoints(calculation);
  const totalDefense = getArmorClass(calculation);
  const spellcasting = getSpellcastingValues(calculation);
  const dexterityModifier = getAttributeModifier(getAttribute(profile, 'dexterity'));
  return {
    ...profile,
    effectiveLevel: getEffectiveCombatLevel(calculation),
    proficiencyBonus: getProficiencyBonus(calculation),
    maximumHitPoints,
    currentHitPoints: profile.hitPoints.current ?? maximumHitPoints,
    temporaryHitPoints: profile.hitPoints.temporary,
    totalDefense,
    armorClassTotal: totalDefense,
    armorRoutine: getArmorRoutine(profile),
    initiative: getCombatInitiative(profile),
    movement: getCombatMovement(calculation, usesCreaturePace(character)),
    passivePerception: getPassivePerception(calculation),
    weapon: activeWeapon,
    armor: primaryArmor,
    attackModifier: getWeaponAttackModifier(calculation, activeWeapon),
    damageModifier: getWeaponDamageModifier(calculation, activeWeapon),
    spellAttackModifier: spellcasting.attack,
    spellSaveDc: spellcasting.saveDc
  };
}

export const combatProfileModelInternals = Object.freeze({
  normalizeNumber,
  normalizeOptionalNumber,
  matchesEquipmentKind,
  readNamedAttribute,
  getAppliedDexterityModifier,
  sumMechanicalModifier,
  sanitizeMechanicalModifiers,
  sanitizeTechnique,
  sanitizeAura
});
