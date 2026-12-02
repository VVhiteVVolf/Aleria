import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { SELFAEN_PEOPLE } from '../../shared/selfaen/selfaen-family.mjs';
import { buildSelfaenModule, SELFAEN_SECTION } from '../modules/selfaen-schmiede/selfaen-module.mjs';
import { sidebarEntryIcon } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';
import { STANDARD_ITEMS } from '../modules/item-register/item-register-standard.js';
import { buildModuleOffers } from '../modules/item-register/item-register-module-catalog.js';
import { loadLocalCharacterDatabase, mergeCharacterDatabases } from '../../CharakterDatenbank/assets/js/character-database-client.mjs';

const entry = buildSelfaenModule();

test('the city workshop has an independent outline and consistent archive export and registration', async () => {
  assert.equal(entry.id, 'selfaen-schmiede');
  assert.equal(entry.pages.length, 9);
  assert.equal(new Set(entry.pages.map(page => page.commentThreadKey)).size, entry.pages.length);
  assert.deepEqual(SELFAEN_SECTION.path.slice(-2), ['Bannkreis Gwynthor', 'Gwynthor-Stadt']);
  assert.equal(sidebarEntryIcon(entry, SELFAEN_SECTION.path, SELFAEN_SECTION.tab), entry.symbol);
  const [data, exported] = await Promise.all([
    readFile(new URL('../modules/selfaen-schmiede/selfaen-data.js', import.meta.url), 'utf8'),
    readFile(new URL('../../Charakter Archiv Exporte/Module/Kirchenschmiede Sêlfaen/kirchenschmiede-selfaen-2026-12-02.json', import.meta.url), 'utf8')
  ]);
  const sandbox = { SECTIONS: [] };
  runInNewContext(data, sandbox);
  runInNewContext(data, sandbox);
  assert.equal(sandbox.SECTIONS.length, 1);
  assert.equal(sandbox.SECTIONS[0].entries.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.SECTIONS[0].entries[0])), entry);
  assert.deepEqual(JSON.parse(exported).module, { type: 'aleria-module', version: 1, section: SELFAEN_SECTION, entry });
});

test('hierarchy and three rooms show only working relatives, with separate unnamed vacant posts', () => {
  const workingPeople = SELFAEN_PEOPLE.filter(person => person.workshop);
  const expectedCast = workingPeople.map(person => person.worldPersonId).sort();
  assert.equal(expectedCast.length, 5);
  assert.deepEqual([...entry.sessionCast].sort(), expectedCast);
  const hierarchy = entry.pages.find(page => page.hierarchyPage).hierarchy;
  assert.equal(hierarchy.treeDisplayMode, 'tabs');
  assert.deepEqual(hierarchy.trees.map(tree => tree.id), ['feinschmiede', 'waffen-harnische', 'annahme']);
  const cards = hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.equal(new Set(cards.map(card => card.id)).size, 11);
  assert.deepEqual(cards.filter(card => card.portrait).map(card => card.title).sort(), workingPeople.map(person => person.name).sort());
  for (const card of cards.filter(card => !card.portrait)) {
    assert.match(card.id, /^selfaen-vacancy-/);
    assert.equal(card.subtitle, 'Unbenannter Werkstattangehöriger');
  }

  const rooms = entry.pages.filter(page => page.sessionPage);
  assert.deepEqual(rooms.map(page => page.commentThreadKey), ['selfaen-annahme', 'selfaen-schmiedewerkstatt', 'selfaen-ordensarbeit']);
  assert.deepEqual([...new Set(rooms.flatMap(page => page.sessionCast))].sort(), expectedCast);
  for (const room of rooms) {
    assert.match(room.image, /\/scenes\/[^/]+\.webp$/);
    assert.ok(room.sessionIntro && room.sessionHint && room.sessionEmptyText);
    assert.deepEqual(room.sessionDateAleria, { year: null, month: null, day: null });
  }
});

test('church metalwork and the standard equipment keep their definitions and valid distinct prices', () => {
  const goods = entry.pages.find(page => page.tradeCatalogPage).tradeCatalog;
  assert.equal(goods.items.length, 12);
  assert.equal(new Set(goods.items.map(item => item.id)).size, 12);
  assert.ok(goods.items.every(item => goods.categories.some(category => category.id === item.category)));
  assert.equal(goods.items.filter(item => item.subtitle === 'Kirchliches Metallwerk').length, 7);

  const offers = buildModuleOffers([entry], STANDARD_ITEMS);
  assert.equal(offers.length, 12);
  const standardArtwork = {
    'selfaen-standard-kettenruestung': './assets/selfaen-schmiede/goods/standard-kettenruestung-v2.png',
    'selfaen-standard-brigantine': './assets/selfaen-schmiede/goods/standard-brigantine-v2.png'
  };
  for (const row of goods.items) {
    const offer = offers.find(offer => offer.sourceRefs[0].itemId === row.id);
    assert.ok(offer?.priceRange?.minCopper > 0, row.id);
    assert.equal(row.imageFormat, 'square', row.id);
    assert.equal(row.imageFit, 'contain', row.id);
    assert.equal(row.imagePosition, 'center', row.id);
    if (!row.canonicalKey) {
      assert.equal(offer.combatDefinition, null, row.id);
      assert.deepEqual(row.attributes, [], row.id);
      assert.equal(row.image, `./assets/selfaen-schmiede/goods/${row.id.replace(/^selfaen-/, '')}-v2.png`);
      assert.equal(offer.image, row.image);
      continue;
    }
    const standard = STANDARD_ITEMS.find(item => item.id === row.canonicalKey);
    assert.equal(offer.templateId, standard.id);
    assert.deepEqual(offer.priceRange, standard.priceRange);
    assert.deepEqual(offer.definitionRef, standard.definitionRef);
    assert.equal(offer.image, standardArtwork[row.id] ?? standard.image);
  }
});

test('service menu includes eight distinct usable commissions and does not create item offers', () => {
  const page = entry.pages.find(page => page.guildServicesPage);
  const services = page.guildServices.services;
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(service => service.icon)).size, 8);
  assert.equal(services.filter(service => service.clients.includes('Kleriker im Waffendienst')).length, 2);
  for (const service of services) {
    assert.ok(service.title && service.description && service.scope && service.terms);
    assert.match(service.icon, /\/services\/[^/]+\.webp$/);
  }
  assert.deepEqual(buildModuleOffers([{ ...entry, pages: [page] }], STANDARD_ITEMS), []);
});

test('all five local profiles are loaded by the regular snapshot reader and appear first in their own scenes', async () => {
  const database = await loadLocalCharacterDatabase({
    force: true, fetchImpl: async path => ({ ok: true, json: async () => JSON.parse(await readFile(path, 'utf8')) })
  });
  const ids = new Set(entry.sessionCast);
  const familyProfiles = database.characters.filter(character => character.localRecord?.authoredFeature === entry.id);
  assert.deepEqual(new Set(familyProfiles.map(character => character.id)), ids);
  assert.equal(familyProfiles.length, 5);
  for (const profile of familyProfiles) {
    const person = SELFAEN_PEOPLE.find(record => record.worldPersonId === profile.id);
    assert.equal(profile.name, person.name);
    assert.equal(profile.identity.worldPersonId, profile.id);
    assert.equal(profile.genealogy.worldPersonId, profile.id);
    assert.equal(profile.inventory, null);
    assert.ok(!profile.combatProfile);
    assert.match(profile.portrait, new RegExp(`${person.id}-v1\\.webp$`));
    const links = profile.biography.biography.documents.map(document => document.link);
    assert.ok(links.some(link => link.endsWith('?haus=haus-selfaen')));
    assert.ok(links.some(link => link.includes(`family=haus-selfaen&mode=view&person=${person.id}`)));
    assert.ok(links.some(link => link.endsWith(`?entry=${entry.id}`)));
  }

  const source = await readFile(new URL('../modules/characters/character-data.js', import.meta.url), 'utf8');
  const characters = mergeCharacterDatabases([], [...familyProfiles, { id: 'guest-example', name: 'Anderer Reisender' }]);
  for (const room of entry.pages.filter(page => page.sessionPage)) {
    const context = {
      _characters: characters, _hiddenBuiltinCharacterIds: new Set(), window: {}, structuredClone,
      document: { addEventListener() {} },
      normalizeSearchText: value => value.toLocaleLowerCase('de'),
      normalizeCharacterImageSets: () => [], normalizeCharacterPlayerOwner: value => value || '',
      CHARACTER_IMAGE_SET_SCHEMA_VERSION: 1, CHARACTER_IMAGE_SET_DEFAULT_ID: 'standard',
      getValidSections: () => [], getCurrentCommentCastIds: () => room.sessionCast
    };
    const speakers = runInNewContext(`${source}\ngetCommentCharactersInCastOrder()`, context);
    assert.deepEqual(Array.from(speakers.slice(0, room.sessionCast.length), profile => profile.id), room.sessionCast);
    assert.ok(speakers.some(profile => profile.id === 'guest-example'));
  }
});
