import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { queryFamilyPicker } from './model/family-picker-index.mjs';
import { createSelectUpdater } from './picker-options.mjs';

const PAGE_SIZE = 36;
const number = new Intl.NumberFormat('de-DE');
const fields = Object.freeze([
  ['kingdom', 'Gebiet', 'Alle Gebiete'],
  ['county', 'Grafschaft', 'Alle Grafschaften'],
  ['barony', 'Baronie', 'Alle Baronien'],
  ['seat', 'Sitz oder Ort', 'Alle Sitze und Orte'],
  ['rank', 'Hausrang', 'Alle Ränge']
]);

const pickerMarkup = `
  <header class="match-dialog-header">
    <h2 id="family-picker-title">Familie auswählen</h2>
    <button type="button" class="close-button" data-family-action="close" aria-label="Familienauswahl schließen">×</button>
  </header>
  <div class="family-picker-content" data-role="family-picker-content">
    <div class="family-picker-controls">
      <label class="family-picker-query">Name oder Ort
        <input type="search" data-role="family-picker-query" placeholder="z. B. Clawdd oder Gwynthor" autocomplete="off">
      </label>
      <details class="family-picker-filters" data-role="family-picker-filters">
        <summary>Gebiet und Hausrang <small data-role="family-picker-active-count" hidden></small></summary>
        <div class="family-picker-facets">
          ${fields.map(([id, label]) => `<label>${label}<select data-role="family-picker-${id}"></select></label>`).join('')}
        </div>
      </details>
    </div>
    <div class="family-picker-current" data-role="family-picker-current" hidden>
      <p>Ausgewählt <strong data-role="family-picker-current-name"></strong></p>
      <button type="button" class="secondary-button" data-family-action="clear">Auswahl leeren</button>
    </div>
    <div class="family-picker-result-bar">
      <p data-role="family-picker-count" role="status"></p>
      <button type="button" class="secondary-button" data-family-action="reset" hidden>Filter zurücksetzen</button>
    </div>
    <p class="empty-state" data-role="family-picker-error" role="alert" hidden></p>
    <p class="empty-state" data-role="family-picker-empty" hidden>Keine Familie passt zur Suche.</p>
    <div class="family-picker-results" data-role="family-picker-results"></div>
    <button type="button" class="secondary-button family-picker-more" data-family-action="more" hidden>Weitere Familien</button>
  </div>`;

function familyCount(count) {
  return `${number.format(count)} ${count === 1 ? 'Familie' : 'Familien'}`;
}

function familyRow(family, selectedId) {
  return `<li><button type="button" class="family-picker-row" data-family-action="choose" data-family-id="${e(family.id)}"${family.id === selectedId ? ' aria-current="true"' : ''}>
    <span><strong>${e(family.title)}</strong>${family.rankLabel ? `<small>${e(family.rankLabel)}</small>` : ''}</span>
    <span class="family-picker-row-arrow" aria-hidden="true">›</span>
  </button></li>`;
}

function shownGroups(groups, limit, selectedId) {
  let remaining = limit;
  const sections = [];
  for (const group of groups) {
    if (!remaining) break;
    const families = group.families.slice(0, remaining);
    if (!families.length) continue;
    remaining -= families.length;
    sections.push(`<section class="family-picker-group">
      <header class="family-picker-group-header">
        <div>
          <h3>${e(group.label)}</h3>
          ${group.trail ? `<p>${e(group.trail)}</p>` : ''}
        </div>
        <p class="family-picker-group-count">${e(familyCount(group.total))}</p>
      </header>
      <ul>${families.map(family => familyRow(family, selectedId)).join('')}</ul>
    </section>`);
  }
  return sections.join('');
}

export function renderFamilySelection(button, family, emptyLabel = 'Familie auswählen') {
  const title = button.querySelector('[data-family-selection-title]');
  const place = button.querySelector('[data-family-selection-place]');
  title.textContent = family?.title || emptyLabel;
  const location = family?.locationLabel || '';
  place.textContent = location;
  place.hidden = !location;
}

export function mountFamilyPicker(dialog, { index }) {
  dialog.classList.add('match-dialog');
  dialog.innerHTML = pickerMarkup;
  const byRole = role => dialog.querySelector(`[data-role="${role}"]`);
  const query = byRole('family-picker-query');
  const content = byRole('family-picker-content');
  const filterPanel = byRole('family-picker-filters');
  const selects = fields.map(([id, , placeholder]) => ({ id, placeholder, select: byRole(`family-picker-${id}`) }));
  const setOptions = createSelectUpdater();
  const count = byRole('family-picker-count');
  const current = byRole('family-picker-current');
  const currentName = byRole('family-picker-current-name');
  const activeCount = byRole('family-picker-active-count');
  const results = byRole('family-picker-results');
  const empty = byRole('family-picker-empty');
  const error = byRole('family-picker-error');
  const reset = dialog.querySelector('[data-family-action="reset"]');
  const more = dialog.querySelector('[data-family-action="more"]');
  const filters = {};
  const viewsByTrigger = new WeakMap();
  let session;
  let page;
  let limit = PAGE_SIZE;

  function showPage(focusAt) {
    results.innerHTML = shownGroups(page.groups, limit, session?.value);
    const shown = Math.min(limit, page.total);
    const text = shown < page.total
      ? `${number.format(shown)} von ${familyCount(page.total)}`
      : familyCount(page.total);
    if (count.textContent !== text) count.textContent = text;
    empty.hidden = page.total > 0;
    more.hidden = shown >= page.total;
    if (focusAt !== undefined) results.querySelectorAll('[data-family-action="choose"]')[focusAt]?.focus();
  }

  function draw() {
    page = queryFamilyPicker(index, { ...filters, query: query.value });
    let active = 0;
    for (const { id, placeholder, select } of selects) {
      const options = page.facets[id];
      filters[id] = page.filters[id] || '';
      setOptions(select, placeholder, options.map(({ value, label }) => [value, label]), filters[id]);
      select.disabled = !options.length;
      if (filters[id]) active++;
    }
    activeCount.textContent = `${number.format(active)} aktiv`;
    activeCount.hidden = !active;
    reset.hidden = !query.value && !active;
    error.hidden = true;
    limit = PAGE_SIZE;
    showPage();
    content.scrollTop = 0;
  }

  function resetFilters() {
    query.value = '';
    for (const { id } of selects) filters[id] = '';
    draw();
  }

  function rememberView() {
    if (!session?.trigger) return;
    viewsByTrigger.set(session.trigger, { query: query.value, filters: { ...filters }, expanded: filterPanel.open });
  }

  function choose(id) {
    try {
      if (session?.onSelect(id) === false) return;
      dialog.close();
    } catch (reason) {
      error.textContent = reason?.message || 'Die Familie konnte nicht ausgewählt werden.';
      error.hidden = false;
    }
  }

  query.addEventListener('input', draw);
  query.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    // Keep the search text when the browser would clear a search input before closing the dialog.
    event.preventDefault();
    dialog.close();
  });
  filterPanel.addEventListener('change', event => {
    const field = selects.find(({ select }) => select === event.target);
    if (!field) return;
    filters[field.id] = field.select.value;
    draw();
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button[data-family-action]');
    switch (button?.dataset.familyAction) {
      case 'close': dialog.close(); break;
      case 'choose': choose(button.dataset.familyId); break;
      case 'clear': choose(''); break;
      case 'reset':
        resetFilters();
        query.focus();
        break;
      case 'more': {
        const previous = limit;
        limit += PAGE_SIZE;
        showPage(previous);
        break;
      }
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    const trigger = session?.trigger;
    rememberView();
    session = undefined;
    if (trigger?.isConnected) trigger.focus();
  });

  return {
    open({ value = '', onSelect, trigger = dialog.ownerDocument.activeElement }) {
      if (dialog.open) return;
      rememberView();
      session = { value, onSelect, trigger };
      const saved = viewsByTrigger.get(trigger);
      const family = index.byId.get(value);
      currentName.textContent = family?.title || '';
      current.hidden = !family;
      query.value = saved?.query || '';
      for (const { id } of selects) filters[id] = saved?.filters[id] || '';
      filterPanel.open = Boolean(saved?.expanded);
      draw();
      dialog.showModal();
      query.focus();
      query.select();
    }
  };
}
