import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { renderCombatResourceSign } from '../combat/ui/combat-resource-sign.js';
import { encounterIcon, hitPoints } from './combat-encounter-roster.js';

const available = value => value == null ? 'nicht erfasst' : escape(value);
const amount = value => value?.maximum == null ? available(value?.current) : available(hitPoints(value));

function comparisonRow(label, start, end) {
  return `<tr><th scope="row">${label}</th><td>${start}</td><td>${end}</td></tr>`;
}

function renderResourceChanges(before, after) {
  const pools = snapshot => new Map((snapshot?.resources || [])
    .filter(pool => pool.scope !== 'comment')
    .map(pool => [pool.id || pool.name, pool]));
  const start = pools(before);
  const end = pools(after);
  return [...new Set([...start.keys(), ...end.keys()])].map(key => {
    const first = start.get(key);
    const last = end.get(key);
    const resource = last || first;
    const label = `${renderCombatResourceSign(resource)} ${escape(resource.name || key)}`;
    return comparisonRow(label, amount(first), amount(last));
  }).join('');
}

function renderComparison({ name, before, after }) {
  const rows = [comparisonRow('Trefferpunkte', amount(before), amount(after))];
  if (before?.temporary || after?.temporary) {
    rows.push(comparisonRow('Temporäre TP', available(before?.temporary), available(after?.temporary)));
  }
  rows.push(renderResourceChanges(before, after));
  const conditions = snapshot => snapshot?.conditions?.map(item => item.name).filter(Boolean).join(', ');
  for (const [label, read] of [
    ['Zustände', conditions],
    ['Konzentration', s => s?.concentration],
    ['Kanalisierung', s => s?.channeling]
  ]) {
    if (!read(before) && !read(after)) continue;
    const describe = snapshot => snapshot ? escape(read(snapshot) || '–') : 'nicht erfasst';
    rows.push(comparisonRow(label, describe(before), describe(after)));
  }
  return `<table class="encounter-comparison"><caption>${escape(name)}</caption>
    <thead><tr><th scope="col">Wert</th><th scope="col">Bei Eintritt</th><th scope="col">Bei Abschluss</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}

export function renderEncounterComparison(metrics) {
  const availableMetrics = metrics.filter(m => m.before || m.after);
  if (!availableMetrics.length) return '';
  return `<details class="encounter-fold" data-encounter-section="comparison">
    <summary>${encounterIcon('protokoll')} Kampfstände vergleichen</summary>
    ${availableMetrics.map(renderComparison).join('')}
  </details>`;
}
