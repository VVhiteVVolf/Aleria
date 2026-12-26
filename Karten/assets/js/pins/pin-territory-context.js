import { gwynthorPinRelations } from './gwynthor-pin-relations.mjs';
import { geographicKey } from '../../../../shared/world-directory/geographic-key.mjs';
import { territoryHref } from '../../../../Kontinente/modules/territory-page/territory-reference.mjs';
import { buildCenyrPlayRegionSections } from '../../../../AleriaAlmanach/modules/cenyr-play-regions/region-sections.mjs?v=20261210-bannkreis-heraldik';

const mapTypes = {
  kingdom: 'Königreich',
  county: 'Grafschaft',
  barony: 'Baronie',
  lordship: 'Herrschaft',
  region: 'Region',
  settlement: 'Ort',
  city: 'Stadt',
  local: 'Ort'
};
const territoryPrefix = /^(?:königreich|fürstentum|herzogtum|großherzogtum|jarltum|grafschaft|baronie|herrschaft|insel|region)\s+(?:(?:der|des)\s+)?/iu;
const officeLabels = new Set(['lehnsherr', 'lehensherr', 'herrscher', 'regierung', 'verwaltung', 'oberhaupt']);
const almanacUrl = 'https://karto.invalid/AleriaAlmanach/';
const almanacSections = buildCenyrPlayRegionSections().filter(section => section.icon);
const regionalHeraldry = indexRecords(almanacSections.filter(section => !section.path.some(label => label.startsWith('Bannkreis '))),
  section => identityKeys({ name: section.path.at(-1) }));
const districts = districtIndex(1);
const settlements = districtIndex(2);
const placeIndexes = new WeakMap();
const territoryIndexes = new WeakMap();
const unmapped = {};
const emptyRegistry = [];

function identityKeys(node = {}) {
  const { id, slug, name, title, aliases = [] } = node;
  return new Set([id, slug, name, title, ...aliases].flatMap(value => {
    const text = String(value || '');
    return [geographicKey(text), geographicKey(text.replace(territoryPrefix, ''))].filter(Boolean);
  }));
}

function matches(left, right) {
  const keys = identityKeys(right);
  return [...identityKeys(left)].some(key => keys.has(key));
}

function hierarchyOf(entry) {
  return Array.isArray(entry?.hierarchy) ? entry.hierarchy : [];
}

function inScope(entry, scope) {
  const hierarchy = hierarchyOf(entry);
  return !scope.length || scope.every(node => hierarchy.some(item => matches(node, item)));
}

function unique(items) {
  return items.length === 1 ? items[0] : null;
}

function indexRecords(records, keysFor) {
  const index = new Map();
  for (const record of records) {
    for (const key of keysFor(record)) {
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(record);
    }
  }
  return index;
}

function indexedMatches(index, node) {
  return [...new Set([...identityKeys(node)].flatMap(key => index.get(key) || []))];
}

function placeIndex(map, placeRegistry, definitions = emptyRegistry) {
  const mapKey = map || unmapped;
  const cached = placeIndexes.get(mapKey);
  if (cached?.placeRegistry === placeRegistry && cached?.definitions === definitions) return cached;
  const scope = hierarchyOf(map);
  const byId = new Map();
  for (const place of [...placeRegistry, ...definitions]) {
    if (place.status === 'template' || !inScope(place, scope)) continue;
    byId.set(place.id, place);
  }
  const administration = new Map();
  for (const place of byId.values()) {
    for (const node of hierarchyOf(place)) {
      if (node.administrationHref) administration.set(node.slug, node);
    }
  }
  const index = { placeRegistry, definitions, byId, byName: indexRecords(byId.values(), identityKeys),
    administration: indexRecords(administration.values(), identityKeys) };
  placeIndexes.set(mapKey, index);
  return index;
}

function placeFor(pin, map, placeRegistry, cenyrPlaces) {
  const explicit = pin.ortId || pin.placeId || pin.sourceRef?.placeId;
  const index = placeIndex(map, placeRegistry, cenyrPlaces?.definitions);
  const byId = index.byId.get(explicit || pin.id);
  if (byId || explicit || !hierarchyOf(map).length) return byId || null;
  return unique(indexedMatches(index.byName, { name: pin.title }));
}

function territoryIndex(registry) {
  if (!territoryIndexes.has(registry)) {
    const records = registry.filter(entry => entry.page);
    territoryIndexes.set(registry, indexRecords(records, entry => new Set([
      ...identityKeys(entry), ...identityKeys(hierarchyOf(entry).at(-1))
    ])));
  }
  return territoryIndexes.get(registry);
}

function territoryFor(node, scope, registry) {
  if (!node) return null;
  const realm = scope.slice(0, 1);
  const candidates = indexedMatches(territoryIndex(registry), node).filter(entry => inScope(entry, realm));
  if (candidates.length < 2) return candidates[0] || null;
  const parents = scope.filter(item => !matches(item, node));
  const scored = candidates.map(entry => ({
    entry, score: parents.filter(parent => hierarchyOf(entry).some(item => matches(parent, item))).length
  }));
  const score = Math.max(...scored.map(candidate => candidate.score));
  return unique(scored.filter(candidate => candidate.score === score))?.entry || null;
}

function pageHref(node, scope, registry) {
  const entry = territoryFor(node, scope, registry);
  return entry ? territoryHref(entry.id, [entry]) : '';
}

function sameTerritory(left, right, scope, registry) {
  if (matches(left, right)) return true;
  const entry = territoryFor(left, scope, registry);
  return Boolean(entry && entry === territoryFor(right, scope, registry));
}

function pathFits(labels, scope, registry) {
  return labels.every(name => scope.some(node => sameTerritory(node, { name }, scope, registry)));
}

function localArt(source) {
  if (!source) return '';
  const url = new URL(source, almanacUrl);
  return url.origin === 'https://karto.invalid' ? url.pathname : '';
}

function bannerFor(node, scope, registry) {
  const realm = scope[0];
  if (!realm || !matches(realm, { name: 'Cenyr' })) return '';
  const regionalEntry = territoryFor(node, scope, registry);
  const sections = [...new Set([node, regionalEntry].filter(Boolean).flatMap(entry => indexedMatches(regionalHeraldry, entry)))]
    .filter(({ path }) => pathFits(path.slice(0, -1), scope, registry));
  return localArt(unique(sections)?.icon);
}

function districtIndex(depth) {
  const prefix = 'Bannkreis ';
  return indexRecords(almanacSections.filter(section => section.path.at(-depth)?.startsWith(prefix)),
    section => [geographicKey(section.path.at(-depth).slice(prefix.length))]);
}

function districtArtFor(pin, place, hierarchy, registry) {
  if (!hierarchy.length || !matches(hierarchy[0], { name: 'Cenyr' })) return {};
  const placeArt = localArt(place?.images?.['icon-png']);
  const crestName = placeArt && decodeURIComponent(placeArt.split('/').at(-1)).replace(/\.[^.]+$/u, '');
  const names = [place?.name, pin.title, crestName].filter(Boolean).map(geographicKey);
  const scopedSection = (index, depth) => unique([...new Set(names.flatMap(name => index.get(name) || []))]
    .filter(section => pathFits(section.path.slice(0, -depth), hierarchy, registry)));
  const district = scopedSection(districts, 1);
  const settlement = scopedSection(settlements, 2);
  const crest = placeArt || localArt(settlement?.icon);
  const ownsCrest = /^\/(?:Stammb%C3%A4ume\/assets\/images\/regions\/|AleriaAlmanach\/assets\/cenyr-play-regions\/territory-icons\/)/i.test(crest);
  const linkedHouse = /Stammbaum\.html|Familien(?:%20| )H/i.test(pin.crestLink || '') || pin.coRulers?.length;
  const bannkreisBanner = district?.icon !== settlement?.icon ? localArt(district?.icon) : '';
  return {
    ...(!pin.crest?.trim() && !linkedHouse && ownsCrest ? { crest } : {}),
    ...(linkedHouse && district && settlement && ownsCrest ? { districtCrest: crest } : {}),
    ...(bannkreisBanner ? { bannkreisBanner } : {})
  };
}

function mapHref(node, scope, maps, applies = () => true) {
  const match = unique((maps?.byStatus?.('active') || []).filter(map => {
    const hierarchy = hierarchyOf(map);
    return applies(map) && matches(node, hierarchy.at(-1)) && inScope(map, scope);
  }));
  return match?.link ? '/Karten/' + match.link : '';
}

function isDistrictMap(map) {
  return map.type === 'region' && map.id.endsWith('-bannkreis');
}

function placeMaps(place, hierarchy, maps, selectedMap) {
  if (!place) return {};
  const district = hierarchy.findIndex(node => node.type === 'Bannkreis');
  const notSelected = map => map.id !== selectedMap?.id;
  return {
    placeMapHref: mapHref(hierarchy.at(-1), hierarchy, maps,
      map => notSelected(map) && ['local', 'city'].includes(map.type)),
    bannkreisMapHref: district < 0 ? '' : mapHref(hierarchy[district], hierarchy.slice(0, district + 1), maps,
      map => notSelected(map) && isDistrictMap(map))
  };
}

function navigationFor(hierarchy, place, map, registry, maps) {
  return Array.from(hierarchy, (node, index) => {
    const name = node.name || node.title;
    const type = node.type || (node.slug?.endsWith('-bannkreis') ? 'Bannkreis' : mapTypes[node.level]) || '';
    let href = '';
    if (index === hierarchy.length - 1 && place) {
      href = `/Orte/grossstadt.html?id=${encodeURIComponent(place.id)}`;
    } else if (map?.territoryHref && matches(node, hierarchyOf(map).at(-1))) {
      href = map.territoryHref;
    } else if (type !== 'Bannkreis') {
      href = pageHref(node, hierarchy.slice(0, index + 1), registry) || node.administrationHref || '';
    }
    if (!href && type === 'Bannkreis') href = mapHref(node, hierarchy.slice(0, index + 1), maps, isDistrictMap);
    return { type, name, href };
  });
}

function domainOf(place) {
  const domain = place?.domain;
  return domain && { name: domain.name, type: domain.type, href: domain.pageHref };
}

function territoryName(authority) {
  const name = authority?.name || authority?.title;
  return name?.split(/\s+[–—]\s+/u).at(-1);
}

function territoryScope(map, place, chain, placeRegistry, definitions, territoryRegistry) {
  const scope = hierarchyOf(map);
  if (place) return hierarchyOf(place);
  if (map?.type !== 'county' || !chain.length) return scope;

  const { administration } = placeIndex(map, placeRegistry, definitions);
  for (const authority of [...chain].reverse()) {
    const registered = territoryFor(authority, scope, territoryRegistry);
    const node = registered && inScope(registered, scope) ? hierarchyOf(registered).at(-1)
      : unique(indexedMatches(administration, { name: territoryName(authority) }));
    if (node && !scope.some(item => matches(item, node))) return [...scope, node];
  }
  return scope;
}

function regionalReference(authority, scope, registry, knownDomains = []) {
  const name = authority.name || authority.title;
  const geographicName = territoryName(authority);
  const reference = unique(scope.filter(node => node.administrationHref && matches(node, { name: geographicName })));
  const territory = territoryFor(authority, scope, registry);
  const domain = knownDomains.find(item => sameTerritory(item, authority, scope, registry));
  const image = bannerFor(authority, scope, registry) || localArt(reference?.heraldry || domain?.heraldry);
  return {
    name: reference?.name || hierarchyOf(territory).at(-1)?.name || domain?.name || name,
    href: authority.href || (territory && territoryHref(territory.id, [territory])) || reference?.administrationHref || domain?.pageHref || '',
    image
  };
}

function authorityFor(authority, chain, knownDomains, map, hierarchy, registry) {
  if (!authority) return null;
  const name = authority.name || authority.title;
  const type = authority.type || mapTypes[authority.level] || 'Herrschaft';
  const direct = regionalReference(authority, hierarchy, registry, knownDomains);
  const regional = direct.image ? direct : chain.slice(0, -1).reverse()
    .map(parent => regionalReference(parent, hierarchy, registry, knownDomains))
    .find(parent => parent.image);
  return {
    name,
    type,
    href: direct.href || (matches(authority, hierarchyOf(map).at(-1)) ? map.territoryHref || '' : ''),
    image: regional?.image || '',
    ...(regional && { regionName: regional.name, regionHref: regional.href })
  };
}

function relationRows(pin, chain, under, hierarchy, registry) {
  const dominion = chain.at(-1);
  const parent = chain.at(-2);
  const rows = [];
  function add(label, value, href = '') {
    const text = String(value || '').trim();
    const key = geographicKey(text);
    if (key && !/^(?:haus\s+)?(?:\.{2,}|…+)$/iu.test(text) && !rows.some(row => geographicKey(row.value) === key)) {
      rows.push({ label, value: text, href });
    }
  }
  for (const row of pin.table || []) {
    if (officeLabels.has(geographicKey(row.k))) add(row.k, row.v);
  }
  add('Herrschaftsträger', dominion?.ruler);
  if (parent) add('Übergeordnete Herrschaft', parent.name, parent.href || pageHref(parent, hierarchy, registry));
  if (!under || geographicKey(pin.region) !== geographicKey(under.name)) add('Region', pin.region);
  add('Haus', pin.house);
  add('Fraktion', pin.faction);
  return rows;
}

export function resolve(pin, {
  map = globalThis.window?.KARTO_SELECTED_MAP,
  runtime = globalThis.window?.KartoRuntime,
  placeRegistry = globalThis.window?.ORTE_REGISTRY || emptyRegistry,
  cenyrPlaces = globalThis.window?.ALERIA_CELTIGERNS_PLACES,
  territoryRegistry = globalThis.window?.KONTINENTE_REGISTRY || emptyRegistry,
  maps = globalThis.window?.KartoMapRegistry
} = {}) {
  if (!pin || pin.secret) return { hierarchy: [], under: null, affiliations: [] };
  const place = placeFor(pin, map, placeRegistry, cenyrPlaces);
  const dominion = runtime?.dominionForPin?.(pin);
  const chain = dominion ? runtime.dominionChain?.(dominion) || [dominion] : [];
  const authority = dominion || (!pin.dominionId && domainOf(place));
  const hierarchy = territoryScope(map, place, chain, placeRegistry, cenyrPlaces?.definitions, territoryRegistry);
  const authorityDomains = [place?.domain, cenyrPlaces?.find?.(dominion?.seat)?.domain].filter(Boolean);
  const under = authorityFor(authority, chain, authorityDomains, map, hierarchy, territoryRegistry);
  const district = gwynthorPinRelations(map, pin, chain);
  return {
    hierarchy: navigationFor(hierarchy, place, map, territoryRegistry, maps),
    under,
    affiliations: district?.affiliations ?? relationRows(pin, chain, under, hierarchy, territoryRegistry),
    ...(place ? { placeId: place.id, placeType: place.placeType } : {}),
    ...placeMaps(place, hierarchy, maps, map),
    ...districtArtFor(pin, place, hierarchy, territoryRegistry),
    ...(district && {
      districtTable: district.table,
      bannkreisBanner: localArt(district.banner),
      bannkreisName: district.name,
      regionalBannerName: hierarchyOf(map).at(-2)?.title
    })
  };
}

if (typeof window !== 'undefined') {
  window.KartoPinTerritoryContext = Object.freeze({ resolve });
  window.dispatchEvent(new Event('aleria:karto:territory-context-ready'));
}
