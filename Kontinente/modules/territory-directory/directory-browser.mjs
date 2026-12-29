import { element, houseCount } from './directory-elements.mjs?v=20261229';
import { mountDirectoryView } from './directory-view.mjs?v=20261112a';
import { mountHouseOutline } from './house-outline.mjs';
import { mountSettlementFilters } from './settlement-tree.mjs';

// Filtering belongs to one rendered register. No document listeners or saved state.
export function directoryState(root) {
  return {
    query: root?.querySelector('[data-directory-query]')?.value || '',
    group: root?.querySelector('[data-directory-group]')?.value || '',
    view: root?.dataset.directoryViewPreference || '',
    folded: Array.from(root?.querySelectorAll('.house-fold[aria-expanded="false"]') || [],
      button => button.closest('[data-directory-section]').dataset.directorySection),
  };
}

export function mountDirectoryBrowser(root, { kind = 'houses', state = {}, location } = {}) {
  if (kind === 'places') root = root?.querySelector('.settlement-register') || root;
  if (!root || root.querySelector('.directory-toolbar')) return;
  const sections = [...root.querySelectorAll('[data-directory-section]')];
  const entries = sections.flatMap(section => [...section.querySelectorAll('[data-directory-entry]')].map(node => ({
    node, section,
    search: normalize([section.dataset.directorySection, node.dataset.directorySearch, node.textContent].join(' ')),
  })));
  if (!entries.length) return;
  const searchable = kind === 'places' || entries.length >= 8;

  const label = kind === 'places' ? 'Orte' : 'Häuser und Clans';
  const toolbar = element('div', 'directory-toolbar');
  toolbar.setAttribute('role', searchable ? 'search' : 'group');
  toolbar.setAttribute('aria-label', `${label} im Register`);
  toolbar.dataset.kontinenteGeneratedView = '';
  const searchLabel = element('label', 'directory-search');
  searchLabel.append(element('span', 'directory-control-label', `${label} durchsuchen`));
  const input = element('input');
  input.type = 'search';
  input.dataset.directoryQuery = '';
  input.placeholder = kind === 'places' ? 'Ort, Gebiet, Haus oder Amt …' : 'Name, Sitz, Rang …';
  if (kind === 'houses') input.setAttribute('aria-description', 'Suche nach Name, Sitz, Lehnsherr oder Rang');
  input.value = searchable ? state.query || '' : '';
  searchLabel.append(input);
  if (searchable) toolbar.append(searchLabel);

  let select;
  const groups = kind === 'places' ? placeGroups(sections, entries)
    : sections.map((section, index) => [String(index), section.dataset.directorySection]);
  if (searchable && groups.length > 1) {
    const groupLabel = element('label', 'directory-group-filter');
    groupLabel.append(element('span', 'directory-control-label', 'Gruppe'));
    select = element('select');
    select.dataset.directoryGroup = '';
    select.append(new Option('Alle Gruppen', ''));
    for (const [value, name] of groups) select.append(new Option(name, value));
    select.value = state.group || '';
    if (select.selectedIndex < 0) select.value = '';
    groupLabel.append(select);
    toolbar.append(groupLabel);
  }

  const status = element('p', 'directory-result-count');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  const reset = element('button', 'directory-reset', 'Zurücksetzen');
  reset.type = 'button';
  reset.dataset.action = 'reset-directory';
  toolbar.append(status, reset);
  if (kind === 'houses') mountDirectoryView(root, toolbar, entries.length, state.view);
  const empty = element('p', 'directory-empty', 'Keine passenden Einträge. Passe die Suche oder die Gruppe an.');
  empty.hidden = true;
  empty.dataset.kontinenteGeneratedView = '';
  root.prepend(toolbar);
  root.append(empty);
  const refreshOutline = kind === 'houses' && mountHouseOutline(root, sections, location, state.folded);
  const refreshPlaces = kind === 'places' && mountSettlementFilters(root, select);

  function filter() {
    const terms = normalize(input.value).split(' ').filter(Boolean);
    const group = select?.value || '';
    if (kind === 'houses') root.classList.toggle('has-house-query', terms.length > 0);
    let visible = 0;
    for (const entry of entries) {
      const matchesGroup = !group || (kind === 'places'
        ? entry.section.dataset.kind === group || entry.node.dataset.domain === group
        : entry.section === sections[Number(group)]);
      entry.node.hidden = !matchesGroup || !terms.every(term => entry.search.includes(term));
      if (!entry.node.hidden) visible++;
    }
    for (const section of sections) {
      section.hidden = !entries.some(entry => entry.section === section && !entry.node.hidden);
      if (kind === 'houses') {
        for (const branch of section.querySelectorAll('.kingdom-family-featured, .kingdom-family-grid')) {
          const count = branch.querySelectorAll('[data-directory-entry]:not([hidden])').length;
          branch.hidden = !count;
          branch.classList.toggle('has-one-entry', count === 1);
        }
        continue;
      }
      // A place subheading remains only when its following group has a result.
      let hasResult = false;
      [...section.querySelectorAll('[data-directory-entry], .kingdom-place-separator')].reverse().forEach(node => {
        if (node.matches('.kingdom-place-separator')) { node.hidden = !hasResult; hasResult = false; }
        else if (!node.hidden) hasResult = true;
      });
    }
    if (refreshOutline) refreshOutline(Boolean(terms.length || group));
    if (refreshPlaces) refreshPlaces(terms.length, group);
    status.textContent = kind === 'houses' ? houseCount(label, entries.length, visible)
      : `${visible} von ${entries.length} Orte`;
    reset.hidden = !input.value && !group;
    empty.hidden = visible > 0;
  }
  toolbar.addEventListener('input', filter);
  toolbar.addEventListener('change', filter);
  toolbar.addEventListener('click', event => {
    if (!event.target.closest('[data-action="reset-directory"]')) return;
    input.value = '';
    if (select) select.value = '';
    filter();
    input.focus();
  });
  filter();
}

// A site can be found through its own category and through its territorial
// ruler. It remains a single entry in both the DOM and the count.
function placeGroups(sections, entries) {
  const groups = new Map(sections.map(section =>
    [section.dataset.domain || section.dataset.kind, section.dataset.directorySection]));
  for (const { node } of entries) {
    if (node.dataset.domain && !groups.has(node.dataset.domain)) {
      groups.set(node.dataset.domain, node.dataset.domainTitle);
    }
  }
  return [...groups];
}

function normalize(value) {
  return value.toLocaleLowerCase('de').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim();
}
