import { realmNavigationMarkup, territoryNavigationMarkup } from './territory-navigation-template.mjs?v=20261229';

// Use the projected directory for destinations, never to infer territorial ownership.
// Historical territories can have their own link outside the current house register.
export function realmEntries(links, sections = []) {
  const families = sections.flatMap(section => section.cards);
  return links.map(link => {
    const family = link.familyId && families.find(card => card.id === link.familyId);
    const houses = link.house || link.crestSrc ? [{
      id: link.familyId, name: link.house, imageSrc: link.crestSrc, imageAlt: link.crestAlt,
      href: family?.href || link.houseHref,
    }] : [];
    return { ...link, houses };
  });
}

// Only immediate children are linked here; their registers belong to their own page.
export function renderTerritoryNavigation(links, { isRealm, familySections } = {}) {
  const template = document.createElement('template');
  template.innerHTML = isRealm
    ? realmNavigationMarkup(realmEntries(links, familySections))
    : territoryNavigationMarkup(links);
  return template.content.firstElementChild;
}
