import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { FAMILY_REGISTRY } from '../../Stammbäume/assets/js/data/families.registry.js';
import { buildAuthoredCharacterImport } from '../../CharakterDatenbank/lib/authored-character-import.mjs';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { buildSelfaenCharacterCandidates, buildSelfaenCharacterExports, SELFAEN_CHARACTER_FEATURE } from '../modules/selfaen-schmiede/selfaen-characters.mjs';

const args = process.argv.slice(2);
const mode = args[0] || '--plan';
if (args.length > 1 || !['--plan', '--write', '--check'].includes(mode)) {
  throw new Error('Verwendung: build-selfaen-characters.mjs [--plan|--write|--check]');
}

const root = new URL('../../', import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const hash = source => createHash('sha256').update(source).digest('hex');
const registryPath = 'CharakterDatenbank/registry.json';
const snapshotPath = 'CharakterDatenbank/generated/characters.snapshot.json';
const reportPath = 'CharakterDatenbank/generated/sync-report.json';
const registryPaths = [registryPath, snapshotPath, reportPath];
const beforeBytes = await Promise.all(registryPaths.map(path => readFile(new URL(path, root))));
const [registry, snapshot, report] = beforeBytes.map(bytes => JSON.parse(bytes));

const candidates = buildSelfaenCharacterCandidates(FAMILY_REGISTRY);
const exports = buildSelfaenCharacterExports(candidates);
const ids = new Set(exports.map(entry => entry.character.id));
assert.equal(ids.size, 5);
const recordPath = row => `CharakterDatenbank/${row.path}`;
const existingRecords = await Promise.all(registry.records.filter(row => ids.has(row.firestoreDocumentId)).map(row => readJson(recordPath(row))));
const preview = buildAuthoredCharacterImport({ registry, snapshot, report, existingRecords }, exports, SELFAEN_CHARACTER_FEATURE, candidates);
assert.deepEqual(new Set(preview.records.map(item => item.record.character.id)), ids);
for (const { record } of preview.records) {
  assert.equal(record.classification.familyStatus, 'linked');
  assert.equal(record.identity.worldPersonId, record.character.id);
  assert.deepEqual(record.links.firestore.documentIds, [record.character.id]);
}

const selectedRecordIds = new Set(preview.records.map(item => item.record.recordId));
const foreignRows = rows => rows.filter(row => !selectedRecordIds.has(row.recordId));
const foreignCharacters = source => source.characters.filter(character => !ids.has(character.id));
const foreignRegistry = foreignRows(registry.records);
const foreignSnapshot = foreignCharacters(snapshot);
const foreignPending = foreignRows(report.pending);
function verifyOtherData(projections) {
  assert.deepEqual(foreignRows(projections.registry.records), foreignRegistry);
  assert.deepEqual(foreignCharacters(projections.snapshot), foreignSnapshot);
  assert.deepEqual(foreignRows(projections.report.pending), foreignPending);
}
verifyOtherData(preview);

async function hashRecords() {
  const files = [];
  const batchSize = 32;
  for (let first = 0; first < foreignRegistry.length; first += batchSize) {
    files.push(...await Promise.all(foreignRegistry.slice(first, first + batchSize).map(async row => {
      const path = recordPath(row);
      return { path, sha256: hash(await readFile(new URL(path, root))) };
    })));
  }
  return files;
}

if (mode !== '--plan') {
  const check = mode === '--check';
  const protectedBefore = check ? [] : await hashRecords();
  const currentBytes = await Promise.all(registryPaths.map(path => readFile(new URL(path, root))));
  assert.deepEqual(currentBytes, beforeBytes, 'Die Charakterdatenbank wurde seit der Vorschau geändert.');

  for (const entry of exports) {
    const target = new URL(entry.sourcePath, root);
    const content = `${JSON.stringify(entry, null, 2)}\n`;
    if (check) assert.equal(await readFile(target, 'utf8'), content, entry.sourcePath);
    else {
      await mkdir(new URL('.', target), { recursive: true });
      await writeFile(target, content);
    }
  }
  await importAuthoredCharacters({ sources: exports.map(entry => entry.sourcePath), feature: SELFAEN_CHARACTER_FEATURE, familyCandidates: candidates, check });
  const [nextRegistry, nextSnapshot, nextReport] = await Promise.all(registryPaths.map(readJson));
  verifyOtherData({ registry: nextRegistry, snapshot: nextSnapshot, report: nextReport });
  if (!check) assert.deepEqual(await hashRecords(), protectedBefore);
}

console.log(JSON.stringify({ mode, feature: SELFAEN_CHARACTER_FEATURE, characters: ids.size,
  snapshotBefore: snapshot.characters.length, snapshotAfter: preview.snapshot.characters.length,
  unrelatedProfiles: foreignSnapshot.length, unrelatedRecords: foreignRegistry.length, externalWrites: false }));
