import { FAMILY_REGISTRY_FOLDERS } from '../../../Stammbäume/assets/js/data/family-registry-folders.js';
import { createPrimaryRegistryPlacementResolver, getRegistryRecordHouseProfile } from '../../../Stammbäume/assets/js/modules/family-registry/registry-folder-tree.js';
import { createFamilyViewLink } from '../../../Stammbäume/assets/js/services/family-links.js';
import { hasSavedFamilyRecords } from '../../../Stammbäume/assets/js/services/family-persistence.js';

const trees = new URL('../../../Stammbäume/', import.meta.url);
const locatePrimarySeat = createPrimaryRegistryPlacementResolver(FAMILY_REGISTRY_FOLDERS);

function visibleUrl(url) {
  return url.protocol === 'file:' ? url.href : url.pathname + url.search + url.hash;
}

async function loadVisibleFamilyRecords(storage) {
  if (!hasSavedFamilyRecords(storage)) {
    const { listRegisteredFamilyRecords } = await import('../../../Stammbäume/assets/js/modules/family-registry/project-registry-source.js');
    // Another tab can save a draft while the project registry is loading.
    if (!hasSavedFamilyRecords(storage)) return listRegisteredFamilyRecords();
  }
  const { listFamilyRecords } = await import('../../../Stammbäume/assets/js/services/family-library.js?v=20261104-content-lore-v1');
  return listFamilyRecords(storage);
}

export async function loadMatchmakerRecords({ storage } = {}) {
  if (storage === undefined) {
    try { storage = globalThis.localStorage; }
    catch { storage = null; }
  }
  const records = await loadVisibleFamilyRecords(storage ?? null);
  return records.map(record => {
    const primary = locatePrimarySeat(record);
    return primary.folderPath?.length && !primary.registryPlacement ? {
      ...record,
      folderPath: primary.folderPath,
      houseProfile: getRegistryRecordHouseProfile(primary)
    } : record;
  });
}

export function matchmakerPersonHref(person) {
  return visibleUrl(new URL(createFamilyViewLink(person.familyId, person.personId), trees));
}

export function matchmakerPortraitHref(source) {
  if (typeof source !== 'string' || !source.trim()) return '';
  try {
    const url = new URL(source.trim(), trees);
    if (url.protocol === 'https:' && url.origin !== trees.origin) return url.href;
    if (url.origin === trees.origin && url.protocol === trees.protocol) return visibleUrl(url);
  } catch { /* An invalid image reference has no preview. */ }
  return '';
}
