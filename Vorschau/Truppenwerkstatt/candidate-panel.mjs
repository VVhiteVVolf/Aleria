import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { AFFILIATIONS, MIN_ADULT_AGE, RELATIONSHIPS, SEXES } from '../Herrschaftsverwaltung/candidate-filters.mjs';
import { loadCandidates, formationAppointments, searchCandidates } from './candidates.mjs';

const BATCH_SIZE = 40;
const imageUrl = path => new URL('../../' + path, import.meta.url).href;

function select(name, label, options) {
  return `<label>${label}<select name="${name}"><option value="">Alle</option>${
    Object.entries(options).map(([id, title]) => `<option value="${e(id)}">${e(title)}</option>`).join('')
  }</select></label>`;
}

function panelMarkup() {
  return `<form class="troop-search" role="search" aria-label="Figuren finden">
    <input type="search" name="query" placeholder="Name, Haus, Region oder Rolle" aria-label="Figuren durchsuchen" autocomplete="off">
    <details>
      <summary>Filter <span data-count></span></summary>
      <div class="troop-filters">
        ${select('availability', 'Besetzung im Entwurf', { unassigned: 'Ohne Posten', assigned: 'Mit Posten' })}
        ${select('kind', 'Zugehörigkeit', { ...AFFILIATIONS, house: 'Hausmitglieder', tree: 'Stammbaum', crew: 'Weitere Bordfiguren' })}
        ${select('sex', 'Geschlecht', SEXES)}
        ${select('relationship', 'Familienstand', RELATIONSHIPS)}
        <label>Alter ab<input type="number" name="minAge" min="0" inputmode="numeric"></label>
        <label>Alter bis<input type="number" name="maxAge" min="0" inputmode="numeric"></label>
        <label><input type="checkbox" name="hideMinors"> Unter ${MIN_ADULT_AGE} ausblenden</label>
        <label><input type="checkbox" name="withPortrait"> Nur mit Porträt</label>
        <button type="button" data-reset>Filter zurücksetzen</button>
      </div>
    </details>
  </form>
  <div class="troop-findings"><span role="status">Figuren werden geladen …</span>
    <button type="button" data-retry hidden>Erneut versuchen</button>
  </div>
  <ul class="troop-results" aria-label="Gefundene Figuren"></ul>`;
}

function appointmentLabel(appointments, current) {
  return (current ? 'Hier' : 'Besetzt') + ' · ' + appointments.map(post => post.title).join(' · ');
}

function renderCandidate(row, selection) {
  const { id, name, portrait, sex, family, age, approximate, appointments } = row;
  const gender = sex === 'male' || sex === 'female' ? sex : 'unknown';
  const fallback = imageUrl('Stammbäume/assets/images/placeholders/' + gender + '.png');
  const facts = [family, age === null ? '' : `${approximate ? 'ca. ' : ''}${age} J.`].filter(Boolean).join(' · ');
  const current = appointments.some(post => post.id === selection);
  return `<li><button type="button" data-candidate-id="${e(id)}"${current ? ' aria-current="true"' : ''}>
    <img width="42" height="42" alt="" draggable="false" loading="lazy"
      src="${e(portrait ? imageUrl(portrait) : fallback)}"${portrait ? ` data-fallback="${e(fallback)}"` : ''}>
    <span><strong>${e(name)}</strong><small>${e(facts)}</small>
      ${appointments.length ? `<small class="troop-assigned">${e(appointmentLabel(appointments, current))}</small>` : ''}
    </span>
    <span data-drag-handle aria-hidden="true">⠿</span>
  </button></li>`;
}

function readFilters(fields) {
  const bound = field => field.value === '' ? null : field.valueAsNumber;
  return {
    query: fields.query.value, kind: fields.kind.value, availability: fields.availability.value,
    sex: fields.sex.value, relationship: fields.relationship.value, minAge: bound(fields.minAge),
    maxAge: bound(fields.maxAge), hideMinors: fields.hideMinors.checked, withPortrait: fields.withPortrait.checked,
  };
}

function resultText(shown, found, filters) {
  if (found > shown) return `${shown} von ${found.toLocaleString('de')} Figuren`;
  if (found) return found === 1 ? '1 Figur' : `${found.toLocaleString('de')} Figuren`;
  return filters.minAge !== null && filters.maxAge !== null && filters.minAge > filters.maxAge
    ? 'Das Mindestalter liegt über dem Höchstalter.' : 'Keine passenden Figuren gefunden.';
}

// Save a renamed role without replacing the button currently being clicked.
function refreshTitles(list, shown, more) {
  const buttons = list.querySelectorAll('[data-candidate-id]');
  if (buttons.length !== shown.length || Boolean(list.querySelector('[data-more]')) !== more) return false;
  if (shown.some((row, i) => buttons[i].dataset.candidateId !== row.id)) return false;
  buttons.forEach((button, i) => {
    const label = button.querySelector('.troop-assigned');
    if (label) label.textContent = appointmentLabel(shown[i].appointments, button.hasAttribute('aria-current'));
  });
  return true;
}

export function mountCandidates(container, { onAssign, getFormation, getSelection }) {
  container.classList.add('troop-candidates');
  container.innerHTML = panelMarkup();
  const form = container.querySelector('form');
  const status = container.querySelector('[role="status"]');
  const retry = container.querySelector('[data-retry]');
  const list = container.querySelector('ul');
  const filterCount = form.querySelector('[data-count]');
  const getPerson = id => directory?.getPerson(id) ?? null;
  let directory;
  let visible = BATCH_SIZE;
  let previousState;

  function draw({ reset, force, editing } = {}) {
    if (!directory) return;
    const appointments = formationAppointments(getFormation());
    const selection = getSelection();
    const state = JSON.stringify([selection, ...appointments]);
    if (!reset && !force && previousState === state) return;
    previousState = state;
    const filters = readFilters(form.elements);
    const count = Object.entries(filters).filter(([key, value]) => key !== 'query'
      && value !== '' && value !== null && value !== false).length;
    filterCount.textContent = count ? `· ${count} aktiv` : '';
    const results = searchCandidates(directory.all, appointments, filters);
    const previousScroll = list.scrollTop;
    const active = list.ownerDocument.activeElement;
    const keepId = list.contains(active) && active.dataset.candidateId;
    if (reset) visible = BATCH_SIZE;
    const shown = results.slice(0, visible);
    status.textContent = resultText(shown.length, results.length, filters);
    if (editing && refreshTitles(list, shown, results.length > shown.length)) return;
    list.innerHTML = shown.map(row => renderCandidate(row, selection)).join('')
      + (results.length > shown.length ? '<li><button type="button" data-more>Weitere anzeigen</button></li>' : '');
    list.scrollTop = reset ? 0 : previousScroll;
    if (keepId) list.querySelector(`[data-candidate-id="${CSS.escape(keepId)}"]`)?.focus({ preventScroll: true });
  }

  async function load() {
    retry.hidden = true;
    status.textContent = 'Figuren werden geladen …';
    try {
      directory = await loadCandidates();
    } catch {
      status.textContent = 'Figuren konnten nicht geladen werden.';
      retry.hidden = false;
      return;
    }
    draw({ reset: true });
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => draw({ reset: true }));
  container.addEventListener('error', event => {
    const image = event.target;
    if (!image.dataset?.fallback) return;
    image.src = image.dataset.fallback;
    delete image.dataset.fallback;
  }, true);
  container.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === retry) return load();
    if (button.hasAttribute('data-reset')) {
      const query = form.elements.query.value;
      form.reset();
      form.elements.query.value = query;
      draw({ reset: true });
    } else if (button.hasAttribute('data-more')) {
      const next = visible;
      visible += BATCH_SIZE;
      draw({ force: true });
      list.children[next]?.querySelector('button').focus();
    } else if (button.dataset.candidateId) {
      const person = getPerson(button.dataset.candidateId);
      if (person && await onAssign(person)) draw();
    }
  });

  load();
  return { update: editing => draw({ editing }), focusSearch: () => form.elements.query.focus(), getPerson };
}
