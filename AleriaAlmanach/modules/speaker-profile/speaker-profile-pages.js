import { rememberSheetDetails, replaceSceneSheet } from '../comments/comments-combat-scene-sheet.js?v=20261229-szenenreiter';
import { handleCombatImageError } from '../combat/ui/combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { renderSpeakerInventory } from './speaker-inventory.js';
import { renderSpeakerArsenal } from './speaker-arsenal.js';
import { filterRegister } from './speaker-register.js';

const pages = [
  { id: 'overview', label: 'Übersicht' },
  { id: 'inventory', label: 'Inventar', render: renderSpeakerInventory },
  { id: 'arsenal', label: 'Arsenal', render: renderSpeakerArsenal }
];

function tabs(active) {
  const links = pages.map(({ id, label }) => `<button type="button" role="tab" data-speaker-page="${id}"
    id="speaker-tab-${id}" aria-selected="${active === id}" tabindex="${active === id ? 0 : -1}"
    aria-controls="speaker-sheet-page">${label}</button>`).join('');
  return `<div class="speaker-tabs" role="tablist" aria-label="Charakterbogen">${links}</div>`;
}

export function createSpeakerPages(body) {
  const panel = body.closest('.comment-combat-profile-panel');
  const states = new Map(pages.map(page => [page.id, { details: new Map(), query: '', group: '' }]));
  let active = pages[0];
  let pageContent;

  function select(index) {
    if (!pages[index] || pages[index] === active) return;
    const content = body.querySelector('[role="tabpanel"]');
    rememberSheetDetails(content, states.get(active.id).details);
    active = pages[index];
    for (const tab of body.querySelectorAll('[data-speaker-page]')) {
      const selected = tab.dataset.speakerPage === active.id;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected) tab.focus({ preventScroll: true });
    }
    content.setAttribute('aria-labelledby', 'speaker-tab-' + active.id);
    const state = states.get(active.id);
    replaceSceneSheet(content, pageContent(), state.details);
    if (active.render) filterRegister(content, state);
    panel.scrollTop = 0;
  }

  body.addEventListener('error', handleCombatImageError, true);
  body.addEventListener('click', event => {
    const tab = event.target.closest('[data-speaker-page]');
    if (tab) select(pages.findIndex(page => page.id === tab.dataset.speakerPage));
  });
  body.addEventListener('keydown', event => {
    if (!event.target.matches('[data-speaker-page]') || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = pages.indexOf(active);
    const next = { ArrowLeft: (index + pages.length - 1) % pages.length, ArrowRight: (index + 1) % pages.length,
      Home: 0, End: pages.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  });
  body.addEventListener('input', ({ target }) => {
    const state = states.get(active.id);
    if (target.matches('[data-speaker-search]')) state.query = target.value;
    else if (target.matches('[data-speaker-filter]')) state.group = target.value;
    else return;
    filterRegister(body, state);
  });

  function markup(profile, overview) {
    // Keep the header and the current scene snapshot until the next live update.
    pageContent = () => active.render ? active.render(profile, states.get(active.id).query) : overview();
    return tabs(active.id) + `<section class="speaker-page" role="tabpanel" id="speaker-sheet-page"
      aria-labelledby="speaker-tab-${active.id}">${pageContent()}</section>`;
  }

  function show(html) {
    const focus = document.activeElement;
    const search = body.contains(focus) && focus.matches('[data-speaker-search]');
    const scroll = panel.scrollTop;
    const state = states.get(active.id);
    rememberSheetDetails(body, state.details);
    replaceSceneSheet(body, html, state.details);
    if (active.render) filterRegister(body, state);
    if (focus?.matches('[data-speaker-page]')) {
      body.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
    } else if (focus?.matches('[data-speaker-filter]')) {
      body.querySelector('[data-speaker-filter]')?.focus({ preventScroll: true });
    } else if (search) {
      const field = body.querySelector('[data-speaker-search]');
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(focus.selectionStart, focus.selectionEnd);
    }
    panel.scrollTop = scroll;
  }

  return { markup, show };
}
