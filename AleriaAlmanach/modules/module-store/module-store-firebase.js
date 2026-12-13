import { assertServerModuleStoreSnapshot, subscribeServerModuleStore } from './module-store-online-source.js';
import { getFirebaseModuleStoreRevision } from './module-store-revision.js';
import { createServerModuleStoreLoader, moduleStoreConfigurationKey, orderedModuleValue } from './module-store-server-loader.js';
import { buildSplitModuleStore, readSplitModuleStore, splitFormat } from './module-store-split.js';

function conflict() {
  return Object.assign(new Error('Die Online-Module wurden inzwischen geändert. Bitte den aktuellen Stand laden und deine Änderung prüfen.'),
    { code: 'module-store-conflict' });
}

function source(config, entries = new Map(), includeTimestamp = true) {
  return { entries, revision: getFirebaseModuleStoreRevision(config), includeTimestamp,
    key: moduleStoreConfigurationKey(config, includeTimestamp) };
}

function configurationPatch(previous, manifest) {
  return {
    moduleStoreData: null, moduleStore: null, moduleStoreMode: splitFormat,
    moduleStoreType: 'almanach-module-store',
    moduleStoreManifest: { ...previous?.moduleStoreManifest, ...manifest },
    moduleSectionNodes: manifest.moduleSectionNodes,
    moduleNodeAssignments: manifest.moduleNodeAssignments,
    moduleSectionMoves: manifest.moduleSectionMoves,
    hiddenModuleIds: manifest.hiddenModuleIds,
    archiveDashboardInsights: manifest.archiveDashboardInsights,
    moduleStoreUpdatedAtClient: manifest.updatedAtClient
  };
}

function entryContent(record) {
  if (!record) return null;
  const { entryId, moduleKind, section, sectionIndex, entryIndex, entryJson, entry, customEntryJson } = record;
  return JSON.stringify(orderedModuleValue({ entryId, moduleKind, section, sectionIndex, entryIndex,
    entryJson: entryJson || JSON.stringify(entry), customEntryJson }));
}

function entryMap(split) {
  return new Map(split.docs.map(item => [item.id, item.data]));
}

function changedEntries(base, next) {
  const ids = new Set([...base.entries.keys(), ...next.keys()]);
  return [...ids].filter(id => {
    if (!base.entries.has(id) || !next.has(id)) return true;
    return entryContent(base.projected?.get(id) || base.entries.get(id)) !== entryContent(next.get(id));
  });
}

function updateEntry(existing, record, updatedAt) {
  const fields = { ...existing, ...record, updatedAt };
  for (const key of ['customEntryJson', 'section', 'sectionIndex', 'entryIndex']) {
    if (!Object.hasOwn(record, key)) delete fields[key];
  }
  return fields;
}

// Keep the public split-v1 document IDs used by the browser and Functions.
// The manifest and the changed records share one commit, even for deletions.
export function createModuleStoreRepository({ db, sdk }) {
  const configRef = sdk.doc(db, 'char_tabs', 'config');
  const entryCollection = sdk.collection(db, 'module_store_entries');
  const sources = new WeakMap();
  let accepted = null;

  async function loadSplit(config) {
    const snapshot = assertServerModuleStoreSnapshot(await sdk.getDocsFromServer(entryCollection));
    // A commit can land between the config read and the collection query.
    // Never combine the new entries with the old manifest, even on startup.
    const latest = assertServerModuleStoreSnapshot(await sdk.getDocFromServer(configRef));
    if (!latest.exists() || moduleStoreConfigurationKey(latest.data()) !== moduleStoreConfigurationKey(config)) {
      throw Object.assign(conflict(), { code: 'module-store-awaiting-server' });
    }
    const records = new Map(snapshot.docs.map(item => [item.id, item.data()]));
    const { payload, entries } = readSplitModuleStore(config, records);
    sources.set(payload, source(config, entries));
    return payload;
  }

  const readSnapshot = createServerModuleStoreLoader({ loadSplit });
  async function decode(snapshot) {
    const payload = await readSnapshot(snapshot);
    const config = snapshot.data() || {};
    if (config.moduleStoreManifest?.format === splitFormat) return payload;
    if (config.moduleStoreManifest || config.moduleStoreMode === splitFormat) throw new Error('Das Online-Modulverzeichnis ist unvollständig.');
    if (payload) {
      const legacy = typeof payload.data === 'string' ? JSON.parse(payload.data) : payload;
      if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy)) throw new Error('Der alte Online-Modulstand ist ungültig.');
      sources.set(payload, source(config));
    }
    return payload;
  }

  // Only an adopted snapshot is a valid edit base. A newer listener response
  // may still be waiting for an open editor or a local recovery write.
  function acknowledge(payload, projected) {
    const confirmed = payload == null ? source({}) : sources.get(payload);
    if (!confirmed) throw conflict();
    // The local editor fills in defaults on read. Compare like with like so a
    // small edit does not also rewrite every older document in the archive.
    accepted = projected && confirmed.entries.size
      ? { ...confirmed, projected: entryMap(buildSplitModuleStore(projected)) }
      : confirmed;
  }

  async function save(payload) {
    const base = accepted;
    if (!base) throw conflict();
    const split = buildSplitModuleStore({ ...payload,
      updatedAtClient: Math.max(Number(payload.updatedAtClient) || Date.now(), base.revision + 1) });
    const next = entryMap(split);
    const changes = changedEntries(base, next);
    const committed = await sdk.runTransaction(db, async transaction => {
      const config = (await transaction.get(configRef)).data() || {};
      if (base.key !== moduleStoreConfigurationKey(config, base.includeTimestamp)) throw conflict();
      const refs = changes.map(id => sdk.doc(entryCollection, id));
      const existing = await Promise.all(refs.map(ref => transaction.get(ref)));
      // Protect individual edits by older tools and unlisted records. Never
      // replace one simply because a newly imported module chose the same ID.
      changes.forEach((id, i) => {
        if (entryContent(existing[i].data()) !== entryContent(base.entries.get(id))) throw conflict();
      });
      const entries = new Map(base.entries);
      changes.forEach((id, i) => {
        const record = next.get(id);
        if (record) {
          transaction.set(refs[i], updateEntry(existing[i].data(), record, sdk.serverTimestamp()));
          entries.set(id, record);
        } else {
          transaction.delete(refs[i]);
          entries.delete(id);
        }
      });
      const patch = configurationPatch(config, split.manifest);
      const fields = { ...patch, moduleStoreUpdatedAt: sdk.serverTimestamp() };
      transaction.set(configRef, fields, { mergeFields: Object.keys(fields) });
      // The server timestamp isn't known until the acknowledged snapshot.
      return { ...source(patch, entries, false), projected: next };
    });
    if (accepted === base) accepted = committed;
  }

  return Object.freeze({
    acknowledge, save,
    async load() { return decode(await sdk.getDocFromServer(configRef)); },
    subscribe(onNext, onError) {
      return subscribeServerModuleStore({ onSnapshot: sdk.onSnapshot, reference: configRef, decode, onNext, onError });
    }
  });
}
