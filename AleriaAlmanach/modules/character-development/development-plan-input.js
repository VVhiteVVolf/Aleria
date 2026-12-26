import { chooseDomain } from './bound-learning.js';
import { updateDevelopmentSelection } from './development-ui.js';
import { getDevelopmentAttackCatalog } from './development-purchases.js';

function toggleChoice(values, value, checked) {
  const selection = new Set(values);
  if (checked) selection.add(value);
  else selection.delete(value);
  return [...selection];
}

function updateLearningChoice(plan, { dataset, checked, value }) {
  const { developmentSpell, developmentAbility, developmentSchool, developmentSkill,
    developmentPassive, developmentPurchase } = dataset;
  if (dataset.developmentDomain) {
    chooseDomain(plan, dataset.developmentDomain, value);
  } else if (developmentSchool) {
    plan.development.schoolIds = toggleChoice(plan.development.schoolIds, developmentSchool, checked);
  } else if (developmentSpell) {
    plan.spellIds = toggleChoice(plan.spellIds, developmentSpell, checked);
  } else if (developmentAbility) {
    plan.abilityIds = toggleChoice(plan.abilityIds, developmentAbility, checked);
  } else if (developmentPassive) {
    updateDevelopmentSelection(plan, { dataset: { developmentTrait: developmentPassive }, checked });
  } else if (developmentSkill) {
    plan.skillRanks = { ...plan.skillRanks, [developmentSkill]: value };
  } else if (developmentPurchase && checked) {
    // Switching the curriculum of a shared technique replaces its offer.
    const offers = getDevelopmentAttackCatalog();
    const technique = offers.find(e => e.id === developmentPurchase)?.technique.id;
    if (technique) {
      const aliases = new Set(offers.filter(e => e.technique.id === technique).map(e => e.id));
      plan.purchaseIds = plan.purchaseIds.filter(id => !aliases.has(id));
    }
    return false;
  } else return false;
  return true;
}

const valueOf = target => target.type === 'checkbox' ? target.checked
  : target.type === 'number' && target.value !== '' ? Number(target.value) : target.value;

// Live fields have already refreshed the list on input. Refreshing it on
// blur as well removes the next row between pointerdown and click.
export function isCommittedDevelopmentInput(plan, target) {
  if (!plan) return false;
  const { levelUpPath: path, levelUpAttribute: attribute, levelUpResource: resource,
    levelUpResourceProperty: property } = target.dataset;
  if (path === 'traitSearch' || path === 'purchaseSearch') return plan[path] === target.value;
  if (target.type !== 'number' || target.value === '') return false;
  const value = Number(target.value);
  if (attribute) return plan.attributeIncreases?.[attribute] === value;
  if (resource) return plan.resourceIncreases?.[resource]?.[property] === value;
  return Boolean(path) && path.split('.').reduce((entry, key) => entry?.[key], plan) === value;
}

// Shared delegated input boundary for creation and later level changes.
export function updateDevelopmentPlan(plan, target) {
  if (updateLearningChoice(plan, target) || updateDevelopmentSelection(plan, target)) return true;
  const { levelUpPath: path, levelUpAttribute: attribute, levelUpResource: resource,
    levelUpResourceProperty: property } = target.dataset;
  if (path) {
    const keys = path.split('.');
    if (keys.some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) return false;
    let branch = plan;
    for (const key of keys.slice(0, -1)) {
      if (!branch[key] || typeof branch[key] !== 'object') return false;
      branch = branch[key];
    }
    branch[keys.at(-1)] = valueOf(target);
  } else if (attribute && Object.hasOwn(plan.attributeIncreases, attribute)) {
    plan.attributeIncreases[attribute] = valueOf(target);
  } else if (resource && ['current', 'maximum'].includes(property) && Object.hasOwn(plan.resourceIncreases, resource)) {
    plan.resourceIncreases[resource][property] = valueOf(target);
  } else return false;
  return true;
}
