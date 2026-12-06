import { geographicKey } from '../../../shared/world-directory/geographic-key.mjs';
import { resolveCanonicalFamilyId } from '../../../Stammbäume/assets/js/modules/family-registry/family-id-aliases.js';
import { GWYNTHOR_FLEISCHSAMMLER_FAMILIES } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/family-records.js';

const nameKey = name => geographicKey((name || '').replace(/^(?:Haus|Familie|Clan|Sept)\s+/iu, ''));
const protectedIds = new Set(GWYNTHOR_FLEISCHSAMMLER_FAMILIES.map(family => family.document.id));

function uniqueNames(families) {
  const names = new Map();
  for (const { id, name } of families) {
    const shortName = name.replace(/\s+O['’].*$/iu, '');
    for (const key of new Set([nameKey(name), nameKey(shortName)])) {
      names.set(key, names.has(key) ? null : id);
    }
  }
  return names;
}

export function buildHouseSubordinationCatalog({ families, territories, places, counties, registry }) {
  const countyIds = new Map(counties.flatMap(({ id, name }) => [[geographicKey(name), id], [geographicKey(id), id]]));
  const publicFamilies = families.filter(({ id, profile }) => !protectedIds.has(id) && geographicKey(profile.kingdom) === 'cenyr');
  const ids = new Map(publicFamilies.flatMap(family => [family.id, ...family.aliases].map(id => [id, family.id])));
  const names = uniqueNames(publicFamilies);
  const familyId = id => ids.get(id) || ids.get(resolveCanonicalFamilyId(id));
  const cardsByFamily = new Map();
  for (const page of [...territories, ...places]) {
    if (!page.hierarchy.some(level => level.slug === 'cenyr')) continue;
    for (const group of page.content?.view?.familySections || page.content?.houses || []) {
      for (const card of group.cards || group.items || []) {
        const reference = card.id || card.familyId;
        const id = reference ? familyId(reference) : names.get(nameKey(card.name));
        if (!id) continue;
        if (!cardsByFamily.has(id)) cardsByFamily.set(id, []);
        cardsByFamily.get(id).push({ historical: group.variant === 'extinct', liegeId: names.get(nameKey(card.liege)) });
      }
    }
  }

  const result = [];
  for (const { id, name, profile, placements } of publicFamilies) {
    const countyId = countyIds.get(geographicKey(profile.county));
    const cards = cardsByFamily.get(id) || [];
    const current = cards.filter(card => !card.historical);
    const historicallyListed = cards.length && !current.length;
    const historicalPath = placements[0]?.folderPath.some(part => /ausgestorb|erlosche/iu.test(part));
    if (!countyId || historicallyListed || historicalPath) continue;
    const cardLieges = new Set(current.map(card => card.liegeId).filter(Boolean));
    const recordedLiege = familyId(profile.liegeHouseId) || names.get(nameKey(profile.liegeHouseName));
    const liegeId = recordedLiege || (cardLieges.size === 1 ? cardLieges.values().next().value : undefined);
    result.push({ id, name, countyId, ...(liegeId && liegeId !== id ? { liegeId } : {}) });
  }

  // Melyn has a public family tree and is available for this planning exercise.
  // Its civic residence in Gwynthor does not establish a current feudal tie.
  const melyn = registry.get('haus-melyn');
  if (melyn && melyn.listing !== 'linked-only' && !result.some(house => house.id === melyn.id)) {
    const countyId = countyIds.get(geographicKey(melyn.houseProfile.county));
    if (countyId) result.push({ id: melyn.id, name: melyn.title, countyId });
  }

  const selectable = new Set(result.map(house => house.id));
  return result.map(({ liegeId, ...house }) => selectable.has(liegeId) ? { ...house, liegeId } : house)
    .sort((a, b) => a.name.localeCompare(b.name, 'de') || a.id.localeCompare(b.id));
}
