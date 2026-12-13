import { readFirebaseModuleEntry } from './module-entry-serialization.js';
import { getFirebaseModuleStoreRevision, parseModuleStoreRevision } from './module-store-revision.js';

export const splitFormat = 'split-v1';

export function moduleEntryDocId(id) {
  return encodeURIComponent(String(id || '').trim()).replace(/\./g, '%2E');
}

function invalidStore(message) {
  return Object.assign(new Error(message), { code: 'module-store-incomplete' });
}

function sectionInfo(section) {
  return {
    key: String(section?.key || '').trim(),
    tab: String(section?.tab || section?.key || '').trim(),
    desc: String(section?.desc || '').trim(),
    ...(section?.iconUrl ? { iconUrl: String(section.iconUrl).trim() } : {}),
    nodeId: String(section?.nodeId || '').trim(),
    path: Array.isArray(section?.path) ? section.path.map(part => String(part || '').trim()).filter(Boolean) : []
  };
}

function storeFields(source, defaults = {}) {
  return {
    version: source.version || 1,
    moduleSectionNodes: source.moduleSectionNodes || [],
    moduleNodeAssignments: source.moduleNodeAssignments || defaults.moduleNodeAssignments || {},
    moduleSectionMoves: source.moduleSectionMoves || defaults.moduleSectionMoves || {},
    hiddenModuleIds: source.hiddenModuleIds || defaults.hiddenModuleIds || {},
    archiveDashboardInsights: source.archiveDashboardInsights || []
  };
}

export function buildSplitModuleStore(payload) {
  const updatedAtClient = parseModuleStoreRevision(payload.updatedAtClient) || Date.now();
  const docs = new Map();
  const customSections = (payload.customSections || []).map((section, sectionIndex) => {
    const info = sectionInfo(section);
    const entryIds = (section.entries || []).map((entry, entryIndex) => {
      const entryId = String(entry?.id || '').trim();
      if (!entryId || docs.has(entryId)) throw invalidStore('Fehlende oder doppelte ID eines eigenen Moduls.');
      docs.set(entryId, {
        entryId, moduleKind: 'custom', section: info, sectionIndex, entryIndex,
        entry: null, entryJson: JSON.stringify(entry), updatedAtClient, schemaVersion: 1
      });
      return entryId;
    });
    return { ...info, entryIds };
  });
  const entryOverrideIds = Object.entries(payload.entryOverrides || {}).map(([id, entry]) => {
    const entryId = String(id || entry?.id || '').trim();
    const previous = docs.get(entryId);
    if (!entryId || !entry || previous?.moduleKind === 'override') throw invalidStore('Ungültige Modulüberschreibung.');
    docs.set(entryId, {
      entryId, moduleKind: 'override', entry: null, entryJson: JSON.stringify({ ...entry, id: entryId }),
      // Older custom modules can now also be built-ins. Existing Functions read
      // the active override via entryJson. The original remains independently editable.
      ...(previous ? { customEntryJson: previous.entryJson } : {}),
      updatedAtClient, schemaVersion: 1
    });
    return entryId;
  });
  return {
    manifest: { format: splitFormat, ...storeFields(payload), updatedAtClient, customSections, entryOverrideIds },
    docs: Array.from(docs, ([id, data]) => ({ id: moduleEntryDocId(id), data }))
  };
}

function requireEntry(record, entryId, custom, revision) {
  const entryRevision = parseModuleStoreRevision(record?.updatedAtClient);
  // Targeted publications legitimately leave older, unchanged documents in place.
  if (!entryId || !record || (record.entryId && record.entryId !== entryId)
    || (revision && entryRevision > revision)) {
    throw invalidStore(`Modul „${entryId}“ fehlt oder passt nicht zur Online-Fassung.`);
  }
  const data = custom && record.customEntryJson != null ? { entryJson: record.customEntryJson } : record;
  let entry;
  try { entry = readFirebaseModuleEntry(data); }
  catch { throw invalidStore(`Modul „${entryId}“ lässt sich nicht lesen.`); }
  if (!entry || Array.isArray(entry) || (entry.id && entry.id !== entryId)) {
    throw invalidStore(`Ungültiger Online-Eintrag für Modul „${entryId}“.`);
  }
  return { ...entry, id: entryId };
}

export function readSplitModuleStore(config, documents) {
  const manifest = config.moduleStoreManifest;
  const revision = getFirebaseModuleStoreRevision(config);
  const entries = new Map();
  function read(id, custom) {
    const entryId = String(id || '').trim();
    const key = moduleEntryDocId(entryId);
    const record = documents.get(key);
    const entry = requireEntry(record, entryId, custom, revision);
    entries.set(key, record);
    return entry;
  }
  const customSections = (manifest.customSections || []).map(section => {
    if (!Array.isArray(section?.entryIds)) throw invalidStore('Im Modulverzeichnis fehlen die Eintragskennungen.');
    return { ...sectionInfo(section), entries: section.entryIds.map(id => read(id, true)) };
  });
  const overrides = (manifest.entryOverrideIds || []).map(id => read(id, false));
  const payload = {
    ...storeFields(manifest, config), updatedAtClient: revision, customSections,
    entryOverrides: Object.fromEntries(overrides.map(entry => [entry.id, entry]))
  };
  // Only manifested records belong to this save. Never collect unrelated
  // documents for deletion merely because they appeared in the query.
  return { payload, entries };
}
