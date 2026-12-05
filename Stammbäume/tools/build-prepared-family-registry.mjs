import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { BIOGRAPHY_REPLACEMENTS_ID, EDITOR_REGISTRY_ID } from '../assets/js/modules/family-registry/prepared-family-registry.js';

const BUCKET_COUNT = 12;

function bucketFor(id) {
  let hash = 0;
  for (const character of id) hash = (Math.imul(31, hash) + character.charCodeAt(0)) >>> 0;
  return hash % BUCKET_COUNT;
}

function json(value) {
  return Buffer.from(JSON.stringify(value) + '\n');
}

export function buildPreparedFamilyRegistry(registry, biographyCatalog) {
  const buckets = Array.from({ length: BUCKET_COUNT }, () => []);
  for (const record of registry) buckets[bucketFor(record.id)].push(record);

  // Keep the source order in the manifest. An inserted family then changes
  // only its own bucket and the manifest, even when appended before other IDs.
  const assets = buckets.map((records, index) => {
    const bytes = gzipSync(json(records));
    const identity = createHash('sha1').update(bytes).digest('hex');
    return [`${EDITOR_REGISTRY_ID}-${index}-${identity}.bin`, bytes];
  });
  const manifest = { files: assets.map(([name]) => name), familyIds: registry.map(record => record.id) };
  const replacements = Object.entries(biographyCatalog).flatMap(([id, entry]) => entry.replacedDefaultFingerprints?.length
    ? [[id, entry.replacedDefaultFingerprints]] : []);

  return [
    [`${EDITOR_REGISTRY_ID}.json`, json(manifest)],
    [`${BIOGRAPHY_REPLACEMENTS_ID}.json`, json(replacements)],
    ...assets,
  ];
}
