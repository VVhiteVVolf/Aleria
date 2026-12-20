import { escapeHtml as escape } from '../shared/country-workbench/render.mjs';
import { ruleGroups } from './rule-fields.mjs';
import { normalizeRules, visible, gradeMana } from './rule-model.mjs';
import { extraActions } from './rule-options.mjs';
import { getCombatResourceIconPresentation } from '../../AleriaAlmanach/modules/combat/combat-resource-icons.js?v=20261218-oekonomie-v1';
export { newRules, normalizeRules, ruleIssues } from './rule-model.mjs';
export { describeRules } from './rule-summary.mjs';
export { hasSave } from './rule-options.mjs';

const suggestions = {
  duration: ['Sofort', 'Eine Minute', 'Zehn Minuten', 'Eine Stunde', 'Ein Tag', 'Ein eigener Beitrag', 'Zwei eigene Beiträge', 'Bis zum Szenenende', 'Dauerhaft'],
  range: ['Selbst', 'Berührung', 'Nahkampf', '3 m', '6 m', '9 m', '12 m', '18 m', '30 m', 'Sichtweite'],
  target: ['Selbst', 'Eine Person', 'Ein Gegner', 'Ein Verbündeter', 'Ein williges Ziel', 'Ein Gegenstand', 'Alle im Bereich']
};
const extraActionIds = new Map(extraActions.map(action => [action.key, action.id]));

function fieldLabel({ key, label }, value) {
  let resourceId = extraActionIds.get(key);
  if (['activationType', 'manaResourceId', 'resourceId'].includes(key)) resourceId = value;
  if (key === 'auraBypass') resourceId = 'aura-focus';
  if (key === 'manaMode') resourceId = 'mana-focus';
  const source = resourceId && getCombatResourceIconPresentation({ id: resourceId }).source;
  if (!source) return escape(label);
  return `<img class="rule-cost-icon" src="${escape(source)}" alt="" width="24" height="24">${escape(label)}`;
}

function renderSelect(field, value, attrs, level) {
  const options = Object.entries(field.options).map(([id, label]) => {
    const mana = id === 'grade' && field.key === 'manaMode' ? gradeMana(level) : null;
    const caption = mana === null ? label : label + ' · ' + mana;
    return `<option value="${escape(id)}"${id === value ? ' selected' : ''}>${escape(caption)}</option>`;
  }).join('');
  return `<select ${attrs}>${options}</select>`;
}

function renderInput(field, value, attrs) {
  if (field.min !== undefined) {
    return `<input type="number" step="1" min="${field.min}" max="${field.max}" ${attrs} value="${escape(value)}">`;
  }
  const options = suggestions[field.key];
  const id = 'rule-options-' + field.key;
  const list = options ? `<datalist id="${id}">${options.map(v => `<option value="${escape(v)}"></option>`).join('')}</datalist>` : '';
  return `<input ${attrs} type="text" maxlength="2000" placeholder="${escape(field.placeholder)}" value="${escape(value)}"${list ? ` list="${id}"` : ''}>${list}`;
}

function renderField(field, value, level) {
  const attrs = `data-rule="${field.key}"${field.refresh ? ' data-refresh' : ''}`;
  const label = fieldLabel(field, value);
  if (typeof field.initial === 'boolean') {
    return `<label class="check"><input type="checkbox" ${attrs}${value ? ' checked' : ''}><span>${label}</span></label>`;
  }
  const input = field.options ? renderSelect(field, value, attrs, level) : renderInput(field, value, attrs);
  return `<label><span>${label}</span>${input}</label>`;
}

function renderGroup(group, r, level) {
  const fields = group.fields.filter(field => visible(field, r));
  const controls = fields.map(field => renderField(field, r[field.key], level)).join('');
  const grid = `<div class="fields">${controls}</div>`;
  if (group.key) {
    const expanded = fields.some(field => r[field.key] !== field.initial);
    return `<details data-rule-group="${group.key}"${expanded ? ' open' : ''}><summary>${group.title}</summary>${grid}</details>`;
  }
  const actions = fields.some(field => extraActionIds.has(field.key));
  const hint = actions ? '<p class="hint">Aktion, Bonusaktion und Reaktion erneuern sich mit jedem eigenen Beitrag. Besondere Aktionen zählen über den Beitrag hinaus.</p>' : '';
  return `<h4 class="subhead">${group.title}</h4>${grid}${hint}`;
}

export function renderRules(value, kind, level) {
  const rules = normalizeRules(value, kind);
  return ruleGroups(kind).map(group => renderGroup(group, rules, level)).join('');
}
