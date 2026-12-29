import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { activeWatch, formerWatchman } from '../../AleriaAlmanach/modules/gwynthor-stadtwache/watch-roster.mjs';

const read = async file => JSON.parse(await readFile(new URL('../' + file, import.meta.url), 'utf8'));
const { records } = await read('registry.json');
const family = records.filter(record => record.primary.id === 'haus-brynfael');
const edric = 'person--gwynthor-stadtwache--edric-brynfael';
const ffraid = 'person--glynmor--person-8615e1f2';
const eira = 'person--haus-brynfael--eira-brynfael';

async function character(id) {
  const rows = records.filter(row => row.worldPersonId === id);
  assert.equal(rows.length, 1, id);
  const [row] = rows;
  assert.equal(row.familyStatus, 'linked');
  const result = await read(row.path);
  assert.equal(result.character.id, row.firestoreDocumentId);
  assert.equal(result.character.genealogy.worldPersonId, id);
  assert.ok(result.character.portrait);
  return result.character;
}

test('Alle benannten Brynfael haben genau eine Akte und ihren eigenen Dienst', async () => {
  assert.equal(family.length, 9);
  const members = await Promise.all(family.map(row => character(row.worldPersonId)));
  const names = pattern => members.filter(person => pattern.test(person.title)).map(person => person.name).sort();
  assert.deepEqual(names(/Waffenknecht/), ['Brynmor Brynfael', 'Cledwyn Brynfael', 'Gethin Brynfael']);
  assert.deepEqual(names(/Kammerdiener|Zofe/), ['Meilyr Brynfael', 'Nia Brynfael']);
  const watchIds = new Set(activeWatch.map(member => member.id));
  for (const person of members) {
    assert.equal(watchIds.has(person.id), person.fraktion === 'Cochllamwyr', person.name);
    if (person.id !== edric) assert.match(person.portrait, /portraits\/haus-brynfael\/.+-v1\.webp$/);
  }
});

test('Ehe und Kind sind mit den ursprünglichen Identitäten in beide Richtungen verknüpft', async () => {
  const [father, mother, child] = await Promise.all([edric, ffraid, eira].map(character));
  const related = (person, group) => person.genealogy.relationships[group].map(link => link.worldPersonId).sort();
  assert.deepEqual(related(father, 'partners'), [ffraid]);
  assert.deepEqual(related(mother, 'partners'), [edric]);
  assert.deepEqual(related(child, 'parents'), [edric, ffraid].sort());
  for (const parent of [mother, father]) assert.deepEqual(related(parent, 'children'), [eira]);
});

test('Wachakten sind erreichbar und Edrics und Ilars Avatarsets bleiben erhalten', async () => {
  for (const member of [...activeWatch, formerWatchman]) {
    const person = await character(member.id);
    assert.equal(person.name, member.name);
    assert.equal(person.genealogy.status, member.status);
    if (person.id === edric || person.name === 'Ilar Glynmor') {
      assert.deepEqual(person.imageSets.map(set => set.emotes.length), [9, 9, 9]);
    }
  }
});
