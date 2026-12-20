// Shared adapter for the hand-authored editions of the learned schools.
// Action and mana costs are still resolved by combat-action-economy and combat-resource-progression.
import { decodeSpellActions } from './spell-action-codes.js';

function ruleFields(form) {
  const damage = form.damage ?? [];
  const outcome = damage.length ? null : {
    kind: form.outcomeKind || 'utility',
    label: form.summary,
    formula: form.previewFormula || form.protectionRoll || '',
    amount: null
  };
  return {
    actionIds: decodeSpellActions(form.actions), damage, outcome,
    protectionRoll: form.protectionRoll || '', effects: form.effects || []
  };
}

function higherForm(base, higher) {
  // Retain explicit changes only. In particular don't copy all the base text to every form.
  const combined = { ...base, ...higher };
  return {
    ...higher, ...ruleFields(combined), maximumTargets: combined.maximumTargets,
    range: combined.range, duration: combined.duration
  };
}

export function prepareScholarlySpell(school, source, revision = 1) {
  const { forms = [], ...fields } = source;
  const base = {
    maximumTargets: 1, resolutionType: 'automatic', saveAttribute: '', concentration: false,
    channelComments: 0, manualResolution: '', ...fields
  };
  return {
    ...base, ...ruleFields(base), id: `${school.id}-${base.slug}`, revision,
    school: school.name, catalog: school.id, pagePath: `Magie/${school.id}/index.html`,
    forms: forms.map(higher => higherForm(base, higher))
  };
}
