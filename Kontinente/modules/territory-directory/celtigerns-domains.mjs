import { geographicKey } from '../../../shared/world-directory/geographic-key.mjs';
import { celtigernsAuthority } from './celtigerns-authority.mjs';

// The old county table lacks the territory ids used by the map-backed registers.
// A seat in Gwynthor is not a land grant. Use the actual territorial divisions.
const county = 'grafschaft-celtigerns-wacht';
const island = 'insel-camruisge';
const territories = [
  [county, 'Celtigerns Wacht', 'Graf', 'Draig'],
  ['baronie-arthus-streben', 'Arthus Streben', 'Baron', 'Gwefrydd'],
  ['baronie-gwendolyns-ufer', 'Gwendolyns Ufer', 'Baron', 'Gwyvern'],
  ['herrschaft-rhonwens-traenen', 'Rhonwens Tränen', 'Ritterfürst', 'Arwydd'],
  ['herrschaft-gafyr', 'Herrschaft der Gafyr', 'Ritterfürst', 'Gafyr', true],
  ['herrschaft-saethwyr', 'Herrschaft der Saethwyr', 'Ritterfürst', 'Saethwyr', true],
  ['herrschaft-wyrm', 'Herrschaft der Wyrm', 'Ritterfürst', 'Wyrm', true],
  [island, 'Camruisge', 'Dyarchie'],
].map(([id, name, rank, house, internal]) => ({
  id, name, rank, internal, parentId: id === county ? '' : county, parentHouse: id === county ? '' : 'Haus Draig',
  house: house ? 'Haus ' + house : '', familyId: house ? 'haus-' + house.toLowerCase() : '',
}));
const byName = name => territories.find(entry => geographicKey(entry.name) === geographicKey(name));
const byId = id => territories.find(entry => entry.id === id);

// A page for the island covers both halves. Only Aberllan is in the county.
function islandDomain(isCounty) {
  if (isCounty) return { ...byId(island), rank: 'Lehenswart', name: 'Aberllan',
    house: 'Haus Garrael', familyId: 'haus-garrael', internal: true };
  return { ...byId(island), house: 'Celtigerns Wacht und Tír na Sleagh', parentId: '', parentHouse: '' };
}

function legacyRuler(domain, pageId, catalog) {
  const local = pageId === county
    ? byName(catalog?.find(domain.center)?.domain.name) || byName(domain.title)
    : byId(pageId);
  if (local?.id === island) return islandDomain(pageId === county);
  return local;
}

const pins = {
  'Burg': 'Kleine Burg', 'Großstadt': 'Stadt', 'Turmsitz': 'Turm', 'Turmsiedlung': 'Turm',
  'Siedlung': 'Bauernsiedlung', 'Wrack': 'SchiffswrackPin', 'Rhosmeres Rösser': 'Gestüt',
  'Orden': 'Heiligtum', 'Turnierfeld': 'Turnierplatz',
};

function supplement(entry) {
  const pin = pins[entry.placeType] || entry.placeType;
  return { name: entry.name, type: entry.placeType, iconSrc: '/IconOrdner/Welt%20Pins/' + pin + '.png' };
}

function withRecord(place, entry, catalog) {
  if (!entry) return place;
  return { ...place, id: entry.id, registeredType: entry.placeType,
    href: catalog.hrefFor(entry.id) || place.href,
    hasBannkreis: entry.hierarchy?.at(-2)?.type === 'Bannkreis' };
}

// The historic county table lists four territories only by their centre.
// Complete them from the public local register, retaining pins and edit references.
function populateCounty(domains, catalog) {
  const index = new Map(domains.map(domain => [domain.territoryId, domain]));
  const seen = new Set();
  const original = domains.flatMap(domain => domain.places.map(place => ({ domain, place })));
  for (const domain of domains) domain.places = [];
  for (const { domain, place } of original) {
    const entry = catalog.find(place.id || place.name);
    const target = index.get(byName(entry?.domain.name)?.id) || domain;
    target.places.push(place);
    if (entry) seen.add(entry.id);
  }
  for (const entry of catalog.definitions) {
    const target = index.get(byName(entry.domain.name)?.id);
    if (!target || seen.has(entry.id) || entry.id === 'oilean') continue;
    const place = supplement(entry);
    if (entry.name === target.center) {
      place.image = target.centerImage;
      target.places.unshift(withRecord(place, entry, catalog));
    } else target.places.push(withRecord(place, entry, catalog));
  }
}

export function prepareCeltigernsDomains(domains, { pageId, catalog }) {
  if (!byId(pageId)) return domains;
  const local = domains.map(domain => {
    const ruler = legacyRuler(domain, pageId, catalog);
    return { ...domain, ruler, territoryId: ruler?.id,
      href: domain.href || (pageId === county && ruler?.id !== county && catalog?.find(domain.center)?.parentHref),
      centerHref: domain.centerHref || catalog?.hrefFor(domain.center),
      places: domain.places.map(place => withRecord({ ...place }, catalog?.find(place.name), catalog)) };
  });
  if (pageId === county && catalog) populateCounty(local, catalog);
  for (const domain of local) {
    for (const place of domain.places) {
      place.offices = celtigernsAuthority(pageId, domain, place);
      if (pageId === island && /^(Nördliche|Südliche) Orte$/u.test(place.group)) {
        const north = place.group.startsWith('Nördliche');
        place.house = north ? 'Celtigerns Wacht' : 'Tír na Sleagh';
      }
    }
  }
  return local;
}
