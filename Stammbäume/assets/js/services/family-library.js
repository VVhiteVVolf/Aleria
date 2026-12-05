import {
  FAMILY_REGISTRY,
  getRegisteredFamily,
  RETIRED_FAMILY_IDS
} from '../modules/family-registry/project-registry-source.js';
import { normalizeFamily } from '../domain/family-schema.js';
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import {
  applyHousePlacementToProfile,
  assertValidHousePlacement
} from '../modules/family-registry/house-placement-policy.js';
import { loadSavedFamilyRecords, saveFamilyRecord } from './family-persistence.js';
import { resolveCanonicalFamilyId } from '../modules/family-registry/family-id-aliases.js';
import { resolveFamilyRecord } from '../modules/family-registry/family-record-priority.js';

export function normalizeFamilyId(value) {
  return resolveCanonicalFamilyId(value);
}

export function parseFolderPath(value) {
  return String(value || '')
    .split(/\s*(?:>|\/|\\)\s*/)
    .map(segment => segment.trim())
    .filter(Boolean);
}

export function listFamilyRecords(storage = globalThis.localStorage) {
  const retiredIds = new Set(RETIRED_FAMILY_IDS);
  const byId = new Map(FAMILY_REGISTRY.map(record => [record.id, { ...record, source: 'registry' }]));
  loadSavedFamilyRecords(storage).forEach(record => {
    if (retiredIds.has(record.id)) return;
    const registered = getRegisteredFamily(record.id);
    byId.set(record.id, resolveFamilyRecord(registered, record));
  });
  return [...byId.values()]
    .filter(record => record.listing !== 'linked-only')
    .sort((first, second) => first.title.localeCompare(second.title, 'de'));
}

export function loadFamilyById(familyId, storage = globalThis.localStorage) {
  const normalizedId = normalizeFamilyId(familyId);
  if (RETIRED_FAMILY_IDS.includes(normalizedId)) return null;
  const [local] = loadSavedFamilyRecords(storage, { familyId: normalizedId });
  const registered = getRegisteredFamily(normalizedId);
  return resolveFamilyRecord(registered, local);
}

export function saveFamilyToLibrary({
  family,
  id,
  title,
  folderPath,
  folderIcons,
  rankId,
  unclassified
}, storage = globalThis.localStorage) {
  const normalizedId = normalizeFamilyId(id || title);
  if (!normalizedId) throw new Error('Die Familie benötigt eine gültige ID.');
  const usesStructuredPlacement = unclassified !== undefined || folderIcons !== undefined;
  const placement = usesStructuredPlacement
    ? assertValidHousePlacement({ unclassified, folderPath, folderIcons, rankId })
    : null;
  const normalizedFolderPath = placement
    ? [...placement.folderPath]
    : Array.isArray(folderPath)
      ? folderPath.map(String).filter(Boolean)
      : parseFolderPath(folderPath);
  const nextHouseProfile = placement
    ? applyHousePlacementToProfile(family.document.houseProfile, placement)
    : createHouseProfileFromFolderPath(normalizedFolderPath, {
      ...family.document.houseProfile,
      rankId: rankId || family.document.houseProfile?.rankId
    });
  const nextFamily = normalizeFamily({
    ...family,
    document: {
      ...family.document,
      id: normalizedId,
      title: String(title || family.document.title).trim(),
      houseProfile: nextHouseProfile
    },
    extensions: {
      ...family.extensions,
      registry: {
        ...(family.extensions?.registry || {}),
        folderPath: normalizedFolderPath,
        ...(placement ? { unclassified: placement.unclassified } : {})
      }
    }
  });
  return saveFamilyRecord({
    id: normalizedId,
    title: nextFamily.document.title,
    folderPath: normalizedFolderPath,
    family: nextFamily
  }, storage);
}
