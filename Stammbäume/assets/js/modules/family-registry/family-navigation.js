import { resolveCanonicalFamilyId, RETIRED_FAMILY_IDS } from './family-id-aliases.js';

function createFamilyLinkResolver({ findById, findByHouse }) {
  return ({ familyId = '', houseId = '', currentFamily = null }) => {
    if (familyId) return findById(familyId);
    if (!houseId) return '';
    if (houseId === currentFamily?.lineage?.houseId) return findById(currentFamily.document.id);
    const targetId = findByHouse(houseId) || String(houseId).replace(/^house-/, 'haus-');
    return findById(targetId);
  };
}

export function createLocalFamilyLinkResolver(source) {
  return createFamilyLinkResolver({
    findById: familyId => source?.loadById(familyId)?.id || '',
    findByHouse: houseId => source?.listRecords().find(record => record.family?.lineage?.houseId === houseId)?.id
  });
}

export function buildProjectFamilyNavigationIndex(records, listedRecords) {
  const primaryHouses = new Map();
  for (const record of listedRecords) {
    const houseId = record.family?.lineage?.houseId;
    if (houseId && !primaryHouses.has(houseId)) primaryHouses.set(houseId, record.id);
  }
  return { familyIds: records.map(record => record.id), primaryHouses: [...primaryHouses] };
}

export function createIndexedFamilyLinkResolver({ familyIds, primaryHouses }) {
  const families = new Set(familyIds);
  const houses = new Map(primaryHouses);
  return createFamilyLinkResolver({
    findById(familyId) {
      const id = resolveCanonicalFamilyId(familyId);
      return families.has(id) && !RETIRED_FAMILY_IDS.includes(id) ? id : '';
    },
    findByHouse: houseId => houses.get(houseId)
  });
}
