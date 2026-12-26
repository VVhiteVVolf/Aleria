import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { buildKlosterMap, klosterMapConfig, klosterMapRegistryEntry, KLOSTER_PARENT_PIN } from '../modules/stille-einkehr/kloster-map.mjs';
import { KLOSTER_BANNKREIS, KLOSTER_MAP_URL, KLOSTER_MAP_ID } from '../../shared/stille-einkehr/kloster-orte.mjs';
import { buildStilleEinkehrModules } from '../../AleriaAlmanach/modules/stille-einkehr/kloster-module.mjs';
import { projectPriorKlosterMap } from './support/stille-einkehr-pin-history.mjs';

const root = new URL('../../', import.meta.url);
const bytes = file => readFileSync(new URL(file.replace(/^\//, ''), root));
const json = file => JSON.parse(bytes(file));
const map = buildKlosterMap();
const config = klosterMapConfig();
const parent = json(`Karten/${KLOSTER_BANNKREIS}/data.json`);
const context = vm.createContext({ window: {} });
for (const script of ['karten.registry.js', 'assets/js/data/default-marker-catalog.js']) {
  vm.runInContext(bytes('Karten/' + script).toString(), context);
}

test('die Klosterkarte öffnet über den unverrückten Bannkreispin im gemeinsamen Kartographen', () => {
  const entry = context.window.KartoMapRegistry.byId(KLOSTER_MAP_ID);
  assert.deepEqual(JSON.parse(JSON.stringify(entry)), klosterMapRegistryEntry());
  assert.equal(entry.link, 'karte.html?map=' + KLOSTER_MAP_ID);
  assert.equal(entry.type, 'local');
  assert.equal(entry.status, 'active');
  assert.deepEqual(json('Karten/' + entry.dataPath), map);
  assert.equal(config.storage.dataPath, entry.dataPath);
  assert.equal(entry.images.normal, entry.images.pins);
  assert.equal(config.markerPresentation, 'symbols');
  const pin = parent.state.pins.find(item => item.id === KLOSTER_PARENT_PIN);
  assert.equal(pin.img, '/Karten/' + entry.images.normal);
  assert.equal(pin.imgLink, KLOSTER_MAP_URL);
  const previous = projectPriorKlosterMap(parent.state.pins);
  assert.deepEqual(previous.filter(item => item.id !== pin.id), parent.state.pins.filter(item => item.id !== pin.id));
  const changed = structuredClone(parent.state.pins);
  changed.find(item => item.id === pin.id).x += 0.001;
  assert.throws(() => projectPriorKlosterMap(changed));
});

test('alle 16 Orte haben eigene Symbole, ein Ortsbild und acht Angaben ohne Bewohnerzuweisung', () => {
  const { pins, cats } = map.state;
  assert.equal(pins.length, 16);
  assert.ok(!pins.some(pin => pin.id === 'stille-einkehr-pfad' || pin.title === 'Quellpfad'));
  assert.ok(!Object.hasOwn(config.pinSceneImages, 'stille-einkehr-pfad'));
  for (const key of ['id', 'pinMarker', 'img']) assert.equal(new Set(pins.map(pin => pin[key])).size, pins.length, key);
  assert.equal(config.peopleLayer, undefined);
  assert.equal(config.householdLayer, false);
  for (const pin of pins) {
    assert.ok(!pin.secret && !pin.house && !pin.residentFamilyIds && !pin.faction);
    assert.ok(pin.x > 0 && pin.x < 1 && pin.y > 0 && pin.y < 1);
    assert.ok(cats.some(cat => cat.id === pin.cat));
    assert.equal(pin.img, config.pinSceneImages[pin.id]);
    assert.ok(context.window.KARTO_DEFAULT_MARKER_CATALOG.some(item => '/Karten/' + item.url === pin.pinMarker), pin.title);
    const facts = pin.table.filter(row => row.k !== 'Typ');
    assert.equal(facts.length, 8);
    assert.equal(new Set(facts.map(row => row.k)).size, 8);
    assert.ok(facts.every(row => row.k && row.v.trim()));
  }
});

test('die bestehenden Außenszenen und ihre Rückwege verwenden dieselben Kommentarstränge', () => {
  const scenes = buildStilleEinkehrModules().flatMap(entry => entry.pages
    .filter(page => page.sessionPage && !entry.id.endsWith('-krypta')).map(page => ({ entry, page })));
  const links = map.state.pins.flatMap(pin => [...pin.text.matchAll(/\[URL=([^\]]+)\]/g)].map(match =>
    ({ pin, url: new URL(match[1], 'https://aleria.invalid') })));
  assert.equal(scenes.length, 14);
  assert.equal(links.length, 13);
  for (const { entry, page } of scenes) {
    const thread = entry.id + '::session:' + page.commentThreadKey;
    const matches = links.filter(({ url }) => url.searchParams.get('thread') === thread);
    if (page.commentThreadKey === 'quellpfad') {
      assert.equal(matches.length, 0);
      assert.ok(page.sessionIntro.includes(`href="..${KLOSTER_MAP_URL}"`));
      continue;
    }
    assert.equal(matches.length, 1, thread);
    const [{ pin, url }] = matches;
    assert.equal(url.pathname, '/AleriaAlmanach/AleriaAlmanach.html');
    assert.equal(url.searchParams.get('entry'), entry.id);
    assert.deepEqual(page.sessionParticipants, []);
    const suffix = page.commentThreadKey === 'klosteransicht' ? '' : '&amp;pin=' + pin.id;
    assert.ok(page.sessionIntro.includes(`href="..${KLOSTER_MAP_URL}${suffix}"`), thread);
  }
});

test('das Original und die aktiven Bildfassungen entsprechen den Bildbelegen', () => {
  const receipt = json('AleriaAlmanach/docs/art/stille-einkehr-ortsplan-20261223/manifest.json');
  assert.equal(receipt.map.active, 'Karten/' + config.images.normal);
  assert.equal(receipt.map.sha256, 'fd15d69496385191e9f3193aaf7c4be93bc07dff2b97ec54643e01b97d0a8f16');
  for (const { path, sha256 } of [{ path: receipt.map.active, sha256: receipt.map.sha256 },
    ...receipt.images.map(item => item.active)]) {
    assert.equal(createHash('sha256').update(bytes(path)).digest('hex'), sha256);
  }
});
