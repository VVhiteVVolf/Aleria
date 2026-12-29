import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { resources, trades, freight, goodsOf, atlases, resourceIcon } from '../modules/trade/resources.mjs';
import { tradeProfile } from '../modules/trade/trade-profile.mjs';
import { foreignGoods } from '../modules/trade/gwynthor-imports.mjs';
import { sites } from '../modules/trade/gwynthor-sites.mjs';
import { outposts } from '../modules/trade/gwynthor-outposts.mjs';
import { actors } from '../modules/trade/gwynthor-actors.mjs';
import { routes } from '../modules/trade/gwynthor-routes.mjs';
import { supply } from '../modules/trade/gwynthor-supply.mjs';
import { districts } from '../modules/trade/other-districts.mjs';
import { buildLedger, filterLedger, districtData } from '../modules/trade/trade-model.mjs';
import { hasTradePage, mapPlaceId, tradeUrl } from '../modules/trade/trade-links.mjs';

const root = new URL('../../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const ledger = buildLedger({ sites, actors, routes, supply });
const roles = { ...trades, ...freight };

// Registry metadata only. No map payloads, character files or live adapters.
function registryEntries() {
  const context = vm.createContext({ window: {} });
  for (const file of ['js/world-content/celtigerns-wacht-places.js', 'Orte/orte.registry.js', 'Karten/karten.registry.js']) {
    vm.runInContext(read(file), context, { filename: file });
  }
  return { places: context.window.ORTE_REGISTRY, maps: context.window.KARTO_MAP_REGISTRY };
}

const { places, maps } = registryEntries();

test('Jede Handelsware hat genau einen Bildplatz und einen transparenten WebP-Bogen', () => {
  const keys = Object.values(atlases).flat();
  uniqueStrings(keys, 'Ressourcenbilder');
  assert.deepEqual(new Set(keys), new Set(Object.keys(resources)));
  for (const [sheet, ids] of Object.entries(atlases)) {
    assert.equal(ids.length, 12);
    const path = 'Orte/modules/trade/art/' + sheet + '-v1.webp';
    const bytes = readFileSync(new URL(path, root));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.includes(Buffer.from('VP8L')) || bytes.includes(Buffer.from('ALPH')));
    for (const id of ids) assert.ok(resourceIcon(id).includes(path));
  }
});

test('Fernwaren verknüpfen Lieferungen mit ihren Akten und trennen Einfuhr, Restbestand und Vorschlag', async () => {
  const { ledger: book } = await tradeProfile({}, { id: 'gwynthor' });
  uniqueStrings(book.fernwaren.map(item => item.id), 'Fernwaren');
  uniqueStrings(book.personen.map(item => item.id), 'Akteure einschließlich Hofhaushalte');
  assert.equal(book.fernwaren.length, foreignGoods.length);
  for (const row of book.fernwaren) {
    const record = foreignGoods.find(r => (r.key || r.id) === row.id);
    if (record.actor) assert.equal(row.supplier?.id, record.actor);
    if (record.route) assert.equal(row.connection?.id, record.route);
    assert.equal(row.name, resources[row.resource]);
    assert.ok(book.waren.find(good => good.id === row.resource).foreign.includes(row));
    if (row.kind === 'Einfuhr belegt') assert.ok(row.connection.imports.includes(row.resource));
    if (row.kind === 'Mögliche Einfuhr') {
      assert.equal(row.supplier, undefined);
      assert.equal(row.connection, undefined);
      assert.equal(book.waren.find(good => good.id === row.resource).imports.length, 0);
    }
  }
  const select = options => filterLedger(book, { tab: 'fernwaren', ...options });
  assert.equal(select({ query: 'Tirnara', good: 'seide' }).length, 1);
  assert.equal(select({ group: 'Restbestand', good: 'wein' })[0].id, 'brevanor-weine');
  assert.ok(select({ group: 'Mögliche Einfuhr' }).some(item => item.id === 'safran'));
  assert.ok(filterLedger(book, { tab: 'personen', group: 'logistics' }).some(r => r.id === 'gwyllach'));
  const mines = filterLedger(book, { tab: 'karte', group: 'typicalNeeds', good: 'erz' });
  assert.ok(!mines.some(item => item.kind === 'Mine'));
});

test('Llysfaen verwendet die eigenen Markierungen und keine Gwynthorer Lieferungen', async () => {
  const { ledger: book } = await tradeProfile({}, { id: 'lysfaen' });
  const pins = book.karte.filter(row => Number.isFinite(row.x));
  assert.equal(pins.length, 17);
  uniqueStrings(pins.map(row => row.id), 'Bannkreis Llysfaen');
  for (const row of pins) {
    assert.ok(row.id.startsWith('llysfaen-bannkreis-marker-'));
    checkLink(row);
  }
  assert.equal(book.fernwaren.length, 0);
  assert.equal(book.wege.length, 0);
});

const loaderFile = 'Orte/assets/js/orte-loader.js';
const loader = new vm.Script(read(loaderFile), { filename: loaderFile });

// Run the actual URL and alias resolver. Stop before executing any place data.
function resolvePlace(id) {
  const window = { ORTE_REGISTRY: places, location: new URL(tradeUrl(id), 'https://aleria.test') };
  const host = { dataset: {}, querySelector: () => null };
  let target;
  loader.runInNewContext({
    window, URL, URLSearchParams,
    document: {
      querySelector: () => host,
      currentScript: { src: new URL(loaderFile, root).href },
      createElement: () => ({ dataset: {} }),
      head: { appendChild(script) { target = script.src; } }
    }
  });
  assert.ok(window.ORTE_CONFIG?.registryEntry, `Ortslink ${id}`);
  assert.ok(target && existsSync(new URL(target)), `Datenpfad ${id}`);
  return window.ORTE_CONFIG.registryEntry;
}

function strings(row, fields) {
  for (const field of fields) {
    assert.equal(typeof row[field], 'string', `${row.id} · ${field}`);
    assert.ok(row[field].trim(), `${row.id} · ${field} leer`);
  }
}

function uniqueStrings(values, label) {
  assert.ok(Array.isArray(values), label);
  assert.ok(values.every(value => typeof value === 'string' && value.trim()), label);
  assert.equal(new Set(values).size, values.length, label);
}

function checkGoods(row, allowed) {
  for (const role of Object.keys(roles)) {
    if (!(role in row)) continue;
    assert.ok(Object.hasOwn(allowed, role), `${row.id} · ${role}`);
    uniqueStrings(row[role], `${row.id} · ${role}`);
    for (const good of row[role]) assert.ok(Object.hasOwn(resources, good), `${row.id} · ${good}`);
  }
}

function checkLink(row) {
  const url = new URL(row.href, new URL('Orte/handel.html', root));
  assert.ok(url.href.startsWith(root.href) && existsSync(url), row.href);
  const { pathname, searchParams } = url;
  if (pathname.endsWith('/karte.html')) {
    assert.ok(maps.some(item => item.id === searchParams.get('map')), row.href);
    assert.equal(searchParams.get('pin'), row.id);
  } else if (pathname.endsWith('/grossstadt.html')) {
    resolvePlace(searchParams.get('id'));
  } else if (pathname.endsWith('/AleriaAlmanach.html')) {
    assert.ok(searchParams.get('entry'), row.href);
  } else if (/\/(haus|kleinehaeuser)\.html$/.test(pathname)) {
    assert.ok(searchParams.get('haus'), row.href);
  }
  if (row.image) assert.ok(existsSync(new URL(row.image, new URL('Orte/handel.html', root))), row.image);
}

test('Standorte, Akteure und Wege haben eindeutige Kennungen je Reiter und gültige Verweise', () => {
  for (const [tab, fields] of Object.entries({
    karte: ['kind'], personen: ['kind', 'role', 'image'], wege: ['partner', 'mode', 'open']
  })) {
    const rows = ledger[tab];
    assert.ok(rows.length, tab);
    uniqueStrings(rows.map(r => r.id), tab);
    for (const row of rows) {
      strings(row, ['id', 'name', 'detail', 'source', 'href', ...fields]);
      checkGoods(row, tab === 'wege' ? freight : trades);
      checkLink(row);
      if (tab === 'karte') {
        for (const n of [row.x, row.y]) assert.ok(Number.isFinite(n) && n >= 0 && n <= 1, row.id);
      }
      for (const key of ['actors', 'sites', 'waypoints']) {
        if (row[key]) uniqueStrings(row[key], `${row.id} · ${key}`);
      }
      if (tab === 'wege') assert.ok(row.waypoints.length, row.id);
      if (tab === 'personen') assert.ok(row.sites.length, row.id);
    }
  }
  const stud = sites.find(row => row.id === 'gwynthor-marking-063');
  assert.deepEqual([stud.x, stud.y], [0.943603515625, 0.2844]);
  assert.ok(stud.produces.includes('pferde'));
});

test('Unbeschriebene Kartenorte bleiben von bestätigten Angeboten, Lieferungen und Bedarf getrennt', () => {
  const assumptions = buildLedger({ sites: outposts });
  const byKind = kind => outposts.filter(row => row.kind === kind);
  assert.equal(byKind('Mine').length, 11);
  assert.equal(byKind('Bauernhof').length, 8);
  for (const site of outposts) {
    assert.ok(ledger.karte.some(row => row.id === site.id), site.id);
    assert.deepEqual(site.actors, [], site.id);
    assert.ok(site.typical.length || site.typicalNeeds.length, site.id);
    for (const key of ['produces', 'sells', 'buys', 'transports']) assert.ok(!site[key]?.length, site.id);
    for (const id of site.typical) assert.ok(!site.typicalNeeds.includes(id), `${site.id} · ${id}`);
  }
  for (const row of assumptions.waren) {
    assert.equal(row.level, 'Nach Ortstyp', row.id);
    for (const key of ['produces', 'sells', 'buys', 'transports', ...Object.keys(freight)]) {
      assert.deepEqual(row[key], [], `${row.id} · ${key}`);
    }
  }
  for (const good of ['erz', 'metall']) {
    const mines = filterLedger(assumptions, { tab: 'karte', group: 'Mine', good });
    assert.deepEqual(mines, byKind('Mine'));
    assert.deepEqual(assumptions.waren.find(row => row.id === good).typical, mines);
  }
  for (const farm of byKind('Bauernhof')) {
    for (const good of ['getreide', 'rinder', 'wolle']) assert.ok(farm.typical.includes(good), `${farm.id} · ${good}`);
  }
  for (const kind of ['Taverne', 'Gasthof', 'Grenzposten']) {
    const sitesWithDemand = byKind(kind);
    assert.ok(sitesWithDemand.length, kind);
    for (const row of sitesWithDemand) {
      assert.equal(row.typical.length, 0, row.id);
      assert.ok(row.typicalNeeds.includes('brot'), row.id);
    }
  }
  const horses = assumptions.waren.find(row => row.id === 'pferde');
  assert.deepEqual(horses.typical, byKind('Rosszuchtsiedlung'));
  assert.ok(horses.typicalNeeds.some(row => row.kind === 'Rittergut'));
});

test('Versorgungslage und Warenverweise stimmen in beiden Richtungen mit den Quellen überein', () => {
  for (const [id, info] of Object.entries(supply)) {
    assert.ok(resources[id], id);
    strings({ id, ...info }, ['source', 'level', 'detail']);
    assert.equal(ledger.waren.find(row => row.id === id)?.level, info.level, id);
  }
  const sources = [...sites, ...actors];
  const emitted = new Set([...Object.keys(supply), ...[...sources, ...routes].flatMap(goodsOf)]);
  uniqueStrings(ledger.waren.map(row => row.id), 'Waren');
  assert.deepEqual(new Set(ledger.waren.map(row => row.id)), emitted);
  for (const row of ledger.waren) {
    assert.equal(row.name, resources[row.id]);
    for (const key of Object.keys(roles)) {
      const inventory = Object.hasOwn(trades, key) ? sources : routes;
      const expected = inventory.filter(item => item[key]?.includes(row.id));
      assert.deepEqual(row[key], expected, `${row.name} · ${key}`);
    }
  }
});

test('Warenfilter und Rollen erfassen alle Güter, auch außerhalb des Gwynthorer Angebots', () => {
  const ids = Object.keys(resources);
  uniqueStrings(Object.values(resources), 'Warenbezeichnungen');
  assert.deepEqual(Object.keys(trades).sort(), ['buys', 'produces', 'sells', 'transports', 'typical', 'typicalNeeds']);
  assert.deepEqual(Object.keys(freight).sort(), ['exports', 'imports', 'transit']);
  for (const key of Object.keys(roles)) {
    const tab = Object.hasOwn(freight, key) ? 'wege' : 'personen';
    const sample = { id: 'probe', name: 'Beispiel', [key]: ids };
    const catalog = buildLedger(tab === 'wege' ? { routes: [sample] } : { actors: [sample] });
    assert.equal(catalog.waren.length, ids.length);
    assert.deepEqual(filterLedger(catalog, { tab: 'waren', group: key }), catalog.waren);
    for (const id of ids) {
      const hits = filterLedger(catalog, { tab: 'waren', good: id, group: key });
      assert.equal(hits.length, 1, `${id} · ${key}`);
      assert.equal(hits[0].name, resources[id]);
      assert.deepEqual(hits[0][key], [sample]);
      assert.deepEqual(filterLedger(catalog, { tab, good: id, group: key }), [sample]);
    }
  }
});

test('Suche kombiniert Ware, Gruppe und Namen und trennt Absatz, Zufuhr und Weitergabe', () => {
  for (const [tab, field] of [['karte', 'kind'], ['personen', 'kind'], ['wege', 'mode'], ['waren', 'level']]) {
    const rows = ledger[tab];
    assert.deepEqual(filterLedger(ledger, { tab }), rows);
    for (const group of new Set(rows.map(row => row[field]))) {
      assert.deepEqual(filterLedger(ledger, { tab, group }), rows.filter(row => row[field] === group));
    }
    for (const good of Object.keys(resources)) {
      const found = filterLedger(ledger, { tab, good });
      const expected = rows.filter(row => tab === 'waren' ? row.id === good : goodsOf(row).includes(good));
      assert.deepEqual(found, expected, `${tab} · ${good}`);
    }
  }
  for (const group of Object.keys(roles)) {
    const matching = ledger.waren.filter(row => row[group].length);
    assert.ok(matching.length, group);
    assert.deepEqual(filterLedger(ledger, { tab: 'waren', group }), matching);
  }
  const fish = filterLedger(ledger, { tab: 'karte', group: 'Fischerei', good: 'fisch', query: '  TWYLLOD  ' });
  assert.deepEqual(fish.map(item => item.id), ['gwynthor-marking-138']);
  assert.ok(filterLedger(ledger, { tab: 'waren', good: 'holz', query: 'eschenrain' }).length);
  assert.ok(filterLedger(ledger, { tab: 'personen', query: 'Klingende Munze' }).some(row => row.id === 'klingende-muenze'));
  assert.ok(filterLedger(ledger, { tab: 'wege', query: 'Zollstrasse' }).some(row => row.id === 'nordoststrasse'));
  assert.deepEqual(filterLedger(ledger, { tab: 'karte', good: 'pferde', query: 'Twyllod' }), []);
});

test('Alle Stadt- und Bannkreiskarten führen über den Ortsloader zum richtigen Ort', () => {
  const resolved = new Set();
  for (const map of maps) {
    const eligible = map.type === 'city' || map.id.endsWith('-bannkreis') || map.id.endsWith('-stadtkarte');
    const id = mapPlaceId(map);
    if (!eligible) {
      assert.equal(id, '', map.id);
      continue;
    }
    assert.ok(id, map.id);
    const entry = resolvePlace(id);
    const slug = map.hierarchy.at(-1).slug.replace(/-bannkreis$/, '');
    assert.equal(entry.id, resolvePlace(slug).id, map.id);
    assert.ok(hasTradePage(entry, { regionMap: { mapId: map.id } }), map.id);
    resolved.add(entry.id);
  }
  for (const id of ['gwynthor', 'abergwint', 'morddyn', 'lysfaen', 'craithglyn']) assert.ok(resolved.has(id), id);
  assert.equal(resolvePlace('llysfaen').id, 'lysfaen');
  assert.equal(mapPlaceId(undefined), '');
  assert.equal(tradeUrl('Ort & Straße'), '/Orte/handel.html?id=Ort%20%26%20Stra%C3%9Fe');
});

test('Regionale Warenprofile und Händlereinträge bleiben voneinander getrennt', () => {
  for (const [id, district] of Object.entries(districts)) {
    const entry = resolvePlace(id);
    assert.equal(entry.id, id);
    strings({ id, ...district }, ['detail', 'source']);
    checkGoods({ id, ...district }, trades);
    const goods = goodsOf(district);
    assert.ok(goods.length, id);
    const data = districtData({ name: entry.name, merchants: [{ name: 'Hofladen', trade: 'Hofwaren' }, {}] }, district);
    const book = buildLedger(data);
    assert.equal(book.karte.length, 1, id);
    assert.equal(book.karte[0].name, entry.name, id);
    assert.deepEqual(book.personen.map(row => row.name), ['Hofladen']);
    assert.deepEqual(new Set(book.waren.map(row => row.id)), new Set(goods));
    for (const good of goods) assert.deepEqual(filterLedger(book, { tab: 'karte', good }), book.karte);
  }
  assert.ok(districts.rhosmere.produces.includes('pferde'));
  assert.ok(districts.abergwint.produces.includes('schiffe'));
  assert.ok(districts.castellbryn.produces.includes('fisch'));
  assert.ok(districts.lysfaen.produces.includes('wolle'));
  assert.deepEqual(buildLedger(districtData({ name: 'Ohne Belege' })).waren, []);
});

test('Handelseinstiege sind an Ortsart, Bannkreis oder Betriebe gebunden', () => {
  const entry = { id: 'hof', type: 'siedlung' };
  const merchants = [{ name: 'Hofladen' }];
  assert.equal(hasTradePage(null, {}), false);
  assert.equal(hasTradePage({}, { merchants }), false);
  assert.equal(hasTradePage({ ...entry, status: 'template', type: 'stadt' }, { merchants }), false);
  assert.equal(hasTradePage(entry, {}), false);
  assert.equal(hasTradePage(entry, { merchants }), true);
  assert.equal(hasTradePage(entry, { regionMap: { mapId: 'hof-bannkreis' } }), true);
  assert.equal(hasTradePage({ ...entry, hierarchy: [{ type: 'Bannkreis' }] }, {}), true);
  for (const type of ['stadt', 'grossstadt', 'hafen', 'bannkreis']) {
    assert.equal(hasTradePage({ ...entry, type }, {}), true);
  }
});

test('Stadt, Karte und Handelsübersicht binden die gemeinsamen Einstiegspunkte ein', () => {
  const city = read('Orte/grossstadt.html');
  const map = read('Karten/karte.html');
  const page = read('Orte/handel.html');
  assert.match(city, /<a\b[^>]*\bdata-trade-entry\b[^>]*hidden/);
  assert.match(map, /<template\b[^>]*\bdata-trade-map-entry\b/);
  for (const html of [city, map]) assert.match(html, /<script[^>]+modules\/trade\/trade-entry\.mjs/);
  assert.match(page, /data-orte-root[^>]*\bdata-trade\b/);
  for (const script of ['orte.registry.js', 'karten.registry.js', 'orte-loader.js', 'modules/trade/trade-page.mjs']) {
    assert.ok(page.includes(script), script);
  }
});
