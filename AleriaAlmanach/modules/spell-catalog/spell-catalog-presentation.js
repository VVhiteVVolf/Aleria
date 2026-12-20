import { spellTableGuide } from './spell-table-guide.js';
import { averageDamageFormula } from '../combat/combat-action-estimates.js?v=20260928-equipment-art-v4';

const dice = value => String(value || '').toUpperCase().replaceAll('D', 'W');
const kindLabels = { healing: 'Heilung', 'temporary-hit-points': 'Temporäre TP', protection: 'Schutz' };

export function getCatalogOutcomePresentation(entry, form = entry) {
  const outcome = form?.outcome;
  if (!outcome) {
    if (form?.damage?.length && entry?.revision === 2 && form.summary) {
      return { label: form.summary, formula: form.damage[0].formula || '', average: null,
        kind: 'damage', damageType: form.damage[0].damageType, averageLabel: '' };
    }
    const { summary } = spellTableGuide(entry);
    return summary ? { label: summary, formula: '', average: null, kind: 'utility', damageType: '', averageLabel: '' } : null;
  }
  const formula = outcome.formula || '';
  const average = formula ? averageDamageFormula(formula) : outcome.amount;
  return { label: outcome.label, formula, average,
    kind: outcome.kind, damageType: outcome.kind === 'healing' ? 'Heilung' : '',
    averageLabel: average == null ? '' : `Ø ${Number(average).toLocaleString('de-DE')} ${outcome.kind === 'healing' ? 'TP' : kindLabels[outcome.kind] || 'Wirkung'} je Ziel${formula ? ' / Wurf' : ''}` };
}

export function getHealingSpellPresentation(spell, entry) {
  const form = entry && (Number(spell.level) === entry.level ? entry : entry.forms.find(form => form.level === Number(spell.level)));
  const catalog = getCatalogOutcomePresentation(entry, form);
  if (catalog) return catalog;
  const effects = (spell.effects || []).filter(effect => effect.scaling !== 'target-hit-points-lost'
    && ['healing', 'temporary-hit-points'].includes(effect.type));
  if (!effects.length) return null;
  return { label: effects.map(effect => `${effect.formula ? dice(effect.formula) : effect.amount || 0} · ${kindLabels[effect.type]}`).join(' + '),
    formula: effects[0].formula || '', damageType: effects[0].type === 'healing' ? 'Heilung' : '', kind: effects[0].type };
}
