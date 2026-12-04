import { createIndexedFamilyLinkResolver } from './family-navigation.js';

export const PROJECT_FAMILY_PAYLOAD_PATH = 'assets/data/project-families/v1';
export const PROJECT_FAMILY_NAVIGATION_ID = 'navigation';

async function loadPayload(file, fetchRef) {
  const response = await fetchRef(`${PROJECT_FAMILY_PAYLOAD_PATH}/${file}`);
  return response.ok ? response.json() : null;
}

/**
 * Optional, build-generated projection of the project registry. Development
 * servers and older packages can still load the original registry modules.
 */
export async function loadProjectFamilyPayload(familyId, fetchRef = globalThis.fetch?.bind(globalThis)) {
  if (!fetchRef || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(familyId)) return null;
  try {
    const [record, houseEntries] = await Promise.all([
      loadPayload(`${familyId}.json`, fetchRef),
      loadPayload('houses.json', fetchRef)
    ]);
    if (record?.id !== familyId || record.family?.document?.id !== familyId
      || !Array.isArray(record.family.persons) || !Array.isArray(houseEntries)) return null;
    const houseIndex = new Map(houseEntries);
    return { family: record.family, resolveHouse: houseId => houseIndex.get(houseId) || null };
  } catch {
    return null;
  }
}

export function createProjectFamilyLinkResolver(loadFallback, fetchRef = globalThis.fetch?.bind(globalThis)) {
  async function loadResolver() {
    try {
      const index = fetchRef && await loadPayload(`${PROJECT_FAMILY_NAVIGATION_ID}.json`, fetchRef);
      if (Array.isArray(index?.familyIds) && Array.isArray(index.primaryHouses)) {
        return createIndexedFamilyLinkResolver(index);
      }
    } catch {
      // Older packages or missing index files can still use the local registry.
    }
    return loadFallback();
  }

  let pending;
  return async link => {
    pending ||= loadResolver().catch(error => {
      pending = null;
      throw error;
    });
    const resolveLink = await pending;
    return resolveLink(link);
  };
}
