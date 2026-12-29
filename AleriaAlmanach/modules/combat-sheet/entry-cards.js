import { getDevelopmentTraitId } from '../character-development/development-entry-reference.js';
import { getExpansionTraitCategory } from '../character-development/development-expansion-categories.js';
import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { renderCombatCostSign } from '../combat/ui/combat-resource-sign.js';

export function renderEntryHead({ title, kicker, collection, kind, addLabel, count, defaultActivation }) {
  const action = kind === 'condition' ? 'add-item' : 'add-detail-item';
  return `<div class="cp-sheet-section-head">
    <div><span>${escape(kicker)}</span><h4>${escape(title)} <span class="cs-entry-count">${count}</span></h4></div>
    <button type="button" data-combat-action="${action}" data-combat-collection="${collection}" data-combat-entry-kind="${kind}"${defaultActivation ? ` data-combat-default-activation="${defaultActivation}"` : ''}>+ ${escape(addLabel)}</button>
  </div>`;
}

// Keep archive copies in the same category as the original learning choice.
function traitLabel(item) {
  const category = getExpansionTraitCategory(getDevelopmentTraitId(item));
  if (category) return category.tag;
  const [origin, detail] = String(item.tags || '').split(' · ');
  if (origin === 'Volk' || origin === 'Hintergrund') return origin;
  if (origin === 'Charakterentwicklung' && detail) return detail;
  return 'Eigenschaft';
}

function entryFacts(kind, item, activation) {
  if (kind === 'quirk') return escape(traitLabel(item));
  if (kind === 'condition') return escape([item.duration, item.source].filter(Boolean).join(' · ') || 'Zustand');
  const costs = item.costs || [];
  const costSigns = costs.map(cost => `<span class="cs-entry-cost">${renderCombatCostSign(cost)}${escape(cost.amount)} ${escape(cost.name || cost.resourceId)}</span>`).join('');
  return costs.some(cost => cost.resourceId === item.activationType) ? costSigns : escape(activation) + costSigns;
}

function renderEntryHeading({ kind, item, compatible = true, activation, damageRoll }) {
  const status = !compatible ? 'Andere Waffe nötig' : !item.active ? 'Inaktiv' : '';
  return `<strong>${escape(item.name || (kind === 'condition' ? 'Unbenannter Zustand' : 'Unbenannter Eintrag'))}</strong>
    <small>${entryFacts(kind, item, activation)}
      ${damageRoll ? `<span class="cs-entry-roll" title="Schadenswürfel">${escape(damageRoll)}</span>` : ''}
      ${status ? `<b>${status}</b>` : ''}
    </small>`;
}

export function renderEntrySummary(entry) {
  return `<summary>
    ${entry.icon}
    <span class="cp-entry-card-heading">${renderEntryHeading(entry)}</span>
    <i class="cp-card-disclosure" aria-hidden="true"></i>
    <span class="cs-entry-text">${escape(entry.item.description)}</span>
  </summary>`;
}

// Exclude the list of every selectable preset from the search index.
export function conditionSearchText(item) {
  return [item.name, item.description, item.duration, item.source].join(' ');
}

export function refreshConditionEntry(target, item) {
  const card = target.closest('.cp-condition-card');
  if (!card || !['active', 'name', 'duration', 'source', 'description'].includes(target.dataset.combatProperty)) return;
  card.dataset.sheetSearchText = conditionSearchText(item);
  card.classList.toggle('inactive', !item.active);
  card.classList.toggle('active', Boolean(item.active));
  card.querySelector('.cp-entry-card-heading').innerHTML = renderEntryHeading({ kind: 'condition', item });
  card.querySelector('.cs-entry-text').textContent = item.description || '';
  card.querySelector('.cp-sheet-remove').setAttribute('aria-label', `${item.name || 'Zustand'} entfernen`);
}
