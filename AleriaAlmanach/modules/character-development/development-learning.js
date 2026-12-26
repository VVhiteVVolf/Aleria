import { spellTableGuide } from '../spell-catalog/spell-table-guide.js';
// Projection of existing, transferable rules for the two development assistants.
// Personal archive entries, equipment grants and character-specific features
// are deliberately outside this catalogue.
import { boundSchools } from '../spell-catalog/gebundene-magie/schools.js';
import { listSpellCatalogSchools } from '../spell-catalog/spell-catalog-schools.js';
import { listSpellCatalogEntries } from '../spell-catalog/spell-catalog.js';
import { CHARACTER_CLASS_TEMPLATES } from '../combat/character-creation-templates.js';
import { createSecondWind } from '../classes/martial-recovery.js';
import { getCharacterAbilityIconSource } from '../character-archive/character-archive-ability-icons.js';
import { projectCharacterArchiveCompanionAliases } from '../character-archive/character-archive-companion-aliases.js';

const schools = listSpellCatalogSchools().map(({ id, name }) => ({
  id, name, icon: `../Magie/assets/zauberzeichen/schulen/${id}-v1.webp`
}));
export function getDevelopmentSchoolCatalog() { return schools; }

function spellSummary(entry) {
  if (entry.summary || entry.outcome?.label) return entry.summary || entry.outcome.label;
  if (entry.damage.length) return entry.damage.map(part =>
    `${part.formula.replace(/d/i, 'W')} ${part.damageType}`).join(' + ');
  return [entry.role, entry.range].filter(Boolean).join(' · ');
}

function projectSpells(catalogs) {
  return catalogs.flatMap(school => listSpellCatalogEntries({ catalog: school.id }).map(entry => {
    const { summary, example } = spellTableGuide(entry);
    return {
      id: entry.id, name: entry.name, schoolId: school.id, school: school.name, section: entry.section,
      level: entry.level, icon: `../${entry.iconPath}`, cost: 1 + Math.ceil(entry.level / 2),
      description: entry.effect, limits: entry.limits, summary: summary || spellSummary(entry), example,
      role: entry.role, range: entry.range, duration: entry.duration,
      concentration: entry.concentration, requirements: entry.requirements
    };
  }));
}

let spells, extended;
export function getDevelopmentSpellCatalog({ includeBound = false } = {}) {
  spells ??= projectSpells(schools);
  if (!includeBound) return spells;
  extended ??= [...spells, ...projectSpells(boundSchools)];
  return extended;
}

function transferableAbilities() {
  const groups = new Map();
  for (const template of CHARACTER_CLASS_TEMPLATES) {
    for (const data of template.abilities || []) {
      if (!['starter-ceidwynr-bird-companion', 'starter-serf-animal-companion', 'starter-skytte-animal-companion'].includes(data.id)) continue;
      const [entry] = projectCharacterArchiveCompanionAliases([{ kind: 'ability', name: data.name, description: data.description, data }]);
      const id = entry.data.catalogAbilityId || data.id;
      if (!groups.has(id)) groups.set(id, { data: { ...entry.data, id }, aliases: [], classes: [], cost: 2 });
      groups.get(id).aliases.push(data.id);
      groups.get(id).classes.push(template.label);
    }
  }
  const abilities = [...groups.values(), { data: createSecondWind(), aliases: [], classes: ['Erholung'], cost: 2 }];
  return abilities.map(({ data, aliases, classes, cost }) => ({
    id: data.id, name: data.name, description: data.description, activationType: data.activationType,
    icon: getCharacterAbilityIconSource(data), source: classes.join(' · '), cost, aliases, data
  }));
}

let abilities;
export function getDevelopmentAbilityCatalog() {
  abilities ??= transferableAbilities();
  return abilities;
}

export function getDevelopmentLearningStatus(profile, kind, entry) {
  const known = kind === 'spell'
    ? (profile.magic?.spells || []).some(spell => (spell.catalogReference?.id || spell.catalogOrigin?.id || spell.id) === entry.id)
    : (profile.abilities || []).some(ability => {
      const id = ability.catalogAbilityId || ability.sourceAbilityId || ability.id;
      return id === entry.id || entry.aliases.includes(id);
    });
  const paid = (profile.progression?.development?.learningPurchases || []).some(p => p.kind === kind && p.id === entry.id);
  return { known, paid, cost: known || paid ? 0 : entry.cost };
}

export const DEVELOPMENT_SKILL_RANKS = Object.freeze(['none', 'trained', 'expertise']);
export function getDevelopmentSkillUpgrades(skill, rank, profile = {}) {
  const previous = DEVELOPMENT_SKILL_RANKS.indexOf(skill.proficiency || 'none');
  const target = DEVELOPMENT_SKILL_RANKS.indexOf(rank);
  if (target <= previous || previous < 0) return [];
  const paid = profile.progression?.development?.learningPurchases || [];
  return DEVELOPMENT_SKILL_RANKS.slice(previous + 1, target + 1)
    .filter(step => !paid.some(p => p.kind === 'skill' && p.id === skill.id && p.rank === step));
}

export function getDevelopmentSkillCost(skill, rank, profile) {
  return getDevelopmentSkillUpgrades(skill, rank, profile).length;
}
