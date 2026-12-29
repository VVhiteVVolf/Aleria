import { classifySettlementPlace, isUnassignedGroup } from './settlement-kind.mjs';
import { prepareCeltigernsDomains } from './celtigerns-domains.mjs';

// Administrative titles describe the territory. Do not rank a clan by the
// title of an unrelated family living in the same town.
const ranks = new Map([
  ['Kaiser', /^(?:Kaiser|Imperium)/], ['König', /^König/],
  ['Herzog', /^Herzog/], ['Fürst', /^Fürst/], ['Graf', /^(?:Graf|Gräf)/],
  ['Baron', /^Baron/], ['Ritterfürst', /^Ritterfürst/],
]);
const precedence = [...ranks.keys()];
const localOffice = /^(?:Ritterhaus|Ritterherr|Bürger|Septs?\b|Lehenswart)/i;

function rankOf(ruler, family) {
  if (ruler.rank) return ruler.rank;
  if (ruler.type === 'Ritterhaus' && /^Ritterherr/.test(family?.rank)) return 'Ritterherr';
  if (ruler.type === 'Grafschaft' && /^König/.test(family?.rank)) return 'König';
  for (const value of [ruler.type, family?.rank]) {
    for (const [title, pattern] of ranks) if (pattern.test(value)) return title;
    if (value && value !== 'Herrschaft') return value;
  }
  return ruler.type || '';
}

function familyIndex(sections) {
  return new Map((sections || []).flatMap(section => section.cards || [])
    .filter(card => card.id).map(card => [card.id, card]));
}

function enrichRuler(ruler, families) {
  const family = families.get(ruler.familyId);
  return { ...ruler, rank: rankOf(ruler, family), crest: ruler.crest || family?.imageSrc,
    houseHref: ruler.houseHref || family?.href };
}

function areaFor(domain, families, index) {
  const ruler = enrichRuler(domain.ruler || {}, families);
  const id = domain.territoryId || ruler.id || 'domain-' + index;
  return { ...domain, id, ruler, title: domain.title || ruler.name || 'Gebiet',
    settlements: [], sites: [] };
}

function sameHouse(a, b) {
  if (a.familyId && b.familyId) return a.familyId === b.familyId;
  return Boolean(a.house && a.house === b.house);
}

function isOwnDomain(area, root) {
  return root && area !== root && area.ruler.parentId === root.id
    && sameHouse(area.ruler, root.ruler) && /^(Gräf|Fürstlich|Herzoglich|Königlich|Kaiserlich)/.test(area.ruler.type);
}

function ancestors(area) {
  const path = [];
  for (let parent = area.parent; parent && parent !== area && !path.includes(parent); parent = parent.parent) {
    path.unshift(parent);
  }
  return path;
}

function connectAreas(areas, index, root) {
  for (const area of areas) {
    const parent = index.get(area.ruler.parentId);
    area.parent = parent !== area ? parent : null;
    area.own = isOwnDomain(area, root) || (area === root && (/^Gr[äa]f|Domäne/.test(area.ruler.type) || area.ruler.rank === 'Graf'));
    const ungranted = !area.ruler.house && isUnassignedGroup(area.title);
    area.local = Boolean(area.parent && (localOffice.test(area.ruler.rank) || ungranted));
  }
  for (const area of index.values()) {
    area.path = ancestors(area).filter(item => !item.local);
    const parent = area.path.at(-1);
    if (parent && area.local && !area.ruler.house) parent.own = true;
    const parentDomain = parent ? parent.own && parent !== root : /^Gräfische Baronie/.test(area.ruler.parentType);
    const seat = parent?.center || area.ruler.parentSeat;
    area.internal = Boolean(area.ruler.internal || (parentDomain && area.ruler.rank === 'Ritterfürst' && seat && area.center === seat));
  }
}

function order(area) {
  if (area.own) return -1;
  const rank = precedence.indexOf(area.ruler.rank === 'Fürst' ? 'Herzog' : area.ruler.rank);
  return rank === -1 ? precedence.length : rank;
}

// If a subordinate register is folded into its lord's domain the local house
// still appears on each of its places. Shared rule always retains both parties.
function authorities(place, area, target, families) {
  const offices = (place.offices || []).map(role => {
    const family = families.get(role.familyId);
    return { ...role, href: role.href || family?.href, crest: role.crest || family?.imageSrc };
  });
  if (place.coRulers?.length) return offices;
  const ruler = target.ruler;
  const local = area.local && area.ruler.house && !isUnassignedGroup(area.ruler.house) ? area.ruler : null;
  const name = place.house || local?.house;
  if (name && name !== ruler.house && !isUnassignedGroup(name) && !offices.some(role => role.name === name)) {
    offices.unshift({ name, href: place.houseHref || local?.houseHref, crest: place.houseCrest || local?.crest,
      label: local?.rank || 'Vor Ort' });
  }
  if (ruler.house && !offices.some(role => role.name === ruler.house)) {
    const same = place.house === ruler.house;
    offices.unshift({ name: ruler.house, href: (same && place.houseHref) || ruler.houseHref,
      crest: (same && place.houseCrest) || ruler.crest, label: 'Gebiet', inherited: true });
  }
  return offices;
}

function distribute(area, target, families, landmarks) {
  const { id, title, ruler, center, path, own } = target;
  const location = { id, title, ruler, center, path, own };
  let places = area.places || [];
  if (!places.length && area.center) {
    places = [{ name: area.center, type: 'Zentrum', href: area.centerHref, image: area.centerImage }];
  }
  for (const place of places) {
    const kind = classifySettlementPlace(place, place.group);
    if (kind === 'poi') {
      landmarks.push({ ...place, kind });
      continue;
    }
    const group = isUnassignedGroup(place.group) ? '' : place.group;
    const entry = { ...place, group, kind, area: location, authorities: authorities(place, area, target, families) };
    if (area.local && area.href && area.href !== target.href) {
      entry.localTerritory = { title: area.title, href: area.href };
    }
    (kind === 'site' ? target.sites : target.settlements).push(entry);
  }
}

function landmarkKind(place) {
  const type = place.registeredType || place.type || '';
  return /ruine/i.test(type) ? 'Ruine' : /wrack/i.test(type) ? 'Wrack' : type;
}

export function settlementModel(input, context = {}) {
  const families = familyIndex(context.familySections);
  const areas = prepareCeltigernsDomains(input, context).map((domain, i) => areaFor(domain, families, i));
  const index = new Map(areas.map(area => [area.id, area]));
  const page = context.ruler;
  const root = index.get(context.pageId) || (page && areaFor({ ruler: page }, families));
  if (root) index.set(root.id, root);
  connectAreas(areas, index, root);
  const landmarks = [];
  for (const area of areas) {
    const target = area.local ? area.path.at(-1) || area : area;
    distribute(area, target, families, landmarks);
  }
  const visible = [...index.values()].filter(area => area.settlements.length || area.sites.length);
  const ordered = visible.sort((a, b) => order(a) - order(b));
  // Keep the original order within a kind, across territorial borders.
  const byKind = Map.groupBy(landmarks, landmarkKind);
  return { root, areas: ordered, landmarks: [...byKind.values()].flat(), sites: ordered.flatMap(area => area.sites) };
}
