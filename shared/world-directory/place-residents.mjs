import gwynthorDistrict from '../../Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/data.json' with { type: 'json' };
import { canonicalHouseCard, familyAtPlace, geographicKey, namedKey } from './house-placement.mjs';
import { isExtinct, isHistorical } from './house-history.mjs';

// Only the mapped site's own name can corroborate an address. Its owners,
// suppliers, staff and customers are not evidence of residence.
const districtSites = new Map([['gwynthor', gwynthorDistrict.state.pins
  .filter(pin => !pin.secret && pin.title).map(pin => pin.title)]]);
const siteKey = value => geographicKey(String(value || '').replace(/^(?:Der|Die|Das)\s+/i, ''));
const namesOf = place => [place.name, place.id, ...(place.aliases || [])].filter(Boolean);
const partsOf = address => String(address || '').split(/\s*·\s*/).filter(Boolean);

function districtOf(place, places) {
  const names = new Set(namesOf(place).map(geographicKey));
  const district = new Set();
  for (const name of names) {
    district.add('bannkreis' + name);
    district.add(name + 'bannkreis');
    district.add(name + 'sbannkreis');
  }
  const sites = new Set((districtSites.get(place.id) || []).map(siteKey));
  const ancestors = (place.hierarchy || []).slice(0, -1).filter(part => part.type !== 'Bannkreis');
  for (const candidate of places) {
    if (candidate.id === place.id || candidate.status === 'template') continue;
    const trail = (candidate.hierarchy || []).slice(0, -1);
    const nearest = trail.findLast(part => part.type === 'Bannkreis');
    const inside = nearest ? district.has(geographicKey(nearest.name))
      : trail.some(part => part.type === place.hierarchy?.at(-1)?.type && names.has(geographicKey(part.name)));
    if (!inside || !ancestors.every(parent => trail.some(part => part.type === parent.type
      && geographicKey(part.name) === geographicKey(parent.name)))) continue;
    for (const name of namesOf(candidate)) sites.add(siteKey(name));
  }
  const contains = address => partsOf(address).some(part => names.has(geographicKey(part))
    || district.has(geographicKey(part)) || sites.has(siteKey(part)));
  return { names, contains };
}

// A local card may spell out both the town and the manor where the profile
// gives just the manor. Never make that address an alias for unrelated houses.
function residenceEvidence(territories, places) {
  const seats = new Map(), extinct = new Set();
  const sections = territories.flatMap(territory => territory.content?.view?.familySections || [])
    .concat(places.flatMap(place => place.content?.houses || []));
  for (const group of sections) {
    for (const card of group.cards || group.items || []) {
      const id = card.id || card.familyId;
      if (!id) continue;
      if (isExtinct(group)) extinct.add(id);
      if (isHistorical(group)) continue;
      const parts = partsOf(card.seat);
      if (parts.length < 2) continue;
      if (!seats.has(id)) seats.set(id, []);
      seats.get(id).push(parts);
    }
  }
  return { seats, extinct };
}

function localFamily(family, place, district, seats, uniqueNames) {
  const direct = familyAtPlace(family, place);
  if (direct) return direct;
  for (const placement of family.placements) {
    const { profile, folderPath } = placement;
    const addresses = [profile.seat, ...(profile.secondarySeats || []), folderPath?.at(-1)].filter(Boolean);
    const aliases = addresses.filter(address => district.contains(address)
      || seats?.some(parts => parts.some(district.contains) && parts.some(part => siteKey(part) === siteKey(address))));
    if (!aliases.length) continue;
    const local = familyAtPlace({ ...family, placements: [placement] }, { ...place, aliases });
    if (local) return local;
    // A named household abroad can be an explicit secondary seat. Require an
    // unambiguous town AND a specific address, never infer a foreign liege.
    const secondary = profile.secondarySeats?.find(address => {
      const [town, detail] = partsOf(address);
      return detail && district.names.has(geographicKey(town)) && uniqueNames.has(geographicKey(town));
    });
    if (secondary) return { ...family, rank: placement.rank ?? family.rank, profile: {
      ...profile, seat: secondary + ' (weiterer Sitz)', liegeHouseId: '', liegeHouseName: ''
    } };
  }
  return null;
}

function localRegister(place, district, local, knownIds, extinct) {
  const misplacedIds = new Set(knownIds);
  for (const family of local) misplacedIds.delete(family.id);
  const historical = new Set();
  const groups = (place.content?.houses || []).map(group => {
    const items = (group.items || []).filter(card => {
      const id = card.familyId || card.id;
      if (id && extinct.has(id) && !isHistorical(group)) return false;
      if (id && isHistorical(group)) {
        historical.add(id);
        if (district.contains(card.seat)) misplacedIds.delete(id);
      }
      if (id && knownIds.has(id)) return true;
      if (card.seat) return district.contains(card.seat);
      return /überliefert/i.test(group.title) || local.some(family => namedKey(family.name) === namedKey(card.name));
    });
    return { ...group, items };
  });
  // An extinct family can have a valid local seat without an authored town
  // section. Keep its historical record separate from the resident roster.
  const missing = local.filter(family => extinct.has(family.id) && !historical.has(family.id));
  if (missing.length) {
    let group = groups.find(isExtinct);
    if (!group) {
      group = { title: 'Ausgestorbene Häuser', variant: 'extinct', items: [] };
      groups.push(group);
    }
    group.items.push(...missing.map(canonicalHouseCard));
  }
  const residents = local.filter(family => !historical.has(family.id) && !extinct.has(family.id));
  return { residents, misplacedIds, groups };
}

export function createPlaceResidents({ families, places, territories = [] }) {
  const { seats, extinct } = residenceEvidence(territories, places);
  const knownIds = new Set(families.map(family => family.id));
  const uniqueNames = new Set(), ambiguous = new Set();
  for (const place of places) for (const key of new Set(namesOf(place).map(geographicKey))) {
    if (uniqueNames.has(key)) ambiguous.add(key);
    uniqueNames.add(key);
  }
  for (const key of ambiguous) uniqueNames.delete(key);
  const registers = new WeakMap();
  return place => {
    if (registers.has(place)) return registers.get(place);
    const district = districtOf(place, places);
    const local = families.map(family => localFamily(family, place, district, seats.get(family.id), uniqueNames)).filter(Boolean);
    const register = localRegister(place, district, local, knownIds, extinct);
    registers.set(place, register);
    return register;
  };
}
