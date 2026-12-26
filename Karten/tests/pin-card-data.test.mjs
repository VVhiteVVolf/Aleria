import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve as resolveTerritory } from '../assets/js/pins/pin-territory-context.js';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const context = { window: {}, document: { addEventListener() {} }, URL };
for (const path of ['karten.registry.js', 'assets/js/map/map-profiles.js', ...['category-catalog', 'pin-template-catalog', 'pin-table-presets', 'pin-placeholder-images', 'pin-card-data', 'pin-card-renderer']
  .map(name => `assets/js/pins/${name}.js`)]) {
  runInNewContext(await readFile(new URL(path, root), 'utf8'), context);
}
const { KartoMapRegistry: maps, KartoPinCardData: card, KartoCategoryCatalog: categories } = context.window;
const county = JSON.parse(await readFile(new URL('Cenyr/celtigerns-wacht/data.json', root), 'utf8'));
const row = (model, label) => model.rows.find(entry => entry.k === label);
const inn = { type: 'local', interior: { id: 'gaststube', level: 0, label: 'Erdgeschoss' } };
const innUpstairs = {
  id: 'gaststube-obergeschoss',
  status: 'active',
  type: 'local',
  interior: { id: 'gaststube', level: 1, label: 'Obergeschoss' },
  images: { normal: 'Gaststube/Kartenbilder/obergeschoss.svg' },
};

test('real registry entries separate district and local cards from the existing overview', () => {
  const { KartoMapProfiles: profiles } = context.window;
  for (const id of ['leitheach', 'leitheach-tir-na-sleagh', 'cenyr-celtigerns-wacht']) {
    assert.equal(profiles.forMap(maps.byId(id)).id, 'overview');
  }
  for (const id of ['cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-bannkreis',
    'cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis']) {
    assert.equal(profiles.forMap(maps.byId(id)).id, 'district');
  }
  for (const id of ['cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-stadtkarte', 'caer-ysgellfor']) {
    assert.equal(profiles.forMap(maps.byId(id)).id, 'place');
  }
});

const gwynthor = maps.byId('cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis');
const { state: district } = JSON.parse(await readFile(new URL(gwynthor.dataPath, root), 'utf8'));
const dominions = new Map(district.dominions.map(entry => [entry.id, entry]));
const runtime = {
  dominionForPin: pin => dominions.get(pin.dominionId),
  dominionChain(node) {
    const chain = [];
    for (let current = node; current; current = dominions.get(current.parentId)) chain.unshift(current);
    return chain;
  },
};

function districtCard(pin) {
  const territory = resolveTerritory(pin, { map: gwynthor, maps, runtime });
  const category = district.cats.find(item => item.id === pin.cat);
  return { ...card.resolve(pin, category, territory, district.cats, gwynthor), territory };
}

test('every public Gwynthor POI inherits the district banner and has unambiguous relationships', async () => {
  const before = structuredClone(district);
  const banners = new Set();
  for (const pin of district.pins.filter(item => !item.secret)) {
    const model = districtCard(pin);
    banners.add(model.territory.bannkreisBanner);
    assert.ok(!pin.table.some(item => item.k === 'Untertan'), pin.title);
    assert.equal(row(model, 'Untertan'), undefined, pin.title);
    assert.ok(model.rows.every(item => item.value), pin.title);
    const lords = model.rows.filter(item => item.k.startsWith('Lehensherr'));
    assert.ok(lords.length <= 1, pin.title);
    if (pin.dominionId) assert.equal(lords.length, 1, pin.title);
    if (!pin.dominionId && !pin.table.some(item => item.k === 'Lehnsherr der Familie')) {
      assert.equal(lords.length, 0, pin.title);
    }
  }
  assert.equal(banners.size, 1);
  const [banner] = banners;
  assert.match(banner, /\/Gwynthor-Bannkreis-Banner-v1\.webp$/);
  await access(new URL('..' + banner, root));
  assert.deepEqual(district, before);
});

test('the holding, its occupants and their service do not imply the same liege', () => {
  const find = id => districtCard(district.pins.find(pin => pin.id === id || pin.id === 'gwynthor-marking-' + id));
  const farm = find('058');
  assert.equal(row(farm, 'Besitzer').value, 'Familie Gwerfil');
  assert.equal(row(farm, 'Haus / Clan'), undefined);
  assert.equal(row(farm, 'Dienstbindung der Familie').value, 'Haus Gafyr');
  assert.equal(row(farm, 'Lehensherr').value, 'Ritterherr Cadfael Tlawd · Haus Tlawd');
  assert.equal(row(find('071'), 'Lehensherr').value, row(farm, 'Lehensherr').value);
  const castle = find('muosoo81765w');
  assert.equal(row(castle, 'Oberhaupt').value, 'Ritterherr Cadfael Tlawd');
  assert.match(row(castle, 'Lehensherr').value, /^Ritterfürst Duncan Gafyr/);
  assert.match(row(find('003'), 'Lehensherr').value, /^Ritterherr Derfel Awenydd/);
  assert.match(row(find('169'), 'Lehensherr').value, /^Ritterfürst Mailgwin Wyrm/);
  assert.equal(row(find('169'), 'Dienstbindung der Familie').value, 'Haus Draig');
  assert.match(row(find('141'), 'Lehensherr').value, /^Graf Galahad Draig/);
  assert.equal(row(find('063'), 'Dienstbindung der Familie').value, 'Haus Wyrm');
  assert.match(row(find('128'), 'Lehen').value, /In Aussicht/);
  for (const id of ['gwynthor-anwesen-craig', 'gwynthor-anwesen-corn']) {
    assert.equal(row(find(id), 'Dienst der Familie').value, 'Ritterdienst');
    assert.match(row(find(id), 'Lehensherr der Familie').value, /^Ritterfürst Duncan Gafyr/);
  }
  const changed = { ...district.pins.find(pin => pin.id === 'gwynthor-marking-058'), dominionId: 'cw-haus-awenydd' };
  assert.match(row(districtCard(changed), 'Lehensherr').value, /^Ritterherr Derfel Awenydd/);
  assert.equal(row(districtCard({ ...changed, dominionId: '' }), 'Lehensherr'), undefined);
});

test('the seven named lieges match the rank, head and link in their house records', async () => {
  const houses = new URL('../Familien Häuser und Clans/', root);
  const window = {};
  runInNewContext(await readFile(new URL('haeuser.registry.js', houses), 'utf8'), { window });
  const seen = new Set();
  for (const pin of district.pins) {
    const lord = districtCard(pin).rows.find(item => item.k.startsWith('Lehensherr'));
    if (!lord || seen.has(lord.href)) continue;
    const id = new URL(lord.href, root).searchParams.get('haus');
    assert.equal(lord.href, '/Familien Häuser und Clans/' + window.HaeuserRegistry.linkFor(id));
    const data = window.HaeuserRegistry.byId(id).data.split('?')[0];
    const { HOUSE_BIOGRAPHY } = await import(new URL(data.replace('haus.data.js', 'haus.biography.mjs'), houses));
    const { Rang, Oberhaupt } = Object.fromEntries(HOUSE_BIOGRAPHY.stats);
    assert.ok(lord.value.startsWith(Rang + ' ' + Oberhaupt), lord.value);
    seen.add(lord.href);
  }
  assert.equal(seen.size, 7);
});

test('district cards prioritize allegiance and economy while local cards prioritize people and the business', () => {
  const pin = { title: 'Werkstatt', house: 'Haus am Fluss', templateId: 'handwerk', table: [
    { k: 'Besitzer', v: 'Familie am Ufer' },
    { k: 'Meister / Leitung', v: 'Die Werkmeisterin' },
    { k: 'Rohstoffe', v: 'Erz' },
    { k: 'Rohstoffe', v: 'Kohle' },
  ] };
  const category = categories.definition({ label: 'Schmiede' });
  const territory = { under: { name: 'Belegte Herrschaft' } };
  const prefix = 'cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen';
  const district = card.resolve(pin, category, territory, [], maps.byId(prefix + '-bannkreis'));
  const place = card.resolve(pin, category, territory, [], maps.byId(prefix + '-stadtkarte'));
  assert.equal(row(district, 'Untertan').value, 'Belegte Herrschaft');
  assert.equal(row(district, 'Haus / Clan').value, 'Haus am Fluss');
  assert.equal(district.groups.find(group => group.label === 'Wirtschaft und Versorgung')
    .rows.filter(entry => entry.k === 'Rohstoffe').length, 2);
  assert.equal(row(place, 'Untertan'), undefined);
  assert.equal(row(place, 'Haus / Clan'), undefined);
  assert.equal(place.groups.find(group => group.label === 'Personen und Zuständigkeit')
    .rows.find(entry => entry.k === 'Meister / Leitung').value, 'Die Werkmeisterin');
  assert.equal(row(place, 'Besitzer').value, 'Familie am Ufer');
});

test('a bespoke local building table retains its own vocabulary', () => {
  const map = maps.byId('caer-ysgellfor');
  const category = categories.definition({ label: 'Wohnhaus' });
  const model = card.resolve({ title: 'Wohnteil', templateId: 'gebaeude', table: [
    { k: 'Eigentümer', v: 'Die Hofgemeinschaft' }, { k: 'Bewohner', v: 'Die Müllerfamilie' },
  ] }, category, {}, [], map);
  assert.equal(row(model, 'Eigentümer').value, 'Die Hofgemeinschaft');
  assert.equal(row(model, 'Bewohner').value, 'Die Müllerfamilie');
  assert.equal(row(model, 'Bekannte Bewohner'), undefined);
});

test('interior cards show documented room fields and use the registered floor label', () => {
  const category = categories.definition({ label: 'Wohnhaus' });
  const territory = { under: { name: 'Belegte Herrschaft' } };
  const map = { ...inn, type: 'region' };
  const examples = [
    { templateId: 'hausraum', field: 'Nutzung', value: 'Gemeinschaftsraum' },
    { templateId: 'gastzimmer', field: 'Betten', value: '2' },
    { templateId: 'dungeonraum', field: 'Sichtbare Merkmale', value: 'Wachstube und Gang' },
    { templateId: 'raumuebergang', field: 'Ziel', value: 'Obergeschoss' },
  ];
  for (const { templateId, field, value } of examples) {
    const model = card.resolve({ title: 'Raum', templateId, table: [
      { k: field, v: value }, { k: 'Zugang', v: '—' }, { k: 'Untertan', v: 'Belegte Herrschaft' },
    ] }, category, territory, [], map);
    assert.equal(model.profile.id, 'interior');
    assert.equal(row(model, 'Geschoss').value, 'Erdgeschoss');
    assert.equal(row(model, field).value, value);
    assert.equal(row(model, 'Zugang'), undefined);
    assert.equal(row(model, 'Untertan'), undefined);
    assert.equal(model.rows.length, 2);
  }
});

test('the existing placement and editor template list offers only interior templates on a registered floor', async () => {
  const source = await readFile(new URL('assets/js/pins/pin-templates.js', root), 'utf8');
  const templateWindow = { ...context.window, KARTO_SELECTED_MAP: inn, KartoRuntime: {} };
  runInNewContext(source, { window: templateWindow });
  assert.deepEqual(Array.from(templateWindow.PIN_TEMPLATES, entry => entry.id),
    ['hausraum', 'gastzimmer', 'dungeonraum', 'raumuebergang']);
});

test('a stairway links directly to the target pin inside the same registered interior', () => {
  const win = context.window;
  const previous = win.KartoMapRegistry;
  win.KartoMapRegistry = { byId: id => id === innUpstairs.id ? innUpstairs : previous.byId(id) };
  try {
    const category = categories.definition({ label: 'Wohnhaus' });
    const href = '/Karten/karte.html?map=gaststube-obergeschoss&pin=treppe-oben';
    const model = card.resolve({ title: 'Treppe', templateId: 'raumuebergang', imgLink: href }, category, {}, [], inn);
    assert.equal(model.transition.href, href);
    assert.equal(model.transition.label, 'Obergeschoss');
    assert.equal(model.image.kind, 'placeholder');

    const unrelated = { ...inn, interior: { ...inn.interior, id: 'verlies' } };
    const unrelatedModel = card.resolve({ title: 'Treppe', templateId: 'raumuebergang', imgLink: href }, category, {}, [], unrelated);
    assert.equal(unrelatedModel.transition, null);

    const entrance = card.resolve({ title: 'Eingang', crestLink: href }, category, {});
    assert.equal(entrance.crestLabel, 'Innenplan');
    assert.equal(entrance.image.link, href);
  } finally {
    win.KartoMapRegistry = previous;
  }
});

test('the rendered room card excludes hierarchy, emblems and the family register', () => {
  const win = context.window;
  win.KARTO_SELECTED_MAP = inn;
  win.KartoRuntime = {
    categoryForPin: () => categories.definition({ label: 'Wohnhaus' }),
    state: () => ({ cats: [] }),
    esc: String,
  };
  win.KartoPinTerritoryContext = { resolve() { throw new Error('Interior should not resolve external territory'); } };
  try {
    const html = win.KartoPinCard.render({ title: 'Zimmer', templateId: 'gastzimmer', banner: '/banner.webp',
      crestLink: '/Stammbaum.html', coRulers: [{ house: 'Haus am Fluss' }] });
    assert.match(html, /data-map-profile="interior"/);
    assert.match(html, /aria-label="Raumtabelle"/);
    assert.match(html, /Erdgeschoss/);
    assert.doesNotMatch(html, /sv-affils|sv-emblems|sv-co-rulers|sv-residents|Untertan|Platzhalterbild/);
  } finally {
    delete win.KARTO_SELECTED_MAP;
    delete win.KartoRuntime;
    delete win.KartoPinTerritoryContext;
  }
});

test('a known settlement type in a broad map filter supplies its actual marker, picture and table', () => {
  const authority = { name: 'Llamreis Ankunft', href: '/Kontinente/authority.html' };
  const pin = { title: 'Tŵr', templateId: 'siedlung', table: [{ k: 'Typ', v: 'Turmsiedlung' }] };
  const model = card.resolve(pin, categories.definition({ label: 'Besondere Orte' }), { under: authority }, county.state.cats);
  assert.equal(model.label, 'Turmsiedlung');
  assert.equal(model.placeTone, 'fort');
  assert.match(model.marker, /turm\.png$/);
  assert.match(model.image.src, /turmsiedlung|turm/);
  assert.equal(model.rows.length, 12);
  assert.equal(row(model, 'Untertan').value, authority.name);
  assert.equal(row(model, 'Untertan').href, authority.href);
  assert.equal(row(model, 'Einwohnerzahl').value, '');
});

test('a verified regional colour takes precedence in the header without replacing the settlement type colour', () => {
  const pin = { title: 'Tŵr Tidemor', table: [{ k: 'Typ', v: 'Turmsiedlung' }] };
  const category = categories.definition({ label: 'Besondere Orte' });
  const model = card.resolve(pin, category, { under: { regionName: 'Rhonwens Tränen' } }, county.state.cats);
  assert.equal(model.authorityTone, 'plum');
  assert.equal(model.placeTone, 'fort');
  const ruin = card.resolve({ ...pin, table: [{ k: 'Typ', v: 'Stadtruine' }] }, category, {});
  assert.equal(ruin.placeTone, 'ruin');
  assert.equal(ruin.authorityTone, undefined);
  const wreck = card.resolve({ ...pin, table: [{ k: 'Typ', v: 'Schiffswrack' }] }, category,
    { under: { regionName: 'Llamreis Ankunft' } });
  assert.equal(wreck.placeTone, 'coast');
  assert.equal(wreck.standalonePoi, true);
  assert.equal(wreck.authorityTone, undefined);
});

test('an active city link supplies its existing map when the pin has no image', () => {
  const id = 'cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-stadtkarte';
  const model = card.resolve({ title: 'Llysfaen', crestLink: `/Karten/karte.html?map=${id}` },
    categories.definition({ label: 'Bauernsiedlung' }), {});
  assert.equal(model.crestLabel, 'Stadtkarte');
  assert.equal(model.image.kind, 'map');
  assert.equal(model.image.src, '/Karten/' + maps.byId(id).images.normal);
  assert.equal(model.image.link, `/Karten/karte.html?map=${id}`);
  assert.equal(row(model, 'Untertan').value, '');
});

test('local workshops use their own type illustration without borrowing linked map artwork', () => {
  const city = maps.byId('cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-stadtkarte');
  const category = { label: 'Handwerk' };
  const pin = { title: 'Schmied', templateId: 'handwerk', table: [{ k: 'Typ', v: 'Schmiede' }] };
  const territory = { placeMapHref: `/Karten/${city.link}`, hierarchy: [], affiliations: [] };
  const model = card.resolve(pin, category, territory, [], city);
  assert.equal(model.image.kind, 'placeholder');
  assert.match(model.image.src, /location-schmiede\.webp$/);
  assert.equal(model.image.link, '');
  assert.equal(card.localImage(pin, category).src, model.image.src);

  const win = context.window;
  win.KARTO_SELECTED_MAP = city;
  win.KartoRuntime = { categoryForPin: () => category, state: () => ({ cats: [] }), esc: String, mediaLink: html => html };
  win.KartoPinTerritoryContext = { resolve: () => territory };
  try {
    const html = win.KartoPinCard.render(pin);
    assert.match(html, /data-image-kind="placeholder"/);
    assert.match(html, /location-schmiede\.webp/);
  } finally {
    delete win.KARTO_SELECTED_MAP;
    delete win.KartoRuntime;
    delete win.KartoPinTerritoryContext;
  }
});

test('a configured scene appears on a saved pin even when it also links to a city', () => {
  const win = context.window;
  const city = maps.byId('cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen-stadtkarte');
  const src = '/AleriaAlmanach/assets/ort/szene.webp';
  win.KARTO_CONFIG = { pinSceneImages: { house: src } };
  try {
    const category = categories.definition({ label: 'Wohnhaus' });
    const pin = { id: 'house', title: 'Wohnhaus', img: '' };
    const model = card.resolve(pin, category, { placeMapHref: `/Karten/${city.link}` });
    assert.equal(model.image.kind, 'scene');
    assert.equal(model.image.src, src);
    assert.equal(model.image.link, '');
    assert.equal(card.localImage(pin, category).src, src);
  } finally {
    delete win.KARTO_CONFIG;
  }
});

test('an unbuilt map stays a placeholder and an authored legacy table retains its own fields', () => {
  const pin = { title: 'Morddyn', crestLink: '/Karten/karte.html?map=cenyr-celtigerns-wacht-gwendolyns-ufer-morddyn',
    table: [{ k: 'Anlandung', v: 'Steg' }, { k: 'Gefahren', v: '—' }] };
  const model = card.resolve(pin, categories.definition({ label: 'Besondere Orte' }), {});
  assert.equal(model.crestLabel, '');
  assert.equal(model.image.kind, 'placeholder');
  assert.equal(row(model, 'Anlandung').value, 'Steg');
  assert.equal(row(model, 'Gefahren').value, '');
});
