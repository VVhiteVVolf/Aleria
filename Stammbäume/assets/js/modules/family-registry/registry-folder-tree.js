import { createHouseProfileFromFolderPath } from '../../domain/house-profile.js';
import { getRegistryRecordMetadata } from './registry-record-metadata.js';

const FOLDER_ICON_LEVELS = Object.freeze(['kingdom', 'county', 'barony', 'seat']);

function createFolderNode(name = '', icon = '') {
  return { name, icon, folders: new Map(), records: [], description: '', plannedHouses: [], searchTerms: [] };
}

function ensureFolderPath(root, path, iconAtLevel = () => '') {
  let node = root;
  path.forEach((segment, levelIndex) => {
    const icon = iconAtLevel(levelIndex);
    if (!node.folders.has(segment)) node.folders.set(segment, createFolderNode(segment, icon));
    node = node.folders.get(segment);
    if (!node.icon && icon) node.icon = icon;
  });
  return node;
}

export function getRegistryRecordHouseProfile(record) {
  const metadata = getRegistryRecordMetadata(record);
  return createHouseProfileFromFolderPath(record.folderPath, {
    ...(record.houseProfile || metadata.houseProfile),
    rankId: record.rankId || metadata.rankId || record.houseProfile?.rankId
  });
}

function iconForPathLevel(profile, levelIndex) {
  const explicitFolderIcon = profile.folderIcons?.[levelIndex] || '';
  if (explicitFolderIcon) return explicitFolderIcon;
  return profile.regionEmblems[FOLDER_ICON_LEVELS[levelIndex]] || '';
}

function placementViewsFor(record) {
  const primaryPath = Array.isArray(record.folderPath) ? record.folderPath : [];
  const primaryKey = primaryPath.join('\u0000');
  const additional = Array.isArray(record.additionalPlacements)
    ? record.additionalPlacements
    : [];
  const seen = new Set([primaryKey]);
  return [
    record,
    ...additional.flatMap(placement => {
      const folderPath = Array.isArray(placement?.folderPath)
        ? placement.folderPath.map(String).filter(Boolean)
        : [];
      const key = folderPath.join('\u0000');
      if (!folderPath.length || seen.has(key)) return [];
      seen.add(key);
      return [{
        ...record,
        folderPath,
        houseProfile: placement.houseProfile || record.houseProfile,
        rankId: placement.rankId || placement.houseProfile?.rankId || record.rankId,
        registryPlacement: placement
      }];
    })
  ];
}

export function buildRegistryFolderTree(records, folderDefinitions = []) {
  const root = createFolderNode();
  folderDefinitions.forEach(definition => {
    if (!definition.path?.length) return;
    const node = ensureFolderPath(root, definition.path);
    node.icon = definition.icon || node.icon;
    node.description = definition.description || '';
    node.plannedHouses = definition.plannedHouses || [];
    node.searchTerms = definition.searchTerms || [];
  });
  records.forEach(record => {
    if (record.listing === 'linked-only') return;
    placementViewsFor(record).forEach(placementRecord => {
      const path = placementRecord.folderPath?.length
        ? placementRecord.folderPath
        : ['Nicht einsortiert'];
      const profile = getRegistryRecordHouseProfile(placementRecord);
      const node = ensureFolderPath(root, path, levelIndex => iconForPathLevel(profile, levelIndex));
      node.records.push(placementRecord);
    });
  });
  return root;
}

export function countRegistryRecords(node) {
  return node.records.length
    + [...node.folders.values()].reduce((sum, child) => sum + countRegistryRecords(child), 0);
}
