import { ENCOUNTER_STATUS_LABELS } from '../combat/combat-encounter-outcome.js';
import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { renderCombatStatIcon } from '../combat/ui/combat-presentation-icons.js?v=20261215-combat-icons-v1';

export function encounterIcon(motif) {
  return `<img class="encounter-sign" alt="" aria-hidden="true" src="./public/assets/combat-encounter/${escape(motif)}-v1.webp" width="24" height="24">`;
}

export const hitPoints = snapshot => snapshot?.current == null ? 'nicht erfasst' : `${snapshot.current}/${snapshot.maximum ?? '?'}`;

export function healthBar(snapshot) {
  if (snapshot?.current == null || !(snapshot.maximum > 0)) return '';
  const percent = Math.max(0, Math.min(100, snapshot.current / snapshot.maximum * 100));
  if (!Number.isFinite(percent)) return '';
  return `<span class="encounter-health" aria-hidden="true"><span style="width:${percent}%"></span></span>`;
}

export function renderFighter(person, { showParty = false, winner = false } = {}) {
  const name = person.name || 'Unbekannte Figur';
  const party = showParty && person.partyName && person.partyName !== name ? person.partyName : '';
  const status = ENCOUNTER_STATUS_LABELS[person.status];
  const facts = [person.godMode ? 'GOD-Modus' : '', person.level != null ? `Stufe ${person.level}` : '', status].filter(Boolean).join(' · ');
  return `<span class="encounter-fighter" data-status="${escape(person.status)}">
    <span class="encounter-portrait" aria-hidden="true">${escape(name.slice(0, 1))}${person.portrait ? `<img alt="" decoding="async" src="${escape(person.portrait)}">` : ''}</span>
    <span class="encounter-identity">
      <strong>${escape(name)}${winner ? '<span class="encounter-winner" role="img" aria-label="Siegerseite"></span>' : ''}</strong>
      ${facts ? `<small>${escape(facts)}</small>` : ''}
      ${party ? `<small>${escape(party)}</small>` : ''}
    </span>
  </span>`;
}

function renderEntrant(person, opening) {
  const snapshot = opening && person.entrySnapshot;
  const hp = snapshot?.current != null
    ? `<span class="encounter-start-hp">${renderCombatStatIcon('hp')} ${escape(hitPoints(snapshot))} TP${healthBar(snapshot)}</span>`
    : '';
  return `<li>${renderFighter(person)}${hp}</li>`;
}

export function groupEncounterParties(participants) {
  const groups = new Map();
  for (const person of participants) {
    if (!groups.has(person.partyId)) groups.set(person.partyId, []);
    groups.get(person.partyId).push(person);
  }
  return groups;
}

export function renderRoster(participants, operation) {
  if (!participants.length) return '';
  const groups = groupEncounterParties(participants);
  const opening = operation === 'start' || operation === 'add';
  const opposed = groups.size === 2 && !groups.has('neutral');
  const columns = [...groups.values()].map(members => {
    const party = members[0].partyName;
    const label = party && (members.length > 1 || party !== members[0].name)
      ? `<h4>${encounterIcon('partei')}${escape(party)}${members.length > 1 ? ` · ${members.length}` : ''}</h4>` : '';
    return `<div class="combat-encounter-party">${label}<ul>${members.map(p => renderEntrant(p, opening)).join('')}</ul></div>`;
  });
  const vs = opposed ? '<span class="combat-encounter-vs">gegen</span>' : '';
  return `<div class="combat-encounter-roster${opposed ? ' is-duel' : ''}">${columns.join(vs)}</div>`;
}
