import { maneuverDescription } from '../combat-styles/martial-motion-text.js';
import { getBoundLearning, spellLearningIssue } from './bound-learning.js';
import { getMagicTraitCategory } from './development-magic-traits.js';
import { affinityManaCost, spellManaDiscount } from './spell-affinities.js';
import { getDevelopmentAttackCatalog, getDevelopmentAttackCost, isOwnDevelopmentClass } from './development-purchases.js';
import { getDevelopmentTechniqueId } from './development-entry-reference.js';
import { getDevelopmentSpellCatalog, getDevelopmentAbilityCatalog, getDevelopmentLearningStatus,
  getDevelopmentSkillCost, DEVELOPMENT_SKILL_RANKS } from './development-learning.js';
import { getCombatTechniqueIconSource } from '../combat-styles/combat-technique-icons.js';
import { getExpansionTraitCategory } from './development-expansion-categories.js';
import { DEVELOPMENT_TRAITS } from './development-traits.js';
import { COMBAT_ATTRIBUTE_DEFINITIONS } from '../combat/combat-profile-model.js';
import { getSpellManaCost } from '../combat/combat-resource-progression.js';

export const skillLabels = { none: 'Grundwert', trained: 'Ausgebildet', expertise: 'Expertise' };
export const learningTabs = { attack: 'Attacken', spell: 'Zauber', ability: 'Fähigkeiten', skill: 'Fertigkeiten' };

const passiveEntries = DEVELOPMENT_TRAITS.filter(t =>
  getMagicTraitCategory(t) || ['expansion-abilities', 'expansion-talents'].includes(getExpansionTraitCategory(t)?.id));

function attackChoices(profile, plan, { curriculum = plan.purchaseClass } = {}) {
  const learned = new Set((profile.techniques || []).map(getDevelopmentTechniqueId));
  const selected = new Set(plan.purchaseIds);
  const offers = new Map();
  for (const entry of getDevelopmentAttackCatalog()) {
    const { technique, id, minimumLevel } = entry;
    const chosen = selected.has(id);
    if (learned.has(technique.id) || (!chosen && minimumLevel > plan.targetLevel)) continue;
    const own = isOwnDevelopmentClass(profile, entry);
    if (curriculum === 'selected' ? !chosen : curriculum === 'own' ? !own :
      curriculum && entry.curriculumId !== curriculum) continue;
    // A technique can occur in several curricula. Show the selected or cheapest
    // eligible offer once while still allowing a particular class to be browsed.
    const prior = offers.get(technique.id);
    const cost = getDevelopmentAttackCost(profile, entry, plan.development);
    if (prior && !chosen && (prior.chosen || prior.cost <= cost)) continue;
    const text = maneuverDescription(technique);
    offers.set(technique.id, {
      id, kind: 'purchase', name: technique.name, chosen, cost, own, level: minimumLevel,
      icon: technique.icon || getCombatTechniqueIconSource(technique),
      group: entry.formName, meta: `${entry.className} · ${entry.formName} · ab ${minimumLevel}`,
      description: text.description || technique.notes,
      details: [text.effect, text.mapRule && 'Kampfkarte · ' + text.mapRule, text.maplessRule && 'Ohne Karte · ' + text.maplessRule,
        technique.requirements && `Voraussetzungen · ${technique.requirements}`].filter(Boolean),
      warning: minimumLevel > plan.targetLevel ? 'Zielstufe zu niedrig. Abwählen oder Stufe erhöhen.' : ''
    });
  }
  return [...offers.values()];
}

function spellChoices(profile, plan) {
  const discount = spellManaDiscount(profile, plan.traitIds);
  const mastered = new Set(plan.development.schoolIds);
  const selected = new Set(plan.spellIds);
  const binding = getBoundLearning(profile, plan.development.schoolIds, plan.targetLevel);
  return getDevelopmentSpellCatalog({ includeBound: Boolean(binding) }).flatMap(entry => {
    const { cost, known, paid } = getDevelopmentLearningStatus(profile, 'spell', entry);
    if (known) return [];
    const warning = spellLearningIssue(entry, binding, paid);
    if (warning && !selected.has(entry.id)) return [];
    const book = binding?.paths.get(entry.id);
    const saving = discount(entry);
    const mana = affinityManaCost(getSpellManaCost(entry.level), saving);
    return [{
      id: entry.id, kind: 'spell', name: entry.name, icon: entry.icon, cost, chosen: selected.has(entry.id),
      warning, group: book && entry.schoolId === binding?.base.id ? book.id : entry.schoolId,
      path: book?.id, mastered: binding ? Boolean(book?.patron) : mastered.has(entry.schoolId),
      level: entry.level, category: entry.role,
      meta: `${book ? (book.patron ? book.name : 'Basis') + ' · ' : ''}${entry.school} · Grad ${entry.level} · ${mana} ${profile.magic?.manaResourceId === 'pact-points' ? 'Paktpunkte' : 'Mana'}${saving ? ' · Affinität' : ''}`,
      description: entry.summary || entry.role, details: [entry.description, entry.limits, [entry.range, entry.duration,
        entry.concentration && 'Konzentration'].filter(Boolean).join(' · '), entry.requirements, entry.example]
    }];
  });
}

function abilityChoices(profile, plan) {
  const selected = new Set(plan.abilityIds);
  const active = getDevelopmentAbilityCatalog().flatMap(entry => {
    const { cost, known } = getDevelopmentLearningStatus(profile, 'ability', entry);
    if (known) return [];
    return [{ id: entry.id, kind: 'ability', name: entry.name, icon: entry.icon, cost,
      chosen: selected.has(entry.id), group: 'ability', meta: entry.activationType === 'passive' ? 'Begleiter' : 'Besondere Fähigkeit', description: entry.description }];
  });
  const passive = passiveEntries.map(entry => {
    const category = getMagicTraitCategory(entry) || getExpansionTraitCategory(entry);
    return { id: entry.id, kind: 'passive', name: entry.name, icon: entry.icon, cost: entry.cost,
      chosen: plan.traitIds.includes(entry.id), meta: category.tag, group: category.id, description: entry.description };
  });
  return [...active, ...passive];
}

function skillChoices(profile, plan) {
  return (profile.skills || []).map(skill => {
    const rank = plan.skillRanks?.[skill.id] || skill.proficiency;
    const levels = DEVELOPMENT_SKILL_RANKS.slice(DEVELOPMENT_SKILL_RANKS.indexOf(skill.proficiency));
    const attribute = COMBAT_ATTRIBUTE_DEFINITIONS.find(a => a.key === skill.attributeKey)?.label;
    return {
      id: skill.id, name: skill.name, kind: 'skill', skill, chosen: rank !== skill.proficiency,
      group: skill.attributeKey, meta: `${attribute || 'Freie Fertigkeit'} · ${skillLabels[skill.proficiency]}`,
      rank, cost: rank === skill.proficiency ? 0 : getDevelopmentSkillCost(skill, rank, profile),
      ranks: levels.map((value, i) => ({ value, cost: i ? getDevelopmentSkillCost(skill, value, profile) : 0 }))
    };
  });
}

const choices = { attack: attackChoices, spell: spellChoices, ability: abilityChoices, skill: skillChoices };
export function getLearningChoices(profile, plan, tab, filters = {}) {
  return choices[tab](profile, plan, filters);
}

function searchKey(value) {
  return String(value || '').toLocaleLowerCase('de').normalize('NFD')
    .replace(/\p{M}/gu, '').replaceAll('ß', 'ss').replace(/([aou])e/g, '$1');
}

export function filterLearningChoices(rows, filters) {
  const words = searchKey(filters.search).split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    if (filters.status === 'selected' && !row.chosen) return false;
    if (filters.status === 'available' && row.chosen) return false;
    if (filters.school === 'mastered' ? !row.mastered : filters.school && filters.school !== row.path && filters.school !== row.group) return false;
    if (filters.grade && Number(filters.grade) !== row.level) return false;
    if (filters.category && filters.category !== row.category) return false;
    if (filters.group && filters.group !== row.group) return false;
    if (!words.length) return true;
    const text = searchKey([row.name, row.meta, row.description, row.category, ...(row.details || [])].join(' '));
    return words.every(word => text.includes(word));
  }).sort((a, b) => {
    if (filters.sort === 'price') return a.cost - b.cost || a.name.localeCompare(b.name, 'de');
    if (filters.sort === 'name') return a.name.localeCompare(b.name, 'de');
    return Number(!!b.mastered) - Number(!!a.mastered) || Number(!!b.own) - Number(!!a.own)
      || (a.level || 0) - (b.level || 0);
  });
}

export function selectedLearningNames(plan, profile) {
  const selected = new Set([...(plan.spellIds || []), ...(plan.abilityIds || [])]);
  const names = selected.size ? [...getDevelopmentSpellCatalog({ includeBound: true }), ...getDevelopmentAbilityCatalog()]
    .filter(entry => selected.has(entry.id)).map(entry => entry.name) : [];
  for (const [id, rank] of Object.entries(plan.skillRanks || {})) {
    const skill = profile.skills?.find(entry => entry.id === id);
    if (skill) names.push(`${skill.name} · ${skillLabels[rank]}`);
  }
  return names;
}
