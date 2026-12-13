import { assertServerModuleStoreSnapshot } from './module-store-online-source.js';
import { getFirebaseModuleStoreRevision, parseModuleStoreRevision } from './module-store-revision.js';

export function orderedModuleValue(value) {
  if (Array.isArray(value)) return value.map(orderedModuleValue);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, orderedModuleValue(value[key])]));
}

export function moduleStoreConfigurationKey(data = {}, includeTimestamp = true) {
  const revision = getFirebaseModuleStoreRevision(data);
  const timestamp = includeTimestamp && data.moduleStoreUpdatedAt;
  const serverRevision = Number.isFinite(timestamp?.seconds) && Number.isFinite(timestamp?.nanoseconds)
    ? [timestamp.seconds, timestamp.nanoseconds] : parseModuleStoreRevision(timestamp);
  const manifest = data.moduleStoreManifest;
  const legacy = !manifest && (data.moduleStoreData ?? data.moduleStore);
  return JSON.stringify({ revision, serverRevision, manifest: orderedModuleValue(manifest || null),
    legacy: orderedModuleValue(legacy || null) });
}

// A fresh server configuration remains the authority. Its matching split read
// is shared with the first live snapshot and concurrent readers, never with a
// local/pending configuration. Only one configuration is retained in memory.
export function createServerModuleStoreLoader({ loadSplit }) {
  let current = null;
  return async function load(snapshot) {
    assertServerModuleStoreSnapshot(snapshot);
    if (!snapshot.exists()) { current = null; return null; }
    const data = snapshot.data();
    if (data?.moduleStoreManifest?.format !== 'split-v1') {
      current = null;
      return typeof data?.moduleStoreData === 'string' ? { data: data.moduleStoreData } : data?.moduleStore || null;
    }
    const key = getFirebaseModuleStoreRevision(data) ? moduleStoreConfigurationKey(data) : null;
    if (key && current?.key === key) return current.promise;
    const read = { key, promise: null };
    read.promise = Promise.resolve().then(() => loadSplit(data, { serverOnly: true })).catch(error => {
      if (current === read) current = null;
      throw error;
    });
    current = key ? read : null;
    return read.promise;
  };
}
