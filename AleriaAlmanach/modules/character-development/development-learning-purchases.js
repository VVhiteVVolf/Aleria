import { validatedSchoolIds, getBoundLearning, spellLearningIssue } from './bound-learning.js';
import { COMBAT_PROFILE_ENTRY_LIMIT } from '../combat/combat-profile-model.js';
import { createCatalogSpell } from '../spell-catalog/spell-catalog.js';
import { MAX_LEARNING_PURCHASES, normalizeDevelopment } from './development-state.js';
import {
  getDevelopmentAbilityCatalog, getDevelopmentLearningStatus, getDevelopmentSchoolCatalog,
  getDevelopmentSkillUpgrades, getDevelopmentSpellCatalog, DEVELOPMENT_SKILL_RANKS
} from './development-learning.js';

const schoolIds = new Set(getDevelopmentSchoolCatalog().map(school => school.id));
const selectedIds = ids => [...new Set((Array.isArray(ids) ? ids : [])
  .filter(id => typeof id === 'string').map(id => id.trim().slice(0, 120)).filter(Boolean))];

export function getPlannedDevelopment(profile, settings) {
  const saved = profile.progression?.development;
  // Only settings are editable in a plan. The saved profile owns the ledger.
  const development = normalizeDevelopment({ ...saved, ...settings,
    purchases: saved?.purchases, learningPurchases: saved?.learningPurchases });
  development.schoolIds = validatedSchoolIds(profile, development.schoolIds, schoolIds);
  return development;
}

export function normalizeLearningPlan(profile, value) {
  return {
    development: getPlannedDevelopment(profile, value.development),
    spellIds: selectedIds(value.spellIds),
    abilityIds: selectedIds(value.abilityIds),
    skillRanks: Object.fromEntries(Object.entries(value.skillRanks || {}).filter(([id, rank]) => {
      if (!id || id.length > 120 || DEVELOPMENT_SKILL_RANKS.indexOf(rank) < 1) return false;
      const current = profile.skills.find(skill => skill.id === id);
      return !current || DEVELOPMENT_SKILL_RANKS.indexOf(rank) > DEVELOPMENT_SKILL_RANKS.indexOf(current.proficiency);
    }))
  };
}

function record(profile, receipts, errors) {
  const { progression } = profile;
  const ledger = progression.development.learningPurchases;
  if (ledger.length + receipts.length > MAX_LEARNING_PURCHASES) {
    errors.push('Die Ausbildungsbilanz hat keinen Platz mehr für weitere Kaufbelege.');
    return false;
  }
  const level = progression.level + progression.specialLevels;
  for (const receipt of receipts) ledger.push({ ...receipt, level });
  return true;
}

function addLearningEntries(profile, kind, ids, changes, errors) {
  if (!ids?.length) return;
  const spell = kind === 'spell';
  const label = spell ? 'Zauber' : 'Fähigkeit';
  const collection = spell ? profile.magic.spells : profile.abilities;
  const binding = spell && getBoundLearning(profile, profile.progression.development.schoolIds);
  const entries = spell ? getDevelopmentSpellCatalog({ includeBound: true }) : getDevelopmentAbilityCatalog();
  for (const id of new Set(ids)) {
    const entry = entries.find(item => item.id === id);
    if (!entry) {
      errors.push(`Kein Katalogeintrag für ${label} „${id}“.`);
      continue;
    }
    const { known, paid, cost } = getDevelopmentLearningStatus(profile, kind, entry);
    if (known) continue;
    const issue = spell && spellLearningIssue(entry, binding, paid);
    if (issue) {
      errors.push('„' + entry.name + '“ · ' + issue);
      continue;
    }
    if (collection.length >= COMBAT_PROFILE_ENTRY_LIMIT) {
      errors.push(`${label} „${entry.name}“ hat keinen Platz mehr. Die Liste enthält bereits ${COMBAT_PROFILE_ENTRY_LIMIT} Einträge.`);
      continue;
    }
    if (!paid && !record(profile, [{ kind, id, cost }], errors)) continue;
    // Learning a spell does not grant a noncaster a mana pool or change an
    // existing caster's progression, pact resource or available casting grades.
    const item = spell ? createCatalogSpell(id, { manaResourceId: profile.magic.manaResourceId })
      : { ...structuredClone(entry.data), catalogAbilityId: id };
    collection.push(item);
    changes.push({ key: `learn-${kind}-${id}`, label, before: '—', after: `${entry.name} (${cost} P)` });
  }
}

function improveSkills(profile, ranks, changes, errors) {
  for (const [id, rank] of Object.entries(ranks || {})) {
    const skill = profile.skills.find(entry => entry.id === id);
    if (!skill) {
      errors.push(`Die gewählte Fertigkeit „${id}“ ist im Bogen nicht mehr vorhanden.`);
      continue;
    }
    if (DEVELOPMENT_SKILL_RANKS.indexOf(rank) <= DEVELOPMENT_SKILL_RANKS.indexOf(skill.proficiency)) continue;
    const steps = getDevelopmentSkillUpgrades(skill, rank, profile);
    if (!record(profile, steps.map(step => ({ kind: 'skill', id, rank: step, cost: 1 })), errors)) continue;
    const name = rank === 'expertise' ? 'Expertise' : 'Ausbildung';
    changes.push({ key: `learn-skill-${id}`, label: skill.name,
      before: skill.proficiency === 'trained' ? 'Ausbildung' : 'Ungeübt', after: `${name} (${steps.length} P)` });
    skill.proficiency = rank;
  }
}

// Called only on the private, cloned destination profile of the level preview.
export function applyLearningPurchases(profile, plan, changes, errors) {
  addLearningEntries(profile, 'spell', plan.spellIds, changes, errors);
  addLearningEntries(profile, 'ability', plan.abilityIds, changes, errors);
  improveSkills(profile, plan.skillRanks, changes, errors);
}
