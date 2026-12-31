import '../../shared/handbook/navigation/page-navigation.mjs';
import { PREPARATION_GROUPS, PREPARATIONS, filterPreparations } from './preparation-catalog.mjs?v=20261231-truppen';
import { renderOverview, renderPreparationSections } from './overview-render.mjs';

export function mountPreparationOverview(root) {
  root.innerHTML = renderOverview(PREPARATION_GROUPS, PREPARATIONS);
  const search = root.querySelector('[data-role="search"]');
  const clear = root.querySelector('[data-action="clear-search"]');
  const sections = root.querySelector('[data-role="preparation-sections"]');
  const result = root.querySelector('[data-role="result-count"]');
  const empty = root.querySelector('[data-role="empty"]');
  let group = 'all';

  function update() {
    const matches = filterPreparations(PREPARATIONS, search.value, group);
    sections.innerHTML = renderPreparationSections(PREPARATION_GROUPS, matches);
    result.textContent = `${matches.length} ${matches.length === 1 ? 'Vorbereitungsseite' : 'Vorbereitungsseiten'}`;
    result.hidden = group === 'all' && !search.value.trim();
    empty.hidden = matches.length > 0;
    clear.disabled = !search.value;
  }

  function onInput(event) {
    if (event.target === search) update();
  }

  function onClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === clear) {
      search.value = '';
      search.focus();
      update();
    } else if (button.dataset.group) {
      group = button.dataset.group;
      for (const filter of root.querySelectorAll('[data-group]')) {
        filter.setAttribute('aria-pressed', String(filter === button));
      }
      update();
    }
  }

  root.addEventListener('input', onInput);
  root.addEventListener('click', onClick);
  return { destroy() { root.removeEventListener('input', onInput); root.removeEventListener('click', onClick); } };
}

const root = document.querySelector('[data-preparation-overview]');
if (root) mountPreparationOverview(root);
