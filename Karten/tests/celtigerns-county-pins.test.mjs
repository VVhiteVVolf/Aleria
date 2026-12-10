import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import '../assets/js/pins/pin-template-catalog.js';

const karten = new URL('../', import.meta.url);
const root = new URL('../', karten);
const { state: { pins, cats } } = JSON.parse(await readFile(new URL('Cenyr/celtigerns-wacht/data.json', karten), 'utf8'));
const context = { window: {} };
runInNewContext(await readFile(new URL('karten.registry.js', karten), 'utf8'), context);
const registry = context.window.KartoMapRegistry;
const pinNamed = title => pins.find(pin => pin.title === title && !pin.secret);
const settlementFields = globalThis.KartoPinTemplateCatalog.createTable('siedlung').map(row => row.k);

test('the two pass settlements use standard markers and the complete settlement table', async () => {
  for (const [id, label, file, coords] of [
    ['cor-cwmfaen', 'Klostersiedlung', 'klostersiedlung.png', [0.34033203125, 0.5162760416666666]],
    ['twr-craigffordd', 'Turmsiedlung', 'turm.png', [0.365966796875, 0.5970052083333334]]
  ]) {
    const pin = pins.find(pin => pin.id === id);
    const category = cats.find(category => category.id === pin.cat);
    assert.equal(pin.secret, false);
    assert.deepEqual([pin.x, pin.y], coords);
    assert.equal(pin.showOnRasterLayer, true);
    assert.equal(pin.templateId, 'siedlung');
    assert.equal(pin.pinMarker, undefined);
    assert.ok(pin.pinMarkerScale > 0 && pin.pinMarkerScale < 1);
    assert.equal(pin.pinMarkerAnchorY, undefined);
    assert.equal(category.label, label);
    assert.equal(category.marker, `/Karten/assets/icons/welt/${file}`);
    await access(new URL(category.marker.slice(1), root));
    assert.deepEqual(pin.table.map(row => row.k), settlementFields);
    assert.equal(pin.table.find(row => row.k === 'Typ').v, label);
    assert.ok(pin.table.every(row => row.v.trim()));
    assert.ok(pin.text.includes(`/Orte/grossstadt.html?id=${id}`));
  }
});

test('county map links lead to the corresponding active local maps', async () => {
  const places = [
    ['Abergwint', 'Abergwint', true], ['Bronhir', 'Bronhir', true], ['Llysfaen', 'Llysfaen', true],
    ['Lynthor', 'Lynthor', true], ['Mwyncreig', 'Mwyncreig', true], ['Tŵr Rhewgorn', 'Tŵr Rhewgorn', true],
    ['Gwynthor', 'Gwynthor', false], ['Craithglyn', 'Craithglyn', false],
    ['Castell Bryn', 'Castellbryn', false], ['Rhosmere', 'Rhosmere', false]
  ];
  for (const [pinName, mapName, hasCityMap] of places) {
    const pin = pinNamed(pinName);
    const links = [[pin.bannerLink, 'Bannkreis']];
    if (hasCityMap) links.push([pin.crestLink, 'Stadtkarte']);
    for (const [href, label] of links) {
      const url = new URL(href, 'https://aleria.invalid');
      assert.equal(url.origin, 'https://aleria.invalid');
      assert.equal(url.pathname, '/Karten/karte.html');
      const map = registry.byId(url.searchParams.get('map'));
      assert.equal(map?.status, 'active', `${pinName}: ${label}`);
      assert.equal(map.title, `${mapName} – ${label}`);
    }
    if (pinName !== 'Gwynthor') {
      assert.ok(pin.banner?.includes('/territory-icons/'));
      await access(new URL(pin.banner.slice(1), root));
    }
  }
});

test('Morddyn links its existing raster map and keeps its description in three paragraphs', () => {
  const pin = pinNamed('Morddyn');
  assert.ok(pin.img);
  assert.equal(pin.crestLink, pin.img);
  assert.ok(!pin.bannerLink);
  assert.equal(pin.text.split('\n\n').length, 3);
});
