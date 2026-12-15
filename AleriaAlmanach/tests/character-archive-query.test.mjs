import assert from 'node:assert/strict';
import test from 'node:test';
import { createCharacterArchiveIndex, queryCharacterArchive, matchesArchiveSource, resolveArchiveCatalogLink } from '../modules/character-archive/character-archive-query.js';
import { buildSpellCatalogArchiveEntries } from '../modules/spell-catalog/spell-catalog-archive.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';

const entries = [
  { id: 'fire-10', kind: 'spell', name: 'Feuer 10', builtin: true, description: 'Flamme', sources: [{ kind: 'character', name: 'Rhiannon' }, { kind: 'creature', name: 'Drache' }], data: { school: 'Elemente' } },
  { id: 'fire-2', kind: 'spell', name: 'Feuer 2', builtin: false, archivedFromProfile: true, sources: [{ kind: 'character', name: 'Rhiannon' }], data: {} },
  { id: 'natural', kind: 'attack', name: 'Biss', data: { weaponType: 'natural' }, sources: [] },
  { id: 'trait', kind: 'trait', name: 'Äußerst tapfer', data: {}, description: 'Großer Mut', sources: [] }
];
const index = createCharacterArchiveIndex(entries);
const ids = options => queryCharacterArchive(index, options).map(entry => entry.id);

test('Magieseiten öffnen nur die aktuelle Schulfassung, auch bei Umlauten und ähnlichen Begriffen', () => {
  const personal = { id: 'my-spell', name: 'Eine Illusion', kind: 'spell', data: { school: 'Illusion' } };
  const entries = buildSpellCatalogArchiveEntries();
  const archive = createCharacterArchiveIndex([...entries, personal]);
  for (const school of listSpellCatalogSchools()) {
    const filter = resolveArchiveCatalogLink(school.id);
    assert.equal(filter.search, school.name);
    const results = queryCharacterArchive(archive, filter);
    const expected = listSpellCatalogEntries({ catalog: school.id });
    assert.deepEqual(results.map(entry => entry.data.catalogReference.id).sort(), expected.map(entry => entry.id).sort());
    assert.deepEqual(queryCharacterArchive(archive, { ...filter, source: 'custom' }), []);
  }
  assert.ok(queryCharacterArchive(archive, { kind: 'spell', search: 'Illusion' }).includes(personal));
  assert.deepEqual(resolveArchiveCatalogLink('elementarismus'), resolveArchiveCatalogLink('elemente'));
  for (const value of [null, '', 'fremde-schule']) assert.equal(resolveArchiveCatalogLink(value), null);
});

test('Ein einzelner Zauberlink überspringt ältere gelernte Fassungen mit derselben ID', () => {
  const current = buildSpellCatalogArchiveEntries().find(entry => entry.data.catalogReference.revision > 1);
  const old = structuredClone(current);
  old.data.catalogReference.revision--;
  const archive = createCharacterArchiveIndex([old, current]);
  assert.deepEqual(queryCharacterArchive(archive, resolveArchiveCatalogLink(current.data.catalogReference.id)), [current]);
});

test('a shared template appears under every applicable source instead of only the first', () => {
  assert.deepEqual(ids({ source: 'character' }), ['fire-2', 'fire-10']);
  assert.deepEqual(ids({ source: 'creature' }), ['fire-10']);
  assert.deepEqual(ids({ source: 'system' }), ['fire-10']);
  assert.equal(matchesArchiveSource(entries[1], 'custom'), false);
  assert.equal(matchesArchiveSource({ ...entries[1], updatedAt: '2026-09-12T10:00:00Z' }, 'custom'), false);
  assert.equal(matchesArchiveSource({ ...entries[1], updatedAt: '2026-09-12T10:00:00Z', iconAssignmentVersion: 1 }, 'custom'), true);
  assert.equal(matchesArchiveSource({ ...entries[1], data: { userAuthored: true } }, 'custom'), true);
  assert.equal(matchesArchiveSource({ ...entries[0], data: { catalogOrigin: { id: 'legacy', revision: 1 } } }, 'custom'), false);
  assert.equal(matchesArchiveSource({ ...entries[0], iconAssignmentVersion: 1, data: { userAuthored: true } }, 'custom'), false);
});

test('search combines words across names, rules and sources with German normalization', () => {
  assert.deepEqual(ids({ search: 'rhiannon feuer' }), ['fire-2', 'fire-10']);
  assert.deepEqual(ids({ search: 'ausserst grosser' }), ['trait']);
  assert.deepEqual(ids({ search: 'feuer unbekannt' }), []);
  assert.deepEqual(ids({ search: '  feuer  ', source: 'creature', kind: 'spell' }), ['fire-10']);
});

test('pickers preserve exact character-sheet collection membership despite archive grouping', () => {
  assert.deepEqual(ids({ kind: 'attack' }), []);
  assert.deepEqual(ids({ kind: 'technique' }), ['natural']);
  assert.deepEqual(ids({ picker: { kind: 'attack' } }), ['natural']);
});

test('dual weapon/register references match either picker kind while preserving their view identity', () => {
  const combined = { id: 'view-standard-sword', kind: 'attack', name: 'Standard-Schwert',
    alternateKinds: ['attack', 'register-waffen'], weaponEntry: { id: 'attack-sword', kind: 'attack' },
    registerEntry: { id: 'register-sword', kind: 'register-waffen' }, data: {}, sources: [] };
  const combinedIndex = createCharacterArchiveIndex([combined, ...entries]);
  const register = queryCharacterArchive(combinedIndex, { picker: { kind: 'register-waffen' } });
  assert.deepEqual(register, [combined]);
  assert.equal(register[0].id, 'view-standard-sword', 'UI resolves the primary view ID before selecting the requested original contract');
  assert.deepEqual(queryCharacterArchive(combinedIndex, { picker: { kind: 'attack' }, search: 'Standard-Schwert' }), [combined]);
  assert.deepEqual(queryCharacterArchive(combinedIndex, { picker: { kind: 'trait' }, search: 'Standard-Schwert' }), []);
});

test('sorting uses numeric German names and chronological dates without modifying the index', () => {
  assert.deepEqual(ids({ kind: 'spell' }), ['fire-2', 'fire-10']);
  const dated = createCharacterArchiveIndex([
    { ...entries[0], updatedAt: '2026-09-12T12:00:00+02:00' },
    { ...entries[1], updatedAt: '2026-09-12T10:30:00Z' },
    { ...entries[3], updatedAt: 'invalid' }
  ]);
  assert.deepEqual(queryCharacterArchive(dated, { sort: 'newest' }).map(entry => entry.id), ['fire-2', 'fire-10', 'trait']);
  assert.equal(dated[0].entry.id, 'fire-10');
});
