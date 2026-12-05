const categories = [
  {
    id: 'marriage',
    title: 'Ehe & Verlobung',
    description: 'Ehe und Verlobung zwischen Frau und Mann planen. Offene Partnerplätze sind einbezogen.',
    icon: 'ehe',
    modes: ['marriage', 'engagement']
  },
  {
    id: 'ward',
    title: 'Mündel & Vormundschaft',
    description: 'Ein Mündel aufnehmen oder eine erwachsene Bezugsperson für ein Mündel finden.',
    icon: 'vormundschaft',
    modes: ['ward', 'guardianship']
  },
  {
    id: 'knighting',
    title: 'Rittervaterschaft',
    description: 'Erwachsene mit belegtem Rittertitel als Ausbilderinnen oder Ausbilder finden.',
    icon: 'rittervaterschaft',
    modes: ['knighting']
  },
  {
    id: 'friendship',
    title: 'Freundschaft & Fehde',
    description: 'Eine besondere Freundschaft planen oder eine Fehde zwischen Häusern vormerken.',
    icon: 'bindungen',
    modes: ['friendship', 'feud']
  }
];

export function getRelationshipCategory(categoryId) {
  return categories.find(({ id }) => id === categoryId);
}

export function categoryForRelationship(relationshipType) {
  return categories.find(({ modes }) => modes.includes(relationshipType));
}

function categoryIcon(category) {
  return `assets/icons/${category.icon}.webp`;
}

function categoryButton(document, category, overview) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = overview ? 'relationship-category' : 'category-link';
  button.dataset.action = 'open-category';
  button.dataset.category = category.id;
  button.setAttribute('aria-controls', 'relationship-workspace');
  const icon = document.createElement('img');
  icon.src = categoryIcon(category);
  icon.alt = '';
  icon.className = 'category-icon';
  icon.width = icon.height = overview ? 76 : 24;
  const title = document.createElement(overview ? 'strong' : 'span');
  title.className = 'category-title';
  title.textContent = category.title;

  if (overview) {
    const copy = document.createElement('span');
    copy.className = 'category-copy';
    const description = document.createElement('span');
    description.className = 'category-description';
    description.textContent = category.description;
    copy.append(title, description);
    const arrow = document.createElement('span');
    arrow.className = 'category-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '›';
    button.append(icon, copy, arrow);
  } else {
    button.append(icon, title);
  }
  return button;
}

export function mountRelationshipNavigation(root) {
  const byRole = role => root.querySelector(`[data-role="${role}"]`);
  const overview = byRole('relationship-overview');
  const grid = byRole('category-grid');
  const workspace = byRole('relationship-workspace');
  const switcher = byRole('category-switcher');
  const heading = byRole('category-title');
  const icon = byRole('category-current-icon');
  const description = byRole('category-description');
  const document = overview.ownerDocument;
  const cards = new Map(categories.map(category => [category.id, categoryButton(document, category, true)]));
  const links = categories.map(category => categoryButton(document, category, false));
  grid.replaceChildren(...cards.values());
  switcher.replaceChildren(...links);

  return {
    showOverview({ fromCategory, focus = false } = {}) {
      workspace.hidden = true;
      overview.hidden = false;
      if (focus) cards.get(fromCategory)?.focus();
    },
    showCategory(category, { focus = false } = {}) {
      heading.textContent = category.title;
      icon.src = categoryIcon(category);
      description.textContent = category.description;
      for (const link of links) {
        if (link.dataset.category === category.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      overview.hidden = true;
      workspace.hidden = false;
      if (focus) heading.focus();
    }
  };
}
