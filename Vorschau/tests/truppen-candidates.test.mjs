import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readCandidates, buildCandidates, formationAppointments, searchCandidates, isLocalPortrait } from '../Truppenwerkstatt/candidates.mjs';
import { ships } from '../Truppenwerkstatt/ship-templates.generated.mjs';
import { shipOnlyPeople } from '../Truppenwerkstatt/formation-templates.mjs';

const [roster, kingdom] = await Promise.all(['roster', 'kingdom'].map(async source => {
  const file = new URL(`../Herrschaftsverwaltung/${source}.generated.json`, import.meta.url);
  return JSON.parse(await readFile(file, 'utf8'));
}));
const directory = buildCandidates(roster, kingdom, shipOnlyPeople);
const search = (filters, assignments = new Map()) => searchCandidates(directory.all, assignments, filters);

test('Das Werkstattverzeichnis erhält alle freigegebenen Suchfelder ohne Entwurfsdaten', async () => {
  const file = new URL('../Truppenwerkstatt/candidates.generated.json', import.meta.url);
  const rows = JSON.parse(await readFile(file, 'utf8'));
  const published = readCandidates(rows);
  assert.equal(published.all.length, directory.all.length);
  const expected = new Map(directory.all.map(person => [person.id, person]));
  for (const row of published.all) {
    const original = expected.get(row.id);
    assert.ok(original);
    assert.deepEqual({ approximate: undefined, ...row }, original);
  }
  assert.ok(rows.every(row => !('appointments' in row)));
});

test('Die Hof- und Stammbaumdaten verwenden die Personenkennungen aller vier Schiffsbesatzungen', () => {
  assert.equal(new Set(directory.all.map(person => person.id)).size, directory.all.length);
  for (const ship of ships) {
    for (const person of ship.roles.flatMap(role => role.seats).filter(Boolean)) {
      const match = directory.getPerson(person.id);
      assert.equal(match?.name, person.name.replace(/^Lady /, ''), person.name);
      assert.equal(match.portrait, person.portrait);
    }
  }
  assert.equal(search({ query: 'murdo marlon', kind: 'crew' })[0].name, 'Murdo Marlòn');
  assert.equal(search({ query: 'angus lonan', withPortrait: true }).length, 0);
  assert.equal(directory.getPerson('nicht-im-verzeichnis'), null);
});

test('Direkte Namen gehen indirekten Hofbezügen vor, der Entwurf erhält nur die drei Personenfelder', () => {
  const [arian] = search({ query: 'Saethwyr Arian' });
  assert.equal(arian.id, 'person--haus-saethwyr--arian-saethwyr');
  const person = directory.getPerson(arian.id);
  assert.deepEqual(Object.keys(person).sort(), ['id', 'name', 'portrait']);
  assert.ok(isLocalPortrait(person.portrait));
  person.name = 'Entwurfsname';
  assert.equal(directory.getPerson(arian.id).name, 'Arian Saethwyr');
  assert.ok(search({ query: 'Arian Gwynthor', sex: 'female', kind: 'house', hideMinors: true })
    .some(row => row.id === arian.id));
});

test('Gleiche Namen bleiben getrennt, mehrere Familien und Dienste bleiben pro ID suchbar', () => {
  const people = [
    { id: 'a', name: 'Fion', alias: 'Ael', age: 16 },
    { id: 'b', name: 'Fion', age: null },
  ];
  const sources = { houses: [], free: [], people: [] };
  const index = buildCandidates({
    ...sources, people, tree: [{ id: 'a', family: 'Brân', families: ['Brân', 'Adler'], regions: ['Küste'] }],
    houses: [
      { name: 'Seewacht', candidates: [{ id: 'a', kind: 'service' }] },
      { name: 'Hochfels', candidates: [{ id: 'a', kind: 'knight' }] },
    ],
  }, sources);
  const ids = filters => searchCandidates(index.all, new Map(), filters).map(row => row.id);
  assert.deepEqual(ids({ query: 'Fion' }), ['a', 'b']);
  assert.deepEqual(ids({ query: 'Ael Adler Bran Kuste', kind: 'service' }), ['a']);
  assert.deepEqual(ids({ query: 'Seewacht Hochfels', kind: 'knight' }), ['a']);
  assert.deepEqual(ids({ hideMinors: true }), ['b']);
  assert.deepEqual(ids({ minAge: 16, maxAge: 16 }), ['a']);
});

test('Besetzungsstatus und Rollensuche folgen ausschließlich dem offenen Entwurf', () => {
  const person = directory.getPerson('person--haus-saethwyr--arian-saethwyr');
  const formation = {
    roles: [{ id: 'r1', title: 'Wachhabende' }, { id: 'r2', title: 'Lotse' }],
    posts: [{ id: 'a', roleId: 'r1', person }, { id: 'b', roleId: 'r2', person }, { id: 'c', roleId: 'r2', person: null }],
  };
  const assigned = formationAppointments(formation);
  const results = search({ availability: 'assigned', query: 'Wachhabende' }, assigned);
  assert.deepEqual(results.map(row => row.id), [person.id]);
  assert.deepEqual(results[0].appointments.map(post => post.title), ['Wachhabende', 'Lotse']);
  assert.ok(!search({ availability: 'unassigned' }, assigned).some(row => row.id === person.id));
  assert.equal(search({ availability: 'assigned' }).length, 0);
});

test('Nur lokale Bildpfade freigegebener Sammlungen sind für Porträts zulässig', () => {
  const root = 'Stammbäume/assets/images/portraits/';
  assert.ok(isLocalPortrait(root + 'Haus Tŷ Môr/Sioned-v1.webp'));
  for (const path of [null, '', '/bild.png', '//example.org/x.png', 'https://example.org/x.png',
    'data:image/png;base64,abc', 'bild.png', root + '../x.png', root + '%2E%2E/x.jpg', root + 'Name.svg',
    root + 'x.webp?v=2', root + 'unter\\ordner.jpg', root + '.private/bild.png']) {
    assert.equal(isLocalPortrait(path), false);
  }
  const sources = { tree: [], houses: [], free: [], people: [] };
  const unsafe = { ...sources, people: [{ id: 'x', name: 'x', portrait: 'https://example.org/x.png' }] };
  assert.equal(buildCandidates(unsafe, sources).getPerson('x'), null);
});
