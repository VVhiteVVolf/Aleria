import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { MAESREN_FAMILY, MAESREN_LOCAL_PERSONS } from '../../Stammbäume/assets/js/data/caer-ysgellfor/maesren-family.js';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { buildResidentCharacterCandidates, buildResidentCharacterExports } from '../modules/caer-ysgellfor/family-character-content.mjs';

const [mode = '--check', ...rest] = process.argv.slice(2);
assert(rest.length === 0 && ['--check', '--write'].includes(mode));
const check = mode === '--check';
const root = new URL('../../', import.meta.url);
const familyCandidates = buildResidentCharacterCandidates(MAESREN_FAMILY, MAESREN_LOCAL_PERSONS);
const exports = buildResidentCharacterExports(MAESREN_LOCAL_PERSONS, familyCandidates);

for (const entry of exports) {
  const path = new URL(entry.sourcePath, root);
  const body = JSON.stringify(entry, null, 2) + '\n';
  if (check) assert.equal(await readFile(path, 'utf8'), body, entry.sourcePath);
  else {
    await mkdir(new URL('.', path), { recursive: true });
    await writeFile(path, body);
  }
}
console.log(JSON.stringify(await importAuthoredCharacters({
  feature: 'caer-ysgellfor-maesren', sources: exports.map(entry => entry.sourcePath), familyCandidates, check
})));
