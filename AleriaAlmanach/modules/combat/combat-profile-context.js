import { affinityManaCost, spellManaDiscount } from '../character-development/spell-affinities.js';
import { withManaDizziness } from './combat-mana-dizziness.js';
import {
  getAttributeModifier,
  createCombatProfileReadModel,
  getEffectiveCombatAttribute,
  getNaturalRollPolicy,
  getSavingThrowTotal,
  getSkillTotal,
  getEffectiveSkillProficiency,
  getWeaponAttackModifier,
  getWeaponDamageModifier,
  resolveCharacterCombatProfile
} from './combat-profile-model.js?v=20260928-equipment-art-v4';
import { getOrderedSpellSlotResources, getSpellLevelLabel } from './combat-spell-slots.js?v=20260803-character-creation-v1';
import { getSpellManaCost } from './combat-resource-progression.js?v=20260905-resource-balance-v2';

const ACTION_ECONOMY_RESOURCE_IDS = new Set(['action', 'bonus-action', 'reaction', 'special-action', 'aura-focus']);

export function buildCombatProfileAiSnapshot(character = {}, profile = resolveCharacterCombatProfile({
  ...character, combatProfile: character.combatProfile || character
})) {
  const calculation = createCombatProfileReadModel(profile);
  const discount = spellManaDiscount(profile);
  return {
    schemaVersion: profile.schemaVersion,
    instruction: 'Diese Kampfdaten sind vollständig und verbindlich. Berücksichtige jede Kategorie sowie ausdrücklich auch 0, false und null. Volk, Hintergrund und Klasse sind strukturierte Ausgangsvorlagen; ihre bereits eingerechneten Attributsboni und Fertigkeitskompetenzen dürfen nicht doppelt addiert werden. Ausbildungen bestimmen, welche Waffen, Rüstungen und Werkzeuge die Figur regelgerecht beherrscht. Inventar-verknüpfte Waffen und Rüstungen sind dieselben Gegenstände; sie dürfen nicht als zusätzliche Kopie gezählt werden. versatileDamageFormula gilt nur bei ausdrücklich zweihändiger Verwendung, dexterityUnlockLevel erst ab der angegebenen Stufe. Ständige strukturierte Mechanik gilt exakt; triggerRules gelten ausschließlich, wenn das serverseitige Regelprotokoll ihre Anwendung bestätigt. Marotten, Zustände, Fähigkeiten, Aura und Präsenz fließen nur in aktiver und regelkonformer Form ein. Latente gegnerische Aura-Modifikatoren werden im Kampfsystem auf den jeweiligen Gegner angewandt. Abgeleitete Gesamtwerte enthalten Modifikatoren bereits und dürfen nicht doppelt addiert werden. Aktion, Bonusaktion und Reaktion werden pro Gesamtkommentar aufgefüllt. Aura-Fokuspunkte sind tagesgebundene Universalpunkte: Eine bestätigte Aura-Zahlung ersetzt das gesamte reguläre Kostenpaket der Handlung, sie wird niemals zusätzlich berechnet. Zaubertricks sind Grad 0 und verbrauchen den unter magic.spells beim jeweiligen Zauber angegebenen Betrag manaCost (Affinität bereits eingerechnet, bei Ersatzzahlung gilt baseManaCost, sofern vorhanden) zusätzlich zu ihrem hinterlegten Aktionspaket. Zauber der Grade I bis X kosten mit steigendem Grad mehr Mana und dürfen beliebig oft gewirkt werden, solange Mana/Fokus reicht - es gibt keine separat begrenzten Zauberplätze mehr; ein Zauberplatz mit Maximum ≥1 zeigt nur, dass dieser Grad bereits freigeschaltet ist. Figuren mit hinterlegtem magic.bypassResourceId (z.B. Kleriker göttlicher oder infernaler Gottheiten) dürfen ihre Celestialen oder Infernalen Punkte anstelle von Mana für denselben Zauber ausgeben, niemals zusätzlich. Hexer/Bündnisträger zahlen für ihre Zauber von vornherein Paktpunkte statt Mana (magic.manaResourceId zeigt darauf). Fokus (magic.focusEnabled/focusResourceId) ist eine von Mana strukturell getrennte Ressource für Asketen und ähnliche Kampfkünstler. Besondere Aktion, Mana, Fokus, Aura-Fokus, Celestiale, Infernale und Paktpunkte sind persistente Ressourcen und werden nur durch ihre festgelegte Erholungsregel aufgefüllt. Inventarnutzungs-Fähigkeiten gelten nur, wenn der serverseitige inventoryUse-Effekt protokolliert wurde. Freitext und aiInstructions beeinflussen nur Interpretation und Erzählung und dürfen das bestätigte Ergebnis nie verändern.',
    character: {
      id: String(character.id || ''),
      name: String(character.name || 'Unbekannte Figur'),
      identity: profile.identity,
      templateSelections: profile.templateSelections,
      classTraining: profile.classTraining,
      progression: {
        ...profile.progression,
        effectiveLevel: profile.effectiveLevel,
        proficiencyBonus: profile.proficiencyBonus,
        advancementRules: {
          normalAttributeIncreaseLevels: [4, 8, 12, 16, 20],
          normalAttributePoints: 2,
          specialAttributePointsPerLevel: 4,
          firstAuraFocusPointLevel: 8
        }
      }
    },
    attributes: profile.attributes.map(attribute => {
      const effective = getEffectiveCombatAttribute(calculation, attribute.key);
      return {
      key: attribute.key,
      label: attribute.label,
      shortLabel: attribute.shortLabel,
      score: effective.score,
      modifier: getAttributeModifier(effective),
      modifierOverride: effective.modifierOverride,
      ...(effective.effectiveMaximum == null ? {} : { maximum: effective.effectiveMaximum })
    }; }),
    proficiencies: profile.proficiencies,
    derivedCombatValues: {
      currentHitPoints: profile.currentHitPoints,
      maximumHitPoints: profile.maximumHitPoints,
      temporaryHitPoints: profile.temporaryHitPoints,
      armorClass: profile.totalDefense,
      initiative: profile.initiative,
      movementMeters: profile.movement,
      proficiencyBonus: profile.proficiencyBonus,
      passivePerception: profile.passivePerception,
      spellAttackModifier: profile.spellAttackModifier,
      spellSaveDc: profile.spellSaveDc
    },
    hitPointRules: profile.hitPoints,
    armorClassRules: { ...profile.armorClass, armorRoutine: profile.armorRoutine },
    combatModifiers: profile.combat,
    naturalRollPolicy: getNaturalRollPolicy(calculation),
    savingThrows: profile.savingThrows.map(save => ({
      ...save,
      total: getSavingThrowTotal(calculation, save.attributeKey)
    })),
    skills: profile.skills.map(skill => ({ ...skill, effectiveProficiency:getEffectiveSkillProficiency(calculation,skill), total: getSkillTotal(calculation, skill) })),
    weapons: profile.weapons.map(weapon => ({
      ...weapon,
      totalAttackModifier: getWeaponAttackModifier(calculation, weapon),
      totalDamageModifier: getWeaponDamageModifier(calculation, weapon)
    })),
    armor: profile.armorItems,
    ...(profile.equipmentPassiveEffects?.length ? { equipmentPassiveEffects: profile.equipmentPassiveEffects } : {}),
    coreResources: profile.resources,
    actionEconomy: profile.resources.filter(resource => ACTION_ECONOMY_RESOURCE_IDS.has(resource.id)),
    actionEconomyRules: {
      auraFocusRule: {
        resourceId: profile.aura.focusResourceId || 'aura-focus',
        paymentRole: 'universal-substitute',
        replacesEntireRegularCostPackage: true,
        preservesLimitedTechniqueUses: true,
        defaultCost: profile.aura.focusBypassCost
      }
    },
    dailyResources: profile.resources.filter(resource => resource.recovery === 'day'),
    techniquesAndForms: profile.techniques,
    quirksAndTraits: profile.quirks,
    conditionsAndEffects: withManaDizziness(profile.conditions, profile),
    specialAbilities: profile.abilities,
    magic: {
      ...profile.magic,
      spells: (profile.magic?.spells || []).map(spell => {
        const saving = discount(spell);
        if (!saving) return spell;
        const manaCost = affinityManaCost(spell.manaCost, saving);
        return { ...spell, baseManaCost: spell.manaCost, manaCost, costs: spell.costs.map(cost =>
          cost.resourceId === 'mana-focus' ? { ...cost, amount: manaCost } : cost) };
      }),
      spellLevelRules: {
        cantrip: { level: 0, label: 'Zaubertrick', manaCost: getSpellManaCost(0), spellSlotCost: 0 },
        slotLevels: Array.from({ length: 10 }, (_entry, index) => ({ level: index + 1, label: getSpellLevelLabel(index + 1) })),
        recovery: 'long-rest'
      },
      spellSlots: getOrderedSpellSlotResources(profile.resources, profile.magic.slotResourceIds)
    },
    auraPresenceAndDomain: profile.aura,
    cheatRules: profile.cheats,
    notesAndSpecialRules: profile.notes
  };
}

export function formatCombatProfileAiContext(character = {}) {
  return [
    'VERBINDLICHER ALERIA-KAMPFBOGEN',
    JSON.stringify(buildCombatProfileAiSnapshot(character), null, 2)
  ].join('\n');
}
