import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createFormation, templates, shipOnlyPeople } from '../Truppenwerkstatt/formation-templates.mjs';
import { buildAlmanachModule } from '../Truppenwerkstatt/almanach-transfer.mjs';
import { createDraft, addPosts } from '../Truppenwerkstatt/formation.mjs';
import { buildCandidates } from '../Truppenwerkstatt/candidates.mjs';
import { readFormation } from '../Truppenwerkstatt/draft-format.mjs';
import { crewOf } from '../../AleriaAlmanach/modules/bordorte/besatzung.mjs';
import { crewHierarchyPage } from '../../AleriaAlmanach/modules/tiefenwyrm/besatzung.mjs';
import { collectGroupRoster } from '../../AleriaAlmanach/modules/landing/group-landing-roster.js';
import { migrateGroupLandingEntry } from '../../AleriaAlmanach/modules/landing/group-landing-migration.js';

// Use the actual classic importer, validator and hierarchy renderer. No network, editor UI or storage.
const editor = vm.createContext({
  window: { addEventListener() {} }, document: { addEventListener() {} },
  getInlineCommentThreadForPage: () => '', buildNav: () => '', normalizeSearchText: value => String(value).trim().toLowerCase()
});
for (const name of ['core/app-core', 'core/content-safety', 'module-store/module-store-sections',
  'module-editor/module-editor-cast-picker', 'module-editor/module-editor-data',
  'module-editor/module-editor-workflow', 'hierarchy/hierarchy-renderer']) {
  const script = await readFile(new URL(`../../AleriaAlmanach/modules/${name}.js`, import.meta.url), 'utf8');
  vm.runInContext(script, editor, { filename: name });
}
editor.sanitizeContentHtml = String;

const factory = async id => createDraft(await createFormation(id));
const seats = hierarchy => hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));

test('Die Schiffsvorlagen sind aus den aktuellen Schiffsbüchern und Personenregistern erzeugt', () => {
  const script = fileURLToPath(new URL('../Truppenwerkstatt/build-ship-templates.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--check']);
});

test('Alle 13 Vorlagen sind unabhängige Entwürfe mit vorhandenen lokalen Bildern', async () => {
  assert.equal(new Set(templates.map(t => t.id)).size, 13);
  const pictures = new Set(templates.map(t => t.icon));
  for (const template of templates) {
    const first = await createFormation(template.id);
    const second = await createFormation(template.id);
    assert.deepEqual(first, second);
    assert.notEqual(first.posts, second.posts);
    const draft = createDraft(first);
    assert.deepEqual(readFormation(draft), draft);
    for (const role of draft.roles) {
      assert.ok(role.description && role.rank && role.division);
      pictures.add(role.icon);
    }
    for (const post of draft.posts) if (post.person?.portrait) pictures.add(post.person.portrait);
    if (template.id === 'leer') {
      assert.deepEqual(draft.posts, []);
      assert.throws(() => buildAlmanachModule(draft), /mindestens einen Posten/);
      continue;
    }
    assert.equal(draft.posts.filter(p => !p.parentId).length, 1);
    if (template.group === 'Vorschläge') assert.ok(draft.posts.every(p => !p.person));
    first.roles[0].title = 'Anderer Rang';
    if (first.posts[0].person) first.posts[0].person.name = 'Eigene Besetzung';
    assert.deepEqual(await createFormation(template.id), second);
  }
  for (const picture of pictures) {
    assert.ok(picture && !/^(?:\/|\.|https?:)/.test(picture), picture);
    assert.ok((await stat(new URL('../../' + picture, import.meta.url))).isFile(), picture);
  }
  await assert.rejects(createFormation('unbekannt'), /nicht verfügbar/);
});

test('66 Besetzungen sind im Verzeichnis auffindbar, Tiere und Wappen bleiben außerhalb der menschlichen Stellen', async () => {
  const load = async name => JSON.parse(await readFile(new URL('../Herrschaftsverwaltung/' + name + '.generated.json', import.meta.url)));
  const candidates = buildCandidates(await load('roster'), await load('kingdom'), shipOnlyPeople);
  const ids = new Set();
  for (const [id, size, occupied] of [['arians-schiff', 54, 5], ['tiefenwyrm', 54, 15], ['seebaer', 66, 28], ['leere-flasche', 54, 18]]) {
    const draft = await factory(id);
    const actual = draft.posts.filter(p => p.person);
    assert.equal(draft.posts.length, size);
    assert.equal(actual.length, occupied);
    const originals = id === 'tiefenwyrm' ? collectGroupRoster({ pages: [crewHierarchyPage()] }) : crewOf(id).members;
    const assignments = actual.map(p => [p.person.name, draft.roles.find(role => role.id === p.roleId).title]);
    assert.deepEqual(assignments.sort(), originals.map(m => [m.name, m.role]).sort());
    for (const { person } of actual) {
      assert.ok(candidates.getPerson(person.id), person.name);
      ids.add(person.id);
    }
    if (id === 'arians-schiff') {
      assert.deepEqual(draft.posts.filter(p => p.placed), actual);
      const chart = crewOf(id).hierarchyPage.hierarchy;
      for (const slot of seats(chart).filter(n => n.subtitle === 'VAKANT')) {
        assert.equal(draft.roles.find(role => role.title === slot.title).description, slot.text);
      }
    }
  }
  assert.equal(ids.size, 66);
});

test('Belegte persönliche Dienste bleiben beim jeweiligen Dienstherrn', async () => {
  for (const [id, subordinate, leader] of [
    ['tiefenwyrm', 'Talon Trydar', 'Idwal Draig'],
    ['leere-flasche', 'Eira Beryn', 'Lady Lynne Arth'],
    ['leere-flasche', 'Meleri Penry', 'Lady Lynne Arth'],
    ['leere-flasche', 'Una Dyfrgi', 'Mabli Morgwynt'],
    ['seebaer', 'Cadyn Morgwynt', 'Rhydian Arth']
  ]) {
    const { posts } = await factory(id);
    const position = name => posts.find(p => p.person?.name === name);
    assert.equal(position(subordinate).parentId, position(leader).id);
  }
});

test('Der echte Einzelimport, die Vorlagenprüfung und der Hierarchierenderer erhalten sämtliche Stellen', async () => {
  for (const template of templates.filter(t => t.id !== 'leer')) {
    const draft = await factory(template.id);
    const before = structuredClone(draft);
    const exported = buildAlmanachModule(draft);
    assert.deepEqual(draft, before);
    assert.equal(exported.type, 'aleria-module');
    assert.equal(exported.version, 2);
    assert.match(exported.entry.id, /^truppe-id-/);
    assert.equal(exported.entry.id, buildAlmanachModule(draft).entry.id);
    assert.notEqual(exported.entry.id, buildAlmanachModule(await factory(template.id)).entry.id);
    const imported = editor.normalizeModuleImportPayload(JSON.parse(JSON.stringify(exported)));
    assert.equal(imported.commentBundle, null);
    const checked = editor.assertValidModulePayload(imported, { skipIdConflict: true });
    const entry = structuredClone(checked.entry);
    const [page] = entry.pages;
    assert.equal(page.hierarchyPage, true);
    assert.equal(page.enableComments, false);
    assert.deepEqual(page.hierarchy.trees, exported.entry.pages[0].hierarchy.trees);
    assert.equal(seats(page.hierarchy).length, draft.posts.length);
    assert.equal(seats(page.hierarchy).filter(node => node.subtitle === 'VAKANT').length, draft.posts.filter(p => !p.person).length);
    const html = editor.buildHierarchyPage(page, entry, 0, 1);
    assert.equal((html.match(/class="hierarchy-node-card/g) || []).length, draft.posts.length);
    const group = migrateGroupLandingEntry(entry, imported.section);
    assert.ok(group.pages[1].landing?.group);
    assert.equal(collectGroupRoster(group).length, draft.posts.filter(p => p.person).length);
    if (template.id === 'arians-schiff') {
      assert.deepEqual(page.hierarchy.trees.map(t => t.label), ['Führung', 'Kämpfer', 'Besatzung']);
      assert.match(html, /Saithyr Penwaig/);
      assert.match(html, /Unterstellt/);
      assert.doesNotMatch(html, /Gilde der Wahrheitswaage|https?:\/\//);
    }
  }
});

test('Unterstellungen, sichere Freitexte, Rang und Voraussetzungen bleiben erhalten', async () => {
  const draft = await factory('rittergefolge');
  const role = draft.roles[1];
  role.description = '<b>Eigene Zeile</b>\nHof & Lager';
  const page = buildAlmanachModule(draft).entry.pages[0];
  const node = seats(page.hierarchy).find(n => n.title === role.title);
  assert.equal(node.text, '&lt;b&gt;Eigene Zeile&lt;/b&gt;<br>Hof &amp; Lager');
  assert.equal(node.details.find(row => row.label === 'Unterstellt').value, draft.roles[0].title);
  assert.equal(node.details.find(row => row.label === 'Rang').value, role.rank);
  assert.equal(node.details.find(row => row.label === 'Voraussetzungen').value, role.requirements);
});

test('Der Export verteilt breite Reihen verlustfrei und meldet die echten Almanach-Grenzen', async () => {
  const draft = await factory('leer');
  const role = (await factory('rittergefolge')).roles[0];
  addPosts(draft, { role, count: 13 });
  const first = buildAlmanachModule(draft).entry.pages[0];
  assert.deepEqual(first.hierarchy.levels.map(l => l.nodes.length), [12, 1]);
  const large = structuredClone(draft);
  addPosts(large, { roleId: large.roles[0].id, count: 372 });
  assert.throws(() => buildAlmanachModule(large), /32 Reihen/);
  for (let n = 0; n < 12; n++) addPosts(draft, { role: { ...role, division: 'Gruppe ' + n }, count: 1 });
  assert.throws(() => buildAlmanachModule(draft), /12 Bereiche/);
});
