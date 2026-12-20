import { DEVELOPMENT_TRAITS } from './development-traits.js';
import { getDevelopmentAttackCatalog } from './development-purchases.js';
import { normalizeDevelopment } from './development-state.js';
import { getDevelopmentTraitId } from './development-entry-reference.js';
import { getRetiredDevelopmentTrait, getOwnedRetiredDevelopmentTraits } from './development-retired-traits.js';

import { selectedLearningNames } from './learning-choices.js';
import { escapeLearningText as escape } from './learning-markup.js';

export function getBalanceLabel({ remaining }) {
  return remaining < 0 ? 'Nicht ausbalanciert' : remaining > 0 ? 'Schwach' : 'Ausbalanciert';
}

function countChoices(plan = {}) {
  const count = ['purchaseIds','spellIds','abilityIds','traitIds'].reduce((n, key) => n + (plan[key]?.length || 0), 0);
  return count + Object.keys(plan.skillRanks || {}).length;
}

export function renderDevelopmentOverview(preview) {
  const stats = [
    ['level', 'Gesamtstufe', preview.after.level],
    ['health', 'Max. TP', preview.after.maximumHitPoints],
    ['proficiency', 'Kompetenz', `+${preview.after.proficiencyBonus}`],
    ['choices', 'Auswahl', countChoices(preview.plan)],
    ['traits', 'Aktive Merkmale', preview.profile.quirks.filter(trait => trait.active !== false).length],
    ['balance', getBalanceLabel(preview.balance), `${preview.balance.remaining} P`]
  ];
  return `<div class="development-overview" data-development-role="overview" aria-label="Vorschau der Entwicklung">${stats.map(([key,name,value]) => `<div data-stat="${key}"><small>${name}</small><strong>${escape(value)}</strong></div>`).join('')}</div>`;
}

export function renderDevelopmentSelections(plan, profile = {}) {
  const attacks = new Map(getDevelopmentAttackCatalog().map(entry => [entry.id, entry]));
  const traits = new Map(DEVELOPMENT_TRAITS.map(trait => [trait.id, trait]));
  getOwnedRetiredDevelopmentTraits(profile).forEach(trait => traits.set(trait.id, { ...trait, name: `${trait.name} (Altbestand)` }));
  const selectedAttacks=[...new Map(plan.purchaseIds.map(id=>attacks.get(id)).filter(Boolean).map(entry=>[entry.technique.id,entry.technique.name])).values()];
  const names = [...selectedAttacks, ...selectedLearningNames(plan, profile), ...plan.traitIds.map(id => traits.get(id)?.name)].filter(Boolean);
  return `<details class="development-selections" open data-development-role="selections"><summary>Deine Auswahl · ${names.length}</summary>${names.length ? `<ul>${names.map(name => `<li>${escape(name)}</li>`).join('')}</ul>` : '<p>Noch keine Auswahl.</p>'}<div class="development-toolbar"><button type="button" data-development-action="reset-choices">Neue Auswahl verwerfen</button><button type="button" data-development-action="reset-prices">Standardpreise einsetzen</button></div><small>Bereits Gelerntes und zuvor aktive Traits bleiben erhalten.</small></details>`;
}

export function handleDevelopmentAction(plan, profile, action) {
  if (action === 'reset-choices') {
    plan.purchaseIds = [];
    plan.spellIds = [];
    plan.abilityIds = [];
    plan.skillRanks = {};
    plan.development.schoolIds = [...(profile.progression?.development?.schoolIds || [])];
    plan.traitIds = profile.quirks.filter(q => q.active !== false && (DEVELOPMENT_TRAITS.some(t => t.id === getDevelopmentTraitId(q)) || getRetiredDevelopmentTrait(q))).map(getDevelopmentTraitId);
  } else if (action === 'reset-prices') {
    plan.development = normalizeDevelopment({ purchases: plan.development.purchases,
      learningPurchases: plan.development.learningPurchases, schoolIds: plan.development.schoolIds });
  } else return false;
  return true;
}
