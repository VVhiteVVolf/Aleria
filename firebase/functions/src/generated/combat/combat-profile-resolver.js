import { compatibleManeuver, motionFor } from '../combat-styles/martial-motion-catalog.js';
import { measuredManeuver } from '../combat-styles/martial-field-effects.js';
import { isSelfTargetAction } from './combat-action-targeting.js';
import { weaponReachSource } from './combat-attack-range.js';
import {innateNightVision} from './combat-vision.js';
import { resolveSpellDelivery } from './combat-spell-delivery.js';
import { affinityManaCost, spellManaDiscount } from '../character-development/spell-affinities.js';
import { createCatalogSpell } from '../spell-catalog/spell-catalog.js';
import {
  getAttributeModifier,
  getEffectiveCombatAttribute,
  getUniversalDamageBonus,
  createCombatProfileReadModel,
  getEffectiveCombatLevel,
  getProficiencyBonus,
  getWeaponAttackModifier,
  getWeaponDamageModifier,
  isTechniqueCompatibleWithWeapon,
  resolveCharacterCombatProfile
} from './combat-profile-model.js?v=20260928-equipment-art-v4';
import {
  getActionPaymentCosts,
  normalizeCombatResourceCosts
} from './combat-action-economy.js?v=20260905-resource-balance-v2';
import { getSpellLevelLabel, getSpellSlotLevel, isSpellSlotResource } from './combat-spell-slots.js?v=20260803-character-creation-v1';
import { getSpellManaCost } from './combat-resource-progression.js?v=20260905-resource-balance-v2';
import { buildCombatProfileAiSnapshot } from './combat-profile-context.js?v=20260928-equipment-art-v4';
import { parseDamageFormula, combineDamageFormulas } from './rules/combat-mvp-rules.js?v=20260905-party-combat-v1';
import { getCenyrClassActionModifiers, getCenyrPathActionEffects } from '../classes/cenyr/cenyr-class-combat-rules.js?v=20260909-dragon-parent-v2';
import { resolveCenyrTechniqueWeaponRules } from '../classes/cenyr/cenyr-technique-weapon-rules.js?v=20260909-dragon-parent-v2';
import { getTechniqueDamageScaling, getTechniquePrimaryDamageIndex, resolveTechniqueDamageFormula, getLightAttackDamageModifier } from './combat-technique-damage.js?v=20261121-class-passives-v1';
import { getAutofilledCenyrCombatProfile } from '../classes/cenyr/cenyr-combat-profile-autofill.js?v=20260928-equipment-art-v4';
import { getActiveCombatWeapon } from './combat-equipment-state.js?v=20260905-combat-weapon-slots-v1';
import { getCombatWeaponLoadout, getCombatTechniqueWeapon, usesCharacterWeaponLoadout, hasEquippedCombatShield } from './combat-weapon-loadout.js';
import { COMBAT_WAIT_ACTION } from './combat-wait-action.js';
import { combatBaseActions } from './combat-base-actions.js';
import { empowerAuraAttack } from './combat-aura-attack.js';
import { heldTorch } from './combat-torch-inventory.js';
import { TORCH_WEAPON, torchActions } from './combat-torch-actions.js';
import { canCarryCombatShield } from './combat-support-equipment.js';
import { resolveCombatWeaponGrip } from './combat-weapon-grip.js';
import { getHuskarlTechniqueUnavailableReason, getHuskarlTechniqueRequirements } from '../classes/aldrimar/aldrimar-combat-rules.js';
import { getVennyrTechniqueUnavailableReason } from '../classes/vennyr/vennyr-technique-weapon-rules.js';
import { getPairedAttackWeapon, requiresPairedCombatWeapons } from './combat-paired-weapons.js';
import { resolveTechniqueSaveDc } from './combat-technique-save-dc.js';
import { getCombatWeaponAttackValues } from './combat-weapon-attack-values.js';
import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { getVoluntaryCombatActionBlock } from './combat-action-permission.js';
import { getRuntimeCreatureAction } from './combat-creature-actions.js';
import { capCriticalResources } from '../combat-critical/combat-critical-model.js';
import { needsImplicitCombatDamage } from './combat-effect-model.js';

let emptyCharacterTargetProfile = null;
let emptyCreatureTargetProfile = null;

function hasStoredCombatProfile(profile) {
  return !!profile && typeof profile === 'object' && Object.keys(profile).length > 0;
}

function combatPortrait(character = {}) {
  const sets = Array.isArray(character.imageSets) ? character.imageSets : [];
  return String(sets.find(set => set.id === character.activeImageSetId)?.portrait
    || character.portrait || sets.find(set => set.id === 'standard')?.portrait || sets[0]?.portrait || '');
}

function withAutofilledCenyrProfile(character = {}) {
  const combatProfile = getAutofilledCenyrCombatProfile(character.combatProfile || {});
  return combatProfile === character.combatProfile
    ? character
    : { ...character, combatProfile };
}

function buildCombatProfileActions(character, profile, options = {}) {
  const calculation = createCombatProfileReadModel(profile);
  const manaResource = profile.resources.find(resource => resource.id === profile.magic?.manaResourceId)
    || profile.resources.find(resource => /mana|fokus/i.test(resource.name || ''))
    || null;
  const usesWeaponLoadout = usesCharacterWeaponLoadout(character);
  const weaponKind = usesWeaponLoadout ? 'Waffe' : 'Angriff';
  const loadout = getCombatWeaponLoadout(profile);
  const activeWeapon = getCombatTechniqueWeapon(loadout);
  const resourceCost = (resourceId, name, amount) => {
    const resource = profile.resources.find(item => item.id === resourceId);
    return amount > 0 && resourceId ? {
      id: `resource-${resourceId}`,
      resourceId,
      name: resource?.name || name,
      amount,
      scope: resource?.scope || 'persistent'
    } : null;
  };
  const weaponActions = profile.weapons
    .filter(weapon => weapon.name && weapon.damageFormula)
    .map(weapon => {
      const values = getCombatWeaponAttackValues(calculation, weapon);
      const equipped = weapon.id === activeWeapon?.id;
      const available = !usesWeaponLoadout || equipped || weapon.id === loadout.leftWeaponId;
      const attackWeapon = values.weapon;
      return {
      id: `weapon:${weapon.id}`,
      sourceId: weapon.id,
      kind: 'weapon',
      kindLabel: weaponKind,
      name: weapon.name,
      formula: attackWeapon.damageFormula,
      weapon: { ...attackWeapon },
      baseWeaponFormula: weapon.damageFormula,
      versatileWeaponFormula: weapon.versatileDamageFormula,
      mechanicNotes: attackWeapon.pairedAttack ? ['Gemeinsamer Angriff: beide Waffenwürfel, feste Boni einmal; Schadensart der führenden Waffe.'] : [],
      attackModifier: values.attackModifier,
      damageModifier: values.damageModifier,
      activationType: weapon.activationType,
      costs: normalizeCombatResourceCosts(weapon.costs),
      spendAllRegularActions: weapon.spendAllRegularActions === true,
      effects: weapon.effects || [],
      ammunition: weapon.ammunition || null,
      auraBypass: weapon.auraBypass,
      resolutionMode: 'weapon-attack',
      segmentKinds: ['combataction'],
      compatible: available,
      disabledReason: available ? '' : `Ziehe zuerst ${weapon.name} über die Waffenwahl.`,
      default: equipped
    }; });
  const techniqueActions = (profile.techniques || [])
    .filter(technique => technique.active && technique.name)
    .map(compatibleManeuver)
    .map(technique => {
      const weaponCompatible = !!activeWeapon && isTechniqueCompatibleWithWeapon(technique, activeWeapon);
      const levelCompatible = getEffectiveCombatLevel(calculation) >= Number(technique.minimumLevel || 1);
      const weaponRules = resolveCenyrTechniqueWeaponRules(calculation, technique, activeWeapon || {});
      const huskarlError = getHuskarlTechniqueUnavailableReason(profile, technique)
        || (requiresPairedCombatWeapons(technique) && !loadout.dualWield ? 'Benötigt zwei gleichzeitig geführte Waffen.' : '')
        || (technique.followUpAttack?.alternateHands && (!loadout.dualWield || loadout.left?.weaponType !== 'axe' || loadout.right?.weaponType !== 'axe') ? 'Benoetigt zwei gleichzeitig gefuehrte Aexte.' : '');
      const vennyrError = getVennyrTechniqueUnavailableReason(calculation, technique, activeWeapon || {});
      const compatible = weaponCompatible && levelCompatible && weaponRules.compatible && !huskarlError && !vennyrError;
      const damageWeapon = getPairedAttackWeapon(activeWeapon || {}, profile, technique);
      const formula = resolveTechniqueDamageFormula(technique, activeWeapon || {}, profile, weaponRules);
      const scaling = getTechniqueDamageScaling(technique, profile, weaponRules);
      const followUpWeaponFormula = scaling?.level > 20 && technique.followUpAttack?.enabled
        ? resolveTechniqueDamageFormula(technique, activeWeapon || {}, profile, { ...weaponRules, maximumTrainingLevel: 20 }) : '';
      const versatileFormula = technique.damageModel?.mode === 'weapon-dice' && activeWeapon?.versatileDamageFormula
        ? resolveTechniqueDamageFormula(technique, { ...activeWeapon, damageFormula: activeWeapon.versatileDamageFormula }, profile, weaponRules) : '';
      const secondarySaveDc = resolveTechniqueSaveDc(technique.secondarySave, calculation, activeWeapon || {});
      const classModifiers = getCenyrClassActionModifiers(calculation, {
        technique,
        weapon: activeWeapon,
        hostileOpponentCount: options.hostileOpponentCount,
        charge: options.charge === true
      });
      const pathAction = getCenyrPathActionEffects(profile, { technique, weapon: activeWeapon });
      const unscaledDamageModifier = getWeaponDamageModifier(calculation, activeWeapon || {}) + Number(technique.damageBonus || 0) + classModifiers.damageBonus + weaponRules.damageBonus;
      const primaryDamageIndex = getTechniquePrimaryDamageIndex(technique);
      const primaryDamage = technique.effects?.[primaryDamageIndex];
      const fixedDamageEffectId = primaryDamage?.amount > 0 && !primaryDamage.formula ? primaryDamage.id : '';
      const techniqueEffects = (technique.effects || []).map((effect, index) => {
        if (scaling && formula && index === primaryDamageIndex && (effect.formula || effect.amount > 0)) {
          return /^\d+$/.test(formula) ? { ...effect, formula: '', amount: Number(formula) } : { ...effect, formula, amount: 0 };
        }
        if (pathAction.movementBonus && effect.type === 'move' && effect.target === 'self') {
          return { ...effect, movementMeters: Number(effect.movementMeters || 0) + pathAction.movementBonus };
        }
        return effect;
      });
      return {
        id: `technique:${technique.id}`,
        sourceId: technique.id,
        ...(technique.catalogTechniqueId ? { catalogTechniqueId: technique.catalogTechniqueId } : {}),
        ...motionFor(technique, pathAction.movementBonus),
        kind: 'technique',
        combatStyleId: technique.combatStyleId,
        combatStyleFormId: technique.combatStyleFormId,
        requiresMounted: technique.cenyrTraining?.requiresMounted === true || technique.cultureTraining?.requiresMounted === true,
        nonDamaging: technique.damageModel?.mode === 'none' || (!formula && primaryDamageIndex < 0),
        requiresTwoHands: !!(technique.requiresTwoHands || technique.cenyrTraining?.requiresTwoHands || getHuskarlTechniqueRequirements(technique).requiresTwoHands),
        requiresVoice: technique.requiresVoice === true,
        kindLabel: technique.activationType === 'reaction' ? 'Reaktion' : (technique.activationType === 'bonus-action' ? 'Bonusaktion' : 'Technik'),
        name: technique.name,
        formula,
        ...(fixedDamageEffectId ? { fixedDamageEffectId } : {}),
        baseWeaponFormula: activeWeapon?.damageFormula,
        versatileWeaponFormula: activeWeapon?.versatileDamageFormula,
        ...(followUpWeaponFormula ? { followUpWeaponFormula,
          versatileFollowUpWeaponFormula: activeWeapon?.versatileDamageFormula
            ? resolveTechniqueDamageFormula(technique, { ...activeWeapon, damageFormula: activeWeapon.versatileDamageFormula }, profile,
              { ...weaponRules, maximumTrainingLevel: 20 }) : '' } : {}),
        lightAttack: !!technique.damageModel?.lightAttack,
        unscaledDamageModifier,
        weapon: {
          ...damageWeapon,
          id: technique.id,
          name: technique.name,
          heldWeaponIds: requiresPairedCombatWeapons(technique) ? [loadout.rightWeaponId, loadout.leftWeaponId].filter(Boolean)
            : [loadout.rightWeaponId].filter(Boolean),
          damageFormula: formula,
          versatileDamageFormula: versatileFormula,
          damageType: technique.damageType || activeWeapon?.damageType || 'physisch',
          range: !technique.range || /^Waffenreichweite$/i.test(technique.range) ||
            (/^Fernkampf$/i.test(technique.range) && /^Fernkampf\b/i.test(activeWeapon?.range))
            ? activeWeapon?.range || 'Nahkampf' : technique.range,
          ...(['melee', 'ranged'].includes(technique.attackRange) ? { attackRange: technique.attackRange } : {}),
          properties: [activeWeapon?.properties, technique.tags].filter(Boolean).join(' · '),
          notes: [technique.description, technique.effect, technique.requirements].filter(Boolean).join('\n')
        },
        attackModifier: getWeaponAttackModifier(calculation, activeWeapon || {}) + Number(technique.attackBonus || 0) + classModifiers.attackBonus + weaponRules.attackBonus,
        damageModifier: technique.damageModel?.inheritDamageModifier === false ? 0 : getLightAttackDamageModifier(unscaledDamageModifier, technique.damageModel),
        inheritDamageModifier: technique.damageModel?.inheritDamageModifier !== false,
        inheritBonusDamage: technique.damageModel?.inheritBonusDamage !== false,
        criticalThreshold: Math.min(Number(technique.criticalThreshold) || 20, classModifiers.criticalThreshold || 20, weaponRules.criticalThreshold || 20),
        targetDefenseModifier: weaponRules.targetDefenseModifier + Number(classModifiers.targetDefenseModifier || 0),
        ...(classModifiers.firstHitDefense ? { firstHitDefense: classModifiers.firstHitDefense } : {}),
        maximumTargets: weaponRules.maximumTargets,
        mechanicNotes: [...new Set([...(technique.mechanicNotes || []), ...weaponRules.mechanicNotes,
          ...(getPairedAttackWeapon(activeWeapon || {}, profile, technique).pairedAttack ? ['Gemeinsamer Angriff: beide Waffenwürfel, feste Boni einmal; Schadensart der führenden Waffe.'] : []),
          ...(technique.damageModel?.lightAttack ? ['Leichter Angriff: höchstens W4 je Waffenwürfel, halbe positive feste Schadensboni, kein Ausbildungswürfel.'] : []),
          ...classModifiers.sources.map(source => `Klassen- oder Pfadbonus: ${source.name}.`),
          ...(scaling ? [`Ausbildungsbonus ab Stufe ${scaling.level}: +${scaling.formula.toUpperCase().replace(/D/g, 'W')} (bereits im Schadenswurf enthalten).`] : [])])].slice(0, 8),
        activationType: technique.activationType,
        costs: normalizeCombatResourceCosts(technique.costs),
        spendAllRegularActions: technique.spendAllRegularActions === true,
        auraBypass: technique.auraBypass,
        resolutionMode: !formula && technique.effects?.length && technique.effects.every(effect => effect.target === 'self' && effect.type !== 'damage')
          ? 'automatic' : 'weapon-attack',
        forcedRollMode: technique.rollMode,
        secondarySave: technique.secondarySave?.enabled ? { ...technique.secondarySave, dc: secondarySaveDc } : null,
        followUpAttack: technique.followUpAttack?.enabled ? { ...technique.followUpAttack } : null,
        effects: [...techniqueEffects, ...pathAction.effects],
        segmentKinds: ['combataction'],
        compatible,
        disabledReason: compatible
          ? ''
          : (!levelCompatible
              ? `Wird ab Stufe ${technique.minimumLevel} freigeschaltet.`
              : (huskarlError || vennyrError || weaponRules.disabledReason || `Benötigt eine passende Waffenart; aktiv ist ${activeWeapon?.name || 'keine Waffe'}.`)),
        default: false
      };
    });
  const abilityActions = (profile.abilities || [])
    .filter(ability => ability.active && ability.combatUsable && ability.name && (ability.rollFormula || ability.effects?.length))
    .map(compatibleManeuver)
    .map(ability => {
      const delivery = ability.delivery || 'ability';
      const isSpell = delivery === 'spell' || delivery === 'prayer' || delivery === 'song';
      const segmentKinds = isSpell ? [delivery] : ['combataction'];
      const inheritsReach = /^Waffenreichweite$/i.test(ability.range);
      const needsWeapon = delivery === 'weapon' || inheritsReach;
      return {
        id: `ability:${ability.id}`,
        sourceId: ability.id,
        ...motionFor(ability),
        kind: delivery,
        kindLabel: delivery === 'song' ? 'Gesang' : (delivery === 'prayer' ? 'Gebet' : (isSpell ? 'Magische Fähigkeit' : 'Fähigkeit')),
        name: ability.name,
        ...(ability.duration ? { duration: ability.duration } : {}),
        formula: ability.rollFormula,
        ...(ability.maximumTargets ? { maximumTargets: ability.maximumTargets } : {}),
        ...(ability.forcedRollMode ? { forcedRollMode: ability.forcedRollMode } : {}),
        ...(ability.holdAction ? { holdAction: true } : {}),
        ...(ability.requiresOwnHold ? { requiresOwnHold: true } : {}),
        weapon: {
          ...(delivery === 'weapon' ? (activeWeapon || {}) : {}),
          ...(inheritsReach && activeWeapon ? {rangeWeapon:weaponReachSource(activeWeapon)} : {}),
          id: ability.id,
          name: ability.name,
          damageFormula: ability.rollFormula,
          damageType: ability.damageType || (isSpell ? 'Magie' : activeWeapon?.damageType || 'physisch'),
          range: inheritsReach ? activeWeapon?.range || 'Nahkampf'
            : ability.range || (isSelfTargetAction(ability) ? 'Selbst' : activeWeapon?.range || ''),
          properties: ability.tags,
          notes: [ability.description, ability.requirements].filter(Boolean).join('\n')
        },
        attackModifier: isSpell ? profile.spellAttackModifier : getWeaponAttackModifier(calculation, activeWeapon || {}),
        damageModifier: isSpell ? getUniversalDamageBonus(calculation) : getWeaponDamageModifier(calculation, activeWeapon || {}),
        activationType: ability.activationType,
        requiresVoice: ability.requiresVoice === true,
        costs: normalizeCombatResourceCosts(ability.costs),
        spendAllRegularActions: ability.spendAllRegularActions === true,
        auraBypass: ability.auraBypass,
        resolutionMode: ability.resolutionType
          || (ability.rollFormula ? (isSpell ? 'spell-attack' : 'weapon-attack') : 'automatic'),
        saveAttribute: ability.saveAttribute || 'dexterity',
        ...(ability.saveDc != null ? { spellSaveDc: ability.saveDc } : {}),
        halfDamageOnSave: !!ability.halfDamageOnSave,
        effects: ability.effects || [],
        concentration: !!ability.concentration,
        channelComments: Number(ability.channelComments || 0),
        segmentKinds,
        compatible: !needsWeapon || !!activeWeapon,
        disabledReason: needsWeapon && !activeWeapon ? 'Benötigt eine aktive Waffe.' : '',
        default: false
      };
    });
  const discount = spellManaDiscount(profile);
  const spellActions = (profile.magic?.enabled ? profile.magic.spells : [])
    .filter(spell => spell.prepared && spell.name && (spell.rollFormula || spell.effects?.length))
    .map(spell => {
      const presentationKind = ['prayer', 'song'].includes(spell.presentationKind) ? spell.presentationKind : 'spell';
      const cantrip = Number(spell.level) === 0;
      const manaDiscount = discount(spell);
      const effectiveMana = affinityManaCost(Number(spell.manaCost), manaDiscount);
      const manaCost = resourceCost(manaResource?.id || profile.magic?.manaResourceId || 'mana-focus', manaResource?.name || 'Mana', effectiveMana);
      const requiresSlot = !cantrip;
      const slotResource = requiresSlot
        ? profile.resources.find(resource => resource.id === spell.slotResourceId) || null
        : null;
      const slotConfigurationMissing = requiresSlot && (!slotResource || getSpellSlotLevel(slotResource) !== Number(spell.level) || Number(slotResource.maximum) < 1);
      const dedicatedMagicResourceIds = new Set([
        manaResource?.id || profile.magic?.manaResourceId || 'mana-focus',
        ...profile.resources.filter(resource => isSpellSlotResource(resource, profile.magic?.slotResourceIds)).map(resource => resource.id)
      ]);
      const additionalCosts = (spell.costs || []).filter(cost => !dedicatedMagicResourceIds.has(String(cost.resourceId || '')));
      return {
      id: `spell:${spell.id}`,
      sourceId: spell.id,
      ...(manaDiscount ? { manaDiscount, baseManaCost: spell.manaCost } : {}),
      kind: presentationKind,
      kindLabel: presentationKind === 'prayer' ? 'Gebet' : (presentationKind === 'song' ? 'Gesang' : 'Zauber'),
      name: spell.name,
      ...(spell.duration ? { duration: spell.duration } : {}),
      ...(spell.icon ? { icon: spell.icon } : {}),
      ...(spell.catalogReference ? { catalogReference: { ...spell.catalogReference } } : {}),
      ...(spell.maximumTargets != null ? { maximumTargets: spell.maximumTargets } : {}),
      formula: spell.rollFormula,
      weapon: {
        id: spell.id,
        name: spell.name,
        damageFormula: spell.rollFormula,
        damageType: spell.damageType || 'Magie',
        attackAttribute: profile.magic.castingAttribute,
        range: spell.range || 'Zauber',
        properties: `${getSpellLevelLabel(spell.level)} · ${effectiveMana} ${manaResource?.name || 'Mana'}`,
        notes: spell.description,
        equipped: false
      },
      attackModifier: profile.spellAttackModifier,
      damageModifier: getUniversalDamageBonus(calculation),
      activationType: spell.activationType,
      requiresVoice: spell.requiresVoice === true,
      costs: normalizeCombatResourceCosts([...additionalCosts, manaCost].filter(Boolean)),
      spendAllRegularActions: spell.spendAllRegularActions === true,
      auraBypass: spell.auraBypass,
      resolutionMode: spell.resolutionType || 'spell-attack',
      saveAttribute: spell.saveAttribute,
      spellSaveDc: profile.spellSaveDc,
      halfDamageOnSave: !!spell.halfDamageOnSave,
      effects: spell.effects || [],
      concentration: !!spell.concentration,
      school: spell.school,
      tags: spell.tags,
      channelComments: Number(spell.channelComments || 0),
      upcast: spell.upcast || null,
      casterLevel: getEffectiveCombatLevel(calculation),
      spellLevel: spell.level,
      spellLevelLabel: getSpellLevelLabel(spell.level),
      isCantrip: cantrip,
      slotResourceId: spell.slotResourceId,
      segmentKinds: [presentationKind],
      compatible: !slotConfigurationMissing,
      disabledReason: slotConfigurationMissing
        ? 'Der Zaubergrad ist noch nicht freigeschaltet oder seine Gradzuordnung fehlt.'
        : '',
      default: false
    };
    });
  // Aktive Waffe/Schild/Casterinstrument im Kampf zu wechseln kostet eine Bonusaktion und
  // wirkt sich erst auf künftige Handlungen aus - keine Attacke, keine Kosten außer der
  // Bonusaktion, automatisch aufgelöst (kein Wurf nötig).
  const equipmentSwitchActions = (usesWeaponLoadout ? profile.weapons : [])
    .filter(weapon => weapon.name)
    .map(weapon => ({
      id: `equip:${weapon.id}`,
      sourceId: weapon.id,
      kind: 'equipment-switch',
      kindLabel: 'Ausrüstungswechsel',
      name: `Zu ${weapon.name} wechseln`,
      formula: '',
      weapon: { ...weapon },
      attackModifier: 0,
      damageModifier: 0,
      activationType: 'bonus-action',
      costs: normalizeCombatResourceCosts([
        { id: `equip-${weapon.id}-bonus-action`, resourceId: 'bonus-action', name: 'Bonusaktion', amount: 1, scope: 'comment' }
      ]),
      effects: [],
      ammunition: null,
      auraBypass: { allowed: false, resourceId: '', cost: 1 },
      resolutionMode: 'automatic',
      equipmentSwitchTargetId: weapon.id,
      segmentKinds: ['combataction'],
      compatible: weapon.id !== activeWeapon?.id,
      disabledReason: weapon.id === activeWeapon?.id ? 'Bereits aktiv ausgerüstet.' : '',
      default: false
    }));
  const trained = [...weaponActions, ...techniqueActions, ...abilityActions, ...spellActions, ...equipmentSwitchActions].map(action => {
    const martial = ['weapon', 'technique'].includes(action.kind);
    if (profile.torchHand && (martial || action.kind === 'equipment-switch')
        && (action.requiresTwoHands || !canCarryCombatShield(action.weapon || {}) || loadout.dualWield))
      return {...action,compatible:false,disabledReason:'Lege die Fackel für diese beidhändige Handlung ab.'};
    const needsBothHands = martial && (profile.torchHand && action.weapon?.weaponType !== 'unarmed' || loadout.dualWield || hasEquippedCombatShield(profile) || action.requiresTwoHands
      || action.weapon?.weaponType === 'bow' || /zweih[aä]nd|two.hand/i.test(action.weapon?.properties || ''));
    const error = getHealthTaskError(profile, { hands: needsBothHands ? 2 : 1, requiresVoice: action.requiresVoice === true });
    return error ? { ...action, compatible: false, disabledReason: error } : action;
  });
  return trained.concat(combatBaseActions(profile),
    character.inventory?.items?.length ? torchActions(character.inventory, profile, getWeaponAttackModifier(calculation,TORCH_WEAPON), options.fieldActive) : []);
}

function resolveCombatPersistence(character = {}) {
  const actorId = String(character.id || '').trim();
  const sourceCreatureId = String(character.sourceCreatureId || character.sceneActorSourceId || '').trim();
  if (sourceCreatureId) {
    return { kind: 'scene-creature', actorId, sourceCreatureId };
  }
  if (!actorId || character._builtin) {
    return { kind: 'scene-actor', actorId };
  }
  return character.entityType === 'creature'
    ? { kind: 'creature', recordId: actorId }
    : { kind: 'character', recordId: actorId };
}

function combineFormulas(base = '', addition = '', count = 0) {
  const parts = [String(base || '').trim(), ...Array.from({ length: Math.max(0, count) }, () => String(addition || '').trim())]
    .filter(Boolean);
  return combineDamageFormulas(parts);
}

function applySpellCastLevel(action, profile, requestedLevel) {
  if (!action || action.spellLevel == null || (action.kind !== 'spell' && action.kind !== 'prayer' && action.kind !== 'song')) return action;
  if (action.isCantrip && !(action.catalogReference && action.upcast?.enabled && Number(requestedLevel) > 0)) {
    const missingEdition = action.catalogReference && !createCatalogSpell(action.catalogReference.id, { revision: action.catalogReference.revision });
    return { ...action, castLevel: 0, castLevelLabel: getSpellLevelLabel(0),
      ...(missingEdition ? { compatible: false, disabledReason: 'Diese Katalogfassung ist noch nicht verfügbar.' } : {}) };
  }
  const baseLevel = Math.max(0, Number(action.spellLevel) || 0);
  const maximumLevel = Math.max(baseLevel, Math.min(10, Number(action.upcast?.maximumLevel) || 10));
  const castLevel = Math.max(baseLevel, Math.min(maximumLevel, Number(requestedLevel) || baseLevel));
  const slotResource = profile.resources.find(resource => castLevel === baseLevel
    ? resource.id === action.slotResourceId : getSpellSlotLevel(resource) === castLevel) || null;
  const gradeUnlocked = !!slotResource && Number(slotResource.maximum) >= 1;
  const difference = castLevel - baseLevel;
  const scaleFormula = action.upcast?.enabled ? action.upcast.formulaPerLevel : '';
  const scaleAmount = action.upcast?.enabled ? Number(action.upcast.amountPerLevel || 0) : 0;
  let effects = (Array.isArray(action.effects) ? action.effects : []).map((effect, index) => {
    if (index !== 0 || !['damage', 'healing', 'temporary-hit-points'].includes(effect.type)) return { ...effect };
    return {
      ...effect,
      formula: combineFormulas(effect.formula, scaleFormula, difference),
      amount: Number(effect.amount || 0) + (scaleAmount * difference)
    };
  });
  const dedicatedSlotIds = new Set(profile.resources.filter(resource => isSpellSlotResource(resource, profile.magic?.slotResourceIds)).map(resource => String(resource.id)));
  const manaResourceId = profile.magic?.manaResourceId || 'mana-focus';
  const baseManaCost = getSpellManaCost(castLevel);
  const effectiveMana = affinityManaCost(baseManaCost, action.manaDiscount);
  let costs = (action.costs || []).filter(cost => !dedicatedSlotIds.has(String(cost.resourceId || '')));
  let formula = combineFormulas(action.formula, scaleFormula, difference);
  const catalogSpell = action.catalogReference ? createCatalogSpell(action.catalogReference.id, {
    revision: action.catalogReference.revision, level: castLevel, manaResourceId
  }) : null;
  if (catalogSpell) {
    formula = catalogSpell.rollFormula;
    effects = catalogSpell.effects;
    costs = catalogSpell.costs;
  }
  costs = costs.map(cost => cost.resourceId === manaResourceId ? { ...cost, amount: effectiveMana } : cost);
  const catalogFormMissing = Boolean(action.catalogReference && !catalogSpell);
  return {
    ...action,
    ...(action.manaDiscount ? { baseManaCost } : {}),
    ...(catalogSpell ? { activationType: catalogSpell.activationType, maximumTargets: catalogSpell.maximumTargets,
      mechanicNotes: [catalogSpell.description, catalogSpell.aiInstructions].filter(Boolean),
      range: catalogSpell.range, duration: catalogSpell.duration } : {}),
    formula,
    weapon: { ...action.weapon, damageFormula: formula,
      ...(catalogSpell ? { damageType: catalogSpell.damageType, notes: catalogSpell.description, range: catalogSpell.range } : {}),
      properties: `${getSpellLevelLabel(castLevel)} · ${effectiveMana} ${profile.resources.find(resource => resource.id === manaResourceId)?.name || 'Mana'}` },
    effects,
    costs: normalizeCombatResourceCosts(costs),
    castLevel,
    isCantrip: castLevel === 0,
    castLevelLabel: getSpellLevelLabel(castLevel),
    compatible: action.compatible !== false && gradeUnlocked && !catalogFormMissing,
    disabledReason: catalogFormMissing ? 'Für diesen Wirkungsgrad ist keine Katalogfassung hinterlegt.'
      : !gradeUnlocked ? `${getSpellLevelLabel(castLevel)} ist noch nicht freigeschaltet.` : action.disabledReason
  };
}

export function resolveCombatProfile(character = {}, options = {}) {
  const effectiveCharacter = withAutofilledCenyrProfile(character);
  const resolved = resolveCharacterCombatProfile(effectiveCharacter, { definitions: options.definitions });
  const torch = heldTorch(effectiveCharacter.inventory,options.torchClock);
  const profile = { ...resolved, resources: capCriticalResources(resolved.resources, resolved.conditions),
    ...(torch ? {torchHand:torch.hand,torchClock:options.torchClock || {scene:'',seconds:0}} : {}) };
  const segmentKind = String(options.segmentKind || '');
  const actionsForProfile = buildCombatProfileActions(effectiveCharacter, profile, options);
  const allActions = options.fieldActive ? actionsForProfile.map(measuredManeuver) : actionsForProfile;
  const runtimeAction = getRuntimeCreatureAction(options.actionId, profile);
  if (runtimeAction) allActions.push(runtimeAction);
  const actions = segmentKind ? allActions.filter(action => action.segmentKinds.includes(segmentKind)) : allActions;
  const selectedActionBase = actions.find(action => action.id === String(options.actionId || ''))
    || actions.find(action => action.default)
    || actions[0]
    || null;
  const { action: selectedAction, weaponGrip, supportsVersatileGrip, weaponGripBlockedReason } = resolveCombatWeaponGrip(
    resolveSpellDelivery(applySpellCastLevel(selectedActionBase, profile, options.castLevel), allActions, options.spellChoice), profile, options.weaponGrip);
  const empowered = empowerAuraAttack(selectedAction, selectedAction?.weapon || profile.weapon, options.paymentMode, profile);
  return {
    ...profile,
    ...(innateNightVision(effectiveCharacter)||innateNightVision(effectiveCharacter.combatProfile)?{nightVision:true}:{}),
    ...(effectiveCharacter.entityType === 'creature' || effectiveCharacter.sourceCreatureId ? {
      creatureType: String(effectiveCharacter.type || ''), creatureSpecies: String(effectiveCharacter.species || ''),
      creatureGenus: String(effectiveCharacter.classification?.genus || '')
    } : {}),
    characterId: String(effectiveCharacter.id || ''),
    name: String(effectiveCharacter.name || 'Unbekannt'),
    portrait: combatPortrait(effectiveCharacter),
    inventory: effectiveCharacter.inventory && typeof effectiveCharacter.inventory === 'object'
      ? JSON.parse(JSON.stringify(effectiveCharacter.inventory))
      : { items: [] },
    weapon: { ...(empowered.weapon || {}) },
    activeWeaponId: String(getActiveCombatWeapon(profile.weapons)?.id || ''),
    weaponLoadout: getCombatWeaponLoadout(profile),
    armor: { ...profile.armor },
    attackModifier: selectedAction?.attackModifier ?? profile.attackModifier,
    damageModifier: selectedAction?.damageModifier ?? profile.damageModifier,
    profileActionId: selectedAction?.id || '',
    profileActionKind: selectedAction?.kind || 'weapon',
    resourceCosts: getActionPaymentCosts(selectedAction || {}, options.paymentMode || 'standard', profile),
    actionCosts: normalizeCombatResourceCosts(selectedAction?.costs),
    selectedAction: empowered.action,
    weaponGrip,
    supportsVersatileGrip,
    weaponGripBlockedReason,
    paymentMode: options.paymentMode || 'standard',
    actionResolutionMode: selectedAction?.resolutionMode || 'weapon-attack',
    actionSaveAttribute: selectedAction?.saveAttribute || 'dexterity',
    actionSpellSaveDc: selectedAction?.spellSaveDc ?? profile.spellSaveDc,
    actionHalfDamageOnSave: !!selectedAction?.halfDamageOnSave,
    forcedRollMode: selectedAction?.forcedRollMode || 'normal',
    actions: actions.map(action => action.id === selectedAction?.id ? selectedAction : action),
    persistence: resolveCombatPersistence(effectiveCharacter),
    aiSnapshot: options.includeAiSnapshot === false ? null : buildCombatProfileAiSnapshot(effectiveCharacter, profile)
  };
}

/**
 * Lightweight read model for the target picker. It intentionally omits action,
 * inventory and AI projections; the complete profile is still resolved when a
 * target is selected and the attack is evaluated.
 */
export function resolveCombatTargetProfile(character = {}) {
  const effectiveCharacter = withAutofilledCenyrProfile(character);
  const creature = effectiveCharacter.entityType === 'creature' || !!effectiveCharacter.sourceCreatureId;
  let profile;
  if (hasStoredCombatProfile(effectiveCharacter.combatProfile) || effectiveCharacter.inventory?.items?.some(item => item.definitionRef)) {
    profile = resolveCharacterCombatProfile(effectiveCharacter);
  } else if (creature) {
    emptyCreatureTargetProfile ||= resolveCharacterCombatProfile({ entityType: 'creature', combatProfile: {} });
    profile = emptyCreatureTargetProfile;
  } else {
    emptyCharacterTargetProfile ||= resolveCharacterCombatProfile({ entityType: 'character', combatProfile: {} });
    profile = emptyCharacterTargetProfile;
  }
  return {
    ...profile,
    ...(innateNightVision(effectiveCharacter)||innateNightVision(effectiveCharacter.combatProfile)?{nightVision:true}:{}),
    resources: capCriticalResources(profile.resources, profile.conditions),
    characterId: String(effectiveCharacter.id || ''),
    name: String(effectiveCharacter.name || 'Unbekannt'),
    portrait: combatPortrait(effectiveCharacter),
    persistence: resolveCombatPersistence(effectiveCharacter)
  };
}

export function getCombatActorProblems(profile = {}) {
  const problems = [];
  if (profile.equipmentPreparation?.error) problems.push('equipmentPreparation');
  if (!profile.characterId) problems.push('characterId');
  const waiting = profile.selectedAction?.kind === 'wait' || profile.profileActionId === COMBAT_WAIT_ACTION.id;
  const permission = waiting ? null : getVoluntaryCombatActionBlock(profile);
  if (permission) problems.push(permission.code);
  if (profile.selectedAction?.compatible === false) problems.push('incompatibleAction');
  if (waiting || profile.selectedAction?.kind === 'equipment-switch') return problems;
  if (!String(profile.weapon?.name || '').trim()) problems.push('weaponName');
  if (needsImplicitCombatDamage(profile.selectedAction, profile.profileActionKind)) {
    try {
      parseDamageFormula(profile.weapon?.damageFormula);
    } catch {
      problems.push('weaponDamageFormula');
    }
  }
  return problems;
}

export function getCombatTargetProblems(profile = {}) {
  const problems = [];
  if (!profile.characterId) problems.push('characterId');
  if (profile.totalDefense == null || !Number.isFinite(Number(profile.totalDefense))) problems.push('totalDefense');
  return problems;
}

export function validateCombatActorProfile(profile = {}, { startedAction = null } = {}) {
  // Only an already resolved first target can continue the same area action.
  // Injury or a newly applied action lock does not retract its launched effect.
  // The caller supplies its own resolution, never a client-provided permission.
  const continuingAction = !!startedAction?.resolutionId
    && startedAction.actionType !== 'channeling'
    && startedAction.actorId === profile.characterId
    && startedAction.profileActionId === profile.profileActionId;
  const missingFields = getCombatActorProblems(profile)
    .filter(problem => !['incapacitated', 'conditionBlocksActions'].includes(problem) || !continuingAction);
  if (profile.selectedAction?.kind !== 'wait' && profile.profileActionId !== COMBAT_WAIT_ACTION.id && profile.weaponUnavailable) missingFields.push('disarmed');
  return { ready: missingFields.length === 0, missingFields };
}

export function getCombatActorValidationMessage(profile = {}, validation = validateCombatActorProfile(profile)) {
  if (validation.ready) return '';
  if (validation.missingFields.includes('disarmed')) return `${profile.weapon?.name || 'Waffe'}: Entwaffnet. Erst über „Interagieren“ aufheben oder eine andere Waffe führen.`;
  if (validation.missingFields.includes('equipmentPreparation')) return profile.equipmentPreparation.error;
  if (validation.missingFields.includes('conditionBlocksActions')) {
    return getVoluntaryCombatActionBlock(profile)?.message || 'Die gewählte Handlung ist durch einen aktiven Zustand gesperrt.';
  }
  if (validation.missingFields.includes('incapacitated')) {
    return `${profile.name || 'Die handelnde Figur'} ist bei 0 Trefferpunkten handlungsunfähig.`;
  }
  if (validation.missingFields.includes('incompatibleAction') && profile.selectedAction?.disabledReason) {
    return String(profile.selectedAction.disabledReason);
  }
  return `Ergänze für ${profile.name || 'die handelnde Figur'} zuerst einen passenden Angriff mit Schadenswurf auf dem Profilbogen.`;
}

export function validateCombatTargetProfile(profile = {}) {
  const missingFields = getCombatTargetProblems(profile);
  return { ready: missingFields.length === 0, missingFields };
}

export class CombatProfileResolver {
  resolve(character, options = {}) {
    return resolveCombatProfile(character, options);
  }

  resolveTarget(character) {
    return resolveCombatTargetProfile(character);
  }

  validateActor(profile, options = {}) {
    return validateCombatActorProfile(profile, options);
  }

  validateTarget(profile) {
    return validateCombatTargetProfile(profile);
  }
}
