import { element, detailList, directoryLink, entryHeading, houseCount } from './directory-elements.mjs?v=20261229';
import { houseRankLabel } from './house-rank.mjs?v=panels-20260911a';
import { createHouseLineage } from './house-lineage.mjs';

// Resolve across local sections only. A reference never imports a house into a place.
export function renderFamilySections(sections, options = {}) {
  const lineage = createHouseLineage(sections);
  return sections.map(section => renderFamilySection(section, { ...options, branches: lineage(section) }));
}

// Receives normalized cards from either saved legacy tables or structured data.
// Link resolution stays with the calling application; no registry or global state here.
export function renderFamilySection(section, { resolveHref = card => card.href, branches } = {}) {
  const block = element('section', 'kingdom-family-section territory-directory');
  block.dataset.directorySection = section.title || 'Häuser';
  if (section.variant) block.dataset.familyVariant = section.variant;
  const header = element('header', 'directory-section-header');
  header.append(element('h3', '', section.title || 'Häuser'));
  header.append(element('span', 'kingdom-family-count', houseCount(section.title, section.cards.length)));
  block.append(header);
  const featured = section.cards.filter(card => card.featured);
  const groups = branches || [{ ancestors: [], cards: section.cards.filter(card => !card.featured) }];
  if (featured.length) {
    const top = element('div', 'kingdom-family-featured');
    for (const card of featured) top.append(renderFamilyCard(card, resolveHref(card)));
    block.append(top);
  }
  for (const { ancestors, cards } of groups) {
    if (!cards.length) continue;
    const grid = element('div', 'kingdom-family-grid');
    if (ancestors.length || groups.length > 1) grid.append(renderLineage(ancestors));
    for (const card of cards) grid.append(renderFamilyCard(card, resolveHref(card)));
    block.append(grid);
  }
  return block;
}

function renderLineage(ancestors) {
  const path = element('div', 'house-lineage');
  if (!ancestors.length) {
    path.append(element('span', 'house-lineage-label', 'Weitere Familien'));
    return path;
  }
  path.append(element('span', 'house-lineage-label', 'Lehnsfolge'));
  const chain = element('ol', 'house-lineage-chain');
  for (const card of ancestors) {
    const item = element('li');
    if (card.image?.matches('img')) {
      const crest = element('img');
      crest.alt = '';
      crest.loading = 'lazy';
      crest.src = card.image.src;
      item.append(crest);
    }
    item.append(element('span', '', card.name));
    chain.append(item);
  }
  path.append(chain);
  return path;
}

function renderFamilyCard(card, href) {
  const node = element('article', `kingdom-family-card${card.featured ? ' is-family-featured' : ''}${href ? ' is-linked' : ''}`);
  node.dataset.directoryEntry = '';
  if (card.id) node.dataset.houseId = card.id;
  const crest = element('div', 'kingdom-family-crest');
  const hasImage = card.image && !card.image.classList.contains('kingdom-card-image-placeholder');
  const media = hasImage ? card.image : element('span', 'kingdom-family-crest-placeholder', 'Wappen folgt');
  if (href) {
    const link = directoryLink(href, '', '');
    // The visible name provides the keyboard/screen-reader link to the same page.
    link.tabIndex = -1;
    link.setAttribute('aria-hidden', 'true');
    link.append(media);
    crest.append(link);
  } else crest.append(media);
  const copy = element('div', 'directory-entry-copy');
  if (card.featured) copy.append(element('span', 'kingdom-family-status', card.featuredLabel || 'Herrschendes Haus'));
  copy.append(entryHeading('kingdom-family-name', card.name || 'Unbenanntes Haus', href, 'kingdom-family-name-link'));
  const details = [
    { label: 'Sitz', value: card.seat, className: 'kingdom-family-meta-item kingdom-family-meta-seat' },
    { label: 'Lehnsherr', value: card.liege, className: 'kingdom-family-meta-item kingdom-family-meta-liege' },
    { label: 'Rang', value: houseRankLabel(card.rank), className: 'kingdom-family-meta-item kingdom-family-meta-rank' },
  ].filter(entry => entry.value);
  if (details.length) copy.append(detailList('kingdom-family-meta', details));
  else copy.append(element('span', 'directory-entry-note', 'Angaben folgen'));
  node.append(crest, copy);
  return node;
}
