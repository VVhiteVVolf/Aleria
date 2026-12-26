import { getLearningChoices, filterLearningChoices } from './learning-choices.js';
import { renderLearningFilters, renderLearningRow } from './learning-markup.js';
import { getDevelopmentAttackCatalog, isOwnDevelopmentClass } from './development-purchases.js';

// The browser is scoped to one dialog. Search, paging and sorting never write to a character.
const browsers = new WeakMap();
const pageSize = 24;
const empty = '<p>Keine passenden Angebote. Ändere die Suche oder setze die Filter zurück.</p>';
const readFilters = panel => Object.fromEntries([...panel.querySelectorAll('[data-learning-filter]')]
  .map(el => [el.dataset.learningFilter, el.value]));

export function renderDevelopmentAttacks(profile, { plan }) {
  const rows = getLearningChoices(profile, plan, 'attack');
  return filterLearningChoices(rows, { search: plan.purchaseSearch }).map(renderLearningRow).join('') || empty;
}

function createBrowser(root) {
  const panel = root.querySelector('[data-learning-panel]');
  const results = root.querySelector('.learning-results');
  let tab = 'attack', page = 0, rows = [], profile, plan;

  function showPage(reset) {
    const matches = filterLearningChoices(rows, readFilters(panel));
    const pages = Math.ceil(matches.length / pageSize);
    page = Math.max(0, Math.min(page, pages - 1));
    const index = page * pageSize;
    const visible = matches.slice(index, index + pageSize);
    const top = reset ? 0 : results.scrollTop;
    const active = document.activeElement;
    const controls = 'input,select,summary';
    const focusIndex = results.contains(active) ? [...results.querySelectorAll(controls)].indexOf(active) : -1;
    const open = new Set(reset ? [] : [...results.querySelectorAll('details[open]')].map(el => el.closest('article').dataset.learningId));
    results.innerHTML = visible.map(renderLearningRow).join('') || empty;
    results.querySelectorAll('details').forEach(el => { el.open = open.has(el.closest('article').dataset.learningId); });
    if (focusIndex >= 0) results.querySelectorAll(controls)[focusIndex]?.focus({ preventScroll: true });
    results.scrollTop = top;
    const selected = rows.filter(row => row.chosen).length;
    root.querySelector('[data-learning-count]').textContent = `${matches.length} Treffer · ${selected} ausgewählt`;
    root.querySelector('[data-learning-position]').textContent = pages ? `${page + 1} / ${pages}` : '–';
    root.querySelector('[data-learning-page="-1"]').disabled = !page;
    root.querySelector('[data-learning-page="1"]').disabled = page + 1 >= pages;
  }

  function refreshSpellFilters(target, filters) {
    const { developmentDomain, developmentSchool } = target.dataset;
    const expanded = panel.querySelector('.learning-extra-schools')?.open;
    panel.innerHTML = renderLearningFilters('spell', profile, plan, rows);
    const schools = panel.querySelector('.learning-extra-schools');
    if (schools) schools.open = Boolean(expanded);
    if (!developmentDomain) {
      for (const field of panel.querySelectorAll('[data-learning-filter]')) {
        const value = filters[field.dataset.learningFilter];
        if (value && (!field.options || [...field.options].some(o => o.value === value))) field.value = value;
      }
    }
    if (developmentDomain) panel.querySelector('[data-development-domain]')?.focus({ preventScroll: true });
    if (developmentSchool) panel.querySelector('[data-development-school="' + developmentSchool + '"]')?.focus({ preventScroll: true });
    page = 0;
    showPage(true);
  }

  function loadTab(key, reset = false) {
    tab = key;
    page = 0;
    root.querySelectorAll('[data-learning-tab]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.learningTab === tab)));
    const hasOwn = tab === 'attack' && getDevelopmentAttackCatalog().some(e => isOwnDevelopmentClass(profile, e));
    const curriculum = reset || (plan.purchaseClass === 'own' && !hasOwn) ? '' : plan.purchaseClass;
    rows = getLearningChoices(profile, plan, tab, { curriculum });
    panel.innerHTML = renderLearningFilters(tab, profile, { ...plan, purchaseClass: curriculum }, rows);
    showPage(true);
  }

  root.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.dataset.learningTab) loadTab(target.dataset.learningTab);
    if (target.hasAttribute('data-learning-reset')) {
      loadTab(tab, true);
      panel.querySelector('input[type=search]')?.focus({ preventScroll: true });
    }
    if (target.dataset.learningPage) {
      page += Number(target.dataset.learningPage);
      showPage(true);
    }
  });
  panel.addEventListener('input', event => {
    if (!event.target.dataset.learningFilter || event.target.dataset.levelUpPath) return;
    page = 0;
    showPage(true);
  });
  return function refresh(current, nextPlan, target) {
    profile = current;
    plan = nextPlan;
    if (!target) return loadTab(tab);
    const filters = readFilters(panel);
    rows = getLearningChoices(profile, plan, tab, filters);
    if (tab === 'spell' && panel.querySelector('[data-development-domain]') &&
        (target.dataset.developmentDomain || target.dataset.developmentSchool || target.dataset.levelUpPath === 'targetLevel')) {
      return refreshSpellFilters(target, filters);
    }
    if (target.dataset.levelUpPath === 'purchaseClass') {
      // Only the form list depends on the selected curriculum.
      const options = document.createElement('template');
      options.innerHTML = renderLearningFilters(tab, profile, plan, rows);
      const group = '[data-learning-filter="group"]';
      panel.querySelector(group).replaceWith(options.content.querySelector(group));
    }
    const reset = !!(target.dataset.developmentSchool || target.dataset.levelUpPath === 'purchaseClass');
    if (reset) page = 0;
    showPage(reset);
  };
}

export function refreshLearningBrowser(container, profile, plan, target) {
  const browser = container?.querySelector('.learning-browser');
  if (!browser) return;
  if (!browsers.has(browser)) {
    browsers.set(browser, createBrowser(browser));
    container.querySelector('[data-learning-jump]')?.addEventListener('click', () => {
      browser.closest('.development-shop').scrollIntoView({ block: 'start' });
      browser.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    });
  }
  browsers.get(browser)(profile, plan, target);
}
