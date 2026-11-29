import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildAuthoredCharacterImport } from '../../CharakterDatenbank/lib/authored-character-import.mjs';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { GWENITHEN_FAMILY, GWENITHEN_LOCAL_PERSONS } from '../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { buildResidentCharacterCandidates, buildYsgellforFamilyCharacterCandidates, buildYsgellforFamilyCharacterExports } from '../modules/caer-ysgellfor/family-character-content.mjs';
import { buildYsgellforLocalCharacterExports } from '../modules/caer-ysgellfor/ysgellfor-characters.mjs';

const args = process.argv.slice(2);
const mode = args[0] || '--plan';
if (args.length > 1 || !['--plan', '--write', '--check'].includes(mode)) {
  throw new Error('Verwendung: build-caer-ysgellfor-characters.mjs [--plan|--write|--check]');
}

const root = new URL('../../', import.meta.url);
const readJson = path => readFile(new URL(path, root), 'utf8').then(JSON.parse);
const snapshotPath = 'CharakterDatenbank/generated/characters.snapshot.json';
const [registry, snapshot, report] = await Promise.all([
  readJson('CharakterDatenbank/registry.json'), readJson(snapshotPath), readJson('CharakterDatenbank/generated/sync-report.json')
]);
const feature = 'caer-ysgellfor';
const foundingFamilyCandidates = buildYsgellforFamilyCharacterCandidates();
const familyExports = buildYsgellforFamilyCharacterExports(foundingFamilyCandidates);
const familyCandidates = [...foundingFamilyCandidates, ...buildResidentCharacterCandidates(GWENITHEN_FAMILY, GWENITHEN_LOCAL_PERSONS),
  ...YSGELLFOR_NEW_FAMILIES.flatMap(({ family, residents }) => buildResidentCharacterCandidates(family, residents))];
const localExports = buildYsgellforLocalCharacterExports();
const exports = [...familyExports, ...localExports];
const ids = new Set(exports.map(({ character }) => character.id));
const existingRecords = await Promise.all(registry.records.filter(row => ids.has(row.firestoreDocumentId))
  .map(row => readJson(`CharakterDatenbank/${row.path}`)));
const projected = buildAuthoredCharacterImport({ registry, snapshot, report, existingRecords }, exports, feature, familyCandidates);
const otherCharacters = characters => characters.filter(character => !ids.has(character.id));
const preserved = otherCharacters(snapshot.characters);
assert.deepEqual(new Set(projected.records.map(({ record }) => record.character.id)), ids);
assert.deepEqual(otherCharacters(projected.snapshot.characters), preserved);

if (mode !== '--plan') {
  const check = mode === '--check';
  for (const entry of exports) {
    const target = new URL(entry.sourcePath, root);
    const content = JSON.stringify(entry, null, 2) + '\n';
    if (check) assert.equal(await readFile(target, 'utf8'), content, entry.sourcePath);
    else { await mkdir(new URL('.', target), { recursive: true }); await writeFile(target, content); }
  }
  await importAuthoredCharacters({ sources: exports.map(entry => entry.sourcePath), feature, check, familyCandidates });
  assert.deepEqual(otherCharacters((await readJson(snapshotPath)).characters), preserved);
}

console.log(JSON.stringify({ mode, familyFigures: familyExports.length, localFigures: localExports.length,
  unrelatedCharactersPreserved: preserved.length, firestoreWrites: false }));
