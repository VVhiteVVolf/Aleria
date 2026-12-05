import { loadSavedFamilyRecords } from '../../services/family-persistence.js';
import { PROJECT_FAMILY_PAYLOAD_PATH } from './project-family-payload.js';

export const PROJECT_FAMILY_LISTING_ID = 'listing';
export const PROJECT_FAMILY_LANDING_ID = 'landing';
export const PROJECT_FAMILY_LANDING_FACTS_PREFIX = 'landing-facts-';

const validators = {
  [PROJECT_FAMILY_LISTING_ID]: catalog => Array.isArray(catalog?.records) && Array.isArray(catalog.folderDefinitions),
  [PROJECT_FAMILY_LANDING_ID]: catalog => Array.isArray(catalog?.houses)
    && Number.isSafeInteger(catalog.factFiles) && catalog.factFiles >= 0 && Array.isArray(catalog.biographies)
};

async function loadCatalog(id, fetchRef, isValid) {
  try {
    const response = await fetchRef(`${PROJECT_FAMILY_PAYLOAD_PATH}/${id}.json`);
    const catalog = response.ok ? await response.json() : null;
    return isValid(catalog) ? catalog : null;
  } catch {
    return null;
  }
}

export async function loadProjectBrowsingCatalog(id, {
  storage = globalThis.localStorage,
  fetchRef = globalThis.fetch?.bind(globalThis)
} = {}) {
  const isValid = Object.hasOwn(validators, id) && validators[id];
  if (!isValid || !fetchRef) return null;
  const savedRecords = loadSavedFamilyRecords(storage);
  // The landing page samples its complete trivia and biography pools.
  if (id === PROJECT_FAMILY_LANDING_ID && savedRecords.length) return null;
  const catalog = await loadCatalog(id, fetchRef, isValid);
  if (!catalog || !savedRecords.length) return catalog;
  try {
    const { mergeSavedProjectRegistryRecords } = await import('./project-registry-local-overlay.js');
    const records = await mergeSavedProjectRegistryRecords(catalog, savedRecords, fetchRef);
    return records && { ...catalog, records };
  } catch {
    return null;
  }
}

export async function loadProjectLandingFacts(index, fetchRef = globalThis.fetch?.bind(globalThis)) {
  if (!fetchRef || !Number.isSafeInteger(index) || index < 0) return null;
  return loadCatalog(`${PROJECT_FAMILY_LANDING_FACTS_PREFIX}${index}`, fetchRef, Array.isArray);
}
