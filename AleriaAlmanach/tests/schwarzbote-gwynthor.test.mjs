import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { publication } from '../../Zeitungen/data/schwarzbote-gwynthor/edition.mjs';
import { publication as echo } from '../../Zeitungen/data/celtigerns-echo-gwynthor/edition.mjs';
import { GWYNTHOR_CITY_PATH, sidebarEntryIcon } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';
import { SCHWARZBOTE_EMBLEM, SCHWARZBOTE_SECTION } from '../modules/schwarzbote-gwynthor/schwarzbote-location.mjs';
import { buildSchwarzboteGwynthor } from '../modules/schwarzbote-gwynthor/schwarzbote-module.mjs';

const almanachUrl = new URL('../AleriaAlmanach.html', import.meta.url);
const entry = buildSchwarzboteGwynthor();
const hierarchy = entry.pages.find(page => page.hierarchyPage).hierarchy;
const nodes = hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));

test('regional headquarters has its own city folder and preserves the existing federation module', async () => {
  assert.deepEqual(SCHWARZBOTE_SECTION.path, [...GWYNTHOR_CITY_PATH, 'Der Schwarzbote – Gwynthor']);
  assert.equal(sidebarEntryIcon(entry, SCHWARZBOTE_SECTION.path, SCHWARZBOTE_SECTION.tab), SCHWARZBOTE_EMBLEM);
  const global = { id: 'zeitungsgilde-schwarzbote', pages: [{ commentThreadKey: 'bestehend' }] };
  const sections = [{ key: 'Gilden & Zünfte', tab: 'Gilden & Zünfte', entries: [global] }];
  const registrar = await readFile(new URL('../modules/schwarzbote-gwynthor/schwarzbote-data.js', import.meta.url), 'utf8');
  runInNewContext(registrar, { SECTIONS: sections });
  runInNewContext(registrar, { SECTIONS: sections });
  assert.equal(sections.length, 2);
  assert.equal(sections[0].entries[0], global);
  assert.equal(sections[1].entries.length, 1);
  assert.equal(sections[1].iconUrl, SCHWARZBOTE_EMBLEM);
  assert.deepEqual(JSON.parse(JSON.stringify(sections[1].entries[0])), entry);
  const file = new URL('../../Charakter Archiv Exporte/Module/Der Schwarzbote - Gwynthor/schwarzbote-gwynthor-2026-12-02.json', import.meta.url);
  const imported = JSON.parse(await readFile(file, 'utf8'));
  assert.deepEqual(imported.module, { type: 'aleria-module', version: 1, section: SCHWARZBOTE_SECTION, entry });
});

test('hierarchy expands the Falchdyn scale using six source portraits and explicitly vacant positions', async () => {
  assert.ok(nodes.length > echo.authors.length);
  assert.equal(new Set(nodes.map(node => node.id)).size, nodes.length);
  assert.equal(hierarchy.trees.length, 5);
  const filled = nodes.filter(node => node.subtitle !== 'Unbesetzt');
  assert.equal(filled.length, 6);
  for (const author of publication.authors) {
    const node = filled.find(node => node.id === author.id);
    assert.equal(node.title, author.name);
    assert.equal(node.subtitle, author.beat);
    assert.equal(node.details[0].value, author.role);
    assert.equal(node.portrait, `..${author.portrait}`);
    assert.ok(author.biography.every(paragraph => node.text.includes(paragraph)));
  }
  const empty = nodes.filter(node => node.subtitle === 'Unbesetzt');
  assert.equal(empty.length, 34);
  assert.ok(empty.every(node => /\/silhouette-/.test(node.portrait)));
  await Promise.all(nodes.map(node => access(new URL(node.portrait, almanachUrl))));
});

test('four canonical editions and three new scene threads use independent pages and owned artwork', async () => {
  const newspaper = entry.pages.find(page => page.newspaperPage);
  assert.deepEqual(newspaper.newspaper.publicationIds, ['schwarzbote-gwynthor', 'schwarzbote-abergwint', 'schwarzbote-rhosmere', 'schwarzbote-castellbryn']);
  assert.equal(newspaper.enableComments, false);
  assert.equal(new Set(entry.pages.map(page => page.commentThreadKey)).size, entry.pages.length);
  const scenes = entry.pages.filter(page => page.sessionPage);
  assert.deepEqual(scenes.map(page => `${entry.id}::session:${page.commentThreadKey}`), [
    'schwarzbote-gwynthor::session:meldeschalter', 'schwarzbote-gwynthor::session:redaktionssaal', 'schwarzbote-gwynthor::session:druckhof'
  ]);
  const artwork = [entry.previewImage, ...scenes.map(scene => scene.image)];
  assert.equal(new Set(artwork).size, 4);
  for (const url of artwork) {
    const image = await readFile(new URL(url, almanachUrl));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  }
});
