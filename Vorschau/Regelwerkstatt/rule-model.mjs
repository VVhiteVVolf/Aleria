import { getSpellManaCost, SPELL_GRADE_MANA_COST } from '../../AleriaAlmanach/modules/combat/combat-resource-progression.js';
import { ruleGroups } from './rule-fields.mjs';
import { isAttack, needsDc } from './rule-options.mjs';

export const visible = (field, rules) => !field.when || field.when(rules);
const allFields = kind => ruleGroups(kind).flatMap(group => group.fields);

function fieldValue(field, raw) {
  if (typeof field.initial === 'boolean') {
    if (typeof raw === 'boolean') return raw;
    if (['true', 'false', 0, 1].includes(raw)) return raw === 'true' || raw === 1;
    return field.initial;
  }
  if (typeof raw !== 'string' && !Number.isFinite(raw)) return field.initial;
  const value = String(raw);
  if (field.options) return Object.hasOwn(field.options, value) ? value : field.initial;
  return value.slice(0, 2000);
}

export function normalizeRules(value, kind) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return Object.fromEntries(allFields(kind).map(field => [
    field.key, fieldValue(field, Object.hasOwn(input, field.key) ? input[field.key] : undefined)
  ]));
}

export function newRules(kind) {
  return normalizeRules({}, kind);
}

export function gradeMana(level) {
  return /^\d+$/.test(String(level)) && Number(level) < SPELL_GRADE_MANA_COST.length ? getSpellManaCost(level) : null;
}

// Suggestions stay separate from the draft. An incomplete idea must survive export and import.
export function ruleIssues(value, kind, level) {
  const rules = normalizeRules(value, kind);
  const issues = [];
  for (const field of allFields(kind)) {
    if (field.min === undefined || !visible(field, rules)) continue;
    const raw = rules[field.key].trim();
    if (raw && (!/^-?\d+$/.test(raw) || Number(raw) < field.min || Number(raw) > field.max)) {
      issues.push(`${field.label} liegt üblicherweise zwischen ${field.min} und ${field.max} (ganze Zahlen).`);
    }
  }
  if (rules.manaMode === 'grade' && gradeMana(level) === null) issues.push('Für die reguläre Manastaffel wird ein Grad von 0 bis 10 benötigt.');
  if (rules.manaMode === 'manual' && !rules.manaCost.trim()) issues.push('Die eigenen Manakosten sind noch offen.');
  if (rules.resourceId === 'custom' && !rules.resourceName.trim()) issues.push('Gib der zusätzlichen Ressource einen Namen.');
  if (rules.resourceId && !rules.resourceCost.trim()) issues.push('Wie viel der zusätzlichen Ressource kostet ein Einsatz?');
  if (rules.recovery !== 'none' && !Number(rules.usesMaximum)) issues.push('Wie viele Einsätze erhält die Figur nach der Erneuerung?');
  if (rules.activationType === 'reaction' && !rules.trigger.trim() && !rules.phase) issues.push('Lege fest, wann die Reaktion möglich ist.');
  if (needsDc(rules)) {
    if (rules.dcMode === 'fixed' && !rules.saveDc.trim()) issues.push('Der feste Schwierigkeitsgrad ist noch offen.');
    if (['attribute','weapon'].includes(rules.dcMode) && !rules.dcBase.trim()) issues.push('Der Grundwert für den Schwierigkeitsgrad fehlt.');
  }
  if (isAttack(rules) && rules.followUp && !rules.repeatCount.trim()) issues.push('Wie viele Folgeangriffe sind vorgesehen?');
  if (rules.resolutionType === 'manual' && !rules.customRoll.trim()) issues.push('Beschreibe, wie die eigene Auswertung abläuft.');
  return issues;
}
