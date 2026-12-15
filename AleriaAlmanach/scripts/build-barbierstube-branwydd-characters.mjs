import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { createCharacterMatchResolver } from '../modules/character-genealogy/person-identity.js';
import { buildBranwyddStaffCharacters } from '../modules/barbierstube-branwydd/barbierstube-characters.mjs';
import { BARBER_ID } from '../modules/barbierstube-branwydd/barbierstube-layout.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) {
  throw new Error('Aufruf: node scripts/build-barbierstube-branwydd-characters.mjs [--check]');
}
const check = args.includes('--check');
const root = new URL('../../', import.meta.url);
const staff = buildBranwyddStaffCharacters();
const snapshot = JSON.parse(await readFile(new URL('CharakterDatenbank/generated/characters.snapshot.json', root), 'utf8'));
const matchCharacter = createCharacterMatchResolver(snapshot.characters);
assert.equal(new Set(staff.map(({ candidate }) => candidate.worldPersonId)).size, staff.length);
for (const { candidate, source } of staff) {
  assert.match(candidate.personId, /^[a-z0-9-]+$/);
  const match = matchCharacter(candidate);
  if (match && (match.characterId !== source.character.id || match.character.localRecord?.authoredFeature !== BARBER_ID)) {
    throw new Error(`Vorhandene Figurenakte für ${candidate.displayName} prüfen: ${match.characterId}`);
  }
}

for (const { source } of staff) {
  const url = new URL(source.sourcePath, root);
  const text = JSON.stringify(source, null, 2) + '\n';
  if (check) {
    assert.equal(await readFile(url, 'utf8'), text, `Veralteter Figurenexport: ${source.sourcePath}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, text);
  }
}
const result = await importAuthoredCharacters({
  sources: staff.map(({ source }) => source.sourcePath),
  familyCandidates: staff.map(({ candidate }) => candidate),
  feature: BARBER_ID, check
});
console.log(`${result.imported} Figuren der Barbierstube ${check ? 'geprüft' : 'übernommen'}, ${result.existingCharactersPreserved} weitere Akten erhalten.`);
