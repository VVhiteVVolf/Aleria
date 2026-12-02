import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { CENYR_CASTLE_LOCATIONS } from '../modules/cenyr-play-regions/castle-locations.mjs';
import { buildCenyrPlayRegistrations } from '../modules/cenyr-play-regions/castle-modules.mjs';
import { MATHRAGON_CITY } from '../modules/cenyr-play-regions/mathragon-city.mjs';
import { CASTELL_PENDRAG } from '../modules/cenyr-play-regions/pendrag-castle.mjs';
import { CENYR_PLAY_CITY_PATHS } from '../modules/cenyr-play-regions/region-sections.mjs';

const registrations = buildCenyrPlayRegistrations();
const root = new URL('../../', import.meta.url);
const runtimePath = new URL('../modules/cenyr-play-regions/cenyr-play-data.js', import.meta.url);
const archiveUrl = new URL('AleriaAlmanach/AleriaAlmanach.html', root);
const cityExpectations = {
  treathgorn: ['Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Treathgorn', 'Treathgorn-Stadt'],
  abergwint: ['Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Abergwint', 'Abergwint-Stadt'],
  rhosmere: ['Celtigerns Wacht', 'Artus Streben', 'Bannkreis Rhosmere', 'Rhosmere-Stadt'],
  castellbryn: ['Celtigerns Wacht', 'Rhonwens Tränen', 'Bannkreis Castellbryn', 'Castellbryn-Stadt'],
  mathragon: ['Vortigerns Ruh', 'Tanwens Flamme', 'Bannkreis Mathragon', 'Mathragon-Stadt'],
  calon: ['Vortigerns Ruh', 'Uthers Aufstieg', 'Bannkreis Calon', 'Calon-Stadt']
};

test('new cities and their districts register under their mapped territories with local icons', async () => {
  const sections = registrations.filter(row => row.sectionOnly);
  const paths = new Map(sections.map(row => [JSON.stringify(row.path), row]));
  assert.equal(paths.size, sections.length);
  for (const [id, path] of Object.entries(cityExpectations)) assert.deepEqual(CENYR_PLAY_CITY_PATHS[id], ['Cenyr', ...path]);
  for (const city of Object.values(CENYR_PLAY_CITY_PATHS)) {
    assert.ok(paths.has(JSON.stringify(city)), city.join(' / '));
    assert.ok(paths.has(JSON.stringify(city.slice(0, -1))), city.join(' / '));
  }
  await Promise.all(sections.map(section => access(new URL(section.icon, archiveUrl))));
  const withPanoramas = sections.filter(section => section.previewImage);
  assert.deepEqual(withPanoramas.map(section => section.path.at(-1)).sort(),
    ['Abergwint-Stadt', 'Calon-Stadt', 'Castellbryn-Stadt', 'Mathragon-Stadt', 'Rhosmere-Stadt']);
  await Promise.all(withPanoramas.map(section => access(new URL(section.previewImage, archiveUrl))));
});

test('the registrar moves a whole castle beneath its new section without replacing its existing entry', async () => {
  const played = { id: 'existing-scene', pages: [{ sessionPage: true, commentThreadKey: 'played' }] };
  const oldSection = { key: 'Gwynthor-Stadt', tab: 'Völker & Kulturen', path: ['Cenyr', 'Gwynthor-Stadt'], entries: [played] };
  const savedCastle = { id: 'castell-ceirwyn', pages: [{ sessionPage: true, commentThreadKey: 'burghof', saved: true }] };
  const previous = { key: 'Calon-Stadt', tab: 'Völker & Kulturen', path: CENYR_PLAY_CITY_PATHS.calon, entries: [savedCastle] };
  const sections = [oldSection, previous];
  const registrar = await readFile(runtimePath, 'utf8');
  runInNewContext(registrar, { SECTIONS: sections });
  runInNewContext(registrar, { SECTIONS: sections });
  const entries = sections.flatMap(section => Array.from(section.entries));
  assert.deepEqual(entries.map(entry => entry.id).sort(), [played.id, ...registrations.flatMap(row => row.entry ? [row.entry.id] : [])].sort());
  assert.equal(sections[0], oldSection);
  assert.equal(sections[0].entries[0], played);
  assert.equal(played.pages[0].commentThreadKey, 'played');
  assert.equal(previous.entries.length, 0);
  assert.match(previous.previewImage, /castell-ceirwyn\/scenes\/aussenansicht-v2\.webp$/);
  const moved = sections.find(section => section.entries.includes(savedCastle));
  assert.deepEqual(Array.from(moved.path), [...CENYR_PLAY_CITY_PATHS.calon, 'Castell Ceirwyn']);
  assert.equal(savedCastle.pages[0].saved, true);
});

test('the five castle sections contain their own images, stable old scenes and distinct new scene threads', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('Karten/karten.registry.js', root), 'utf8'), { window });
  const threads = new Set();
  const art = new Set();
  const panoramas = new Set(registrations.filter(row => row.previewImage).map(row => row.previewImage));
  const castles = registrations.filter(row => row.entry?.type === 'Burg');
  assert.equal(castles.length, 21);
  assert.equal(new Set(castles.map(row => row.entry.id)).size, castles.length);
  for (const source of [...CENYR_CASTLE_LOCATIONS, CASTELL_PENDRAG]) {
    const path = [...CENYR_PLAY_CITY_PATHS[source.placeId], source.title];
    const child = registrations.find(row => row.sectionOnly && row.path.at(-1) === source.title);
    assert.deepEqual(child.path, path);
    assert.equal(child.icon, source.crest);
    assert.equal(child.previewImage, undefined);
    const main = castles.find(row => row.entry.id === source.id);
    if (source.scenes) {
      assert.deepEqual(main.entry.pages.slice(0, 3).map(page => page.commentThreadKey), source.scenes.map(page => page.id));
      assert.equal(main.entry.pages.length, 4);
      assert.equal(window.KartoMapRegistry.byId(source.mapId)?.status, 'active');
      assert.ok(main.entry.pages[0].sessionIntro.includes(`?map=${source.mapId}`));
    }
  }
  for (const { entry, path } of castles) {
    assert.ok(path.at(-1).startsWith('Castell '));
    assert.equal(entry.previewImage, entry.pages[0].image);
    assert.ok(!panoramas.has(entry.previewImage));
    await access(new URL(entry.symbol, archiveUrl));
    for (const page of entry.pages) {
      assert.equal(page.sessionPage, true);
      assert.match(page.commentThreadKey, /^[a-z][a-z-]+$/);
      threads.add(`${entry.id}::session:${page.commentThreadKey}`);
      art.add(page.image);
      const version = path.at(-1) === CASTELL_PENDRAG.title ? 1
        : page.commentThreadKey === 'aussenansicht' ? (entry.id === 'castell-arwydd' ? 3 : 4) : 2;
      assert.ok(page.image.endsWith(`/scenes/${page.commentThreadKey}-v${version}.webp`));
      const image = await readFile(new URL(page.image, archiveUrl));
      assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    }
  }
  assert.equal(threads.size, 41);
  assert.equal(art.size, 41);
  assert.deepEqual(castles.filter(({ entry }) => /-burg(?:hafen|anleger)$/.test(entry.id)).map(({ entry }) => entry.id).sort(),
    ['castell-arwydd-burganleger', 'castell-gwefrydd-burganleger', 'castell-gwyvern-burghafen']);
  assert.ok(['Königliche Gärten', 'Königliche Stallungen', 'Königlicher Thronsaal', 'Ratskammer des Königs']
    .every(title => castles.some(({ entry }) => entry.id.startsWith('castell-pendrag-') && entry.title === title)));
});

test('Mathragon has a single playable city panorama and a link to its county map', async () => {
  const { entry, path } = registrations.find(row => row.entry?.id === 'mathragon-stadt');
  assert.deepEqual(path, CENYR_PLAY_CITY_PATHS.mathragon);
  assert.equal(entry.type, 'Stadt');
  assert.equal(entry.multipage, true);
  assert.equal(entry.pages.length, 1);
  const [page] = entry.pages;
  assert.equal(page.commentThreadKey, 'aussenansicht');
  assert.equal(page.sessionPage, true);
  assert.equal(entry.previewImage, page.image);
  assert.ok(page.image.endsWith('/mathragon-stadt/scenes/aussenansicht-v2.webp'));
  assert.match(page.sessionIntro, /\.\.\/Karten\/karte\.html\?map=cenyr-vortigerns-ruh"/);
  const map = JSON.parse(await readFile(new URL('Karten/Cenyr/vortigerns-ruh/data.json', root), 'utf8'));
  assert.equal(map.state.pins.find(pin => pin.id === 'vortigern-mathragon')?.title, MATHRAGON_CITY.title);
  await access(new URL(entry.symbol, archiveUrl));
  const image = await readFile(new URL(page.image, archiveUrl));
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
});
