import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import { isAuthoringArchive } from '../../netlify/build/publication-policy.mjs';
import { CAERTHWYN_MODULE_ID, CAERTHWYN_PIN } from '../modules/gestuet-caerthwyn/caerthwyn-layout.mjs';
import { createGestuetCaerthwynModule } from '../modules/gestuet-caerthwyn/caerthwyn-module.mjs';
import { buildModuleOffers } from '../modules/item-register/item-register-module-catalog.js';

const almanachRoot = new URL('../', import.meta.url);
const feature = new URL('modules/gestuet-caerthwyn/', almanachRoot);
const readJson = async url => JSON.parse(await readFile(url, 'utf8'));

test('Caerthwyn is discoverable in the existing archive and the export reproduces its entry', async () => {
  const entry = createGestuetCaerthwynModule();
  const sections = [];
  vm.runInNewContext(await readFile(new URL('caerthwyn-data.js', feature), 'utf8'), { SECTIONS: sections });
  const section = sections.find(candidate => candidate.entries.some(item => item.id === entry.id));
  assert.equal(section.tab, 'Völker & Kulturen');
  assert.equal(section.path.join('/'), 'Cenyr/Celtigerns Wacht/Gwendolyns Ufer/Bannkreis Castell Rhewglyn/Gestüt Caerthwyn');
  assert.equal(section.iconUrl, entry.symbol);
  assert.match(await readFile(new URL('AleriaAlmanach.html', almanachRoot), 'utf8'),
    /src="\.\/modules\/gestuet-caerthwyn\/caerthwyn-data\.js\?/);
  const exportUrl = new URL('../Charakter%20Archiv%20Exporte/Module/Gest%C3%BCt%20Caerthwyn/gestuet-caerthwyn-2026-12-05.json', almanachRoot);
  const modulePackage = await readJson(exportUrl);
  assert.deepEqual(modulePackage.module.entry, JSON.parse(JSON.stringify(section.entries[0])));
});

test('seven independent scene threads are linked from the overview and use admitted artwork', async () => {
  const entry = createGestuetCaerthwynModule();
  const scenes = entry.pages.filter(page => page.sessionPage);
  const ids = scenes.map(scene => scene.commentThreadKey);
  assert.deepEqual(ids, ['tor', 'hauptstall', 'pflegestall', 'koppel', 'gasthaus', 'beschlag', 'kapelle']);
  const manifest = await readJson(new URL('assets/gestuet-caerthwyn/manifest.json', almanachRoot));
  const active = new Set(manifest.active.map(image => image.path));
  for (const scene of scenes) {
    const thread = `${CAERTHWYN_MODULE_ID}::session:${scene.commentThreadKey}`;
    assert.ok(entry.pages[0].description.includes(encodeURIComponent(thread)), thread);
    assert.ok(active.has(`AleriaAlmanach/${scene.image.slice(2)}`), scene.image);
  }
  for (const asset of [entry.symbol, CAERTHWYN_PIN]) {
    assert.ok(active.has(`AleriaAlmanach/${asset.slice(2)}`), asset);
  }
  assert.match(scenes.find(scene => scene.commentThreadKey === 'pflegestall').sessionIntro, /Dann bleibt er/);
});

test('six hierarchy tabs show the rank order and all twenty-one staff members', () => {
  const entry = createGestuetCaerthwynModule();
  const { hierarchy, hierarchyPage } = entry.pages.find(page => page.commentThreadKey === 'personal');
  const { trees } = hierarchy;
  assert.equal(hierarchyPage, true);
  assert.equal(hierarchy.treeDisplayMode, 'tabs');
  assert.equal(hierarchy.layoutMode, 'vertical');
  assert.deepEqual(trees.map(tree => tree.id), ['leitung', 'zucht', 'stall', 'pflege', 'wache', 'gasthaus']);
  assert.deepEqual(trees.filter(tree => !tree.parentTreeId).map(tree => tree.id), ['leitung']);
  const branches = new Map(trees.map(tree => [tree.id, tree]));
  assert.deepEqual(branches.get('leitung').levels.map(level => level.nodes.map(node => node.id)),
    [['sath-caerthwyn'], ['ffion-caerthwyn']]);
  for (const [id, level, leader] of [
    ['zucht', 1, 'Reece Caerthwyn'],
    ['stall', 1, 'Brynn'],
    ['wache', 1, 'Maelor'],
    ['pflege', 0, 'Sath Caerthwyn']
  ]) {
    const branch = branches.get(id);
    assert.equal(branch.parentTreeId, 'leitung');
    assert.ok(branch.levels[level].nodes.every(node => node.details.some(detail =>
      detail.label === 'Koordination' && detail.value === leader)));
  }
  const staff = trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.equal(staff.length, 21);
  assert.equal(new Set(staff.map(person => person.id)).size, 21);
  assert.match(staff.find(person => person.title === 'Sath Caerthwyn').portrait, /haus-caerthwyn\/sath-caerthwyn\.jpg$/);
});

test('breeds are offered as services and named horses are shown in two non-purchasable catalogs', () => {
  const entry = createGestuetCaerthwynModule();
  const services = entry.pages.find(page => page.commentThreadKey === 'zucht-angebot');
  assert.equal(services.guildServicesPage, true);
  assert.equal(services.guildServices.services.length, 8);
  assert.match(services.guildServices.services.find(service => service.title.includes('Ceffyl')).terms, /5\.000–35\.000 Kupfer/);
  assert.ok(services.guildServices.services.some(service => service.title === 'Pflege und Wiederaufbau'));
  const catalogs = entry.pages.filter(page => page.tradeCatalogPage);
  assert.deepEqual(catalogs.map(page => [page.pageTitle, page.commentThreadKey, page.tradeCatalog.items.length]),
    [['Pflegetiere', 'pferdeakten', 4], ['Nachzucht', 'nachzucht', 6]]);
  const horses = catalogs.flatMap(page => page.tradeCatalog.items);
  assert.equal(new Set(horses.map(horse => horse.id)).size, 10);
  for (const horse of horses) {
    assert.ok(horse.badge && horse.description && horse.origin && horse.conditions, horse.id);
    assert.equal(horse.featuresTitle, 'Pferdeakte');
    assert.ok(horse.features.length >= 4 && horse.usageTags.length > 0, horse.id);
  }
  const morgan = horses.find(horse => horse.id === 'morgan');
  assert.match(morgan.description, /verlor ein Auge/);
  assert.match(morgan.image, /horses\/morgan-v3\.png$/);
  assert.equal(morgan.unavailableLabel, 'Bleibt auf dem Hof');
  assert.equal(morgan.priceNote, '');
  const brandlauf = horses.find(horse => horse.id === 'brandlauf');
  assert.match(brandlauf.origin, /Windric \(Brycing\) × Ceffyl-Stute/);
  assert.match(brandlauf.priceNote, /35\.000–65\.000 Kupfer/);
  assert.match(brandlauf.priceNote, /Begleittext.*Taler/);
  assert.equal(brandlauf.priceTitle, 'Kaufpreis');
  assert.equal(brandlauf.priceMin, '35.000');
  assert.equal(brandlauf.priceMax, '65.000');
  assert.equal(brandlauf.unit, '1 Pferd');
  assert.match(brandlauf.conditions, /gestuet-caerthwyn%3A%3Asession%3Ahauptstall.*Kauf anfragen/);
  assert.equal(brandlauf.unavailableLabel, 'Anfrage beim Gestüt');
  const kratzer = horses.find(horse => horse.id === 'kratzer');
  assert.match(kratzer.origin, /vermuteten Hest-Anteil/);
  assert.ok(kratzer.features.every(feature => !feature.text.startsWith('Geschlecht')));
  assert.ok(horses.every(horse => horse.status === 'unavailable'));
  assert.deepEqual(buildModuleOffers([entry]), []);
  assert.ok(isAuthoringArchive('AleriaAlmanach/modules/gestuet-caerthwyn/sources/bilddateien.json'));
  assert.ok(isAuthoringArchive('AleriaAlmanach/docs/art/gestuet-caerthwyn-20261205/generation-receipts.json'));
});

test('active Caerthwyn illustrations match the reviewed manifests', async () => {
  const entry = createGestuetCaerthwynModule();
  const serviceIcons = entry.pages.find(page => page.guildServicesPage).guildServices.services.map(service => service.icon);
  const horses = entry.pages.filter(page => page.tradeCatalogPage).flatMap(page => page.tradeCatalog.items);
  assert.deepEqual(serviceIcons, ['mischlingspferde', 'rhyfel', 'hest', 'ceffyl', 'tirashan', 'pflege', 'beratung', 'anreiten']
    .map(id => `./assets/gestuet-caerthwyn/services/${id}-v1.png`));
  assert.equal(horses.length, 10);
  const careVersions = { gullfaxi: 2, morgan: 3, windric: 2, milchschnitte: 2 };
  assert.ok(horses.every(horse => horse.image === `./assets/gestuet-caerthwyn/horses/${horse.id}-v${careVersions[horse.id] ?? 1}.png`));
  const generated = await readJson(new URL('assets/gestuet-caerthwyn/manifest.json', almanachRoot));
  const generatedPaths = new Set(generated.active.map(image => image.path.replace(/^AleriaAlmanach\//, './')));
  for (const image of [...serviceIcons, ...horses.map(horse => horse.image)]) assert.ok(generatedPaths.has(image), image);
  const portraits = new Set(entry.pages.flatMap(page => [
    ...(page.hierarchy?.trees || []).flatMap(tree => tree.levels.flatMap(level => level.nodes.map(node => node.portrait))),
    ...(page.guildServices?.services || []).map(service => service.icon),
    ...(page.tradeCatalog?.items || []).map(item => item.image)
  ]));
  const manifest = await readJson(new URL('sources/bilddateien.json', feature));
  assert.equal(manifest.images.length, 36);
  assert.equal(manifest.images.filter(image => image.originalFile).length, 27);
  const root = new URL('../', almanachRoot);
  await Promise.all(manifest.images.map(async image => {
    const portrait = image.existingFamilyPortrait
      ? `../${image.activeFile}`
      : image.activeFile.replace(/^AleriaAlmanach\//, './');
    if (image.kind === 'breeds' || image.kind === 'horses') {
      assert.ok(!portraits.has(portrait), image.id);
    } else {
      assert.ok(portraits.has(portrait), image.id);
      const active = await readFile(new URL(image.activeFile, root));
      assert.equal(createHash('sha256').update(active).digest('hex'), image.sha256, image.id);
    }
  }));
  const hashesByPath = new Map(generated.images.map(image => [image.path, image.sha256]));
  await Promise.all(generated.active.map(async image => {
    const expectedHash = hashesByPath.get(image.path);
    assert.match(expectedHash, /^[a-f0-9]{64}$/, image.path);
    const bytes = await readFile(new URL(image.path, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expectedHash, image.path);
  }));
});

test('the scene cast uses the same identities as the local character directory', async () => {
  const entry = createGestuetCaerthwynModule();
  const { characters } = await readJson(new URL('../CharakterDatenbank/generated/characters.snapshot.json', almanachRoot));
  const localIds = new Set(characters.map(person => person.id));
  assert.equal(new Set(entry.sessionCast).size, 21);
  for (const id of entry.sessionCast) assert.ok(localIds.has(id), id);
  assert.deepEqual(entry.pages.find(page => page.commentThreadKey === 'pflegestall').sessionCast,
    ['person--haus-caerthwyn--sath-caerthwyn', 'caerthwyn-mair', 'caerthwyn-brynn', 'caerthwyn-madog']);
  const onSite = new Set(entry.pages.filter(page => page.sessionPage).flatMap(page => page.sessionCast));
  assert.deepEqual(onSite, new Set(entry.sessionCast));
});
