import { normalizePersonName } from '../../js/world-identity/person-identity.js';

const number = new Intl.NumberFormat('de-DE');

function searchKey(value) {
  return normalizePersonName(value.replace(/ß/giu, 'ss'));
}

function makeSearchText(option, detail = '') {
  const text = `${option.label} ${option.category} ${detail}`;
  const alternate = text.toLocaleLowerCase('de')
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue');
  return `${searchKey(text)} ${searchKey(alternate)}`;
}

function traitRow(document, option) {
  const label = document.createElement('label');
  label.className = 'trait-option-row';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = 'trait';
  input.value = option.id;
  const copy = document.createElement('span');
  const title = document.createElement('span');
  title.className = 'trait-option-title';
  title.textContent = option.label;
  const note = document.createElement('small');
  note.className = 'trait-option-note';
  note.hidden = true;
  copy.append(title, note);
  label.append(input, copy);
  const baseSearchText = makeSearchText(option);
  return { option, label, input, note, baseSearchText, searchText: baseSearchText, sourceDetail: '' };
}

function traitGroup(document, category, options) {
  const details = document.createElement('details');
  details.className = 'trait-group';
  const summary = document.createElement('summary');
  const heading = document.createElement('span');
  heading.className = 'trait-group-name';
  heading.textContent = category;
  const count = document.createElement('small');
  count.className = 'trait-group-count';
  summary.append(heading, count);
  const list = document.createElement('div');
  list.className = 'trait-group-list';
  const rows = options.map(option => traitRow(document, option));
  list.append(...rows.map(row => row.label));
  details.append(summary, list);
  return { details, count, rows };
}

function updateRowNote(row) {
  const { input, label, note, sourceDetail } = row;
  const classification = input.disabled ? 'sourced' : input.checked ? 'selected' : '';
  const text = input.disabled
    ? ['Belegt', sourceDetail].filter(Boolean).join(' · ')
    : classification ? 'Für Planung gewählt' : '';
  if (label.dataset.traitStatus !== classification) label.dataset.traitStatus = classification;
  if (note.hidden !== !classification) note.hidden = !classification;
  if (note.textContent !== text) note.textContent = text;
}

export function mountTraitPanel({ options, container, filter, summary, empty }) {
  const panel = container.closest('details.trait-panel');
  let groups;
  let rowsByInput;
  let traits = [];
  let openBeforeSearch = null;
  let appliedQuery;

  function showCounts() {
    let matches = 0;
    let sourced = 0;
    let selected = 0;
    for (const { count, rows } of groups) {
      let visible = 0;
      let sources = 0;
      let planning = 0;
      for (const row of rows) {
        if (!row.label.hidden) visible++;
        if (row.input.disabled) sources++;
        else if (row.input.checked) planning++;
      }
      matches += visible;
      sourced += sources;
      selected += planning;
      const entryCount = `${number.format(rows.length)} ${rows.length === 1 ? 'Merkmal' : 'Merkmale'}`;
      const found = openBeforeSearch ? `${number.format(visible)} von ${number.format(rows.length)}` : entryCount;
      const description = [
        found,
        sources ? `${number.format(sources)} belegt` : '',
        planning ? `${number.format(planning)} gewählt` : ''
      ].filter(Boolean).join(' · ');
      if (count.textContent !== description) count.textContent = description;
    }
    const assigned = `${number.format(sourced)} belegt · ${number.format(selected)} gewählt`;
    const status = openBeforeSearch
      ? `${number.format(matches)} Treffer · Insgesamt ${assigned}`
      : `${number.format(matches)} ${matches === 1 ? 'Merkmal' : 'Merkmale'} · ${assigned}`;
    if (summary.textContent !== status) summary.textContent = status;
  }

  function applyFilter(force = false) {
    if (!groups) return;
    const query = searchKey(filter.value);
    if (!force && appliedQuery === query) return;
    appliedQuery = query;
    const terms = query ? query.split(' ') : [];
    if (terms.length && !openBeforeSearch) {
      openBeforeSearch = new Set(groups.filter(({ details }) => details.open));
    }
    let hasMatches = false;
    for (const group of groups) {
      const { details, rows } = group;
      let found = false;
      for (const row of rows) {
        const hidden = !terms.every(term => row.searchText.includes(term));
        if (row.label.hidden !== hidden) row.label.hidden = hidden;
        found ||= !hidden;
      }
      if (details.hidden === found) details.hidden = !found;
      hasMatches ||= found;
      const open = terms.length ? found : openBeforeSearch?.has(group) ?? details.open;
      if (details.open !== open) details.open = open;
    }
    if (!terms.length) openBeforeSearch = null;
    if (empty && empty.hidden !== hasMatches) empty.hidden = hasMatches;
    showCounts();
  }

  function renderAssignments() {
    const assigned = new Map(traits.map(trait => [trait.id, trait]));
    let updatedDetails = false;
    for (const row of rowsByInput.values()) {
      const trait = assigned.get(row.option.id);
      const sourced = Boolean(trait && trait.source !== 'local-overlay');
      const detail = sourced ? trait.detail || '' : '';
      if (row.sourceDetail !== detail) {
        row.sourceDetail = detail;
        row.searchText = detail ? makeSearchText(row.option, detail) : row.baseSearchText;
        updatedDetails = true;
      } else if (row.input.checked === Boolean(trait) && row.input.disabled === sourced) continue;
      row.input.checked = Boolean(trait);
      row.input.disabled = sourced;
      updateRowNote(row);
    }
    if (appliedQuery === undefined || (updatedDetails && appliedQuery)) applyFilter(true);
    else showCounts();
  }

  function showPanel() {
    if (groups) return;
    groups = [...Map.groupBy(options, option => option.category)]
      .map(([category, entries]) => traitGroup(container.ownerDocument, category, entries));
    rowsByInput = new Map(groups.flatMap(group => group.rows).map(row => [row.input, row]));
    container.replaceChildren(...groups.map(group => group.details));
    renderAssignments();
  }

  panel?.addEventListener('toggle', () => { if (panel.open) showPanel(); });
  if (!panel || panel.open) showPanel();
  filter.addEventListener('input', () => { showPanel(); applyFilter(); });
  filter.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
  });
  container.addEventListener('change', event => {
    const row = rowsByInput?.get(event.target);
    if (!row) return;
    updateRowNote(row);
    showCounts();
  });

  return {
    render(profile) {
      traits = profile?.traits || [];
      if (groups) renderAssignments();
    },
    resetFilter() {
      filter.value = '';
      applyFilter();
    }
  };
}
