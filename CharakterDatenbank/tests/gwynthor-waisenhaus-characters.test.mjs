import test from 'node:test';
import assert from 'node:assert/strict';
import { WAISENHAUS_CHILDREN } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-children.mjs';
import { childAvatars as avatars } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-avatars.mjs';
import { childCharacterId } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-characters.mjs';
import { createWaisenhausModule } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-module.mjs';
import { createLocalCharacterDirectory } from '../../AleriaAlmanach/modules/characters/character-directory-local.mjs';
import { buildCharacterDatabase, markCharacterDatabaseOverlay } from '../lib/character-database-model.mjs';
import { projectWaisenhausCharacters } from '../lib/gwynthor-waisenhaus-characters.mjs';

function fixture() {
  const charTabs = { tabs: ['Alle', 'Gwynthor'], map: { Gwynthor: ['other'] },
    subtabs: { Gwynthor: ['Familie'] }, subtabMap: { Gwynthor: { Familie: ['other'] } } };
  const row = { recordId: 'character--other', firestoreDocumentId: 'other', familyStatus: 'linked',
    primary: { kind: 'family' }, worldPersonId: 'person--other' };
  return {
    registry: { schema: 'aleria.character-registry', records: [row], directoryVersion: 1, charTabs, sourceOverlays: ['older.json'] },
    snapshot: { characters: [{ id: 'other', name: 'Sairwen', age: 13, identity: { worldPersonId: 'person--other' },
      inventory: { items: ['keep'] }, localRecord: { firestoreDocumentIds: ['other'] } }], charTabs },
    report: { summary: { total: 1 }, pending: [], duplicateWorldPersonIds: [] }
  };
}

test('Nur die zehn aufgenommenen Kinder erhalten verlinkbare Akten, Biografien und Standardavatare', () => {
  const { records, registry, snapshot } = projectWaisenhausCharacters(fixture(), avatars);
  assert.equal(records.length, 10);
  assert.equal(registry.count, 11);
  assert.equal(records.flatMap(item => item.record.character.emotes).length, 99);
  assert.throws(() => childCharacterId('freier-waisenplatz-1'));
  for (const child of WAISENHAUS_CHILDREN) {
    const id = childCharacterId(child.id);
    const { record, path } = records.find(item => item.record.character.id === id);
    const { character } = record;
    assert.equal(id, `person--gwynthor-waisenhaus--${child.id}`);
    assert.equal(record.recordId, `character--${id}`);
    assert.equal(path, `records/orte/gwynthor/${child.id}--${id}/character.json`);
    assert.equal(record.identity.worldPersonId, id);
    assert.equal(record.classification.familyStatus, 'pending');
    assert.deepEqual(record.links.familyTree, []);
    assert.equal(character.name, child.name);
    assert.equal(character.age, child.age);
    assert.equal(character.bio, child.text);
    assert.equal(character.fraktion, 'Rhoslyn-Draig-Haus');
    assert.equal(character.genealogy.houseId, '');
    assert.deepEqual(character.biography.stats.slice(2, 5).map(stat => stat.value), [child.naming, child.hair, child.eyes]);
    assert.equal(character.activeImageSetId, 'standard');
    assert.equal(character.portrait, `/AleriaAlmanach/assets/gwynthor-waisenhaus/portraits/${child.id}-v2.webp`);
    assert.equal(character.imageSets[0].portrait, character.portrait);
    assert.equal(character.biography.biography.portrait, character.portrait);
    assert.deepEqual(character.imageSets[0].emotes, avatars(child.id));
    assert.deepEqual(character.emotes, character.imageSets[0].emotes);
    assert.equal(snapshot.charTabs.map.Gwynthor.filter(key => key === id).length, 1);
    assert.equal(registry.records.find(row => row.firestoreDocumentId === id).directory.fields.identity.worldPersonId, id);
  }
});

test('Gleichnamige und gleichaltrige Personen bleiben auch bei einem späteren Gesamtabgleich getrennt', () => {
  const original = fixture();
  const before = structuredClone(original);
  const result = projectWaisenhausCharacters(original, avatars);
  assert.deepEqual(original, before);
  assert.deepEqual(result.snapshot.characters[0], before.snapshot.characters[0]);
  assert.deepEqual(result.registry.records[0], before.registry.records[0]);
  assert.deepEqual(result.snapshot.charTabs.subtabMap, before.snapshot.charTabs.subtabMap);
  assert.deepEqual(projectWaisenhausCharacters(result, avatars), result);
  const resident = result.exports.find(entry => entry.character.name === 'Sairwen');
  const overlay = markCharacterDatabaseOverlay(structuredClone(resident.character), resident);
  const merged = buildCharacterDatabase({ characters: [...original.snapshot.characters, overlay] });
  assert.equal(merged.records.length, 2);
  assert.deepEqual(merged.records.map(item => item.record.identity.worldPersonId).sort(),
    [childCharacterId('sairwen'), 'person--other']);
});

test('Das Figurenregister findet alle Besetzungs-IDs und lädt die Bilder erst beim Öffnen der Akte', async () => {
  const initial = fixture();
  const { registry, records } = projectWaisenhausCharacters(initial, avatars);
  const requests = [];
  const directory = createLocalCharacterDirectory({ fetch: async url => {
    requests.push(url.pathname);
    const data = url.pathname.endsWith('/registry.json') ? registry
      : records.find(item => url.pathname.endsWith('/' + item.path))?.record;
    return { ok: !!data, json: async () => data };
  } });
  const index = await directory.loadPackagedSummaries();
  const summaries = index.project(initial.snapshot.characters);
  assert.equal(summaries.length, 11);
  assert.equal(summaries.filter(person => person.name === 'Sairwen').length, 2);
  assert.equal(requests.length, 1);
  for (const id of createWaisenhausModule().sessionCast) {
    const summary = summaries.find(person => person.id === id);
    assert.equal(summary.imageSets, undefined);
    const full = await directory.loadFull(id);
    assert.equal(full.id, id);
    assert.equal(full.emotes.length, id === childCharacterId('maelric') ? 18 : 9);
    assert.equal(full.portrait, summary.portrait);
  }
  assert.equal(requests.length, 11);
});

test('Fremde Kennungen, geänderte Akten und unvollständige oder vertauschte Bildreihen blockieren den Import', () => {
  const registryCollision = fixture();
  registryCollision.registry.records[0].worldPersonId = childCharacterId('liv');
  assert.throws(() => projectWaisenhausCharacters(registryCollision, avatars), /Fremde Belegung/);
  const aliasCollision = fixture();
  aliasCollision.snapshot.characters[0].localRecord.firestoreDocumentIds.push(childCharacterId('leif'));
  assert.throws(() => projectWaisenhausCharacters(aliasCollision, avatars), /anderen Akte/);
  const changed = projectWaisenhausCharacters(fixture(), avatars);
  changed.snapshot.characters.at(-1).bio = 'Neuere Biografie';
  assert.throws(() => projectWaisenhausCharacters(changed, avatars), /vorhandene Einträge/);
  assert.throws(() => projectWaisenhausCharacters(fixture(), key => avatars(key).slice(0, 9)), /Maelric/);
  assert.throws(() => projectWaisenhausCharacters(fixture(), key => avatars(key === 'liv' ? 'irma' : key)), /Avatarzuordnung/);
});
