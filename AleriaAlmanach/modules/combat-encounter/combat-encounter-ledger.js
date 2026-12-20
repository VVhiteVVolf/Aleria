import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { renderCombatStatIcon } from '../combat/ui/combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { renderCombatCostSign } from '../combat/ui/combat-resource-sign.js';
import { encounterIcon, groupEncounterParties, healthBar, hitPoints, renderFighter } from './combat-encounter-roster.js';

function renderCosts(costs = []) {
  if (!costs.length) return '<span class="encounter-none">Kein Verbrauch</span>';
  return costs.map(cost => `<span class="encounter-cost">${renderCombatCostSign(cost)}<span>${escape(cost.name || cost.id || 'Ressource')} <b>×${escape(cost.amount)}</b></span></span>`).join('');
}

function renderHealth({ before, after }) {
  const change = before?.current != null && after?.current != null ? after.current - before.current : null;
  const delta = change ? `<small class="encounter-delta">${change > 0 ? '+' : '−'}${Math.abs(change)} TP</small>` : '';
  return `<span class="encounter-range">${escape(hitPoints(before))} → ${escape(hitPoints(after))}</span>${healthBar(after)}${delta}`;
}

function renderRow(metric, participant, event) {
  const person = participant || metric;
  const winner = event.outcome === 'victory' && !!event.winningPartyId && person.partyId === event.winningPartyId;
  return `<tr data-figure="${escape(person.name)}" data-actions="${escape(metric.actions)}" data-damage="${escape(metric.damage)}">
    <th scope="row">${renderFighter(person, { showParty: true, winner })}</th>
    <td>${renderHealth(metric)}</td>
    <td>${escape(metric.actions)}</td>
    <td>${escape(metric.damage)}</td>
    <td>${renderCosts(metric.costs)}</td>
  </tr>`;
}

function sortable(key, icon, label) {
  return `<th scope="col"><button type="button" data-combat-encounter-action="sort" data-field="${key}" title="Nach ${label} sortieren">${icon}${label}</button></th>`;
}

export function renderEncounterLedger(metrics, event) {
  if (!metrics.length) return '';
  const participants = new Map(event.participants?.map(person => [person.actorId, person]));
  return `<table class="encounter-ledger" aria-label="Kampfhandlungen, verursachter Schaden, Trefferpunkte und Verbrauch je Figur">
    <thead><tr>
      ${sortable('figure', encounterIcon('partei'), 'Figur')}
      <th scope="col">${renderCombatStatIcon('hp')} TP · Beginn → Ende</th>
      ${sortable('actions', encounterIcon('handlungen'), 'Handlungen')}
      ${sortable('damage', renderCombatStatIcon('damage'), 'Schaden')}
      <th scope="col">${encounterIcon('verbrauch')} Verbrauch</th>
    </tr></thead>
    <tbody>${metrics.map(metric => renderRow(metric, participants.get(metric.actorId), event)).join('')}</tbody>
  </table>`;
}

// A side total is only meaningful with complete, unambiguous membership.
export function renderPartyTotals(metrics, participants = []) {
  if (participants.length < 3 || participants.length !== metrics.length) return '';
  const byActor = new Map(metrics.map(row => [row.actorId, row]));
  if (byActor.size !== participants.length || new Set(participants.map(p => p.actorId)).size !== participants.length) return '';
  if (participants.some(p => !p.actorId || !p.partyId || !byActor.has(p.actorId))) return '';
  const groups = groupEncounterParties(participants);
  if (groups.size < 2 || groups.size === participants.length) return '';
  const sides = [...groups.values()].map(members => {
    const rows = members.map(person => byActor.get(person.actorId));
    const actions = rows.reduce((sum, row) => sum + row.actions, 0);
    const damage = rows.reduce((sum, row) => sum + row.damage, 0);
    return `<li><strong>${escape(members[0].partyName || members[0].partyId)}</strong>
      <span>${members.length} ${members.length === 1 ? 'Figur' : 'Figuren'}</span>
      <span>${actions} ${actions === 1 ? 'Handlung' : 'Handlungen'}</span><span>${damage} Schaden</span></li>`;
  });
  return `<details class="encounter-fold" data-encounter-section="parties"><summary>${encounterIcon('partei')} Bilanz je Partei</summary>
    <ul class="encounter-sides">${sides.join('')}</ul></details>`;
}

// Reorder only the rows of this report. Keep the control focused and the recorded event unchanged.
export function sortEncounterLedger(trigger, direction) {
  const table = trigger.closest('.encounter-ledger');
  const field = trigger.dataset.field;
  if (!table || !['figure', 'actions', 'damage'].includes(field)) return;
  const heading = trigger.closest('th');
  const previous = heading.getAttribute('aria-sort');
  const ascending = direction ? direction === 'ascending' : (previous ? previous === 'descending' : field === 'figure');
  table.querySelector('[aria-sort]')?.removeAttribute('aria-sort');
  heading.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
  const body = table.tBodies[0];
  const rows = [...body.rows].sort((a, b) => {
    const order = field === 'figure' ? a.dataset.figure.localeCompare(b.dataset.figure, 'de')
      : Number(a.dataset[field]) - Number(b.dataset[field]);
    return ascending ? order : -order;
  });
  body.append(...rows);
}
