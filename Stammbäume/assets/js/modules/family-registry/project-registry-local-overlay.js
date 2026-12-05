import { RETIRED_FAMILY_IDS } from './family-id-aliases.js';
import { resolveFamilyRecord } from './family-record-priority.js';
import { loadProjectFamilyRecord } from './project-family-payload.js';

export async function mergeSavedProjectRegistryRecords(catalog, savedRecords, fetchRef) {
  if (!Array.isArray(catalog.registeredIds)) return null;
  const visible = new Map(catalog.records.map(record => [record.id, record]));
  // Keep the full registry's order for identical titles and distinguish unseen
  // local families from registered records that are deliberately linked-only.
  const byId = new Map(catalog.registeredIds.map(id => [id, visible.get(id)]));
  if ([...visible.keys()].some(id => !byId.has(id))) return null;

  const retiredIds = new Set(RETIRED_FAMILY_IDS);
  const localById = new Map(savedRecords.map(record => [record.id, record]));
  const savedEntries = [...localById].filter(([id]) => !retiredIds.has(id) && (!byId.has(id) || visible.has(id)));
  const records = await Promise.all(savedEntries.map(async ([id, local]) => {
    const registered = visible.has(id) ? await loadProjectFamilyRecord(id, fetchRef) : null;
    if (visible.has(id) && !registered) return null;
    return resolveFamilyRecord(registered, local);
  }));
  if (records.includes(null)) return null;
  records.forEach(record => byId.set(record.id, record));
  return [...byId.values()].filter(record => record && record.listing !== 'linked-only')
    .sort((first, second) => first.title.localeCompare(second.title, 'de'));
}
