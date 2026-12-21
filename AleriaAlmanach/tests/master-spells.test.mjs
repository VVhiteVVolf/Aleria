import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getDevelopmentSpellCatalog } from '../modules/character-development/development-learning.js';
import { buildSpellCatalogArchiveEntries } from '../modules/spell-catalog/spell-catalog-archive.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { createCatalogSpell, getSpellCatalogEntry, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { createCatalogSpell as serverSpell } from '../../firebase/functions/src/generated/spell-catalog/spell-catalog.js';
import { renderEarlierSpell } from '../../Magie/modules/spell-list/spell-list-template.mjs';
import { getSpellManaCost } from '../modules/combat/combat-resource-progression.js';
import { withSpellIcons } from '../tools/spell-icon-directory.mjs';

const schools = listSpellCatalogSchools();
const books = schools.flatMap(({ id }) => listSpellCatalogEntries({ catalog: id }));
const additions = books.filter(s => /^M\d{2}-/.test(s.sourceId));
const learnable = new Map(getDevelopmentSpellCatalog().map(row => [row.id, row]));
const archive = new Map(buildSpellCatalogArchiveEntries().map(row => [row.data.catalogReference.id, row.data]));

async function evidence(name, edition = 'meisterzauber') {
  return JSON.parse(await readFile(new URL('../../Magie/docs/' + edition + '-20261221/' + name + '.json', import.meta.url), 'utf8'));
}

test('Jede gelehrte Schule bietet Grundformen aller Grade und mindestens zwei neue Zauber je Grad 5 bis 10', () => {
  assert.equal(schools.length, 11);
  assert.equal(additions.length, 152);
  assert.equal(new Set(additions.map(s => s.sourceId)).size, 152);
  assert.equal(new Set(books.map(s => s.name)).size, books.length);
  assert.equal(new Set(books.map(s => s.iconPath)).size, books.length);
  assert.equal(additions.filter(s => s.art.startsWith('meisterzauber/')).length, 80);
  for (const { id } of schools) {
    const spells = books.filter(s => s.catalog === id);
    const fresh = additions.filter(s => s.catalog === id);
    assert.deepEqual(new Set(spells.map(s => s.level)), new Set(Array.from({ length: 11 }, (_, i) => i)), id);
    assert.equal(fresh.length, id === 'elemente' ? 32 : 12, id);
    for (let grade = 5; grade <= 10; grade++) assert.ok(fresh.filter(s => s.level === grade).length >= 2, id);
  }
  assert.deepEqual(books.filter(s => /teleport|nebelschritt|dimensionstor|markierung und rückkehr/i.test(s.name + ' ' + s.effect))
    .map(s => s.name), ['Nebelschritt']);
});

const divinity = books.filter(s => /^D\d{2}-/.test(s.sourceId));
const expansion = books.filter(s => /^A\d{2}-/.test(s.sourceId));

test('Der Ausbau stärkt die Grade 1 bis 5 und erweitert jede gelehrte Schule bis Grad 10', () => {
  assert.equal(expansion.length, 256);
  assert.equal(new Set(expansion.map(s => s.sourceId)).size, expansion.length);
  const levels = Array.from({ length: 11 }, (_, i) => i);
  const counts = entries => levels.map(level => entries.filter(s => s.level === level).length);
  assert.deepEqual(counts(expansion), [2, 34, 33, 33, 44, 55, 11, 11, 11, 11, 11]);
  assert.deepEqual(counts(divinity), [2, 8, 11, 10, 8, 4, 1, 1, 1, 1, 1]);
  assert.equal(new Set(divinity.map(s => s.sourceId)).size, 48);
  assert.deepEqual(new Set(divinity.map(s => s.catalog)), new Set(schools.map(s => s.id)));
  assert.deepEqual(counts(books), [85, 93, 101, 96, 97, 90, 42, 42, 39, 36, 35]);
  for (const { id } of schools) {
    const growth = counts(expansion.filter(s => s.catalog === id));
    assert.ok(growth.slice(1, 6).every(n => n >= 3), id);
    assert.ok(growth.slice(6).every(n => n >= 1), id);
  }
});

test('Vorlagen, Aktionen, Mana, Lernkosten, Archiv und serverseitige Regeln aller Neuzugänge stimmen überein', async () => {
  const sources = [...await evidence('vorlagen'), ...await evidence('vorlagen', 'zauberausbau'),
    ...await evidence('vorlagen', 'divinity')];
  const entries = [...additions, ...expansion, ...divinity];
  assert.equal(sources.length, entries.length);
  assert.deepEqual(new Set(sources.map(s => s.system.split(/[ :]/)[0])), new Set(['DSA', 'D&D', 'Skyrim', 'Morrowind', 'Oblivion', 'Divinity']));
  const signs = new Set(withSpellIcons([]).map(row => row.path));
  for (const entry of entries) {
    const { id, name, level, iconPath } = entry;
    const source = sources.find(s => s.id === id);
    assert.ok(source.original && new URL(source.url).protocol === 'https:', id);
    assert.deepEqual([source.name, source.icon, source.level], [name, iconPath, level], id);
    assert.ok(signs.has('../' + iconPath), id);
    assert.equal(learnable.get(id).cost, 1 + Math.ceil(level / 2), id);
    assert.deepEqual(archive.get(id), createCatalogSpell(id), id);
    for (const field of ['summary', 'requirements', 'effect', 'limits', 'range', 'duration', 'manualResolution']) {
      assert.ok(entry[field]?.trim(), id + ' ' + field);
    }
    for (const form of [entry, ...entry.forms]) {
      const spell = createCatalogSpell(id, { level: form.level });
      assert.deepEqual(spell, serverSpell(id, { level: form.level }), id);
      assert.equal(spell.manaCost, getSpellManaCost(form.level), id);
      assert.deepEqual(spell.costs.map(c => c.resourceId), [...form.actionIds, 'mana-focus'], id);
      assert.doesNotMatch(spell.description, /undefined|NaN|\bnull\b/);
    }
  }
});

test('Vier Elementarpfeile teilen ab Grad 2 die Kosten und Würfel der Blitz- und Donnergeschosse', () => {
  const names = ['Feuerpfeil', 'Wasserpfeil', 'Windpfeil', 'Steinpfeil', 'Blitzpfeil', 'Schallbolzen'];
  for (const name of names) {
    const entry = books.find(s => s.name === name);
    const start = names.indexOf(name) < 4 ? 1 : 2;
    assert.equal(entry.level, start);
    for (let level = start; level <= 4; level++) {
      const spell = createCatalogSpell(entry.id, { level });
      assert.match(spell.range, /^18 m/);
      assert.equal(spell.maximumTargets, 1);
      assert.equal(spell.rollFormula, (level + 1) + 'd6');
      assert.equal(spell.resolutionType, 'spell-attack');
      const actions = ['action', 'reaction', 'bonus-action'].slice(0, Math.max(1, level - 1));
      assert.deepEqual(spell.costs.map(c => c.resourceId), [...actions, 'mana-focus']);
    }
  }
});

test('Alle 124 Elementarzauber sind geprüft. Die 16 ausgesonderten Fassungen bleiben über ihre Referenz spielbar', async () => {
  const audit = await evidence('pruefung');
  const prior = listSpellCatalogEntries({ includeRetired: true }).filter(s => !/^[MAD]\d{2}-/.test(s.sourceId));
  assert.equal(audit.length, 124);
  assert.deepEqual(new Set(audit.map(s => s.id)), new Set(prior.map(s => s.id)));
  const retired = audit.filter(s => s.entscheidung === 'ausgesondert');
  assert.equal(retired.length, 16);
  const signs = new Set(withSpellIcons([]).map(row => row.path));
  for (const { id, name, entscheidung, grund, ersatz } of audit) {
    assert.ok(grund && getSpellCatalogEntry(id, 2).name === name, id);
    if (entscheidung === 'behalten') {
      assert.ok(learnable.has(id) && archive.has(id) && getSpellCatalogEntry(id), id);
      continue;
    }
    assert.ok(additions.some(s => s.name === ersatz && s.catalog === 'elemente'), id);
    assert.ok(!learnable.has(id) && !archive.has(id), id);
    assert.equal(getSpellCatalogEntry(id), null);
    assert.equal(createCatalogSpell(id), null);
    const saved = createCatalogSpell(id, { revision: 2 });
    assert.ok(saved && signs.has(saved.icon), id);
    assert.deepEqual(saved, serverSpell(id, { revision: 2 }), id);
    const earlier = renderEarlierSpell(id, 'elemente');
    assert.ok(earlier.includes(name) && !earlier.includes('?zauberkatalog='), id);
  }
});
