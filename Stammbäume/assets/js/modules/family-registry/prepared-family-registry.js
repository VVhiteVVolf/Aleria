import { PROJECT_FAMILY_PAYLOAD_PATH } from './project-family-payload.js';

export const EDITOR_REGISTRY_ID = 'editor-registry';
export const BIOGRAPHY_REPLACEMENTS_ID = 'biography-replacements';

const directory = new URL(`../../../../${PROJECT_FAMILY_PAYLOAD_PATH}/`, import.meta.url);
const bucketName = /^editor-registry-\d+-[0-9a-f]{40}\.bin$/;
const familyId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function loadAsset(file, fetchRef) {
  const response = await fetchRef(new URL(file, directory));
  if (!response.ok) throw new Error('Generated family data unavailable');
  return response;
}

async function loadBucket(file, fetchRef) {
  const response = await loadAsset(file, fetchRef);
  // The bucket is an application archive, served as opaque bytes by the CDN.
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
}

export async function loadPreparedFamilyRegistry(fetchRef = globalThis.fetch?.bind(globalThis)) {
  if (!fetchRef || typeof DecompressionStream !== 'function') return null;
  try {
    const { files, familyIds } = await (await loadAsset(`${EDITOR_REGISTRY_ID}.json`, fetchRef)).json();
    if (!Array.isArray(files) || !files.length || !files.every(file => bucketName.test(file))
      || new Set(files).size !== files.length || !Array.isArray(familyIds) || !familyIds.length
      || !familyIds.every(id => familyId.test(id)) || new Set(familyIds).size !== familyIds.length) return null;

    const buckets = await Promise.all(files.map(file => loadBucket(file, fetchRef)));
    if (!buckets.every(Array.isArray)) return null;
    const records = buckets.flat();
    if (records.length !== familyIds.length || !records.every(record => typeof record?.id === 'string'
      && record.id === record.family?.document?.id && Array.isArray(record.family?.persons))) return null;

    const byId = new Map(records.map(record => [record.id, record]));
    if (!familyIds.every(id => byId.has(id))) return null;
    return Object.freeze(familyIds.map(id => Object.freeze(byId.get(id))));
  } catch {
    return null;
  }
}

export async function loadPreparedBiographyReplacements(fetchRef = globalThis.fetch?.bind(globalThis)) {
  if (!fetchRef) return null;
  try {
    const response = await loadAsset(`${BIOGRAPHY_REPLACEMENTS_ID}.json`, fetchRef);
    const entries = await response.json();
    if (!Array.isArray(entries) || !entries.every(entry => Array.isArray(entry) && entry.length === 2
      && familyId.test(entry[0]) && Array.isArray(entry[1]) && entry[1].every(value => typeof value === 'string'))
      || new Set(entries.map(([id]) => id)).size !== entries.length) return null;
    return Object.freeze(Object.fromEntries(entries));
  } catch {
    return null;
  }
}
