import { createFamilyViewLink } from '../../services/family-links.js';
import {
  isUntouchedBlankFamily,
  needsRegisteredFamilyUpgrade,
  resolveRegisteredFamilyUpgrade
} from '../../services/family-registry-upgrade.js?v=20261104-content-lore-v1';

export function resolveFamilyRecord(registered, local) {
  if (!local) return registered ? { ...registered, source: 'registry' } : null;
  if (!registered) {
    return {
      ...local,
      link: createFamilyViewLink(local.id)
    };
  }

  const registeredHasFamily = (registered.family?.persons || []).length > 0;
  if (registeredHasFamily && isUntouchedBlankFamily(local)) {
    return { ...registered, source: 'registry' };
  }

  const needsUpgrade = needsRegisteredFamilyUpgrade(registered.family, local.family);
  const upgradedFamily = needsUpgrade
    ? resolveRegisteredFamilyUpgrade(registered.family, local.family)
    : local.family;
  const registryManagedRecordFields = Array.isArray(
    registered.family?.extensions?.registryManagedRecordFields
  )
    ? registered.family.extensions.registryManagedRecordFields
    : [];
  const usesRegisteredFolderPath = needsUpgrade
    && registryManagedRecordFields.includes('folderPath');
  const usesRegisteredTitle = needsUpgrade
    && registryManagedRecordFields.includes('title');
  return {
    ...local,
    title: usesRegisteredTitle ? registered.title : local.title,
    listing: registered.listing,
    folderPath: usesRegisteredFolderPath ? registered.folderPath : local.folderPath,
    additionalPlacements: registered.additionalPlacements,
    family: upgradedFamily,
    source: needsUpgrade ? 'registry-upgrade' : local.source,
    link: createFamilyViewLink(local.id)
  };
}
