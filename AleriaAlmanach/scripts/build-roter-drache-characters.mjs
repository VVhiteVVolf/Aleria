import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildAuthoredCharacterImport } from '../../CharakterDatenbank/lib/authored-character-import.mjs';
import { buildCharacterDatabase, normalizeCharacterDatabaseKey } from '../../CharakterDatenbank/lib/character-database-model.mjs';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { DRACHE_PEOPLE } from '../modules/roter-drache/roter-drache-roster.mjs';

const feature = 'roter-drache';
const venue = 'Zum Roten Drachen';
const exportedAt = '2026-12-05T00:00:00.000Z';
const root = new URL('../../', import.meta.url);
const snapshotPath = 'CharakterDatenbank/generated/characters.snapshot.json';
const readJson = path => readFile(new URL(path, root), 'utf8').then(JSON.parse);

function exportProfile(profile) {
  const { id, key, name, role, portrait, avatar, bio, age, gender, origin, faction, group, family, aliases } = profile;
  const birth = age ? String(1740 - age) : '';
  const sex = { weiblich: 'female', männlich: 'male' }[gender] || 'unknown';
  const worldPersonId = `person--${feature}--${key}`;
  const workplace = group !== 'Stammgäste';
  return {
    type: 'aleria-character', version: 1, exportedAt, assignedTab: venue,
    sourcePath: `Charakter Archiv Exporte/Module/${venue}/Figuren/${key}.json`,
    character: {
      id, name, title: role, role, portrait, bio, gender: sex, fraktion: faction,
      ...(age ? { age, birth } : {}),
      ...(origin ? { origin } : {}),
      ...(aliases ? { aliases } : {}),
      ...(avatar !== portrait ? { emotes: [{ label: 'Neutral', img: avatar }] } : {}),
      archived: false,
      status: 'active',
      relevance: 'minor',
      taxonomyPath: 'Cenyr > Celtigerns Wacht > Llamreis Ankunft',
      ...(workplace ? { currentLocation: venue } : {}),
      identity: { worldPersonId },
      genealogy: { worldPersonId, sex, ...(birth ? { birth } : {}), sources: [] },
      biography: {
        schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: name,
        stats: [
          { label: 'Name', value: name },
          ...(age ? [{ label: 'Alter 1740', value: `${age} Jahre` }] : []),
          { label: 'Tätigkeit', value: role },
          ...(origin ? [{ label: 'Herkunft', value: origin }] : [])
        ],
        biography: {
          portrait,
          biographyTitle: role,
          biographyText: family ? `<p>${bio}</p><p>${family}</p>` : `<p>${bio}</p>`,
          documentsTitle: workplace ? 'Arbeitsort' : 'Anlaufpunkt',
          documents: [{ title: venue, text: 'Taverne, Herberge und Brauhaus an der Straße zwischen Gwynthor und Rhosmere',
            link: '/AleriaAlmanach/AleriaAlmanach.html?entry=zum-roten-drachen-taverne' }]
        }
      }
    }
  };
}

const [mode = '--plan', ...extra] = process.argv.slice(2);
assert(!extra.length && ['--plan', '--check', '--write'].includes(mode),
  'Verwendung: build-roter-drache-characters.mjs [--plan|--check|--write]');

const exports = DRACHE_PEOPLE.filter(profile => !profile.existing).map(exportProfile);
const [registry, snapshot, report] = await Promise.all([
  readJson('CharakterDatenbank/registry.json'), readJson(snapshotPath), readJson('CharakterDatenbank/generated/sync-report.json')
]);
const ids = new Set(exports.map(({ character }) => character.id));
const recordedProfiles = DRACHE_PEOPLE.filter(profile => profile.existing);
for (const { id, name } of recordedProfiles) {
  assert(snapshot.characters.some(character => character.id === id), `Bestehendes Profil fehlt: ${name} (${id}).`);
  assert(snapshot.charTabs.map[venue].includes(id), `Bestehende Reiterzuordnung fehlt: ${name} (${id}).`);
}

// Test the existing full archive merge for actual namesakes before the limited import.
for (const { character } of exports) {
  const name = normalizeCharacterDatabaseKey(character.name);
  const namesakes = snapshot.characters.filter(person => person.id !== character.id && normalizeCharacterDatabaseKey(person.name) === name);
  if (!namesakes.length) continue;
  const result = buildCharacterDatabase({ characters: [...namesakes, character] }, []);
  assert.equal(result.records.length, namesakes.length + 1, `Import würde unabhängige Figuren namens ${character.name} zusammenführen.`);
}

const existingRecords = await Promise.all(registry.records.filter(row => ids.has(row.firestoreDocumentId))
  .map(row => readJson(`CharakterDatenbank/${row.path}`)));
const projected = buildAuthoredCharacterImport({ registry, snapshot, report, existingRecords }, exports, feature);
const others = characters => characters.filter(character => !ids.has(character.id));
assert.deepEqual(new Set(projected.records.map(({ record }) => record.character.id)), ids);
assert.deepEqual(others(projected.snapshot.characters), others(snapshot.characters));
assert.deepEqual(projected.registry.records.filter(row => !ids.has(row.firestoreDocumentId)),
  registry.records.filter(row => !ids.has(row.firestoreDocumentId)));

if (mode !== '--plan') {
  const check = mode === '--check';
  for (const entry of exports) {
    const target = new URL(entry.sourcePath, root);
    const content = JSON.stringify(entry, null, 2) + '\n';
    if (check) {
      assert.equal(await readFile(target, 'utf8'), content, entry.sourcePath);
    } else {
      await mkdir(new URL('.', target), { recursive: true });
      await writeFile(target, content);
    }
  }
  await importAuthoredCharacters({ sources: exports.map(entry => entry.sourcePath), feature, check });
  assert.deepEqual(others((await readJson(snapshotPath)).characters), others(snapshot.characters));
}

console.log(JSON.stringify({ mode, newProfiles: exports.length, existingVenueProfiles: recordedProfiles.length,
  existingProfilesPreserved: others(snapshot.characters).length, firestoreWrites: false }));
