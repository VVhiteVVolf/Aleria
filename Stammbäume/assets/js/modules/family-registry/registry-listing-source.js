import { createGitHubFamilyRepository } from '../github-publication/github-family-repository.js';
import { loadProjectBrowsingCatalog, PROJECT_FAMILY_LISTING_ID } from './project-browsing-catalog.js';
import { mergePublishedRegistryRecords } from './published-registry-merge.js?v=20261204-crest-alpha';

export async function loadRegistryListing() {
  const catalog = await loadProjectBrowsingCatalog(PROJECT_FAMILY_LISTING_ID);
  if (catalog) return catalog;
  const [{ listFamilyRecords }, { FAMILY_REGISTRY_FOLDERS }] = await Promise.all([
    import('../../services/family-library.js?v=20261104-content-lore-v1'),
    import('../../data/family-registry-folders.js')
  ]);
  return { records: listFamilyRecords(), folderDefinitions: FAMILY_REGISTRY_FOLDERS };
}

export async function loadPublishedRegistryRecords(records) {
  const published = await createGitHubFamilyRepository().listPublishedRegistry();
  return mergePublishedRegistryRecords(records, published);
}
