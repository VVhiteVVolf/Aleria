import { tradeProfile } from './trade-profile.mjs';
import { filterLedger } from './trade-model.mjs';
import { book, controls, mapView } from './trade-layout.mjs';
import { renderCards, siteCard } from './trade-cards.mjs';
import { mountMap } from './trade-map.mjs';

const root = document.querySelector('[data-trade]');

function openBook(profile) {
  const { ledger, map, name } = profile;
  document.title = `Handelsübersicht · ${name} · Aleria`;
  root.innerHTML = book(profile);
  const panel = root.querySelector('[data-panel]');
  const chapters = root.querySelector('.chapters');
  const supply = root.querySelector('.supply-panel');
  if (supply) supply.open = window.matchMedia('(min-width: 661px)').matches;
  const defaults = { tab: 'karte', group: '', good: '', query: '', site: '', focus: '' };
  let state, atlas, rows;

  function readPage() {
    const params = new URLSearchParams(location.search);
    const next = Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, params.get(k) || v]));
    if (!Object.hasOwn(ledger, next.tab) || !ledger[next.tab].length) next.tab = 'karte';
    state = next;
    render();
  }

  function store(push = false) {
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(state)) {
      if (v && v !== defaults[k]) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  }

  function navigate(tab, selection = {}) {
    state = { ...defaults, tab, ...selection };
    store(true);
    render();
    chapters.scrollIntoView({ block: 'start' });
    chapters.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  }

  function chooseSite(id, fromPin = false) {
    const site = rows.find(row => row.id === id);
    if (!site) return;
    state.site = id;
    store();
    if (!fromPin) atlas?.select(id);
    renderSite(site);
  }

  function renderSite(site) {
    const picker = panel.querySelector('[name="site"]');
    if (picker) picker.value = site.id;
    panel.querySelector('[data-info]').innerHTML = siteCard(site, ledger);
  }

  function showMap(results) {
    const current = rows.find(site => site.id === state.site) || rows[0];
    results.innerHTML = mapView(rows, current?.id, map);
    if (current) renderSite(current);
    else panel.querySelector('[data-info]').textContent = 'Für diesen Ort sind noch keine einzelnen Handelsplätze erfasst.';
    if (map) atlas = mountMap(results.querySelector('[data-atlas]'), {
      ...map, sites: rows, good: state.good, selectedId: current?.id, onSelect: id => chooseSite(id, true)
    });
  }

  function update() {
    atlas?.destroy();
    atlas = null;
    rows = filterLedger(ledger, state);
    if (state.focus) rows = rows.filter(row => row.id === state.focus);
    if (!rows.length && !panel.querySelector('.filters')) rows = ledger[state.tab];
    const reset = panel.querySelector('.reset');
    if (reset) reset.disabled = !(state.focus || state.group || state.good || state.query);
    const results = panel.querySelector('[data-results]');
    const count = panel.querySelector('[data-count]');
    if (count) count.textContent = `${rows.length} von ${ledger[state.tab].length}`;
    if (!rows.length && ledger[state.tab].length) {
      results.innerHTML = '<p class="empty">Keine passenden Einträge. <button data-reset>Alle anzeigen</button></p>';
    } else if (state.tab === 'karte') showMap(results);
    else results.innerHTML = renderCards(rows, ledger, state.tab);
  }

  function render() {
    for (const button of chapters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.tab === state.tab));
    }
    panel.innerHTML = (ledger[state.tab].length ? controls(ledger, state) : '') + '<div data-results></div>';
    update();
  }

  function filter(target) {
    state[target.name] = target.value;
    state.site = state.focus = '';
    store();
    update();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { tab, good, related, id } = button.dataset;
    if (tab) navigate(tab);
    else if (button.dataset.places) navigate('karte', { group: button.dataset.places, good: button.dataset.resource });
    else if (good) navigate('waren', { good });
    else if (related) navigate(related, related === 'karte' ? { site: id } : { focus: id });
    else if (button.hasAttribute('data-reset')) navigate(state.tab);
  });
  panel.addEventListener('input', ({ target }) => {
    if (target.name === 'query') filter(target);
  });
  panel.addEventListener('change', ({ target }) => {
    if (target.name === 'site') chooseSite(target.value);
    else if (['good', 'group'].includes(target.name)) filter(target);
  });
  window.addEventListener('popstate', readPage);
  readPage();
}

async function start({ entry, data }) {
  try {
    openBook(await tradeProfile(data, entry, window.KartoMapRegistry));
  } catch (error) {
    console.error(error);
    root.innerHTML = '<p role="alert">Das Handelsbuch konnte nicht geladen werden. Bitte die Seite erneut öffnen.</p>';
  }
}

if (window.ORT_DATA) start({ entry: window.ORTE_CONFIG.registryEntry, data: window.ORT_DATA });
else document.addEventListener('aleria:orte:data-ready', event => start(event.detail), { once: true });