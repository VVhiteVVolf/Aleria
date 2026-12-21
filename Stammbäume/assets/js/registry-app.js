import '../../../shared/handbook/navigation/page-navigation.mjs';
import { createRegistryBrowser } from './modules/family-registry/registry-browser-controller.js';
import { loadPublishedRegistryRecords, loadRegistryListing } from './modules/family-registry/registry-listing-source.js';

const { records, folderDefinitions } = await loadRegistryListing();
const browser = createRegistryBrowser({
  root: document.querySelector('.registry-shell'), records, folderDefinitions
});

async function loadPublishedRegistry() {
  try {
    browser.updateRecords(await loadPublishedRegistryRecords(records));
  } catch (error) {
    console.info('Das veroeffentlichte Register ist derzeit nicht erreichbar.', error);
  }
}

void loadPublishedRegistry();
