import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import { isAuthoringArchive } from '../../netlify/build/publication-policy.mjs';
import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';
import { quarters } from '../modules/tiefenwyrm/besatzung.mjs';
import { collectGroupRoster } from '../modules/landing/group-landing-roster.js';
import source from '../modules/group-adventures/source/idwals-schiffsmannschaft-2026-11-01.json' with { type: 'json' };

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const readJSON = async file => JSON.parse(await read(file));
const rows = buildTiefenwyrmRegistrations();
const entries = rows.filter(r => r.entry).map(r => r.entry);
const [book, ...decks] = entries;
const [plan, berths, hierarchy] = book.pages;
const scenes = decks.flatMap(entry => entry.pages.map(page => ({
  page, thread: `${entry.id}::session:${page.commentThreadKey}`
})));
const docs = 'docs/art/tiefenwyrm-20261228/';

function destinations(html) {
  return [...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => {
    const { searchParams } = new URL(href.replaceAll('&amp;', '&'), 'https://aleria.invalid/');
    const id = searchParams.get('entry');
    const thread = searchParams.get('thread');
    assert.equal(id, thread ? thread.split('::')[0] : book.id);
    return thread;
  }).filter(Boolean);
}

test('Mobile Orte and Schiff are archive folders and all six built-ins match the imports', async () => {
  const script = await read('modules/tiefenwyrm/tiefenwyrm-data.js');
  const sections = [];
  vm.runInNewContext(script, { SECTIONS: sections });
  vm.runInNewContext(script, { SECTIONS: sections });
  const actual = structuredClone(sections);
  assert.deepEqual(actual.map(s => s.path), [['Mobile Orte'], ['Mobile Orte', 'Schiff'], ['Mobile Orte', 'Schiff', 'Tiefenwyrm']]);
  assert.ok(actual.every(s => s.tab === 'Völker & Kulturen' && s.iconUrl && !s.placeHref));
  assert.deepEqual(actual.map(s => s.entries.length), [0, 0, 6]);
  assert.deepEqual(actual[2].entries, entries);
  assert.deepEqual((await readJSON(docs + 'module-import.json')).customSections, actual);
  assert.match(await read('AleriaAlmanach.html'), /src="\.\/modules\/tiefenwyrm\/tiefenwyrm-data\.js\?/);
  for (const section of actual) assert.ok((await readFile(new URL(section.iconUrl, root))).length);
  for (const entry of entries) {
    const file = `Charakter Archiv Exporte/Module/Tiefenwyrm/${entry.id}-2026-12-28.json`;
    const bundle = await readJSON('../' + file);
    assert.equal(bundle.type, 'aleria-module-package');
    assert.deepEqual(bundle.module.entry, entry);
    assert.deepEqual(bundle.module.section.path, actual[2].path);
    assert.ok(isAuthoringArchive(file));
  }
});

test('one unchanged crew chart, 15 verified characters, 50 fixed berths and ten additional places', async () => {
  const original = source.entry.pages.find(p => p.hierarchyPage);
  assert.deepEqual(hierarchy.hierarchy, original.hierarchy);
  assert.notEqual(hierarchy.hierarchy, original.hierarchy);
  const roster = collectGroupRoster(source.entry);
  assert.equal(roster.length, 15);
  assert.deepEqual(hierarchy.hierarchy.trees.map(t => t.label), ['Führung', 'Kämpfer', 'Besatzung', 'Schiffskatzen']);
  assert.deepEqual(quarters.map(q => q.fixed), [1, 1, 4, 8, 36]);
  assert.ok(quarters.every(q => q.residents.length <= q.fixed));
  assert.deepEqual(quarters.filter(q => q.extra).map(q => [q.room, q.extra]), [['logis', 10]]);
  assert.deepEqual(quarters.flatMap(q => q.residents).sort(), roster.map(m => m.name).sort());
  assert.deepEqual(berths.stats.map(([, value]) => value), ['50', '10', '60 Menschen']);
  assert.deepEqual(destinations(berths.sceneBlocks.map(b => b.text).join('')).map(t => t.split(':').at(-1)), quarters.map(q => q.room));
  const records = (await readJSON('../CharakterDatenbank/registry.json')).records;
  const byID = new Map(records.map(row => [row.firestoreDocumentId, row.name]));
  const roles = new Map(roster.map(m => [m.name, m.role]));
  const names = new Set();
  for (const { page } of scenes) {
    assert.ok(page.sessionCast.length > 0);
    assert.deepEqual(page.sessionCast, page.sessionCastDetails.map(detail => detail.id));
    for (const { id, role } of page.sessionCastDetails) {
      const name = byID.get(id);
      assert.ok(name && page.sessionIntro.includes(name), id);
      assert.equal(role, roles.get(name));
      names.add(name);
    }
  }
  assert.deepEqual(names, new Set(roles.keys()));
});

test('17 unique scene threads with reciprocal passages and a route to every room', () => {
  assert.deepEqual(decks.map(entry => entry.pages.length), [3, 2, 4, 5, 3]);
  const paths = new Map(scenes.map(({ thread, page }) => [thread, destinations(page.sessionIntro)]));
  assert.equal(paths.size, 17);
  assert.deepEqual(destinations(plan.sceneBlocks.map(b => b.text).join('')), [...paths.keys()]);
  for (const { page, thread } of scenes) {
    assert.ok(page.sessionPage && page.sessionLocation.includes('Tiefenwyrm') && page.enableComments);
    assert.ok(page.sessionEmptyText && page.sessionHint && page.sessionIntro.includes('?entry=tiefenwyrm"'));
    assert.deepEqual(page.sessionDateAleria, { year: null, month: null, day: null });
    assert.ok(!thread.includes('idwals-schiffsmannschaft'));
    for (const next of paths.get(thread)) assert.ok(paths.get(next)?.includes(thread), next);
  }
  const connected = new Set(['tiefenwyrm-hauptdeck::session:beiboot']);
  for (const room of connected) for (const next of paths.get(room)) connected.add(next);
  assert.deepEqual(connected, new Set(paths.keys()));
});

test('scene and icon versions are complete and generator archives stay out of public assets', async () => {
  const { images, active } = await readJSON('assets/tiefenwyrm/manifest.json');
  const unique = new Set([plan.image, ...scenes.map(({ page }) => page.image)]);
  assert.equal(unique.size, 18);
  const activePaths = new Set(active.map(a => a.path));
  assert.equal(activePaths.size, 19);
  for (const path of unique) assert.ok(activePaths.has(path.replace(/^\.\//, 'AleriaAlmanach/')));
  for (const item of images.filter(i => activePaths.has(i.path))) {
    assert.equal(item.width * (item.key === 'mobile-orte' ? 1 : 1.5), item.height);
    assert.ok(isAuthoringArchive(item.original));
    assert.equal(isAuthoringArchive(item.path), false);
  }
  assert.ok(isAuthoringArchive('AleriaAlmanach/' + docs + 'generation-receipts.json'));
  const icon = await readFile(new URL('assets/tiefenwyrm/icons/mobile-orte-v1.png', root));
  assert.equal(icon[25], 6, 'RGBA compass');
});
