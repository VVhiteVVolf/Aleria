import { categoryForRelationship, getRelationshipCategory, mountRelationshipNavigation } from './relationship-navigation.mjs';

async function openWorkbench(root) {
  const search = globalThis.location.search;
  const query = new URLSearchParams(search);
  const byRole = role => root.querySelector(`[data-role="${role}"]`);
  const status = byRole('workspace-status');
  const grid = byRole('category-grid');
  const navigation = mountRelationshipNavigation(root);
  let initialCategory;

  function queueCategory(event) {
    const button = event.target.closest('button[data-action="open-category"]');
    const category = getRelationshipCategory(button?.dataset.category);
    if (!category) return;
    initialCategory = category.id;
    status.textContent = `Familienakten für ${category.title} werden geladen …`;
  }

  grid.addEventListener('click', queueCategory);
  if (!query.get('family') && !categoryForRelationship(query.get('relationship'))) {
    byRole('search-panel').hidden = false;
  }

  try {
    const [{ mountMatchmaker }, { createMatchmakerPlanningStore }, records] = await Promise.all([
      import('./app.mjs'),
      import('./model/planning-store.mjs'),
      import('./model/matchmaker-source.mjs').then(({ loadMatchmakerRecords }) => loadMatchmakerRecords())
    ]);
    if (!records.length) throw new Error('Das Stammbaumregister ist leer.');
    mountMatchmaker(root, { records, store: createMatchmakerPlanningStore(), search, navigation, initialCategory });
  } catch (error) {
    status.hidden = false;
    status.textContent = 'Die Familienakten konnten nicht geladen werden. Lade die Seite erneut.';
    for (const button of grid.querySelectorAll('button')) button.disabled = true;
    console.error('Partnerwahl konnte nicht geladen werden.', error);
  } finally {
    grid.removeEventListener('click', queueCategory);
  }
}

const root = globalThis.document?.querySelector('[data-matchmaker]');
if (root) openWorkbench(root);
