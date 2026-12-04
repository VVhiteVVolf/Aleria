import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { buildDraigWingGuideRegistrations } from '../modules/castell-draig-rooms/wing-guides.mjs';
import { DRAIG_WINGS, RESIDENTIAL_NODE_ID, WING_SOURCE_DIRECTORY } from '../modules/castell-draig-rooms/wing-households.mjs';
import { GWYNTHOR_CITY_PATH, migrateGwynthorModuleStore, projectGwynthorSections } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';

const almanach = new URL('../', import.meta.url);
const source = new URL(`../../${WING_SOURCE_DIRECTORY}`, import.meta.url);
const load = name => readFile(new URL(name, almanach), 'utf8');
const readSource = async name => JSON.parse(await readFile(new URL(name, source), 'utf8'));
const registrations = buildDraigWingGuideRegistrations();
const expectedPath = [...GWYNTHOR_CITY_PATH, 'Castell Draig', 'Wohntrakte'];

test('only six new guides register under the normalized path and reuse the published Wohntrakte node', async () => {
  const [script, published] = await Promise.all([
    load('modules/castell-draig-rooms/wing-guides-data.js'),
    readSource('module-publication.json')
  ]);
  const sections = [];
  vm.runInNewContext(script, { SECTIONS: sections });
  assert.equal(sections.length, 1);
  assert.equal(sections[0].entries.length, 6);
  const path = Array.from(sections[0].path);
  assert.deepEqual(path, expectedPath);
  assert.equal(sections[0].tab, 'Völker & Kulturen');
  const before = structuredClone(published);
  const state = migrateGwynthorModuleStore(published, sections);
  const [projected] = projectGwynthorSections(sections, { nodes: state.moduleSectionNodes });
  assert.equal(projected.nodeId, RESIDENTIAL_NODE_ID);
  assert.deepEqual(projected.path, expectedPath);
  assert.deepEqual(state.moduleNodeAssignments, published.moduleNodeAssignments);
  assert.deepEqual(published, before);
  const savedIds = Object.keys(published.moduleNodeAssignments);
  for (const { entry } of registrations) {
    assert(!savedIds.includes(entry.id));
    assert.equal(entry.pages.length, 1);
    assert(!entry.pages[0].sessionPage);
    assert.equal(entry.enablePageComments, false);
    assert.equal(entry.appendCommentsPage, false);
  }
});

test('all 34 guide links lead to exact published room threads in the corresponding wing', async () => {
  const [published, receipt] = await Promise.all([
    readSource('module-publication.json'),
    readSource('publication-verification.json')
  ]);
  const threads = [];
  for (const [index, { entry }] of registrations.entries()) {
    const wing = DRAIG_WINGS[index];
    const stored = published.customSections.find(section => section.path.at(-1) === wing.title);
    assert.equal(entry.title, wing.title);
    const links = Array.from(entry.pages[0].description.matchAll(/<a href="([^"]+)">/g), ([, href]) =>
      new URL(href.replace('&amp;', '&'), 'https://aleria.invalid/AleriaAlmanach/AleriaAlmanach.html'));
    assert(links.every(link => link.pathname === '/AleriaAlmanach/AleriaAlmanach.html'));
    assert.deepEqual(links.map(link => link.searchParams.get('entry')), stored.entries.map(module => module.id));
    assert.deepEqual(links.map(link => link.searchParams.get('thread')), stored.entries.map(module =>
      `${module.id}::session:${module.pages[0].commentThreadKey}`));
    threads.push(...links.map(link => link.searchParams.get('thread')));
  }
  assert.equal(receipt.publicReadbackVerified, true);
  assert.equal(receipt.preservedGawainThreadAndDate, true);
  assert.equal(threads.length, 34);
  assert.equal(new Set(threads).size, 34);
  assert(threads.includes('modul-1781470059057::session:wohntrakte-gawain'));
});

test('the card renderer accepts all six unique local room images as scenes', async () => {
  const [art, preview, localPackage] = await Promise.all([
    load('modules/archive/archive-scene-preview-art.js'),
    load('modules/archive/archive-scene-preview.js'),
    readSource('module-import.json')
  ]);
  const getImage = vm.runInNewContext(`${art}\n${preview}\ngetArchiveEntryScenePreviewImage`, { URL, sanitizeImageSrc: source => source });
  const paths = new Set();
  for (const { entry } of registrations) {
    assert.equal(getImage(entry), entry.previewImage);
    assert.equal(entry.pages[0].image, entry.previewImage);
    const wing = localPackage.customSections.find(section => section.path.at(-1) === entry.title);
    assert(wing.entries.some(module => module.pages.some(page => page.sessionPage && page.image === entry.previewImage)));
    await access(new URL(entry.previewImage, almanach));
    paths.add(entry.previewImage);
  }
  assert.equal(paths.size, 6);
});
