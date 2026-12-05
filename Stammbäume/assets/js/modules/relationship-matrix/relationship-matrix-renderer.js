import { resolvePortraitSource } from '../../config/portrait-placeholders.js';
import { formatLifeLine } from '../../domain/person-presentation.js';
import { escapeHtml } from '../../ui/dom.js';
import { LEGITIMACY_LABELS, PARENTAGE_LABELS } from '../../config/family-colors.js';
import { getMirroredFamilyTarget } from './relationship-matrix-family-link.js';

const sectionOrder = new Map(['ancestors', 'collateral', 'descendants', 'bonds'].map((id, position) => [id, position]));
const number = new Intl.NumberFormat('de-DE');
const evidenceLabels = Object.freeze({
  'public-attribution': 'Öffentlich zugerechnet',
  'biological-truth': 'Biologische Abstammung'
});

function formatPersonCount(count) {
  return `${number.format(count)} ${count === 1 ? 'Person' : 'Personen'}`;
}

function portrait(person, { focus = false } = {}) {
  const source = resolvePortraitSource(person);
  const fallback = resolvePortraitSource({ ...person, portrait: '' });
  const fallbackAttribute = fallback && source !== fallback ? ` data-matrix-portrait-fallback="${escapeHtml(fallback)}"` : '';
  return `<img class="relationship-matrix-portrait" src="${escapeHtml(source)}"${fallbackAttribute}
    alt="" width="${focus ? '100' : '48'}" height="${focus ? '150' : '64'}" loading="${focus ? 'eager' : 'lazy'}" decoding="async">`;
}

function profile(person, houseById) {
  const house = houseById.get(person.houseId)?.name;
  const life = formatLifeLine(person);
  const affiliation = [person.title, house].filter((value, position, items) => value && value !== life && items.indexOf(value) === position).join(' · ');
  return { affiliation, life };
}

function relationshipCard({ person, labels }, houseById) {
  const { affiliation, life } = profile(person, houseById);
  const relation = labels.filter(Boolean).map(escapeHtml).join(' · ');
  return `<li>
    <button class="relationship-matrix-card" type="button" data-matrix-person-id="${escapeHtml(person.id)}" title="Beziehungen von ${escapeHtml(person.name)} ansehen">
      ${portrait(person)}
      <span class="relationship-matrix-card__copy">
        ${relation ? `<span class="relationship-matrix-card__relations">${relation}</span>` : ''}
        <strong>${escapeHtml(person.name)}</strong>
        ${affiliation ? `<small>${escapeHtml(affiliation)}</small>` : ''}
        ${life ? `<small>${escapeHtml(life)}</small>` : ''}
      </span>
      <span class="relationship-matrix-card__arrow" aria-hidden="true">›</span>
    </button>
  </li>`;
}

function relationshipCards(entries, houseById) {
  return `<ul class="relationship-matrix-cards">${entries.map(entry => relationshipCard(entry, houseById)).join('')}</ul>`;
}

function partnershipCard(group, houseById, { familyId, showFamilyLinks }) {
  const presentation = [group.presentation.period, group.presentation.status].filter(Boolean).join(' · ');
  const canOpenFamily = showFamilyLinks && getMirroredFamilyTarget(group.partnership, familyId);
  const partners = group.partners.map(person => ({ person, labels: ['Partner dieser Verbindung'] }));
  const children = group.children.map(child => ({
    person: child.person,
    labels: [
      evidenceLabels[child.evidence],
      child.jointParentage === false ? 'Elternschaft teilweise belegt' : '',
      child.type !== 'biological' ? PARENTAGE_LABELS[child.type] : '',
      child.legitimacy !== 'unknown' ? LEGITIMACY_LABELS[child.legitimacy] : ''
    ].filter(Boolean)
  }));
  const childrenTitle = group.children.every(child => child.jointParentage && !child.evidence)
    ? 'Gemeinsame Kinder'
    : 'Kinder dieser Verbindung';
  return `<article class="relationship-matrix-union" data-matrix-partnership-id="${escapeHtml(group.partnership.id)}">
    <header class="relationship-matrix-union__header">
      <h4>${escapeHtml(group.presentation.label)}</h4>
      ${presentation ? `<p>${escapeHtml(presentation)}</p>` : ''}
    </header>
    ${group.partnership.notes ? `<p class="relationship-matrix-union__note">${escapeHtml(group.partnership.notes)}</p>` : ''}
    ${partners.length ? relationshipCards(partners, houseById) : ''}
    ${canOpenFamily ? '<button class="button button--quiet relationship-matrix-family-link" type="button" data-matrix-family-link>Verknüpfte Familienakte öffnen</button>' : ''}
    <div class="relationship-matrix-union__children">
      ${children.length
        ? `<h5>${childrenTitle} <span>${number.format(children.length)}</span></h5>${relationshipCards(children, houseById)}`
        : '<p class="relationship-matrix-empty">Keine Kinder zugeordnet</p>'}
    </div>
  </article>`;
}

function partnershipSection({ groups, unassignedChildren }, houseById, options) {
  const people = new Set(unassignedChildren.map(person => person.id));
  for (const group of groups) {
    for (const person of group.partners) people.add(person.id);
    for (const { person } of group.children) people.add(person.id);
  }
  const body = `${groups.length ? `<div class="relationship-matrix-unions__list">${groups.map(group => partnershipCard(group, houseById, options)).join('')}</div>` : ''}
    ${unassignedChildren.length ? `<div class="relationship-matrix-unassigned">
      <h4>Kinder ohne Zuordnung zu einer Partnerschaft</h4>
      ${relationshipCards(unassignedChildren.map(person => ({ person, labels: ['Kind'] })), houseById)}
    </div>` : ''}`;
  return { id: 'unions', title: 'Partnerschaften & Kinder', count: people.size, filled: Boolean(groups.length || unassignedChildren.length), body };
}

function renderSector({ id, title, count, body }) {
  const titleId = `matrix-${id}-title`;
  return `<details class="relationship-matrix-sector relationship-matrix-sector--${escapeHtml(id)}" data-matrix-section-id="${escapeHtml(id)}" aria-labelledby="${escapeHtml(titleId)}" open>
    <summary class="relationship-matrix-sector__heading">
      <h3 id="${escapeHtml(titleId)}">
        <span>${escapeHtml(title)}</span>
        <small class="relationship-matrix-sector__count">${formatPersonCount(count)}</small>
      </h3>
    </summary>
    <div class="relationship-matrix-sector__body">${body}</div>
  </details>`;
}

function focusCard(person, houseById) {
  const { affiliation, life } = profile(person, houseById);
  return `<section class="relationship-matrix-focus" aria-labelledby="matrix-focus-name">
    <div class="relationship-matrix-focus__portrait">${portrait(person, { focus: true })}</div>
    <div class="relationship-matrix-focus__copy">
      <h3 id="matrix-focus-name" tabindex="-1">${escapeHtml(person.name)}</h3>
      ${affiliation ? `<p>${escapeHtml(affiliation)}</p>` : ''}
      ${life ? `<small>${escapeHtml(life)}</small>` : ''}
    </div>
  </section>`;
}

export function renderRelationshipMatrix(matrix, { showFamilyLinks = false } = {}) {
  const houseById = new Map(matrix.family.houses.map(house => [house.id, house]));
  const sections = [
    partnershipSection(matrix.partnerships, houseById, { familyId: matrix.family.document.id, showFamilyLinks }),
    ...matrix.sections.slice().sort((a, b) => (sectionOrder.get(a.id) ?? sectionOrder.size) - (sectionOrder.get(b.id) ?? sectionOrder.size))
      .map(({ id, title, entries }) => ({
        id, title, count: entries.length, filled: entries.length > 0, body: relationshipCards(entries, houseById)
      }))
  ];
  const populated = sections.filter(section => section.filled);
  const missing = sections.filter(section => !section.filled);
  return `<div class="relationship-matrix-shell">
    ${focusCard(matrix.focusPerson, houseById)}
    ${populated.length ? `<nav class="relationship-matrix-navigation" aria-label="Beziehungsbereiche">
      ${populated.map(({ id, title, count }) => `<button class="relationship-matrix-jump" type="button" data-matrix-jump-to="${escapeHtml(id)}">
        <span>${escapeHtml(title)}</span><small aria-label="${formatPersonCount(count)}">${number.format(count)}</small>
      </button>`).join('')}
    </nav>` : ''}
    ${populated.length ? `<div class="relationship-matrix-grid">${populated.map(renderSector).join('')}</div>` : ''}
    ${missing.length ? `<aside class="relationship-matrix-missing" aria-label="Bereiche ohne Eintrag">
      <p>${populated.length ? 'Ohne Eintrag' : 'Keine Beziehungen verzeichnet'}</p>
      ${populated.length ? `<ul>${missing.map(({ title }) => `<li>${escapeHtml(title)}</li>`).join('')}</ul>` : ''}
    </aside>` : ''}
  </div>`;
}
