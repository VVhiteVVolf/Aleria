import { getHouseProfileSearchTerms, getHouseRank } from '../../domain/house-profile.js';
import { buildRegistryFolderTree, getRegistryRecordHouseProfile } from './registry-folder-tree.js';

export const registryPathKey = path => JSON.stringify(path);
const normalizeSearch = value => String(value || '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('de');

// Count each house once, retaining its individual territorial placements.
export function createRegistryBrowserIndex(records, folderDefinitions = []) {
  const uniqueRecords = [...new Map(records.filter(record => record.listing !== 'linked-only')
    .map(record => [record.id, record])).values()];
  const nodes = new Map();
  const families = new Map(uniqueRecords.map(record => [record.id, { record, placements: [] }]));
  function visit(folder, path) {
    const node = {
      key: registryPathKey(path), path, name: folder.name || 'Alle Gebiete', icon: folder.icon,
      records: folder.records, children: [], familyIds: new Set(),
      description: folder.description, plannedHouses: folder.plannedHouses, searchTerms: folder.searchTerms
    };
    nodes.set(node.key, node);
    folder.records.forEach(record => {
      node.familyIds.add(record.id);
      families.get(record.id).placements.push({ record, node });
    });
    node.children = [...folder.folders.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'))
      .map(child => visit(child, [...path, child.name]));
    node.children.forEach(child => child.familyIds.forEach(id => node.familyIds.add(id)));
    node.directCount = new Set(node.records.map(record => record.id)).size;
    node.totalCount = node.familyIds.size;
    return node;
  }
  const root = visit(buildRegistryFolderTree(uniqueRecords, folderDefinitions), []);
  const formerLocations = new Map(folderDefinitions.flatMap(({ path, formerPaths = [] }) =>
    formerPaths.map(formerPath => [registryPathKey(formerPath), nodes.get(registryPathKey(path))])));
  return { root, nodes, families, formerLocations };
}

export function resolveRegistryLocation(index, path) {
  const remaining = [...path];
  while (remaining.length) {
    const key = registryPathKey(remaining);
    const location = index.nodes.get(key) || index.formerLocations.get(key);
    if (location) return location;
    remaining.pop();
  }
  return index.root;
}

export function searchRegistry(index, query) {
  const terms = normalizeSearch(query).trim().split(/\s+/u).filter(Boolean);
  if (!terms.length) return { folders: [], families: [] };
  const matches = values => {
    const haystack = normalizeSearch(values.join(' '));
    return terms.every(term => haystack.includes(term));
  };
  const folders = [...index.nodes.values()].filter(node => node.path.length && matches([...node.path, ...node.searchTerms]));
  const families = [...index.families.values()].filter(entry => matches([
    entry.record.title, entry.record.id,
    ...entry.placements.flatMap(({ record, node }) => [
      ...node.path, record.registryPlacement?.title || '',
      ...getHouseProfileSearchTerms(getRegistryRecordHouseProfile(record))
    ])
  ]));
  return { folders, families };
}

export function groupRegistryFamilies(entries) {
  const groups = new Map();
  entries.forEach(entry => {
    const rank = getHouseRank(getRegistryRecordHouseProfile(entry.record).rankId);
    if (!groups.has(rank.id)) groups.set(rank.id, { rank, entries: [] });
    groups.get(rank.id).entries.push(entry);
  });
  return [...groups.values()].sort((a, b) => a.rank.order - b.rank.order || a.rank.label.localeCompare(b.rank.label, 'de'))
    .map(group => ({ ...group, entries: group.entries.sort((a, b) => a.record.title.localeCompare(b.record.title, 'de')) }));
}
