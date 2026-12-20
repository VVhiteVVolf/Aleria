import test from 'node:test';
import { peopleGroups } from '../modules/people/people-model.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildYsgellforMap, ysgellforMapConfig } from '../modules/caer-ysgellfor/ysgellfor-map.mjs';
import { ysgellforSceneDestination } from '../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-scenes.mjs';

const { state } = buildYsgellforMap();
const config = ysgellforMapConfig();
const raster = config.rasterImages.normal;
const places = new Map(state.pins.map(pin => [pin.id, pin]));
const place = key => places.get('ysgellfor-' + key);
const point = key => [Math.round(place(key).x * raster.width), Math.round(place(key).y * raster.height)];

test('Der Ortsplan verwendet in beiden Ansichten dasselbe Koordinatensystem und eindeutige Marker', () => {
  assert.deepEqual([raster.width, raster.height], [4096, 3032]);
  assert.deepEqual(config.rasterImages.pins, raster);
  assert.equal(config.images.normal, config.images.pins);
  assert.equal(raster.levels.at(-1).src, config.images.normal);
  assert.equal(places.size, 25);
  assert.equal(places.size, state.pins.length);
  assert.equal(new Set(state.pins.map(pin => [pin.x, pin.y].join(','))).size, places.size);
  for (const pin of state.pins) {
    assert(pin.x > 0 && pin.x < 1 && pin.y > 0 && pin.y < 1, pin.id);
    assert(state.markerCatalog.some(marker => marker.url === pin.pinMarker), pin.id);
    assert.doesNotMatch(pin.title + pin.text, /Schuppen/i);
  }
  assert.deepEqual(point('zollstation-westen'), [1255, 1938]);
  assert.deepEqual(point('zollstation-osten'), [2781, 1091]);
  assert.deepEqual(point('ysgellfor-wohnstube'), [1935, 1110]);
  assert.deepEqual(point('maesren-kraemerladen'), [1450, 1680]);
  assert.deepEqual(point('remise'), [2240, 710]);
  assert.deepEqual(point('burgkapelle'), [3280, 2830]);
  assert.deepEqual(point('burggrabfeld'), [2902, 2606]);
  assert.deepEqual(point('hundezwinger'), [2540, 1800]);
  assert.deepEqual(point('gestuet'), [2780, 1787]);
  assert.match(place('hundezwinger').pinMarker, /hundezwinger-pin/);
  assert.deepEqual(point('muehle'), [435, 1605]);
  assert.match(place('muehle').title, /Müller/);
});

test('Der untere Hof nimmt Lieferungen an, während das neue Lagerhaus noch gebaut wird', () => {
  const inn = place('aehrengarbe-schankstube');
  assert(place('annahmehof').y > inn.y && place('warenlager').y > place('annahmehof').y);
  assert(place('lagerhaus-bau').y < inn.y);
  assert.match(place('warenlager').text, /Getreide/);
  assert.match(place('lagerhaus-bau').title, /Lagerhaus im Bau/);
  assert.match(place('lagerhaus-bau').text, /nicht mehr aus.*besser geschützt/);
  assert.match(place('remise').text, /Waren.*Burg/);
  assert.match(place('schafott').text, /hingerichtet.*Pranger.*verkündet/);
});

test('Alle Kartenorte öffnen eigene Szenen, die Tafel ist vom Brunnen aus erreichbar', async () => {
  const scenes = Object.keys(config.pinSceneImages);
  assert.equal(scenes.length, 25);
  assert.deepEqual(scenes, state.pins.filter(pin => pin.imgLink).map(pin => pin.id));
  for (const [id, pin] of places) {
    assert.equal(pin.img, config.pinSceneImages[id] || '');
    if (pin.img) {
      assert.equal(pin.imgLink, ysgellforSceneDestination(id.slice('ysgellfor-'.length)).href);
      assert(pin.text.includes(pin.imgLink));
    } else {
      assert.equal(pin.imgLink, '');
      assert(!pin.text.includes('[URL='));
    }
  }
  assert(place('remise').text.includes(ysgellforSceneDestination('stellmacherei').href));
  assert(place('annahmehof').text.includes(ysgellforSceneDestination('kornspeicher').href));
  const wells = state.pins.filter(pin => pin.text.includes('/Anzeigetafeln/'));
  assert.equal(wells.length, 1);
  const [well] = wells;
  assert.equal(well, place('brunnenhof'));
  const board = well.text.match(/\[URL=\/Anzeigetafeln\/([^\]]+)\]/)[1];
  assert(board.includes('castell-ysgellfor-anzeigetafel'));
  const registry = await readFile(new URL('../../Anzeigetafeln/tafeln.registry.js', import.meta.url), 'utf8');
  assert(registry.includes(board));
});

test('Vollständige Ortsansichten und individuelle Tabellen für alle Orte', () => {
  assert(config.fitAboveCategoryBar);
  for (const pin of state.pins) {
    const values = Object.fromEntries(pin.table.map(row => [row.k, row.v]));
    assert.equal(pin.imgPosition, 'full');
    assert.equal(Object.keys(values).length, pin.table.length);
    assert(pin.table.length >= 9 && pin.table.every(row => row.v.trim()), pin.id);
    assert(values.Typ && values.Lage && values.Aufgabe, pin.id);
  }
  for (const [key, type] of [['gestuet', 'Gestüt'], ['muehle', 'Mühle'], ['schafott', 'Richtstätte']]) {
    assert(place(key).table.some(row => row.k === 'Typ' && row.v === type));
  }
});

test('Freie Wohnhäuser erscheinen ausschließlich in der Bewohneransicht', () => {
  const { groups } = config.peopleLayer;
  const homes = groups.filter(group => group.home);
  assert.equal(homes.length, 10);
  const huts = homes.filter(({ home }) => home.title.includes('Holzhütte'));
  assert.equal(huts.length, 3);
  assert.deepEqual(huts.map(({ home, members }) => [
    Math.round(home.x * raster.width), Math.round(home.y * raster.height), members.map(m => m.name)
  ]), [
    [3393, 1274, ["Gwaedan O'Cenyr"]], [3818, 2815, ['Kyror Llechwen']], [3875, 2934, ['Uwchban Llysderi']]
  ]);
  assert(place('schafott').table.some(row => row.k === 'Henker' && row.v === huts[0].members[0].name));
  assert(homes.every(({ home }) => !places.has(home.id) && state.cats.some(cat => cat.id === home.cat)));
  assert.equal(peopleGroups([], groups).length, homes.length);
  assert(peopleGroups([], groups).every(group => group.canOpenPlace === false));
  const invalid = { ...homes[0], home: { ...homes[0].home, x: -1 } };
  const secret = { ...place('burghof'), secret: true };
  const hidden = { ...homes[0], pinId: secret.id };
  assert.deepEqual(peopleGroups([secret], [invalid, hidden]), []);
});
