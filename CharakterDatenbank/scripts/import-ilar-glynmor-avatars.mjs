import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import '../../AleriaAlmanach/modules/image-library/image-library-model.js';
import { confirmCharacterRecordProjection } from '../lib/character-record-confirmation.mjs';
import { mergeCharacterRecordProjections } from '../lib/character-record-projections.mjs';

const id = 'person--glynmor--person-f1b4fd4f';
const recordPath = `records/familien/glynmor/ilar-glynmor--${id}/character.json`;
const receipt = 'Charakter Archiv Exporte/Glynmor/ilar-glynmor-avatars-20261228.json';
const exportedAt = '2026-12-28T18:55:17.000Z';
const assets = '/AleriaAlmanach/assets/glynmor/avatars/ilar-glynmor';
const library = globalThis.AleriaCharacterImageSets;
const sets = [
  ['01', 'Standard', ['Redend', 'Amüsiert', 'Nachdenklich', 'Misstrauisch', 'Überrascht',
    'Missbilligend', 'Entschlossen', 'Verärgert', 'Ahnungslos']],
  ['10', 'Erklären, Nachfragen und Befragen', ['Erläutern', 'Präzisieren', 'Nachhaken', 'Rückfrage',
    'Schrittweise', 'Folgen', 'Verstanden?', 'Widerspruch', 'Fazit']],
  ['15', 'Angst und Wachsamkeit', ['Aufgeschreckt', 'Zurückweichen', 'Aufhorchen', 'Zurückblicken',
    'Schutz suchen', 'Mut fassen', 'Panik bändigen', 'Gefahr abschätzen', 'Entwarnung']]
];

function prepareMedia(portrait) {
  const imageSets = sets.map(([number, name, labels]) => ({
    id: number === '01' ? library.defaultId : 'set-' + number, name, portrait,
    createdAt: exportedAt, updatedAt: exportedAt,
    emotes: labels.map((label, index) => ({
      img: `${assets}/ilar-glynmor-set-${number}-${String(index + 1).padStart(2, '0')}.png`, label
    }))
  }));
  const media = library.prepareStorage({ imageSets });
  assert.deepEqual(media.imageSets, imageSets);
  assert.equal(new Set(imageSets.flatMap(set => set.emotes.map(emote => emote.img))).size, 27);
  return media;
}

// Each working copy supplies its own record. No biography, inventory, game
// state or local annotations are transferred between database versions.
export function projectIlarAvatars({ registry, snapshot, report, record }) {
  const matches = registry.records.filter(row => row.firestoreDocumentId === id || row.worldPersonId === id
    || row.firestoreDocumentIds?.includes(id));
  assert.equal(matches.length, 1, 'Uneindeutige Zuordnung für Ilar Glynmor.');
  const [row] = matches;
  assert.equal(row.path, recordPath);
  assert.equal(row.recordId, record.recordId);
  assert.equal(row.worldPersonId, id);
  assert.equal(row.firestoreDocumentId, id);
  assert.equal(record.identity.worldPersonId, id);
  assert.equal(record.sync.contentHash, row.contentHash);
  const people = snapshot.characters.filter(person => person.id === id || person.identity?.worldPersonId === id
    || person.genealogy?.worldPersonId === id || person.localRecord?.firestoreDocumentIds?.includes(id));
  assert.equal(people.length, 1);
  const [person] = people;
  assert.equal(person.localRecord.contentHash, row.contentHash);
  const media = prepareMedia(person.portrait);
  for (const profile of [person, record.character]) {
    assert.equal(profile.id, id);
    assert.equal(profile.name, 'Ilar Glynmor');
    assert.equal(profile.identity.worldPersonId, id);
    assert.equal(profile.portrait, '../Stammbäume/assets/images/portraits/haus-glynmor/person-f1b4fd4f.jpg');
    const empty = !profile.imageSets?.length && !profile.emotes?.length && !profile.activeImageSetId
      && !profile.emotesOverride && !profile.imageSetsOverride;
    const installed = Object.entries(media).every(([key, value]) => isDeepStrictEqual(profile[key], value));
    assert(empty || installed, 'Ilars vorhandene Bildauswahl weicht ab. Kein automatischer Austausch.');
  }
  assert(Date.parse(record.sync.sourceExportedAt) <= Date.parse(exportedAt), 'Neuere Figurenakte vorgefunden.');
  const { projection, exported } = confirmCharacterRecordProjection({
    record, path: row.path, snapshotCharacter: person, sourcePath: receipt, now: exportedAt,
    character: { ...record.character, ...media }, person: { ...person, ...media },
    exportedCharacter: { id, name: person.name, ...media, updatedAt: exportedAt }
  });
  exported.mergeStrategy = 'replace-reviewed-metadata-fields';
  const result = mergeCharacterRecordProjections({ registry, snapshot, report }, [projection], [exported], snapshot.charTabs);
  assert.equal(result.registry.records.length, registry.records.length);
  assert.equal(result.snapshot.characters.length, snapshot.characters.length);
  assert(registry.records.every((old, i) => old === row || result.registry.records[i] === old));
  assert(snapshot.characters.every((old, i) => old === person || result.snapshot.characters[i] === old));
  return { ...result, exported, record: projection.record };
}

async function run(mode) {
  const root = new URL('../../', import.meta.url);
  const filenames = {
    registry: 'CharakterDatenbank/registry.json',
    snapshot: 'CharakterDatenbank/generated/characters.snapshot.json',
    report: 'CharakterDatenbank/generated/sync-report.json',
    record: 'CharakterDatenbank/' + recordPath,
    exported: receipt
  };
  const before = new Map();
  const read = async file => readFile(file, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  const input = {};
  for (const [key, path] of Object.entries(filenames)) {
    const file = new URL(path, root);
    const data = await read(file);
    before.set(key, { file, data });
    if (key !== 'exported') {
      assert(data, 'Fehlende Quelle: ' + path);
      input[key] = JSON.parse(data);
    }
  }
  const result = projectIlarAvatars(input);
  const images = result.exported.character.imageSets.flatMap(set => set.emotes.map(emote => emote.img));
  for (const image of images) {
    const bytes = await readFile(new URL(image.slice(1), root));
    assert(bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47, image);
  }
  const changes = [];
  for (const [key, { file, data }] of before) {
    const text = JSON.stringify(result[key], null, 2) + '\n';
    if (data === text) continue;
    assert(key !== 'exported' || data === null, 'Abweichender Bildbeleg vorhanden.');
    assert(mode !== '--check', 'Veraltete Projektion: ' + filenames[key]);
    changes.push({ file, text });
  }
  if (mode === '--write' && changes.length) {
    for (const { file, data } of before.values()) {
      assert(await read(file) === data, 'Datei zwischenzeitlich geändert: ' + file.pathname);
    }
    for (const { file, text } of changes) {
      const temp = new URL(file.href + '.ilar-' + process.pid + '.tmp');
      await writeFile(temp, text, { flag: 'wx' });
      await rename(temp, file);
    }
  }
  console.log(JSON.stringify({ mode, id, images: images.length, changedFiles: changes.length,
    records: result.registry.records.length, firestoreWrites: false }));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [mode = '--plan', ...extra] = process.argv.slice(2);
  assert(!extra.length && ['--plan', '--check', '--write'].includes(mode), 'Erwartet wird --plan, --check oder --write.');
  await run(mode);
}
