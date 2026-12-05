import { createGitHubFamilyRepository } from './modules/github-publication/github-family-repository.js';
import { mergePublishedRegistryRecords } from './modules/family-registry/published-registry-merge.js?v=20261204-crest-alpha';
import { createRegistryBrowser } from './modules/family-registry/registry-browser-controller.js';
import { loadProjectBrowsingCatalog, PROJECT_FAMILY_LISTING_ID } from './modules/family-registry/project-browsing-catalog.js';

async function loadRegistryListing() {
  const catalog = await loadProjectBrowsingCatalog(PROJECT_FAMILY_LISTING_ID);
  if (catalog) return catalog;
  const [{ listFamilyRecords }, { FAMILY_REGISTRY_FOLDERS }] = await Promise.all([
    import('./services/family-library.js?v=20261104-content-lore-v1'),
    import('./data/family-registry-folders.js')
  ]);
  return { records: listFamilyRecords(), folderDefinitions: FAMILY_REGISTRY_FOLDERS };
}

const { records, folderDefinitions } = await loadRegistryListing();
const browser = createRegistryBrowser({
  root: document.querySelector('.registry-shell'), records, folderDefinitions
});

async function loadPublishedRegistry() {
  try {
    const repository = createGitHubFamilyRepository();
    const published = await repository.listPublishedRegistry();
    browser.updateRecords(mergePublishedRegistryRecords(records, published));
  } catch (error) {
    console.info('Das veroeffentlichte Register ist derzeit nicht erreichbar.', error);
  }
}

void loadPublishedRegistry();
