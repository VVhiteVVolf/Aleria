import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';

export const COMBAT_SHEET_PAGES = Object.freeze([
  { id: 'overview', label: 'Übersicht', short: 'Übersicht' },
  { id: 'arsenal', label: 'Waffen & Techniken', short: 'Arsenal' },
  { id: 'traits', label: 'Eigenschaften', short: 'Eigenschaften' },
  { id: 'magic', label: 'Magie & Aura', short: 'Magie' },
  { id: 'resources', label: 'Vorräte & Fertigkeiten', short: 'Vorräte' },
  { id: 'rules', label: 'Regeln & Details', short: 'Regeln' }
]);

function renderTab({ id, label, short }) {
  const active = id === 'overview';
  return `<button type="button" role="tab" id="cs-tab-${id}" data-sheet-page="${id}" aria-label="${escape(label)}"
    aria-controls="cs-page-${id}" aria-selected="${active}" tabindex="${active ? 0 : -1}">
    <span aria-hidden="true"></span><b class="cs-tab-long">${escape(label)}</b><b class="cs-tab-short">${escape(short)}</b>
  </button>`;
}

function renderSearch({ id, label }) {
  if (!['arsenal', 'traits', 'magic'].includes(id)) return '';
  const prompt = escape(label) + ' durchsuchen';
  return `<label class="cs-search"><span aria-hidden="true"></span>
    <input type="search" data-sheet-search="${id}" placeholder="Einträge suchen …" aria-label="${prompt}">
    <output data-sheet-results="${id}" aria-live="polite"></output></label>`;
}

export function renderCombatSheetPages(contents) {
  return `<nav class="cs-tabs" role="tablist" aria-label="Bereiche des Kampfbogens">${COMBAT_SHEET_PAGES.map(renderTab).join('')}</nav>
    ${COMBAT_SHEET_PAGES.map(page => `<section class="cs-page" id="cs-page-${page.id}" role="tabpanel"
      aria-labelledby="cs-tab-${page.id}"${page.id === 'overview' ? '' : ' hidden'}>
      ${renderSearch(page)}${contents[page.id] || ''}
      <p class="cs-search-empty" data-sheet-empty="${page.id}" hidden>Keine passenden Einträge. Ändere den Suchbegriff.</p>
    </section>`).join('')}`;
}
