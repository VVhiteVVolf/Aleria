import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { CENYR_CASTLE_LOCATIONS } from '../modules/cenyr-play-regions/castle-locations.mjs';
import { CENYR_CASTLE_ART_VERSIONS } from '../modules/cenyr-play-regions/castle-art-versions.mjs';
import { CASTELL_PENDRAG_RULER_SCENE } from '../modules/cenyr-play-regions/castell-pendrag-complex.mjs';
import { buildCenyrPlayRegistrations } from '../modules/cenyr-play-regions/castle-modules.mjs';
import { MATHRAGON_CITY } from '../modules/cenyr-play-regions/mathragon-city.mjs';
import { CASTELL_PENDRAG } from '../modules/cenyr-play-regions/pendrag-castle.mjs';
import { CENYR_PLAY_CITY_PATHS } from '../modules/cenyr-play-regions/region-sections.mjs';
import { CELTIGERNS_SETTLEMENTS } from '../modules/cenyr-play-regions/celtigerns-settlements.mjs';
import { buildCaerthwynRegistrations } from '../modules/gestuet-caerthwyn/caerthwyn-module.mjs';

const registrations = buildCenyrPlayRegistrations();
const sectionsByPath = new Map(registrations.filter(row => row.sectionOnly)
  .map(row => [JSON.stringify(row.path), row]));
const sectionAt = path => sectionsByPath.get(JSON.stringify(path));
const root = new URL('../../', import.meta.url);
const runtimePath = new URL('../modules/cenyr-play-regions/cenyr-play-data.js', import.meta.url);
const archiveUrl = new URL('AleriaAlmanach/AleriaAlmanach.html', root);
const cityExpectations = {
  treathgorn: ['Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Treathgorn', 'Treathgorn-Stadt'],
  llysbryn: ['Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Llysbryn', 'Llysbryn-Stadt'],
  glasdraeth: ['Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Glasdraeth', 'Glasdraeth-Stadt'],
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
  const withPanoramas = sections.filter(section => section.previewImage && section.path.at(-1).endsWith('-Stadt'));
  assert.deepEqual(withPanoramas.map(section => section.path.at(-1)).sort(),
    ['Abergwint-Stadt', 'Calon-Stadt', 'Castellbryn-Stadt', 'Mathragon-Stadt', 'Rhosmere-Stadt']);
  await Promise.all(withPanoramas.map(section => access(new URL(section.previewImage, archiveUrl))));
});

test('existing county cities retain their crests and Bannkreise get individual banners', () => {
  const cityIcons = new Map();
  for (const [id, cityPath] of Object.entries(CENYR_PLAY_CITY_PATHS)) {
    const city = sectionAt(cityPath);
    const bannkreis = sectionAt(cityPath.slice(0, -1));
    assert.match(city.icon, /^\.\.\/Stammbäume\/assets\/images\/regions\//u, id);
    if (cityPath[1] === 'Celtigerns Wacht') {
      assert.equal(bannkreis.icon, `./assets/cenyr-play-regions/territory-icons/${id}-banner-v1.webp`, id);
    }
    cityIcons.set(id, city.icon);
  }
  assert.equal(new Set(cityIcons.values()).size, cityIcons.size);
  assert.match(cityIcons.get('llysbryn'), /\/Gwendolyns Ufer\/Lysbryn\.png$/);
  assert.match(cityIcons.get('glasdraeth'), /\/Gwendolyns Ufer\/Glasdraith\.png$/);
});

test('all main places, including towers and castles, have separate Bannkreis banners', () => {
  for (const { region, lordship, places } of CELTIGERNS_SETTLEMENTS) {
    const territory = ['Cenyr', 'Celtigerns Wacht', region, ...(lordship ? [lordship] : [])];
    for (const { id, name, historicPlaceName, ortId } of places) {
      const bannkreis = [...territory, `Bannkreis ${name}`];
      const place = sectionAt([...bannkreis, name]);
      assert.ok(place?.description.trim(), id);
      assert.match(place.icon, /\/(?:territory-icons\/[^/]+-wappen-v1\.webp|(?:Llamreis Ankunft|Gwendolyns Ufer)\/[^/]+\.png)$/u, id);
      assert.equal(sectionAt(bannkreis)?.icon, `./assets/cenyr-play-regions/territory-icons/${id}-banner-v1.webp`, id);
      if (ortId) assert.equal(place.placeHref, `../Orte/grossstadt.html?ort=${ortId}`);
      if (historicPlaceName) {
        assert.deepEqual(place.previousPath, [...territory, historicPlaceName]);
        assert.equal(sectionAt(place.previousPath), undefined);
      }
    }
  }
  const bannkreis = ['Cenyr', 'Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Castell Rhewglyn'];
  assert.ok(sectionAt([...bannkreis, 'Castell Rhewglyn']));
  assert.deepEqual(buildCaerthwynRegistrations().map(row => row.path), [[...bannkreis, 'Gestüt Caerthwyn']]);
});

test('settlements with active detailed maps use the same local names and territories', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('Karten/karten.registry.js', root), 'utf8'), { window });
  const maps = window.KartoMapRegistry.byStatus('active').filter(map =>
    map.id.startsWith('cenyr-celtigerns-wacht-') && map.hierarchy.at(-1)?.level === 'region'
    && map.hierarchy.at(-1).title.endsWith(' – Bannkreis'));
  assert.equal(maps.length, 9);
  for (const map of maps) {
    const title = map.hierarchy.at(-1).title.split(' – ')[0];
    const territory = Array.from(map.hierarchy.slice(0, -1), place => place.title.replace('Arthus Streben', 'Artus Streben'));
    const bannkreis = [...territory, `Bannkreis ${title}`];
    assert.ok(sectionAt(bannkreis), map.id);
    assert.ok(sectionAt([...bannkreis, title]) || sectionAt([...bannkreis, `${title}-Stadt`]), map.id);
    await access(new URL(`Karten/${map.dataPath}`, root));
  }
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
  assert.equal(castles.length, 58);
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
      assert.equal(main.entry.pages.length, source.id === 'castell-gwyvern' ? 4 : 6);
      assert.equal(window.KartoMapRegistry.byId(source.mapId)?.status, 'active');
      assert.ok(main.entry.pages[0].sessionIntro.includes(`?map=${source.mapId}`));
    }
  }
  for (const { entry, path } of castles) {
    assert.ok(path.at(-1).startsWith('Castell '));
    assert.equal(entry.previewImage, entry.pages[0].image);
    assert.ok(!panoramas.has(entry.previewImage));
    await access(new URL(entry.symbol, archiveUrl));
    const castle = [...CENYR_CASTLE_LOCATIONS, CASTELL_PENDRAG].find(item => item.title === path.at(-1));
    for (const page of entry.pages) {
      assert.equal(page.sessionPage, true);
      assert.equal(page.imageTall, true);
      assert.equal(page.imageFit, 'cover');
      assert.equal(page.imageLandscape, undefined);
      assert.match(page.commentThreadKey, /^[a-z][a-z-]+$/);
      threads.add(`${entry.id}::session:${page.commentThreadKey}`);
      art.add(page.image);
      const version = page.commentThreadKey === CASTELL_PENDRAG_RULER_SCENE.id
        ? CASTELL_PENDRAG_RULER_SCENE.artVersion : CENYR_CASTLE_ART_VERSIONS[castle.id][page.commentThreadKey] ?? 1;
      assert.ok(page.image.endsWith(`/scenes/${page.commentThreadKey}-v${version}.webp`));
      const image = await readFile(new URL(page.image, archiveUrl));
      assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    }
  }
  assert.equal(threads.size, 169);
  assert.equal(art.size, 169);
  assert.deepEqual(castles.filter(({ entry }) => /-burg(?:hafen|anleger)$/.test(entry.id)).map(({ entry }) => entry.id).sort(),
    ['castell-arwydd-burganleger', 'castell-gwefrydd-burganleger', 'castell-gwyvern-burghafen']);
  assert.ok(['Königliche Gärten', 'Königliche Stallungen', 'Königlicher Thronsaal', 'Ratskammer des Königs']
    .every(title => castles.some(({ entry }) => entry.id.startsWith('castell-pendrag-') && entry.title === title)));
  assert.deepEqual(castles.filter(({ entry }) => entry.id.startsWith('castell-gwyvern-'))
    .map(({ entry }) => entry.id.slice('castell-gwyvern-'.length)), [
    'wallgarten-wohntrakt', 'grosser-saal', 'thronsaal', 'burghafen', 'wache-und-wall', 'kanzlei-und-rat',
    'kueche-und-vorraete', 'familienfluegel', 'hauskapelle'
  ]);
});

test('complete castles connect their wards through canonical scene links and each gets one ruler chamber', () => {
  const expected = new Map([
    ['castell-ceirwyn', { scenes: 33, modules: 11, ruler: 'castell-ceirwyn-gemach-des-barons', key: 'gemach-des-barons' }],
    ['castell-gwefrydd', { scenes: 38, modules: 13, ruler: 'castell-gwefrydd-gemach-des-barons', key: 'gemach-des-barons' }],
    ['castell-arwydd', { scenes: 34, modules: 10, ruler: 'castell-arwydd-ritterfuersten-gemach', key: 'gemach-des-ritterfuersten' }],
    ['castell-pendrag', { scenes: 44, modules: 14, ruler: 'castell-pendrag-festsaal-gemaecher', key: 'koenigliche-gemaecher' }]
  ]);
  const entries = registrations.flatMap(row => row.entry ? [row.entry] : []);
  for (const [castle, scope] of expected) {
    const areas = entries.filter(entry => entry.id === castle || entry.id.startsWith(`${castle}-`));
    assert.equal(areas.length, scope.modules, castle);
    assert.equal(areas.reduce((count, area) => count + area.pages.length, 0), scope.scenes, castle);
    const ruler = areas.filter(area => area.pages.some(page => page.commentThreadKey === scope.key));
    assert.deepEqual(ruler.map(area => area.id), [scope.ruler]);
    if (castle !== CASTELL_PENDRAG.id) assert.equal(ruler[0].pages.length, 1);
    const byId = new Map(areas.map(entry => [entry.id, entry]));
    const next = new Map();
    for (const area of areas) {
      const links = [...area.pages[0].sessionIntro.matchAll(/href="(\.\/AleriaAlmanach\.html\?entry=[^"]+)"/g)];
      assert.ok(links.length, area.id);
      const linked = links.map(([, href]) => {
        const { searchParams } = new URL(href.replace('&amp;', '&'), archiveUrl);
        const target = byId.get(searchParams.get('entry'));
        assert.ok(target, href);
        assert.equal(searchParams.get('thread'), `${target.id}::session:${target.pages[0].commentThreadKey}`);
        return target.id;
      });
      assert.equal(new Set(linked).size, linked.length, area.id);
      next.set(area.id, linked);
    }
    const visited = new Set([castle]);
    for (const id of visited) for (const target of next.get(id)) {
      assert.ok(next.get(target).includes(id), `${id} → ${target}`);
      visited.add(target);
    }
    assert.equal(visited.size, scope.modules, castle);
  }
});

test('all five castles have a directly linked throne room with its own illustrated scene', () => {
  const entries = new Map(registrations.filter(row => row.entry).map(({ entry }) => [entry.id, entry]));
  for (const { id } of [...CENYR_CASTLE_LOCATIONS, CASTELL_PENDRAG]) {
    const key = id === CASTELL_PENDRAG.id ? 'koeniglicher-thronsaal' : 'thronsaal';
    const hallId = `${id}-${key}`;
    const hall = entries.get(hallId);
    const [page] = hall.pages;
    assert.match(hall.title, /Thronsaal/);
    assert.equal(page.commentThreadKey, key);
    assert.equal(hall.previewImage, page.image);
    assert.ok(page.image.includes(`/${id}/scenes/${key}-v`));
    const thread = encodeURIComponent(`${hallId}::session:${key}`);
    assert.ok(entries.get(id).pages[0].sessionIntro.includes(`?entry=${hallId}&amp;thread=${thread}`));
    assert.ok(page.sessionIntro.includes(`?entry=${id}&amp;thread=`));
  }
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
  assert.equal(page.imageTall, true);
  assert.equal(page.imageLandscape, undefined);
  assert.equal(entry.previewImage, page.image);
  assert.ok(page.image.endsWith('/mathragon-stadt/scenes/aussenansicht-v3.webp'));
  await access(new URL(page.image.replace('-v3.webp', '-v2.webp'), archiveUrl));
  assert.match(page.sessionIntro, /\.\.\/Karten\/karte\.html\?map=cenyr-vortigerns-ruh"/);
  const map = JSON.parse(await readFile(new URL('Karten/Cenyr/vortigerns-ruh/data.json', root), 'utf8'));
  assert.equal(map.state.pins.find(pin => pin.id === 'vortigern-mathragon')?.title, MATHRAGON_CITY.title);
  await access(new URL(entry.symbol, archiveUrl));
  const image = await readFile(new URL(page.image, archiveUrl));
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
});

test("Uathneach's Heim is a sibling of the Calon Bannkreis and has eight linked scene pages", async () => {
  const path = ['Cenyr', 'Vortigerns Ruh', 'Uthers Aufstieg', "Uathneach's Heim"];
  const sibling = [...path.slice(0, -1), 'Bannkreis Calon'];
  assert.ok(registrations.some(row => row.sectionOnly && JSON.stringify(row.path) === JSON.stringify(sibling)));
  const scope = registrations.filter(row => row.path.at(-1) === path.at(-1));
  assert.equal(scope.length, 5);
  scope.forEach(row => assert.deepEqual(row.path, path));

  const [section, ...modules] = scope;
  assert.equal(section.sectionOnly, true);
  assert.equal(section.icon, './assets/uathneachs-heim/ortsicon-v1.webp');
  assert.equal(section.previewImage, modules[0].entry.pages[0].image);
  await access(new URL(section.icon, archiveUrl));

  const pages = new Map();
  for (const { entry } of modules) {
    assert.equal(entry.subtitle, 'Druidisches Heim in Uthers Aufstieg');
    assert.equal(entry.stamp, "Uathneach's Heim · Vortigerns Ruh · Cenyr");
    assert.equal(entry.previewImage, entry.pages[0].image);
    assert.equal(entry.symbol, section.icon);
    for (const page of entry.pages) {
      assert.equal(page.sessionPage, true);
      assert.equal(page.imageTall, true);
      assert.equal(page.imageFit, 'cover');
      assert.equal(page.image, `./assets/uathneachs-heim/scenes/${page.commentThreadKey}-v1.webp`);
      await access(new URL(page.image, archiveUrl));
      pages.set(`${entry.id}::session:${page.commentThreadKey}`, page);
    }
  }
  assert.equal(pages.size, 8);
  assert.equal(new Set([...pages.values()].map(page => page.image)).size, 8);
  assert.deepEqual(modules.map(({ entry }) => [entry.id, entry.pages.map(page => page.commentThreadKey)]), [
    ['uathneachs-heim-huette', ['huette-von-aussen']],
    ['uathneachs-heim-ahnenbaum', ['ahnenbaum']],
    ['uathneachs-heim-brunnen', ['brunnen']],
    ['uathneachs-heim-innen', ['stube', 'schlafzimmer', 'alchemistenecke', 'kammer', 'schreibstube']]
  ]);
  const links = html => Array.from(html.matchAll(/href="([^"]+)"/g), ([, href]) =>
    new URL(href.replace('&amp;', '&'), archiveUrl).searchParams);
  for (const [thread, page] of pages) {
    const exits = links(page.sessionIntro);
    assert.ok(exits.length, thread);
    for (const params of exits) {
      const target = params.get('thread');
      assert.equal(params.get('entry'), target.split('::session:')[0]);
      assert.ok(pages.has(target), target);
      assert.ok(links(pages.get(target).sessionIntro).some(link => link.get('thread') === thread));
    }
  }
});
