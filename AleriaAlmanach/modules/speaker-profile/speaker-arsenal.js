import { getSpellLevelLabel } from '../combat/combat-spell-slots.js?v=20260803-character-creation-v1';
import { activationLabel, getActionGroups } from '../combat/ui/combat-action-card.js?v=20261218-oekonomie-v1';
import { getCombatActionAvailability } from '../combat/ui/combat-action-availability.js';
import { getActionCostPresentation } from '../combat/ui/combat-action-choice.js?v=20261218-oekonomie-v1';
import { actionDescription } from '../combat/ui/combat-arsenal-model.js';
import { renderCombatChoiceIcon } from '../combat/ui/combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { renderRegister } from './speaker-register.js';

function sectionFor(action) {
  if (action.kind === 'ability' || String(action.id).startsWith('ability:')) return 'Fähigkeiten';
  if (['spell', 'prayer', 'song'].includes(action.kind)) return 'Zauber';
  if (['weapon', 'technique'].includes(action.kind)) return 'Attacken';
  return 'Grundaktionen';
}

function sourceStatus(entry) {
  if (entry.prepared === false) return { available: false, reason: 'Nicht vorbereitet' };
  if (entry.active === false) return { available: false, reason: 'Inaktiv' };
  if (entry.activationType === 'passive') return { available: true, reason: 'Passiv' };
  return { available: false, reason: 'Ohne Kampfaktion' };
}

// Some scene records have mechanics but no written description. Only show
// unconditional amounts here, never a prediction of the result of a roll.
function effectFacts(effects = []) {
  const labels = { damage: 'Schaden', healing: 'Heilung', 'temporary-hit-points': 'Temporäre TP' };
  return effects.flatMap(effect => {
    const label = labels[effect.type];
    if (!label || effect.on !== 'always' || effect.scaling) return [];
    const amount = effect.formula || effect.amount;
    return amount ? [{ label, value: amount + (effect.target === 'self' ? ' · selbst' : '') }] : [];
  });
}

function arsenalEntry(profile, choice, sourceOnly = false) {
  const { action, entry, label, group } = choice;
  const { available, reason } = sourceOnly ? sourceStatus(entry) : getCombatActionAvailability(profile, action);
  const costs = sourceOnly ? entry.costs || [] : getActionCostPresentation(profile, action);
  const price = costs.map(({ amount, resource, name, resourceId }) => {
    const unit = resource || profile.resources?.find(r => r.id === resourceId);
    return `${amount} ${unit?.name || name || unit?.id || resourceId}`;
  }).join(' + ');
  const badge = sourceOnly ? reason : available ? 'Verfügbar' : 'Nicht verfügbar';
  const activation = action.activationType || entry.activationType;
  const description = entry.description || actionDescription(choice) || entry.notes || action.description;
  const subtitle = [action.spellLevelLabel || group || action.kindLabel, activation && activationLabel(activation)]
    .filter(part => part && part !== badge).join(' · ');
  return {
    key: action.id, name: label, subtitle, badge,
    icon: renderCombatChoiceIcon(choice, { actor: profile }),
    description,
    unavailable: !available,
    facts: [
      { label: 'Kosten', value: price || (sourceOnly ? '' : 'Kostenlos') },
      { label: 'Wirkung', value: description?.includes(entry.effect) ? '' : entry.effect },
      ...(!description ? effectFacts(action.effects || entry.effects) : []),
      { label: 'Verfügbarkeit', value: reason === badge ? '' : reason },
      { label: 'Wurf', value: action.formula || entry.rollFormula },
      { label: 'Reichweite', value: (action.range || entry.range) === 'Zauber' ? '' : action.range || entry.range },
      { label: 'Ziel', value: entry.target },
      { label: 'Dauer', value: action.duration || entry.duration },
      { label: 'Voraussetzung', value: entry.requirements },
      { label: 'Stimme', value: action.requiresVoice || entry.requiresVoice ? 'Eigene Stimme erforderlich' : '' },
      { label: 'Nutzungen', value: entry.usesMaximum > 0 ? `${entry.usesCurrent ?? 0} / ${entry.usesMaximum}` : '' }
    ]
  };
}

export function renderSpeakerArsenal(profile, query) {
  const sections = new Map(['Attacken', 'Fähigkeiten', 'Zauber', 'Grundaktionen'].map(title => [title, []]));
  // The combat model resolves the original entry. IDs alone can coincide across source types.
  const represented = new Set();
  for (const choices of getActionGroups(profile).values()) {
    for (const choice of choices) {
      if (choice.action.kind === 'equipment-switch') continue;
      represented.add(choice.entry);
      sections.get(sectionFor(choice.action)).push(arsenalEntry(profile, choice));
    }
  }
  for (const [kind, sources, group] of [
    ['technique', profile.techniques, 'Technik'],
    ['ability', profile.abilities, 'Fähigkeit'],
    ['spell', profile.magic?.spells, 'Zauber']
  ]) {
    for (const entry of sources || []) {
      if (represented.has(entry)) continue;
      const action = { id: `${kind}:${entry.id}`, kind, name: entry.name, sourceId: entry.id };
      if (kind === 'spell') action.spellLevelLabel = getSpellLevelLabel(entry.level);
      const choice = { action, entry, group, label: entry.name };
      sections.get(sectionFor(action)).push(arsenalEntry(profile, choice, true));
    }
  }
  return renderRegister({
    query, label: 'Attacken, Fähigkeiten und Zauber durchsuchen', placeholder: 'Arsenal durchsuchen …',
    empty: 'Keine Aktionen eingetragen.',
    groups: [...sections].map(([title, entries]) => ({ title, entries }))
  });
}
