import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
import { GWYNTHOR_BANNKREIS_PATH } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';
import { STILLE_EINKEHR_SECTION } from '../modules/stille-einkehr/kloster-location.mjs';
import { buildStilleEinkehrModules } from '../modules/stille-einkehr/kloster-module.mjs';

const archiveUrl = new URL('../AleriaAlmanach.html', import.meta.url);
const exportDirectory = new URL('../../Charakter Archiv Exporte/Module/Asketenkloster der Stillen Einkehr/', import.meta.url);
const entries = buildStilleEinkehrModules();
const primaryId = 'asketenkloster-stille-einkehr';
const expectedModuleIds = [
  primaryId, ...['uebungs-und-meditationsplatz', 'kapelle', 'krypta', 'klosterhoefe', 'wohntrakt', 'imkerei-und-kerzenmacherei']
    .map(suffix => `${primaryId}-${suffix}`)
];
const expectedSceneKeys = [
  'klosteransicht', 'uebungs-und-meditationsplatz', 'brunnenplatz', 'klosterfriedhof', 'klostergang', 'quellpfad',
  'kapellenschiff', 'quellaltar', 'stiller-seitenraum', 'krypta', 'krypta-untergrund', 'hoehlengewoelbe', 'tiefengang', 'heilige-quellhoehle',
  'wohntrakt', 'kueche-vorratskammer', 'waisenstube', 'imkerei', 'kerzenmacherei'
];
const plain = value => JSON.parse(JSON.stringify(value));

test('one archive folder registers idempotently and appears in Spielbereich with its own artwork', async () => {
  assert.equal(STILLE_EINKEHR_SECTION.tab, 'Völker & Kulturen');
  assert.deepEqual(STILLE_EINKEHR_SECTION.path, [...GWYNTHOR_BANNKREIS_PATH, 'Asketenkloster der Stillen Einkehr']);
  const neighbor = { key: 'Gruppen', tab: 'Gruppen', entries: [{ id: 'vorhandenes-modul' }] };
  const sections = [neighbor];
  const context = createContext({
    SECTIONS: sections,
    getSectionPathParts: section => section.path || [],
    normalizeSearchText: value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  });
  const generated = await readFile(new URL('../modules/stille-einkehr/kloster-data.js', import.meta.url), 'utf8');
  runInContext(generated, context);
  runInContext(generated, context);
  assert.equal(sections.length, 2);
  assert.equal(sections[0], neighbor);
  const section = sections[1];
  assert.equal(section.tab, STILLE_EINKEHR_SECTION.tab);
  assert.deepEqual(plain(section.path), STILLE_EINKEHR_SECTION.path);
  assert.equal(section.desc, STILLE_EINKEHR_SECTION.desc);
  assert.equal(section.iconUrl, STILLE_EINKEHR_SECTION.iconUrl);
  assert.equal(section.previewImage, STILLE_EINKEHR_SECTION.previewImage);
  assert.ok(section.iconUrl && section.previewImage);
  assert.notEqual(section.iconUrl, section.previewImage);
  assert.deepEqual(plain(section.entries), entries);

  const split = await readFile(new URL('../modules/archive/archive-register-split.js', import.meta.url), 'utf8');
  runInContext(split, context);
  const shown = runInContext("AleriaArchiveRegisterSplit.projectSections(SECTIONS).find(section => section.tab === 'Spielbereich')", context);
  assert.deepEqual(plain(shown.path), STILLE_EINKEHR_SECTION.path);
  assert.equal(shown.entries[0], section.entries[0]);
  assert.equal(shown.previewImage, section.previewImage);
  assert.equal(section.tab, 'Völker & Kulturen');
  await Promise.all([section.iconUrl, section.previewImage].map(path => access(new URL(path, archiveUrl))));
});

test('the monastery presents the historical hierarchy with open former offices', async () => {
  const hierarchyPages = entries.flatMap(entry => entry.pages.filter(page => page.hierarchyPage));
  assert.equal(hierarchyPages.length, 1);
  assert.ok(entries.find(entry => entry.id === primaryId).pages.includes(hierarchyPages[0]));
  const { trees } = hierarchyPages[0].hierarchy;
  assert.deepEqual(trees.map(tree => tree.id), [
    'leitung', 'uebung-und-wacht', 'kapelle-und-heiligtuemer', 'haus-und-fuersorge', 'handwerk'
  ]);
  const [leadership, ...groups] = trees;
  assert.ok(!leadership.parentTreeId);
  assert.deepEqual(leadership.levels.map(level => level.nodes.map(node => node.id)), [['asketenmeister'], ['hueterin', 'hueter']]);
  const leaders = leadership.levels.flatMap(level => level.nodes);
  assert.deepEqual(leaders.map(leader => leader.title), ["Maelgorn O'Cenyr", "Arianwen O'Cenyr", "Rhydan O'Cenyr"]);
  const roleText = node => [node.title, node.subtitle, node.text, ...(node.details || []).map(detail => detail.value)].join(' ');
  assert.match(roleText(leaders[0]), /\b450\b/);
  assert.match(roleText(leaders[0]), /verstorben/i);
  for (const leader of leaders.slice(1)) {
    assert.match(roleText(leader), /\b200\b/);
    assert.match(roleText(leader), /nachfolg/i);
  }
  for (const group of groups) {
    assert.equal(group.parentTreeId, leadership.id);
    const roles = group.levels.flatMap(level => level.nodes);
    assert.ok(roles.length > 0);
    assert.ok(roles.every(role => ['Ehemaliges Amt', 'Unbesetzt'].includes(role.subtitle)));
    assert.ok(roles.every(role => /^\.\/assets\/stille-einkehr\/hierarchie\/silhouette-/.test(role.portrait)));
    await Promise.all([...new Set(roles.map(role => role.portrait))].map(path => access(new URL(path, archiveUrl))));
  }
  const vacancies = groups.flatMap(group => group.levels.flatMap(level => level.nodes.filter(role => role.subtitle === 'Unbesetzt')));
  const vacancyCounts = new Map([
    ['Schülerplatz', 4], ['Akolythenplatz', 4], ['Platz in der Waisenstube', 6], ['Werklehrplatz', 2]
  ]);
  assert.equal(vacancies.length, 16);
  assert.equal(new Set(vacancies.map(role => role.id)).size, vacancies.length);
  for (const [title, count] of vacancyCounts) {
    assert.equal(vacancies.filter(role => role.title === title).length, count);
  }
  assert.equal(new Set(vacancies.map(role => role.portrait)).size, 3);
  for (const leader of leaders) {
    assert.match(leader.portrait, /^\.\/assets\/stille-einkehr\/hierarchie\//);
    await access(new URL(leader.portrait, archiveUrl));
  }
  assert.equal(Boolean(hierarchyPages[0].sessionPage), false);
});

test('seven importable modules preserve 19 unique scene links and their artwork', async () => {
  assert.deepEqual(entries.map(entry => entry.id).sort(), [...expectedModuleIds].sort());
  const routing = await readFile(new URL('../modules/comments/comments-routing.js', import.meta.url), 'utf8');
  const context = createContext({ getPages: entry => entry.pages });
  runInContext(routing, context);
  const pages = entries.flatMap(entry => entry.pages);
  assert.equal(pages.length, 20);
  const scenes = pages.filter(page => page.sessionPage);
  assert.deepEqual(scenes.map(page => page.commentThreadKey).sort(), [...expectedSceneKeys].sort());
  assert.equal(new Set(scenes.map(page => page.image)).size, 19);
  const crypt = entries.find(entry => entry.id === `${primaryId}-krypta`);
  assert.deepEqual(crypt.pages.map(page => page.commentThreadKey), [
    'krypta', 'krypta-untergrund', 'hoehlengewoelbe', 'tiefengang', 'heilige-quellhoehle'
  ]);
  const sections = [{ entries }];
  for (const entry of entries) {
    const modulePackage = JSON.parse(await readFile(new URL(`${entry.id}-2026-12-02.json`, exportDirectory), 'utf8'));
    assert.deepEqual(modulePackage, {
      type: 'aleria-module-package', version: 1, exportedAt: '2026-12-02T00:00:00+01:00',
      module: { type: 'aleria-module', version: 1, section: STILLE_EINKEHR_SECTION, entry }
    });
    const entryScenes = entry.pages.filter(page => page.sessionPage);
    assert.ok(entryScenes.some(page => page.image === entry.previewImage), entry.id);
    for (const [index, page] of entry.pages.entries()) {
      if (!page.sessionPage) continue;
      const threadId = `${entry.id}::session:${page.commentThreadKey}`;
      const destination = context.findCommentThreadDestination(threadId, sections);
      assert.equal(destination?.entry, entry, threadId);
      assert.equal(destination?.pageIndex, index, threadId);
      assert.equal(page.imageTall, true, threadId);
      assert.equal(page.imageFit, 'cover', threadId);
      const artwork = await readFile(new URL(page.image, archiveUrl));
      assert.equal(artwork.toString('ascii', 8, 12), 'WEBP', page.image);
    }
  }
});
