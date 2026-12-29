import { canonicalHouseCard, familyAtScope, geographicKey, reconcileHouseGroups, territoryFamilyScope } from './house-placement.mjs';
import { createPlaceResidents } from './place-residents.mjs';
import { isExtinct, isHistorical } from './house-history.mjs';

// Territory and settlement registers use different roots. Only the territory
// register supplies an administrative path below the county level.
const pathOf = entry => (entry.hierarchy || []).filter(part => !/^(Sammlung|Kontinent)$/i.test(part.type));
const pathKey = path => path.map(part => part.slug || geographicKey(part.name)).join('/');
const countyKey = (kingdom, county) => geographicKey(kingdom) + '/' + geographicKey(county);

function namesOf(part) {
  const name = part.name || '';
  if (!part.type || !name) return [name];
  const prefix = part.type + ' ';
  return [name, name.startsWith(prefix) ? name.slice(prefix.length) : prefix + name];
}

function countyKeys([kingdom, county]) {
  return namesOf(kingdom).flatMap(country => namesOf(county).map(name => countyKey(country, name)));
}

function append(index, key, value) {
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(value);
}

function indexPlacements(families) {
  const index = new Map();
  for (const family of families) for (const { profile, rank } of family.placements) {
    if (!profile.kingdom || !profile.county) continue;
    append(index, countyKey(profile.kingdom, profile.county), { ...family, profile, rank: rank ?? family.rank });
  }
  return index;
}

function indexBranches(territories) {
  const branches = new Map();
  for (const entry of territories) {
    if (entry.status === 'template' || !entry.content?.view) continue;
    const path = pathOf(entry);
    for (let depth = 2; depth < path.length; depth++) append(branches, pathKey(path.slice(0, depth)), entry);
  }
  for (const children of branches.values()) children.sort((a, b) => pathOf(a).length - pathOf(b).length);
  return branches;
}

function localRegisters(families, branches) {
  const local = new Map();
  return territory => {
    if (local.has(territory)) return local.get(territory);
    const path = pathOf(territory);
    const scope = territoryFamilyScope(territory);
    const residents = scope ? families.map(family => familyAtScope(family, scope)).filter(Boolean) : [];
    // An authored address in a subordinate register (for example a named
    // castle) takes precedence over an inferred card giving just the town.
    const children = branches.get(pathKey(path)) || [];
    const listed = new Set(children.flatMap(child => child.content.view.familySections || [])
      .flatMap(group => group.cards.map(card => card.id)));
    const additions = residents.filter(family => !listed.has(family.id));
    const groups = reconcileHouseGroups(territory.content?.view?.familySections || [], additions,
      { kind: 'territories', knownFamilies: families });
    const register = { name: path.at(-1)?.name, groups, residents };
    local.set(territory, register);
    return register;
  };
}

function indexSettlements(places, selectPlace) {
  const index = new Map();
  for (const place of places) {
    const path = pathOf(place);
    if (path.length < 3 || place.status === 'template' || /einrichtung|standort/i.test(path.at(-1).type)) continue;
    const { residents, misplacedIds, groups = place.content?.houses || [] } = selectPlace(place);
    const confirmed = new Set(residents.map(family => family.id));
    const sections = reconcileHouseGroups(groups, residents, { kind: 'territories', knownFamilies: residents, misplacedIds })
      .map(group => ({ title: group.title, variant: group.variant, cards: group.cards
        .filter(card => card.id ? confirmed.has(card.id) : card.seat)
        .map(({ familyId, emblem, ...card }) => ({ ...card, imageSrc: card.imageSrc || emblem || '' })) }));
    append(index, countyKey(path[0].name, path[1].name), { name: place.name, groups: sections, residents });
  }
  return index;
}

// Several northern clans have no registry ID. The same crest and seat on two
// levels identify a repeated card, whereas a shared name alone proves nothing.
function cardIdentity(card) {
  if (card.id) return card.id;
  if (!card.name || !(card.imageSrc || card.seat)) return null;
  return JSON.stringify([card.name, card.seat || '', card.imageSrc || '']);
}

function appendBranches(groups, branches, residents) {
  const seen = new Set(groups.flatMap(group => group.cards.map(cardIdentity)));
  const output = [...groups];
  for (const branch of branches) {
    for (const { title, cards, ...section } of branch.groups) {
      const additional = cards.filter(card => {
        const key = cardIdentity(card);
        if (key && seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (!additional.length) continue;
      output.push({ ...section, title: title.includes(branch.name) ? title : title + ' · ' + branch.name,
        cards: additional.map(card => ({ ...card, featured: false, featuredLabel: '' })) });
    }
  }
  // Some families have a documented county but no corresponding local page.
  const byArea = new Map();
  for (const family of residents) {
    if (!seen.has(family.id)) append(byArea, family.profile.barony || family.profile.county, canonicalHouseCard(family));
  }
  for (const [area, cards] of byArea) output.push({ title: 'Häuser und Clans · ' + area, cards });
  // An article about a former jurisdiction can have a historical ruler
  // and untitled periods on its subordinate sections (e.g. Faelaorn).
  const leaders = groups.filter(group => group.cards.some(card => card.featured));
  if (leaders.length && leaders.every(group => /^Historisch/i.test(group.title))) {
    return output.map(group => group.variant ? group : { ...group, variant: 'historical' });
  }
  const priority = group => isExtinct(group) ? 2 : isHistorical(group) ? 1 : 0;
  return output.sort((a, b) => priority(a) - priority(b));
}

export function createTerritoryResidents({ families, territories, places = [], selectPlace }) {
  const placements = indexPlacements(families);
  const branches = indexBranches(territories);
  const settlements = indexSettlements(places, selectPlace ?? createPlaceResidents({ families, territories, places }));
  const localRegister = localRegisters(families, branches);

  return territory => {
    const path = pathOf(territory);
    const own = localRegister(territory);
    const children = (branches.get(pathKey(path)) || []).map(localRegister);
    const residents = new Map(own.residents.map(family => [family.id, family]));
    if (path.length === 2 || path.length === 3) {
      const area = path.length === 3 ? namesOf(path[2]).map(geographicKey) : null;
      for (const key of countyKeys(path)) {
        if (!area) children.push(...(settlements.get(key) || []));
        for (const family of placements.get(key) || []) {
          if (area && !area.includes(geographicKey(family.profile.barony))) continue;
          if (!residents.has(family.id)) residents.set(family.id, family);
        }
      }
    }
    for (const child of children) for (const family of child.residents) {
      if (!residents.has(family.id)) residents.set(family.id, family);
    }
    const groups = appendBranches(own.groups, children, residents.values());
    // Authored sovereigns and historical cards are territorial evidence in
    // their own right. A different present-day seat must not erase them.
    return { groups, residents: [...residents.values()], misplacedIds: new Set() };
  };
}
