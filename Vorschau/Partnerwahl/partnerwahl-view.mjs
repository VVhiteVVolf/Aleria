import { resolvePortraitSource } from '../../Stammbäume/assets/js/config/portrait-placeholders.js';
import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { isRomanticMatch } from './model/matchmaker-policy.mjs';
import { matchmakerPersonHref, matchmakerPortraitHref } from './model/matchmaker-source.mjs';

const pointsFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
const changeFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const directedRoles = Object.freeze({
  ward: ['Aufnehmende Bezugsperson', 'Mündel'],
  guardianship: ['Mündel', 'Vorgeschlagene Bezugsperson'],
  knighting: ['Figur in Ausbildung', 'Vorgeschlagene Ausbildungsperson']
});

export const MATCH_STATUS_FILTERS = Object.freeze([
  ['single', 'Ohne Partner-Eintrag'], ['placeholder', 'Partnerplatz offen'], ['partnered', 'Gebunden'],
  ['widowed', 'Verwitwet'], ['separated', 'Getrennt'], ['unavailable', 'Verfügbarkeit offen']
]);

export function optionList(placeholder, entries) {
  return [
    ...(placeholder ? [['', placeholder]] : []),
    ...entries
  ].map(([value, label]) => `<option value="${e(value)}">${e(label)}</option>`).join('');
}

export function personOption(person, { showStatus = true } = {}) {
  const age = person.age == null ? 'Alter offen' : `${person.age} Jahre`;
  const detail = showStatus && person.status === 'placeholder' ? 'Partnerplatz offen' : age;
  return [person.id, `${person.name} · ${detail}`];
}

function renderPortrait(person) {
  const fallback = matchmakerPortraitHref(resolvePortraitSource({ ...person, portrait: '' }));
  const portrait = matchmakerPortraitHref(resolvePortraitSource(person)) || fallback;
  const fallbackAttribute = portrait !== fallback && fallback ? ` data-portrait-fallback="${e(fallback)}"` : '';
  return portrait ? `<img src="${e(portrait)}"${fallbackAttribute} alt="" width="49" height="64" loading="lazy" decoding="async">` : '';
}

function renderPerson(person, { showStatus = true, fullLocation = false } = {}) {
  const age = person.age == null ? 'Alter offen' : `${person.age} Jahre`;
  const place = fullLocation ? person.locationLabel : person.location?.seat || person.folderPath?.at(-1) || person.locationLabel;
  const context = [person.familyTitle, place].filter(Boolean).join(' · ');
  const details = [person.title, age].filter(Boolean).join(' · ');
  return `<span class="person-inline">
    ${renderPortrait(person)}
    <span><strong class="person-label">${e(person.name)}</strong>
    ${context ? `<span class="person-context">${e(context)}</span>` : ''}
    <span class="person-note">${e(details)}</span>
    ${showStatus && person.statusLabel ? `<span class="status-tag" data-status="${e(person.status)}">${e(person.statusLabel)}</span>` : ''}</span>
  </span>`;
}

export function renderSubject(person, options) {
  return person ? `<div class="subject-card">${renderPerson(person, options)}</div>` : '';
}

export function renderCandidates(rows, options) {
  return rows.map(({ candidate, score }) => `<li>
    <button class="candidate-row" type="button" data-action="check-match" data-person="${e(candidate.id)}" title="Vorschlag prüfen">
      ${renderPerson(candidate, options)}
      <span class="candidate-score"><strong>${e(pointsFormat.format(score))}</strong><small>Punkte</small></span>
    </button>
  </li>`).join('');
}

export function mountCandidateList(list) {
  const template = list.ownerDocument.createElement('template');
  let statusVisible;
  let nodes = new WeakMap();
  return (rows, showStatus) => {
    if (statusVisible !== showStatus) {
      statusVisible = showStatus;
      nodes = new WeakMap();
    }
    const missing = rows.filter(row => !nodes.has(row));
    if (missing.length) {
      template.innerHTML = renderCandidates(missing, { showStatus });
      missing.forEach((row, position) => nodes.set(row, template.content.children[position]));
    }
    const ordered = rows.map(row => nodes.get(row));
    const keep = new Set(ordered);
    for (const child of [...list.children]) {
      if (!keep.has(child)) child.remove();
    }
    ordered.forEach((node, position) => {
      const current = list.children[position];
      if (current !== node) list.insertBefore(node, current || null);
    });
  };
}

function renderPlaceholderFacts(placeholder) {
  if (!placeholder) return '';
  const details = [
    placeholder.count > 1 ? `${placeholder.count} Platzhalter-Verbindungen.` : 'Eine Platzhalter-Verbindung ist verzeichnet.',
    placeholder.explicitlyReplaceable ? 'Der Platzhalter ist ausdrücklich ersetzbar.' : '',
    placeholder.hasChildren ? 'In der Familienakte sind Kinder mit der Verbindung verknüpft.' : '',
    placeholder.hasHouseLink ? 'Ein anderes Haus ist mit der Verbindung verknüpft.' : ''
  ].filter(Boolean).join(' ');
  return `<p class="fine-print">${e(details)}</p>`;
}

function matchPersonCard(person, label, showStatus) {
  return `<article class="match-person"><h3>${e(label)}</h3>${renderPerson(person, { showStatus, fullLocation: true })}
    ${showStatus ? renderPlaceholderFacts(person.placeholder) : ''}
    <a href="${e(matchmakerPersonHref(person))}" target="_blank" rel="noopener">Person im Stammbaum ↗</a>
  </article>`;
}

export function renderMatchDetails(subject, { candidate, score, reasons }, relationship) {
  const [subjectLabel, candidateLabel] = directedRoles[relationship.id] || ['Ausgangsfigur', 'Vorgeschlagene Figur'];
  const showStatus = isRomanticMatch(relationship.id);
  const factors = reasons.map(({ label, points }) => points === 0
    ? `<li class="factor-context"><span>${e(label)}</span></li>`
    : `<li><span>${e(label)}</span><span>${e(changeFormat.format(points))}</span></li>`).join('');
  return `<p class="match-summary">${e(relationship.label)} · ${e(pointsFormat.format(score))} Punkte</p>
    <div class="match-pair">${matchPersonCard(subject, subjectLabel, showStatus)}${matchPersonCard(candidate, candidateLabel, showStatus)}</div>
    <section class="match-factors"><h3>Begründung</h3>
      ${factors ? `<ul class="factor-list">${factors}</ul>` : '<p class="fine-print">Für dieses Paar liegen keine zusätzlichen Bewertungsmerkmale vor.</p>'}
    </section>`;
}

export function renderTraitFacts({ rankLabel, seat, county, kingdom } = {}) {
  const place = [seat, county, kingdom].filter(Boolean).join(' · ');
  return rankLabel || place ? `<p class="fine-print">${e([rankLabel, place].filter(Boolean).join(' · '))}</p>` : '';
}

function proposalPerson(person) {
  if (!person) return '<li>Person derzeit nicht in den Familienakten</li>';
  return `<li><a href="${e(matchmakerPersonHref(person))}" target="_blank" rel="noopener">${e(person.name)} ↗</a></li>`;
}

export function samePlanEntries(previous, next) {
  return previous === next || (previous?.length === next.length
    && next.every((entry, position) => {
      const prior = previous[position];
      const keys = Object.keys(entry);
      return keys.length === Object.keys(prior).length && keys.every(key => entry[key] === prior[key]);
    }));
}

export function renderProposals(proposals, people, relationships) {
  return proposals.map(proposal => {
    const subject = people.get(proposal.subjectId);
    const candidate = people.get(proposal.candidateId);
    const label = relationships.get(proposal.relationshipType)?.label || 'Vorgemerkte Beziehung';
    const arrow = Object.hasOwn(directedRoles, proposal.relationshipType) ? '→' : '↔';
    const title = `${subject?.name || 'Person offen'} ${arrow} ${candidate?.name || 'Person offen'}`;
    return `<li class="plan-row"><div><h3>${e(title)}</h3><p>${e(label)}</p>
      ${proposal.note ? `<p class="fine-print">${e(proposal.note)}</p>` : ''}
      <ul class="plan-person-links">${proposalPerson(subject)}${proposalPerson(candidate)}</ul></div>
      <button class="secondary-button" type="button" data-action="remove-proposal" data-proposal="${e(proposal.id)}" aria-label="${e(`Vormerkung entfernen: ${title}`)}">Entfernen</button>
    </li>`;
  }).join('');
}
