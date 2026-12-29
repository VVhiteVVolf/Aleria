import { renderFamilySections } from '../../../Kontinente/modules/territory-directory/house-directory.mjs?v=20261229';
import { mountDirectoryBrowser, directoryState } from '../../../Kontinente/modules/territory-directory/directory-browser.mjs?v=houses-20261229b';
import { isHistorical } from '../../../shared/world-directory/house-history.mjs';

const page = document.querySelector('[data-orte-static-template]');
const root = page?.querySelector('[data-orte-houses]');
if (root) {
  document.addEventListener('aleria:orte:data-ready', event => renderHouseGroups(event.detail?.data || window.ORT_DATA));
  if (window.ORT_DATA) renderHouseGroups(window.ORT_DATA);
}

// The place module adapts its own data; rendering and filtering have one owner.
function renderHouseGroups(data) {
  const state = directoryState(root);
  const groups = (Array.isArray(data?.houses) ? data.houses : []).filter(group => Array.isArray(group?.items) && group.items.some(Boolean));
  const sections = groups.map(group => ({
    title: String(group.title || 'Häuser'),
    variant: String(group.variant || ''),
    cards: group.items.filter(Boolean).map(house => ({
      ...house,
      id: house.familyId,
      href: houseHref(house),
      image: houseImage(house),
      featured: house.featured === true,
    })),
  }));
  const history = sections.filter(isHistorical);
  root.replaceChildren(...renderFamilySections(sections.filter(section => !isHistorical(section))));
  root.className = 'kingdom-family-card-view territory-directory';
  const row = root.closest('tr');
  if (row) row.hidden = groups.length === 0;
  const trail = data?.hierarchy || window.ORTE_CONFIG?.registryEntry?.hierarchy || [];
  const location = trail.at(-1);
  const includesDistrict = trail.at(-2)?.type === 'Bannkreis' && /stadt$/i.test(location?.type);
  mountDirectoryBrowser(root, { state, location: includesDistrict ? { ...location, type: 'Stadt und Bannkreis' } : location });
  // Former residents have a separate local record, outside the resident
  // count, filters and active feudal hierarchy.
  if (history.length) {
    const archive = document.createElement('details');
    archive.className = 'house-local-history';
    const summary = document.createElement('summary');
    summary.textContent = 'Ortsgeschichte · ' + (location?.name || 'Überlieferte Familien');
    archive.append(summary, ...renderFamilySections(history));
    root.append(archive);
  }
}

function houseHref(house) {
  if (house.href) return String(house.href);
  if (!house.familyId) return '';
  return `/Stammbäume/Stammbaum.html?family=${encodeURIComponent(house.familyId)}&mode=view`;
}

function houseImage(house) {
  const rank = String(house.rank || '');
  const isCommoner = /^bürgerlich(?:es Haus)?$/i.test(rank);
  const image = document.createElement('img');
  image.src = house.emblem || (isCommoner || !rank
    ? '/IconOrdner/Neutrale Wappen/Neutrales Bürgerwappen.png'
    : '/IconOrdner/Neutrale Wappen/Neutrales Adelswappen.png');
  image.alt = house.emblem ? `Wappen ${house.name || 'des Hauses'}`
    : `${isCommoner ? 'Bürgerwappen' : 'Schild'} als Platzhalter für ${house.name || 'die Familie'}`;
  image.loading = 'lazy';
  image.decoding = 'async';
  return image;
}
