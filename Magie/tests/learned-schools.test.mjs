import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { listSpellCatalogSchools } from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog-schools.js';
import {
  createCatalogSpell, getSpellCatalogEntry, getSpellCatalogPageHref, listSpellCatalogEntries, normalizeSpellCatalogReference
} from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { getSpellManaCost } from '../../AleriaAlmanach/modules/combat/combat-resource-progression.js';

const root = new URL('../../', import.meta.url);
const schools = listSpellCatalogSchools();
const books = new Map(schools.map(({ id }) => [id, listSpellCatalogEntries({ catalog: id })]));
const current = [...books.values()].flat();
const newBooks = ['verwandlung', 'entzauberung', 'beschwoerung', 'illusion', 'verzauberung',
  'schwarze-magie', 'toene', 'erkenntnis', 'bezauberung'];
const earlier = new Map(newBooks.map(id => [id, listSpellCatalogEntries({ catalog: id, revision: 1 })]));
const additions = newBooks.flatMap(id => earlier.get(id));

test('Alle gelehrten Schulen haben einen eigenen Band und eindeutige Rückverweise', async () => {
  const overview = await readFile(new URL('Magie/index.html', root), 'utf8');
  assert.equal(books.size, 11);
  assert.equal(books.get('elemente').length, 174);
  assert.equal(books.get('restitution').length, 59);
  assert.equal(new Set(current.map(entry => entry.id)).size, 756);
  assert.ok(overview.includes('11 Schulen · 756 Zauber'));
  for (const [id, entries] of books) {
    assert.ok(overview.includes('href="' + id + '/index.html"'), id);
    const active = schools.find(school => school.id === id);
    assert.deepEqual(new Set(entries.map(entry => entry.section)), new Set(active.sections.map(section => section.id)));
    for (const entry of entries) {
      const ref = { id: entry.id, revision: entry.revision };
      assert.deepEqual(normalizeSpellCatalogReference(ref), ref);
      assert.equal(getSpellCatalogPageHref(ref), '../Magie/' + id + '/index.html#' + entry.id);
    }
  }
  const archive = listSpellCatalogEntries({ catalog: 'elemente', revision: 1 });
  assert.equal(archive.length, 72);
  for (const entry of archive) {
    const currentEntry = getSpellCatalogEntry(entry.id, 2);
    assert.equal(entry.iconPath, currentEntry.iconPath, entry.id);
    assert.notEqual(entry.revision, currentEntry.revision);
  }
});

test('Neun Erstfassungen mit sechs Fachgebieten und eigenständigen Zaubern aller Grundgrade', () => {
  assert.equal(new Set(additions.map(entry => entry.name)).size, 432);
  assert.equal(new Set(additions.map(entry => entry.sourceId)).size, 432);
  assert.equal(additions.flatMap(entry => entry.forms).length, 175);
  for (const id of newBooks) {
    const entries = earlier.get(id);
    const { sections } = listSpellCatalogSchools({ revision: 1 }).find(school => school.id === id);
    assert.equal(entries.length, 48, id);
    assert.equal(sections.length, 6, id);
    for (const section of sections) {
      assert.equal(entries.filter(entry => entry.section === section.id).length, 8, id + ' · ' + section.name);
    }
    assert.deepEqual(new Set(entries.map(entry => entry.level)), new Set(Array.from({ length: 11 }, (_, i) => i)), id);
  }
});

test('Grund- und höhere Formen übernehmen Aktionspaket, Mana, Rettungswurf und Zeitfenster', () => {
  const actions = new Set(['A','B','R','A+B','A+R','A+R+B','A+S','A+S+B','A+S+R','R+B']);
  const saves = new Set(['dexterity','constitution','wisdom','intelligence','strength','charisma']);
  for (const entry of additions) {
    for (const field of ['summary', 'effect', 'limits', 'range', 'duration']) assert.ok(entry[field]?.trim(), entry.id + ' ' + field);
    if (entry.resolutionType === 'saving-throw') assert.ok(saves.has(entry.saveAttribute), entry.id);
    let previous = -1;
    for (const form of [entry, ...entry.forms]) {
      assert.ok(form.level > previous && form.level <= 10, entry.id);
      previous = form.level;
      assert.ok(actions.has(form.actions), entry.id);
      const spell = createCatalogSpell(entry.id, { revision: entry.revision, level: form.level });
      assert.equal(spell.manaCost, getSpellManaCost(form.level), entry.id);
      assert.equal(spell.costs.at(-1).amount, spell.manaCost);
      assert.equal(spell.activationType, form.actionIds[0]);
      assert.deepEqual(spell.costs.slice(0, -1).map(cost => cost.resourceId), form.actionIds, entry.id);
      assert.equal(spell.maximumTargets, form.maximumTargets);
      assert.equal(spell.saveAttribute, entry.saveAttribute);
      assert.equal(spell.icon, '../' + entry.iconPath);
      assert.doesNotMatch(spell.description, /undefined|\bNaN\b/);
      for (const note of [entry.trigger, entry.ritual, form.changes]) {
        if (note) assert.ok(spell.description.includes(note.replace(/[.!]+$/, '')), entry.id);
      }
    }
  }
});

test('Jedes aktuelle Zauberzeichen ist durch ein eigenes Bild mit Prüfsumme belegt', async () => {
  const sources = new URL('Magie/docs/zauberzeichen-20261215/', root);
  const receipts = (await readdir(sources)).filter(file => file.endsWith('.json'));
  for (const sheet of ['geschosse', 'naturgewalten', 'wesen', 'macht', 'zauberkunst']) {
    receipts.push('../meisterzauber-20261221/' + sheet + '.json');
  }
  receipts.push('../schnellzauber-20261220/schnellzauber.json', '../schnellzauber-20261220/erweiterung.json');
  receipts.push('../grundzauber-20261220/gestalten.json', '../grundzauber-20261220/wirkungen.json');
  for (const [expansion, count] of [['../zauberausbau-20261221/', 16], ['../divinity-20261221/', 3]]) {
    const sheets = (await readdir(new URL(expansion, sources))).filter(file => file.endsWith('.json') && file !== 'vorlagen.json');
    assert.equal(sheets.length, count, expansion);
    receipts.push(...sheets.map(file => expansion + file));
  }
  const files = new Set(), hashes = new Set();
  for (const receipt of receipts) {
    const data = JSON.parse(await readFile(new URL(receipt, sources), 'utf8'));
    for (const asset of data.files) {
      const bytes = await readFile(new URL(asset.file, root));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', asset.file);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.file);
      assert.ok(!files.has(asset.file) && !hashes.has(asset.sha256), asset.file);
      files.add(asset.file);
      hashes.add(asset.sha256);
    }
  }
  assert.equal(files.size, 626 + 32 + 32 + 80 + 256 + 48);
  assert.equal(new Set(current.map(entry => entry.iconPath)).size, 756);
  for (const entry of current) assert.ok(files.has(entry.iconPath), entry.id);
  for (const school of ['magie', ...books.keys()]) {
    assert.ok(files.has('Magie/assets/zauberzeichen/schulen/' + school + '-v1.webp'), school);
  }
});
