import { element, directoryLink, entryHeading } from './directory-elements.mjs?v=20261229';
import { settlementModel } from './settlement-model.mjs';
import { renderSettlementTree, rulerSeal, seal } from './settlement-tree.mjs';
import { isUnassignedGroup } from './settlement-kind.mjs';
export { renderSubterritories } from './settlement-tree.mjs';

export function renderSettlementRegister(domains, context) {
  const model = settlementModel(domains, context);
  const register = element('div', 'settlement-register');
  if (model.landmarks.length) register.append(renderSection('poi', 'Wegmarken und Fundorte', model.landmarks));
  if (model.areas.length > 1) register.append(renderSettlementTree(model));
  for (const area of model.areas) {
    if (area.settlements.length) register.append(renderSection('domain', area.title, area.settlements, area));
  }
  if (model.sites.length) register.append(renderSection('site', 'Tavernen und Einzelorte', model.sites));
  return register;
}

function renderSection(kind, title, places, area) {
  const section = element('section', 'kingdom-domain-card territory-directory');
  section.dataset.kind = kind;
  section.dataset.directorySection = title;
  if (area) section.dataset.domain = area.id;
  const header = element(kind === 'poi' ? 'summary' : 'header', 'kingdom-domain-header');
  if (area) renderTitle(header, area);
  else header.append(element('h3', 'settlement-category', title));
  header.append(element('span', 'directory-place-count'));
  const grid = element('div', 'settlement-places');
  const groups = Map.groupBy(places, place => kind === 'domain' ? groupHeading(place) : '');
  for (const [group, items] of groups) {
    if (group) grid.append(element('h4', 'kingdom-place-separator', group));
    for (const place of items) grid.append(renderPlaceCard(place));
  }
  if (kind === 'poi') {
    const details = element('details', 'settlement-landmarks');
    details.open = true;
    details.append(header, grid);
    section.append(details);
  } else section.append(header, grid);
  return section;
}

function groupHeading({ group, type, registeredType }) {
  if (!group || group === type || group === registeredType) return '';
  return /^(?:Orte|Siedlungen(?: und |\/)Orte|Direkte gräfliche Orte)$/i.test(group) ? '' : group;
}

function territoryLabel(area) {
  const { ruler, title, path } = area;
  const line = path.length ? path.map(item => item.ruler.house || item.title) : [ruler.parentHouse];
  const route = [...new Set(line.filter(value => value && value !== ruler.house))].join(' › ');
  if (area.internal) return route ? 'In der Eigendomäne von ' + route : 'In der Eigendomäne';
  if (area.own) return ruler.house ? 'Eigendomäne von ' + ruler.house : 'Eigendomäne';
  const jurisdiction = route && 'Unter ' + route;
  if (ruler.rank !== 'Ritterfürst') return jurisdiction;
  const territory = ruler.name && !title.includes(ruler.name) ? ruler.name : 'Eigenes Gebiet';
  return [territory, jurisdiction].filter(Boolean).join(' · ');
}

function renderTitle(header, area) {
  const { ruler, title, center } = area;
  if (area.crest) {
    const crest = element('div', 'kingdom-domain-crest');
    crest.append(area.crest);
    header.append(crest);
  }
  const copy = element('div', 'kingdom-domain-title');
  const label = territoryLabel(area);
  if (label) copy.append(element('span', 'settlement-rank', label));
  const heading = element('h3');
  if (area.href) heading.append(directoryLink(area.href, '', title));
  else heading.textContent = title;
  copy.append(heading);
  if (center && !area.settlements.some(place => place.name === center)) {
    const seat = element('span', 'settlement-location', 'Zentrum · ');
    seat.append(area.centerHref ? directoryLink(area.centerHref, '', center) : center);
    copy.append(seat);
  }
  header.append(copy);
  if (ruler.house) {
    const holder = ruler.houseHref && !ruler.coRulers?.length
      ? directoryLink(ruler.houseHref, 'settlement-holder', '') : element('span', 'settlement-holder');
    const text = element('span');
    text.append(element('span', 'settlement-rank', ruler.rank), element('strong', '', ruler.house));
    holder.append(rulerSeal(ruler), text);
    header.append(holder);
  }
}

function roleRow(role, compact = false) {
  const row = element('div', 'place-authority' + (compact ? ' is-seal' : ''));
  const icon = seal(role.crest);
  const name = element('span');
  if (role.label) name.append(element('small', '', role.label));
  name.append(element('span', '', role.name));
  if (role.person) name.append(element('small', '', role.person));
  const content = role.href ? directoryLink(role.href, '', '') : element('span');
  content.append(icon, name);
  row.append(content);
  if (compact) row.title = role.name;
  return row;
}

function jointAuthority(ruler) {
  const href = ruler.familyId ? '/Stammbäume/Stammbaum.html?family=' + encodeURIComponent(ruler.familyId) + '&mode=view' : '';
  const row = roleRow({ crest: ruler.crest, href, name: ruler.house });
  row.classList.add('directory-co-ruler');
  if (ruler.banner) {
    const link = ruler.href || href ? directoryLink(ruler.href || href, '', '') : element('span');
    link.append(seal(ruler.banner, 'Banner ' + ruler.house));
    row.append(link);
  }
  return row;
}

function searchText(place) {
  const area = place.area;
  if (!area) return place.registeredType || '';
  return [place.group, place.registeredType, ...[...area.path, area].flatMap(item =>
    [item.title, item.ruler.rank, item.ruler.name, item.ruler.house, item.center, item.own && 'Eigendomäne'])].filter(Boolean).join(' ');
}

function renderPlaceCard(place) {
  const card = element('article', 'kingdom-place-card' + (place.href ? ' is-linked' : ''));
  card.dataset.directoryEntry = '';
  card.dataset.directorySearch = searchText(place);
  if (place.area) {
    card.dataset.domain = place.area.id;
    card.dataset.domainTitle = place.area.title;
  }
  const icon = element('div', 'kingdom-place-icon-frame');
  icon.append(place.image || seal(place.iconSrc, place.iconAlt || ''));
  const copy = element('div', 'directory-entry-copy');
  copy.append(entryHeading('kingdom-place-name', place.name || 'Unbenannter Ort', place.href, 'kingdom-place-card-link'));
  const type = place.registeredType || place.type;
  if (type && !isUnassignedGroup(type) && type !== 'Siedlung/Ort' && !place.offices?.some(role => role.name === type)) {
    copy.append(element('span', 'settlement-location', type));
  }
  if (place.kind !== 'poi' && place.localTerritory) {
    copy.append(directoryLink(place.localTerritory.href, 'directory-detail-link settlement-location', place.localTerritory.title));
  }
  card.append(icon, copy);
  if (place.kind !== 'poi') {
    const badges = element('div', 'settlement-roles');
    for (const ruler of place.coRulers || []) badges.append(jointAuthority(ruler));
    for (const role of place.authorities) {
      const compact = place.kind === 'settlement' && role.inherited;
      if (compact && !role.crest && !role.href) continue;
      (compact ? card : badges).append(roleRow(role, compact));
    }
    if (!badges.childElementCount && place.kind === 'site') badges.append(roleRow({ name: 'Zugehörigkeit offen' }));
    if (badges.childElementCount) card.append(badges);
  }
  if (place.description) {
    const details = element('details', 'directory-place-description');
    details.append(element('summary', '', 'Beschreibung'), element('p', '', place.description));
    card.append(details);
  }
  return card;
}
