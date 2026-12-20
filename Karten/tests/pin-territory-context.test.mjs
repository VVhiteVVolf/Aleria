import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { resolve } from '../assets/js/pins/pin-territory-context.js';

const root = new URL('../../', import.meta.url);
const context = { window: {} };
for (const path of ['Karten/karten.registry.js', 'Kontinente/kontinente.registry.js',
  'js/world-content/celtigerns-wacht-places.js', 'Orte/orte.registry.js']) {
  runInNewContext(await readFile(new URL(path, root), 'utf8'), context);
}
const { KartoMapRegistry: maps, KONTINENTE_REGISTRY: territoryRegistry,
  ALERIA_CELTIGERNS_PLACES: cenyrPlaces, ORTE_REGISTRY: placeRegistry } = context.window;
const county = maps.byId('cenyr-celtigerns-wacht');
const { state } = JSON.parse(await readFile(new URL('Karten/' + county.dataPath, root), 'utf8'));

function scope(map) {
  return { map, maps, territoryRegistry, cenyrPlaces, placeRegistry };
}

function countyPlace(id) {
  const pin = state.pins.find(item => item.id === id && !item.secret);
  assert.ok(pin, id);
  return resolve(pin, {
    ...scope(county),
    runtime: {
      dominionForPin: item => state.dominions.find(dominion => dominion.id === item.dominionId),
      dominionChain: dominion => {
        const parent = state.dominions.find(item => item.id === dominion.parentId);
        return parent ? [parent, dominion] : [dominion];
      }
    }
  });
}

function namedCountyPlace(name) {
  const pin = state.pins.find(item => item.title === name && !item.secret && item.visibility !== 'private');
  assert.ok(pin, name);
  return countyPlace(pin.id);
}

test('Llysfaen links its town and district separately from the verified Wyrm banner', async () => {
  const data = countyPlace('mmfmoqcl7y8b');
  assert.equal(data.placeId, 'lysfaen');
  assert.deepEqual(data.hierarchy.slice(-2).map(item => item.href), [
    '/Karten/karte.html?map=cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-bannkreis',
    '/Orte/grossstadt.html?id=lysfaen'
  ]);
  assert.equal(data.under.name, 'Herrschaft der Wyrm');
  assert.match(data.placeMapHref, /-llysfaen-stadtkarte$/);
  assert.match(data.bannkreisMapHref, /-llysfaen-bannkreis$/);
  assert.match(data.under.href, /\/Herrschaft der Wyrm\.html$/);
  assert.match(data.under.image, /^\/Familien[^/]+\/.*\/Haus_Wyrm\/assets\/herrschaftsbanner\.png$/);
  assert.match(data.bannkreisBanner, /\/llysfaen-banner-v1\.webp$/);
  assert.notEqual(data.under.image, data.bannkreisBanner);
  await access(new URL(data.under.image.slice(1), root));
  await access(new URL(data.bannkreisBanner.slice(1), root));
});

test('the barony aliases restore Arthus heraldry from the existing Almanach and Ort sources', async () => {
  for (const name of ['Llyswynfa', 'Gwaulhir', 'Nantaur', 'Côr Bronwen', 'Ffyncairglyn', 'Caorthdar',
    'Rhuddor', 'Côr Glasfaen', 'Braichwaun', 'Ffynnonbrynn', 'Broncelyn']) {
    const data = namedCountyPlace(name);
    assert.equal(data.under.regionName, 'Arthus Streben', name);
    assert.match(decodeURI(data.under.regionHref), /\/Baronie Arthus Streben\.html$/, name);
    assert.match(data.under.image, /\/artus-streben\.png$/, name);
    assert.match(data.crest, /-wappen-v1\.webp$/, name);
    assert.match(data.bannkreisBanner, /-banner-v1\.webp$/, name);
  }
  for (const name of ['Tŵr Coedlorn', 'Rhosmere', 'Caer Rhoswen']) {
    assert.match(namedCountyPlace(name).under.image, /\/artus-streben\.png$/, name);
  }
  await access(new URL(namedCountyPlace('Rhosmere').under.image.slice(1), root));
});

test('coastal spelling variations keep their existing district banners', async () => {
  for (const [name, asset] of [['Llysbryn', 'llysbryn'], ['Traethgorn', 'treathgorn']]) {
    const data = namedCountyPlace(name);
    assert.match(data.bannkreisBanner, new RegExp(`/${asset}-banner-v1\\.webp$`));
    assert.equal(data.under.regionName, 'Gwendolyns Ufer');
    await access(new URL(data.bannkreisBanner.slice(1), root));
  }
});

test('the regional banner follows the verified domain while local authority keeps its own name', async () => {
  const creigfryn = namedCountyPlace('Caer Creigfryn');
  assert.equal(creigfryn.under.name, 'Haus Merek');
  assert.equal(creigfryn.under.regionName, 'Rhonwens Tränen');
  assert.match(creigfryn.under.regionHref, /\/Herrschaft Rhonwens Tränen\.html$/);
  assert.match(creigfryn.under.image, /\/rhonwens-traenen\.png$/);
  assert.match(creigfryn.districtCrest, /\/caer-creigfryn-wappen-v1\.webp$/);
  await access(new URL(creigfryn.districtCrest.slice(1), root));

  const camruisge = namedCountyPlace('Insel Camruisge - Aberllan & Oilean');
  assert.equal(camruisge.under.name, 'Region Aberllan');
  assert.equal(camruisge.under.regionName, 'Camruisge');
  assert.match(camruisge.under.regionHref, /\/Insel Camruisge\.html$/);
  assert.match(camruisge.under.image, /\/camruisge\.png$/);
  assert.equal(camruisge.bannkreisBanner, undefined);
  await access(new URL(camruisge.under.image.slice(1), root));
});

test('the two ports preserve their separate jurisdictions when geography and rule differ', async () => {
  const morddyn = countyPlace('mmfmw85m7mh8');
  const morddwr = countyPlace('mmfmwhgs7uq5');
  assert.equal(morddyn.placeId, 'morddyn');
  assert.equal(morddwr.placeId, 'morddwr');
  assert.equal(morddyn.hierarchy.at(-3).name, 'Gwendolyns Ufer');
  assert.match(morddyn.hierarchy.at(-3).href, /\/Baronie Gwendolyns Ufer\.html$/);
  assert.equal(morddyn.hierarchy.at(-2).name, 'Bannkreis Morddyn');
  assert.equal(morddyn.under.type, 'Exklave');
  assert.match(morddyn.under.name, /Myrddin Draig$/);
  assert.equal(morddyn.under.image, '');
  assert.equal(morddyn.under.regionName, undefined);
  assert.equal(morddyn.under.href, '');
  assert.ok(morddyn.affiliations.some(row => row.value === 'Haus Penwyn (als Lehenswarte)'));
  assert.match(morddyn.bannkreisBanner, /\/morddyn-banner-v1\.webp$/);
  await access(new URL(morddyn.bannkreisBanner.slice(1), root));
  assert.equal(morddwr.under.name, 'Herrschaft der Gafyr');
  assert.match(morddwr.under.href, /\/Herrschaft der Gafyr\.html$/);
  const port = state.pins.find(pin => pin.id === 'mmfmwhgs7uq5');
  assert.equal(port.house, 'Haus Clogwyn');
  assert.equal(port.crestLink, '/Familien Häuser und Clans/kleinehaeuser.html?haus=haus-clogwyn');
  assert.match(port.crest, /\/Clogwyn\/clogwyn-wappen-v2\.png$/);
  await access(new URL(port.crest.slice(1), root));
  assert.equal(morddwr.crest, undefined);
  assert.match(morddwr.districtCrest, /\/Morddwr\.png$/);
  assert.match(morddwr.bannkreisBanner, /\/morddwr-banner-v1\.webp$/);
  await access(new URL(morddwr.under.image.slice(1), root));
  await access(new URL(morddwr.districtCrest.slice(1), root));
  await access(new URL(morddwr.bannkreisBanner.slice(1), root));
});

test('Traethlan and the four ruins have their own heraldry under the documented Llamreis ancestry', async () => {
  for (const [name, id, type] of [
    ['Tŵr Traethlan', 'twr-traethlan', 'Turmsitz'],
    ['Lycath', 'lycath', 'Festungsruine'],
    ['Brawneth', 'brawneth', 'Siedlungsruine'],
    ['Nyth-Conraich', 'nyth-conraich', 'Stadtruine'],
    ['Conbryn', 'conbryn', 'Turmruine']
  ]) {
    const pin = state.pins.find(item => item.title === name && !item.secret);
    const data = namedCountyPlace(name);
    const assetRoot = '/AleriaAlmanach/assets/cenyr-play-regions/territory-icons/';
    assert.equal(data.placeId, id);
    assert.equal(data.placeType, type);
    assert.equal(pin.table.find(row => row.k === 'Typ')?.v, type);
    assert.equal(data.hierarchy.at(-2).name, `Bannkreis ${name}`);
    assert.equal(data.hierarchy.at(-1).href, `/Orte/grossstadt.html?id=${id}`);
    assert.ok(pin.text.includes(data.hierarchy.at(-1).href));
    assert.equal(data.bannkreisMapHref, '');
    assert.equal(data.placeMapHref, '');
    assert.equal(data.under.regionName, 'Llamreis Ankunft');
    assert.match(data.under.image, /\/llamreis-ankunft\.png$/);
    assert.equal(data.bannkreisBanner, `${assetRoot}${id}-banner-v1.webp`);
    assert.equal(pin.banner, data.bannkreisBanner);
    assert.equal(pin.crest, `${assetRoot}${id}-wappen-v1.webp`);
    await access(new URL(pin.banner.slice(1), root));
    await access(new URL(pin.crest.slice(1), root));
  }
  const traethlan = namedCountyPlace('Tŵr Traethlan');
  assert.equal(traethlan.under.name, "Haus Cymrath O'Traethlan");
});

test('direct gräfliche locations link the county administration from the barony banner while their map slots are vacant', async () => {
  for (const id of ['cor-cwmfaen', 'twr-craigffordd']) {
    const data = countyPlace(id);
    assert.equal(data.placeId, id);
    assert.equal(data.hierarchy.at(-2).type, 'Bannkreis');
    assert.equal(data.hierarchy.at(-2).href, '');
    assert.equal(data.hierarchy.at(-1).href, `/Orte/grossstadt.html?id=${id}`);
    assert.equal(data.under.type, 'Gräfische Baronie');
    assert.match(decodeURI(data.under.href), /\/Grafschaft Celtigerns Wacht\.html$/);
    assert.match(data.under.image, /\/llamreis-ankunft\.png$/);
    assert.equal(data.bannkreisMapHref, '');
    assert.equal(data.placeMapHref, '');
    assert.ok(data.affiliations.some(row => row.label === 'Lehensherr' && row.value.includes('Haus Draig')));
    assert.match(data.bannkreisBanner, new RegExp(`/${id}-banner-v1\\.webp$`));
    await access(new URL(data.under.image.slice(1), root));
  }
});

test('the explicit gräfliche dominion supplies Llamreis heraldry even without an Ortsregister entry', () => {
  const dominion = state.dominions.find(item => item.name.endsWith('– Llamreis Ankunft'));
  const data = resolve({ id: 'public-fixture', title: 'Ehemaliger Hauptort', dominionId: dominion.id }, {
    ...scope(county), runtime: { dominionForPin: () => dominion }
  });
  assert.equal(data.placeId, undefined);
  assert.equal(data.hierarchy.at(-1).name, 'Llamreis Ankunft');
  assert.equal(data.under.regionName, 'Llamreis Ankunft');
  assert.match(data.under.image, /\/llamreis-ankunft\.png$/);
  assert.equal(data.bannkreisBanner, undefined);
});

test('existing map-side territorial links are reused outside Cenyr without assigning local rule from a house', () => {
  const leitheach = maps.byId('leitheach');
  const data = resolve({ id: 'public-fixture', title: 'Neues Gehöft', house: 'Haus am Fluss' }, scope(leitheach));
  assert.equal(data.hierarchy.at(-1).href, leitheach.territoryHref);
  assert.equal(data.under, null);
  assert.deepEqual(data.affiliations, [{ label: 'Haus', value: 'Haus am Fluss', href: '' }]);
});

test('a reused place name stays within the selected map and private pins provide no model', () => {
  const anderesGebiet = scope(maps.byId('aldrimar-roriksheim'));
  const pin = { title: 'Morddyn', id: 'public-fixture' };
  assert.equal(resolve(pin, anderesGebiet).placeId, undefined);
  assert.deepEqual(resolve({ ...pin, secret: true }, scope(county)),
    { hierarchy: [], under: null, affiliations: [] });
});

test('explicit marker art and links retain their role while canonical art fills empty fields', () => {
  const marker = {
    id: 'morddwr', title: 'Morddwr',
    crest: '/Karten/assets/icons/orte/custom-crest.webp',
    crestLink: '/Karten/karte.html?map=example',
    banner: '/Karten/assets/icons/orte/custom-banner.webp',
    bannerLink: '/Karten/karte.html?map=example-bannkreis'
  };
  const original = { ...marker };
  assert.equal(resolve(marker, scope(county)).crest, undefined);
  assert.deepEqual(marker, original);
  const houseLink = '/Stammbäume/Stammbaum.html?family=example';
  assert.equal(resolve({ ...marker, crest: '', crestLink: houseLink }, scope(county)).crest, undefined);
  assert.match(resolve({ ...marker, crest: '' }, scope(county)).crest, /\/Morddwr\.png$/);
});

test('a map ruling house does not claim locally unassigned markers or override unresolved authorship', () => {
  const bannkreis = maps.byId('cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-bannkreis');
  assert.equal(bannkreis.rulingHouse, 'Haus Wyrm');
  const unassigned = resolve({ id: 'unknown-spot', title: 'Unbekannter POI' }, scope(bannkreis));
  assert.equal(unassigned.under, null);
  assert.ok(unassigned.hierarchy.some(item => item.name === 'Herrschaft der Wyrm'));
  assert.equal(resolve({ id: 'lysfaen', title: 'Llysfaen', dominionId: 'missing' }, scope(bannkreis)).under, null);
});
