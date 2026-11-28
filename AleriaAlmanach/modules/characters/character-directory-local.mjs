// The existing registry owns identities, paths and the lightweight search rows.
import { CHARACTER_DIRECTORY_INDEX_VERSION, projectCharacterDirectoryRecord } from './character-directory-fields.mjs';
export { projectCharacterDirectoryRecord as projectLocalDirectoryRecord } from './character-directory-fields.mjs';

const root = new URL('../../../CharakterDatenbank/', import.meta.url);
const worldId = record => record?.identity?.worldPersonId || record?.genealogy?.worldPersonId || '';

export function createLocalCharacterDirectory({ fetch: read = globalThis.fetch } = {}) {
  const full = new Map();
  const entriesById = new Map();
  const compact = new Map();
  let registryRequest;
  async function readJson(url) {
    const response = await read(url, { method: 'GET', cache: 'no-cache' });
    if (!response.ok) throw new Error('Der lokale Figurenbestand konnte nicht vollständig abgeglichen werden.');
    return response.json();
  }
  async function loadEntry(entry) {
    const id = String(entry.firestoreDocumentId || '');
    if (full.has(id)) return full.get(id);
    if (!/^records\/(?:[a-zA-Z0-9_ -]+\/)*character\.json$/.test(entry.path || '')) throw new Error('Die lokale Figurenakte besitzt keinen gültigen Quellpfad.');
    const payload = await readJson(new URL(entry.path, root));
    if (payload.schema !== 'aleria.character-record' || !payload.character || payload.recordId !== entry.recordId) throw new Error('Die lokale Figurenakte stimmt nicht mit dem Index überein.');
    const recordId = id || String(payload.character.id || '');
    if (!recordId) throw new Error('Eine lokale Figur besitzt keine stabile Kennung.');
    const record = { ...payload.character, id: recordId, localRecord: { ...(payload.character.localRecord || {}),
      recordId: entry.recordId, path: entry.path, schemaVersion: payload.schemaVersion, contentHash: entry.contentHash,
      classification: payload.classification, firestoreDocumentIds: [...new Set(entry.firestoreDocumentIds || [])] } };
    full.set(recordId, record);
    return record;
  }
  function loadRegistry() {
    if (!registryRequest) registryRequest = readJson(new URL('registry.json', root)).then(registry => {
      if (registry.schema !== 'aleria.character-registry' || !Array.isArray(registry.records)) {
        throw new Error('Der lokale Figurenindex ist nicht lesbar.');
      }
      entriesById.clear(); compact.clear();
      for (const entry of registry.records) {
        for (const id of [entry.firestoreDocumentId, ...(entry.firestoreDocumentIds || []), entry.worldPersonId].filter(Boolean)) {
          entriesById.set(String(id), entry);
        }
        if (registry.directoryVersion === CHARACTER_DIRECTORY_INDEX_VERSION && entry.firestoreDocumentId && entry.contentHash
          && entry.directory?.sourceHash === entry.contentHash && entry.directory.fields?.name) {
          compact.set(entry, { ...projectCharacterDirectoryRecord({ ...entry.directory.fields, id: entry.firestoreDocumentId }),
            _packagedDirectorySummary: true });
        }
      }
      return registry;
    }).catch(error => { registryRequest = null; throw error; });
    return registryRequest;
  }
  function supplementOnline(registry, online, onRecord) {
    const byId = new Map(online.map(record => [String(record.id), record]));
    const byPerson = new Map(online.filter(worldId).map(record => [worldId(record), record]));
    const missing = [];
    for (const entry of registry.records) {
      const matches = [...new Set([entry.firestoreDocumentId, ...(entry.firestoreDocumentIds || [])].map(id => byId.get(String(id))).filter(Boolean))];
      if (!matches.length && entry.worldPersonId && byPerson.has(entry.worldPersonId)) matches.push(byPerson.get(entry.worldPersonId));
      if (!matches.length) missing.push(entry);
      for (const record of matches) {
        entriesById.set(String(record.id), entry);
        onRecord({ ...record,
          identity: { ...record.identity, worldPersonId: worldId(record) || entry.worldPersonId || '' },
          genealogy: { ...record.genealogy, houseName: record.genealogy?.houseName || (entry.primary?.kind === 'family' ? entry.primary.label : '') },
          aliases: [...new Set([...(Array.isArray(record.aliases) ? record.aliases : []), ...(entry.aliases || [])])],
          localRecord: { ...record.localRecord, firestoreDocumentIds: [...new Set([entry.firestoreDocumentId,
            ...(entry.firestoreDocumentIds || [])].filter(Boolean))] }, _directorySummary: true
        });
      }
    }
    return missing;
  }
  async function loadPackagedSummaries() {
    const registry = await loadRegistry();
    if (registry.directoryVersion !== CHARACTER_DIRECTORY_INDEX_VERSION || (!compact.size && registry.records.length)) return null;
    return {
      complete: compact.size === registry.records.length,
      project(online) {
        const result = new Map(online.map(record => [String(record.id), record]));
        const missing = supplementOnline(registry, online, record => result.set(String(record.id), record));
        for (const entry of missing) {
          const summary = compact.get(entry);
          if (summary) result.set(String(summary.id), summary);
        }
        return [...result.values()];
      }
    };
  }
  async function loadMissing(online, onRecord = () => {}) {
    const registry = await loadRegistry();
    const missing = supplementOnline(registry, online, onRecord);
    const legacy = missing.filter(entry => !compact.has(entry));
    for (const entry of missing) if (compact.has(entry)) onRecord(compact.get(entry));
    for (let offset = 0; offset < legacy.length; offset += 4) {
      await Promise.all(legacy.slice(offset, offset + 4).map(async entry => {
        const record = await loadEntry(entry);
        onRecord(projectCharacterDirectoryRecord(record));
      }));
    }
  }
  async function mergeRecord(online, local) {
    const repository = await import('../../../CharakterDatenbank/assets/js/character-database-client.mjs');
    return repository.mergeOnlineAndLocalCharacter(online, local);
  }
  function loadSnapshot(records) {
    return records.filter(record => record?.id).map(record => {
      full.set(String(record.id), record);
      return projectCharacterDirectoryRecord(record);
    });
  }
  return Object.freeze({ loadMissing, loadSnapshot, loadPackagedSummaries, getFull: id => full.get(String(id)), mergeRecord,
    async loadTabConfig() { return (await loadRegistry()).charTabs || null; },
    async loadFull(id) {
      if (full.has(String(id))) return full.get(String(id));
      await loadRegistry();
      const entry = entriesById.get(String(id));
      return entry ? loadEntry(entry) : null;
    }
  });
}

let localDirectory;
export function getLocalCharacterDirectory() {
  return localDirectory ||= createLocalCharacterDirectory();
}
