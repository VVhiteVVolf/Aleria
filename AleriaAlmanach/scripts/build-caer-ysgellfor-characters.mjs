import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildAuthoredCharacterImport } from '../../CharakterDatenbank/lib/authored-character-import.mjs';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { YSGELLFOR_LOCAL_FIGURES } from '../modules/caer-ysgellfor/ysgellfor-people.mjs';
import { YSGELLFOR_BUILDING_CREW } from '../modules/caer-ysgellfor/ysgellfor-building-crew.mjs';
import { YSGELLFOR_KIN_FAMILIES } from '../../Stammbäume/assets/js/data/caer-ysgellfor/kin-families.js';
import { YSGELLFOR_FAMILY } from '../../Stammbäume/assets/js/data/gwynthor-fleischsammler/ysgellfor-family.js';
import { MAESREN_FAMILY } from '../../Stammbäume/assets/js/data/caer-ysgellfor/maesren-family.js';
import { GWENITHEN_FAMILY } from '../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { buildResidentCharacterCandidates, buildResidentCharacterExports, buildYsgellforFamilyCharacterCandidates, buildYsgellforFamilyCharacterExports, withBirthParents } from '../modules/caer-ysgellfor/family-character-content.mjs';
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
// Eine Person kann auch im Geburtsbaum stehen. Der Ortsdatensatz bestimmt den Hauptbaum.
const householdByPerson = new Map(YSGELLFOR_LOCAL_FIGURES
  .filter(person => !person.monasticSurname)
  .map(person => [person.worldPersonId, person.familyId]));
const localFamilies = [GWENITHEN_FAMILY, ...YSGELLFOR_NEW_FAMILIES.map(row => row.family), ...YSGELLFOR_KIN_FAMILIES];
const localCandidates = localFamilies.flatMap(family => buildResidentCharacterCandidates(family,
  family.persons.filter(person => householdByPerson.get(person.worldPersonId) === family.document.id)));
assert.deepEqual(localCandidates.map(candidate => candidate.worldPersonId).sort(), [...householdByPerson.keys()].sort());
// Cyran Craigddu hat bereits eine eigenständige Akte in Gwynthor.
const craftsmen = YSGELLFOR_BUILDING_CREW.filter(person => person.familyId !== 'craigddu');
const crewCandidates = localFamilies.flatMap(family => buildResidentCharacterCandidates(family,
  craftsmen.filter(person => person.familyId === family.document.id)));
const crewExports = buildResidentCharacterExports(craftsmen.map(person => ({
  ...person, currentLocation: 'Caer Ysgellfor · Bauauftrag am Lagerhaus', exportedAt: '2026-12-20T00:00:00.000Z'
})), crewCandidates);
const familyCandidates = [...foundingFamilyCandidates, ...localCandidates, ...crewCandidates];
const localExports = buildYsgellforLocalCharacterExports();
const exports = withBirthParents([...familyExports, ...localExports, ...crewExports], familyCandidates,
  [YSGELLFOR_FAMILY, MAESREN_FAMILY, ...localFamilies]);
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
  visitingCraftsmen: crewExports.length, unrelatedCharactersPreserved: preserved.length, firestoreWrites: false }));
