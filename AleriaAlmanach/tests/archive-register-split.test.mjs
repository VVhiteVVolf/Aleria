import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { createArchiveRenderHarness } from './fixtures/archive-render-harness.mjs';

const legacyTab = 'Völker & Kulturen';
const heirloom = ['Alben', 'Fianna', 'Luchd Glèidhidh'];
const dances = ['Cenyr', 'Bräuche und Riten'];
const gwynthor = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Bannkreis Gwynthor', 'Gwynthor-Stadt'];
const definition = await readFile(new URL('../modules/archive/archive-register-split.js', import.meta.url), 'utf8');
const comments = await readFile(new URL('../modules/comments/comments-routing.js', import.meta.url), 'utf8');
const scene = (id, commentThreadKey) => ({ id, pages: [{ sessionPage: true, commentThreadKey }] });
const section = (tab, path, entries = [], nodeId = '') => ({ key: path.at(-1) || tab, tab, path, entries, nodeId });

function harness(sections) {
  const context = vm.createContext({
    sections, SECTIONS: sections, getSectionPathParts: record => record.path,
    normalizeSearchText: text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(),
    getPages: entry => entry.pages
  });
  vm.runInContext(definition, context);
  vm.runInContext(comments, context);
  return {
    api: vm.runInContext('AleriaArchiveRegisterSplit', context),
    resolveThread: context.findCommentThreadDestination
  };
}

test('only the untouched placeholder is omitted in reader views, without changing stored entries or threads', () => {
  const shell = { id: 'ph-platzhalter', title: '[PLATZHALTER]', pages: [] };
  const active = scene('b', 'legacy-discussion');
  const source = section(legacyTab, [], [shell, active], 'root');
  const { api, resolveThread } = harness([source]);
  const view = api.readerSections([source]);
  assert.deepEqual(Array.from(view[0].entries, entry => entry.id), ['b']);
  assert.equal(api.getStoredSection(view[0]), source);
  assert.equal(source.entries[0], shell);
  assert.equal(resolveThread('b::session:legacy-discussion', view).entry, active);
  shell.pages.push({ sessionPage: true, commentThreadKey: 'existing' });
  assert.equal(api.readerSections([source])[0].entries[0], shell);
});

test('geography and empty boroughs go to Spielbereich, related customs go to Völker', () => {
  const forge = scene('coeddu-schmiede', 'bespielte-werkstatt');
  const dance = scene('drachentanz-volkstanz', 'abend');
  const stored = [
    section('Gruppen', [], [scene('trupp', 'lager')]),
    section(legacyTab, heirloom, [scene('uisge-beatha-hueter', 'versammlung')], 'node:alben-hueter'),
    section('Sitte & Etiquette', dances, [scene('wochenmarkt', 'auftakt')]),
    section(legacyTab, gwynthor, [forge], 'node:gwynthor-stadt'),
    section(legacyTab, ['Cenyr', 'Bräuche & Riten'], [dance], 'node:cenyr-brauche'),
    section(legacyTab, ['Cenyr', 'Gwendolyns Ufer', 'Bannkreis Abergwint', 'Abergwint-Stadt'])
  ];
  const before = JSON.stringify(stored);
  const { api, resolveThread } = harness(stored);
  const projected = api.projectSections(stored);
  assert.deepEqual(Array.from(new Set(projected.map(item => item.tab))), ['Gruppen', 'Spielbereich', 'Völker', 'Sitte & Etiquette']);
  const play = projected.filter(item => item.tab === 'Spielbereich');
  const peoples = projected.filter(item => item.tab === 'Völker');
  assert.deepEqual(Array.from(play, item => item.path), [gwynthor, stored[5].path]);
  assert.deepEqual(Array.from(peoples, item => item.path), [heirloom, stored[4].path]);
  assert.equal(play[0].nodeId, 'node:gwynthor-stadt');
  assert.equal(api.getStoredSection(play[0]), stored[3]);
  assert.equal(api.getStoredSection(peoples[1]), stored[4]);
  assert.equal(play[0].entries[0], forge);
  assert.equal(peoples[1].entries[0], dance);
  assert.equal(projected.at(-1), stored[2]);
  for (const [entry, thread] of [[forge, 'coeddu-schmiede::session:bespielte-werkstatt'], [dance, 'drachentanz-volkstanz::session:abend']]) {
    assert.equal(resolveThread(thread, stored).entry, entry);
    assert.equal(resolveThread(thread, projected).entry, entry);
    assert.equal(resolveThread(thread, projected).threadId, thread);
  }
  assert.equal(JSON.stringify(stored), before);
});

test('pathless old culture modules regain their visible location without creating stored assignments', () => {
  const dance = {
    ...scene('drachentanz-volkstanz', 'abend'),
    commentThreadAliases: [{ from: 'drachentanz-volkstanz::session:alter-link', to: 'drachentanz-volkstanz::session:abend' }]
  };
  const heuer = scene('uisge-beatha-hueter', 'versammlung');
  const ordinary = scene('taverne', 'abend');
  const root = section(legacyTab, [], [dance, heuer, ordinary], 'root:volker-kulturen');
  const { api, resolveThread } = harness([root]);
  const projected = api.projectSections([root]);
  assert.deepEqual(Array.from(projected[0].entries), [ordinary]);
  assert.deepEqual(Array.from(projected[1].path), dances);
  assert.deepEqual(Array.from(projected[2].path), heirloom.slice(0, 2));
  assert.equal(api.getStoredSection(projected[1]), root);
  assert.equal(projected[1].nodeId, undefined);
  assert.deepEqual(Array.from(api.getDisplayLocation(root, dance).path), dances);
  assert.equal(api.getDisplayLocation(root, dance).tab, 'Völker');
  assert.equal(api.getDisplayLocation(section(legacyTab, gwynthor), dance).tab, 'Spielbereich');
  const oldLink = 'drachentanz-volkstanz::session:alter-link';
  assert.equal(resolveThread(oldLink, projected).threadId, resolveThread(oldLink, [root]).threadId);
  assert.deepEqual(root.entries, [dance, heuer, ordinary]);
  assert.equal(api.getStoredTab('Spielbereich'), legacyTab);
  assert.equal(api.getStoredTab('Völker'), legacyTab);
});

test('both reader registers use the same presentation projection as old tab links', async () => {
  const { records, context, render, document } = await createArchiveRenderHarness({ sections: 0 });
  records.push(section(legacyTab, dances, [scene('drachentanz-volkstanz', 'abend')]),
    section(legacyTab, gwynthor, [scene('coeddu-schmiede', 'werkstatt')]));
  context.expandArchiveHierarchyPath = () => {};
  const before = JSON.stringify(records);
  const active = vm.runInContext('() => _activeTab', context);
  render();
  const tabStrip = document.getElementById('gallery-tabs').innerHTML;
  assert.match(tabStrip, /data-tab="Spielbereich".*data-tab="Völker"/);
  assert.doesNotMatch(tabStrip, /Völker & Kulturen/);
  context.switchTab(legacyTab);
  assert.equal(active(), 'Spielbereich');
  context.switchTab(legacyTab, { path: dances });
  assert.equal(active(), 'Völker');
  assert.deepEqual(Array.from(context.getActiveArchivePath()), dances);
  assert.equal(context.getPreferredArchiveStoredSection(records), records[0]);
  assert.equal(JSON.stringify(records), before);
});

test('relocated places preserve old links and stored entries without duplicate empty folders', () => {
  const barony = ['Cenyr', 'Celtigerns Wacht', 'Artus Streben'];
  const oldPath = [...barony, 'Castell Rhoswen'];
  const newPath = [...barony, 'Bannkreis Caer Rhoswen', 'Caer Rhoswen'];
  const saved = scene('rhoswen-gespraech', 'abend');
  const moved = { ...section(legacyTab, newPath), previousPath: oldPath,
    iconUrl: 'rhoswen.webp', placeHref: '../Orte/grossstadt.html?ort=castell-rhoswen' };
  const oldEmpty = section(legacyTab, oldPath);
  const oldChild = section(legacyTab, [...oldPath, 'Torhaus'], [saved], 'node:torhaus');
  const unrelated = section(legacyTab, [...barony, 'Castell Rhoswen West']);
  const stored = [moved, oldEmpty, oldChild, unrelated];
  const { api, resolveThread } = harness(stored);
  const before = JSON.stringify(stored);
  const projected = api.projectSections(stored).filter(item => item.tab === 'Spielbereich');
  assert.deepEqual(Array.from(projected, item => Array.from(item.path)), [newPath, [...newPath, 'Torhaus'], unrelated.path]);
  assert.equal(projected[0].placeHref, moved.placeHref);
  assert.equal(projected[1].nodeId, undefined);
  assert.equal(api.getStoredSection(projected[1]).nodeId, 'node:torhaus');
  assert.equal(api.getStoredSection(projected[1]), oldChild);
  assert.equal(resolveThread('rhoswen-gespraech::session:abend', projected).entry, saved);
  assert.deepEqual(Array.from(api.resolvePath('Spielbereich', oldPath)), newPath);
  assert.deepEqual(Array.from(api.getDisplayLocation(oldChild, saved).path), [...newPath, 'Torhaus']);
  assert.equal(JSON.stringify(stored), before);
});
