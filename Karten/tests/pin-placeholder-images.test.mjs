import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { projectHalenrhydOriginalPins } from './support/halenrhyd-pin-history.mjs';
import { projectNorthernFarmOriginalPins } from './support/northern-farms-pin-history.mjs';
import { projectChamoisOriginalPin } from './support/chamois-estate-pin-history.mjs';
import { projectTirfelynOriginalPinImages } from './support/tirfelyn-hof-pin-history.mjs';
import { KLOSTER_PARENT_PIN } from '../modules/stille-einkehr/kloster-map.mjs';
import { KLOSTER_MAP_ID } from '../../shared/stille-einkehr/kloster-orte.mjs';
import { YSGELLFOR_PARENT_PIN } from '../modules/caer-ysgellfor/ysgellfor-map.mjs';
import vm from 'node:vm';

await import('../assets/js/pins/category-catalog.js');
await import('../assets/js/pins/pin-template-catalog.js');
await import('../assets/js/pins/pin-table-presets.js');
const mapRegistry = vm.createContext({ window: {} });
vm.runInContext(readFileSync(new URL('../karten.registry.js', import.meta.url), 'utf8'), mapRegistry);
globalThis.KartoMapRegistry = mapRegistry.window.KartoMapRegistry;
await import('../assets/js/pins/pin-placeholder-images.js');

const placeholders = globalThis.KartoPinPlaceholders;
const testDirectory = dirname(fileURLToPath(import.meta.url));
const asset = name => `/Karten/assets/images/pin-placeholders/${name}.webp`;
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const sceneMap = globalThis.KartoMapRegistry.byId('caer-ysgellfor');
function loadSceneMap(map) {
  const window = { KartoMapRegistry: globalThis.KartoMapRegistry, KartoCategoryCatalog, KartoPinTablePresets };
  vm.runInNewContext(read(`../${map.config}`), { window });
  vm.runInNewContext(read('../assets/js/pins/pin-placeholder-images.js'), { window, URL });
  return window;
}
const sceneMapWindow = loadSceneMap(sceneMap);
const sceneMapPolicy = sceneMapWindow.KartoPinPlaceholders;
const mapPolicies = new Map(globalThis.KartoMapRegistry.all().flatMap(map => {
  if (!map.config || !existsSync(new URL(`../${map.config}`, import.meta.url)) || !read(`../${map.config}`).includes('pinSceneImages')) return [];
  return [[map.dataPath, loadSceneMap(map).KartoPinPlaceholders]];
}));

test('pins without an image receive a stable project placeholder', () => {
  const pin = { id: 'gwynthor-markt', title: 'Markt von Gwynthor', x: 42, y: 17 };
  const first = placeholders.resolve(pin);
  const second = placeholders.resolve(pin);

  assert.equal(first.src, second.src);
  assert.equal(first.isPlaceholder, true);
  assert.equal(first.link, '');
  assert.ok(placeholders.sources.includes(first.src));
});

test('every configured placeholder exists in the project', () => {
  for(const source of placeholders.sources){
    const projectPath = resolve(testDirectory, '..', source.replace(/^\/Karten\//, ''));
    assert.equal(existsSync(projectPath), true, `${source} fehlt`);
  }
});

test('a registered location map and its link take precedence', () => {
  const map = placeholders.localMaps.find(map => map.name === 'Tirfelyn-Hof');
  assert.ok(map);
  const result = placeholders.resolve({
    id: 'gwynthor-markt',
    img: map.url,
    imgLink: '/orte/gwynthor/markt',
    templateId: 'handel',
  });

  assert.deepEqual(result, {
    src: map.url,
    link: '/orte/gwynthor/markt',
    isPlaceholder: false,
  });
});

test('every settlement category has its own image regardless of its map-specific ID', () => {
  const categories = JSON.parse(read('../_template/data.json')).state.cats;
  const selected = categories.map(category => placeholders.select({ cat: 'custom-id', templateId: 'siedlung' }, { ...category, id: 'custom-id' }));
  assert.equal(categories.length, 20);
  assert.equal(new Set(selected).size, categories.length);
  assert.ok(selected.every(source => source.includes('/settlement-')));
  assert.equal(placeholders.select({}, { label: '  BRÜCKENSIEDLUNG ' }), asset('settlement-brueckensiedlung'));
  assert.equal(placeholders.select({}, { label: 'Brueckensiedlung' }), asset('settlement-brueckensiedlung'));
});

test('every actual stamp template has its own image, with specific templates taking priority', () => {
  const context = vm.createContext({ window: { KartoRuntime: {} } });
  vm.runInContext(read('../assets/js/pins/pin-template-catalog.js'), context);
  vm.runInContext(read('../assets/js/pins/pin-templates.js'), context);
  const templates = context.window.PIN_TEMPLATES;
  assert.equal(templates.length, 14);
  for (const template of templates) {
    assert.equal(placeholders.select({ templateId: template.id }), asset(`template-${template.id}`));
    const expected = template.id === 'siedlung' ? 'settlement-hauptstadt' : `template-${template.id}`;
    assert.equal(placeholders.select({ templateId: template.id }, { label: 'Hauptstadt' }), asset(expected));
  }
});

test('changing category or template immediately changes the fallback without modifying the pin', () => {
  const pin = { id: 'one', cat: 'custom', templateId: 'siedlung', img: '', imgLink: '/stale-link' };
  const original = structuredClone(pin);
  assert.equal(placeholders.resolve(pin, { label: 'Hauptstadt' }).src, asset('settlement-hauptstadt'));
  assert.equal(placeholders.resolve(pin, { label: 'Taverne' }).src, asset('settlement-taverne'));
  assert.equal(placeholders.resolve({ ...pin, templateId: 'handwerk' }, { label: 'Taverne' }).src, asset('template-handwerk'));
  assert.deepEqual(pin, original);
  assert.equal(placeholders.resolve(pin).link, '');
});

test('saved built-in placeholders follow the current category and template too', () => {
  for (const img of [asset('default-siedlung'), asset('settlement-hauptstadt'), `https://example.test${asset('default-waldsiedlung')}?v=old`]) {
    assert.deepEqual(placeholders.resolve({ img, imgLink: '/stale', templateId: 'dungeon' }), {
      src: asset('template-dungeon'), link: '', isPlaceholder: true,
    });
  }
});

test('unknown templates and categories have a predictable square village fallback', () => {
  assert.equal(placeholders.select({ templateId: 'unknown' }, { label: 'Hafenfest' }), asset('template-siedlung'));
  assert.equal(placeholders.select({ templateId: 'unknown' }, { label: 'Hafensiedlung' }), asset('settlement-hafensiedlung'));
  assert.equal(placeholders.select({ id: 'one', title: 'A' }), placeholders.select({ id: 'two', title: 'B', x: 1 }));
});

test('smaller location categories and saved aliases choose their matching art', () => {
  for(const category of globalThis.KartoCategoryCatalog.definitions){
    const expected = asset(category.asset);
    assert.equal(placeholders.select({}, category), expected);
    for(const label of category.aliases){
      assert.equal(placeholders.select({templateId:'siedlung'}, {id:'map-specific',label}), expected);
    }
  }
  assert.equal(placeholders.select({}, {label:'Einfacher Hof'}), asset('location-bauernhof'));
  assert.equal(placeholders.select({templateId:'militaer'}, {label:'Mine'}), asset('template-militaer'));
});

test('matching template families use the specific location artwork for every category and alias', () => {
  for(const category of KartoCategoryCatalog.definitions){
    const templateId = KartoPinTablePresets.forCategory(category).templateId;
    const pin = {templateId, table:KartoPinTablePresets.createTable(templateId,category)};
    const original = structuredClone(pin);
    assert.equal(placeholders.resolve(pin,category).src,asset(category.asset),category.label);
    for(const label of category.aliases){
      assert.equal(placeholders.resolve(pin,{id:'custom-category',label}).src,asset(category.asset),label);
    }
    assert.deepEqual(pin,original);
  }
});

test('legacy artwork falls back to the appropriate template', () => {
  const category = {label:'Mine'};
  for(const img of ['',asset('template-handwerk'),asset('default-siedlung')]){
    assert.equal(placeholders.resolve({templateId:'handwerk',img},category).src,asset('location-mine'));
  }
  assert.deepEqual(placeholders.resolve({templateId:'handwerk',img:'/my-mine.jpg',imgLink:'/my-mine'},category),{
    src:asset('location-mine'),link:'',isPlaceholder:true,
  });
  assert.equal(placeholders.resolve({templateId:'militaer'},category).src,asset('template-militaer'));
});

test('the current location can display its configured pin scene without enabling a custom media link', () => {
  const id = 'ysgellfor-burghof';
  const img = sceneMapWindow.KARTO_CONFIG.pinSceneImages[id];
  const pin = { id, img, imgLink: '/untrusted-image-target' };
  const allowed = sceneMapPolicy.resolve(pin);
  assert.equal(allowed.src, img);
  assert.equal(allowed.isPlaceholder, false);
  assert.equal(allowed.link, '');
  assert.equal(sceneMapPolicy.isMap(img), false);
  assert.equal(placeholders.resolve(pin).isPlaceholder, true);
  assert.equal(sceneMapPolicy.resolve({ ...pin, id: 'ysgellfor-brunnenhof' }).isPlaceholder, true);
  assert.equal(sceneMapPolicy.resolve({ ...pin, img: '/AleriaAlmanach/assets/caer-ysgellfor/scenes/unlisted.webp' }).isPlaceholder, true);
  assert.equal(sceneMapPolicy.resolve({ ...pin, img: `https://foreign.invalid${img}` }).isPlaceholder, true);
});

test('all persisted pin images are validated locality maps, approved local scenes, or established templates', () => {
  const directory = resolve(testDirectory, '..');
  const fileNames = readdirSync(directory, { recursive: true }).filter(file =>
    /(?:^|[\\/])data\.json$/.test(file) && !file.startsWith('node_modules'));
  let maps = 0;
  for (const file of fileNames) {
    const pins = JSON.parse(readFileSync(resolve(directory, file), 'utf8')).state?.pins;
    if (!Array.isArray(pins)) continue;
    const imagePolicy = mapPolicies.get(file.replace(/\\/g, '/')) || placeholders;
    maps++;
    for (const pin of pins) {
      const { img, id } = pin;
      if (!img) continue;
      assert.ok(!imagePolicy.resolve(pin).isPlaceholder || imagePolicy.sources.includes(img), `${file}/${id}: ${img}`);
    }
  }
  assert.ok(maps >= 40);
  assert.ok(!placeholders.isMap('https://foreign.invalid/Karten/public/Kartenbilder/locality.webp'));
  assert.ok(!placeholders.isMap('/Karten/private/Kartenbilder/portrait.webp'));
});

test('every imported Gwynthor pin uses its reviewed location motif or its registered local map', () => {
  const state = JSON.parse(read('../Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/data.json')).state;
  const inventory = JSON.parse(read('../Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/markings.inventory.json'));
  const pert = JSON.parse(read('../Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/pert-maesglas.source.json'));
  assert.equal(pert.pinId, 'gwynthor-marking-157');
  assert.equal(pert.originalPin.id, pert.pinId);
  const original = structuredClone(state);
  const priorToChamois = projectChamoisOriginalPin(state.pins);
  const historicalPins = projectHalenrhydOriginalPins(projectNorthernFarmOriginalPins(priorToChamois));
  const imported = projectTirfelynOriginalPinImages(historicalPins).filter(pin => pin.id.startsWith('gwynthor-marking-'));
  assert.equal(imported.length, 158);
  // The original inventory classified these as estates. The reviewed public types are houses.
  const reviewedHomes = new Set(['gwynthor-marking-086', 'gwynthor-marking-118']);
  const localMaps = new Map([
    [YSGELLFOR_PARENT_PIN, sceneMap],
    [KLOSTER_PARENT_PIN, KartoMapRegistry.byId(KLOSTER_MAP_ID)]
  ]);
  for (const pin of imported) {
    const marking = inventory.markings.find(item => item.id === pin.id);
    const motifPin = pin.id === pert.pinId ? pert.originalPin : pin;
    if (pin.id === pert.pinId) assert.deepEqual([pin.x, pin.y], pert.position, pin.id);
    const category = state.cats.find(item => item.id === motifPin.cat);
    const isReviewedHome = reviewedHomes.has(pin.id);
    if (isReviewedHome) {
      assert.equal(marking.categoryId, 'location-landgut', pin.id);
      assert.equal(KartoCategoryCatalog.definition(category)?.id, 'location-wohnhaus', pin.id);
      assert.equal(pin.templateId, 'gebaeude', pin.id);
    }
    const expected = localMaps.has(pin.id)
      ? `/Karten/${localMaps.get(pin.id).images.normal}`
      : KartoCategoryCatalog.placeholder({ id: isReviewedHome ? 'location-wohnhaus' : marking.categoryId });
    assert.equal(placeholders.resolve(motifPin, category).src, expected, pin.id);
  }
  assert.deepEqual(state,original);
});
