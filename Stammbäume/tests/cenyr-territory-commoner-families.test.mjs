import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CENYR_TERRITORY_COMMONER_DEFINITIONS } from '../assets/js/data/cenyr-territory-commoner-definitions.js';
import { CENYR_TERRITORY_COMMONER_FAMILIES } from '../assets/js/data/cenyr-territory-commoner-families.js';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';

const reviewedLlysfaen = {
  'haus-jernigan': { crest: 'Jernigan', head: 'bedwyr-jernigan', personMinimum: 47, namedMinimum: 29, jumpYear: '1645' },
  'haus-glyn': { crest: 'Glyn', head: 'meurig-glyn', personMinimum: 42, namedMinimum: 27, jumpYear: '1647' },
  'haus-crewe': { crest: 'Crewe', head: 'anwen-crewe', personMinimum: 20, namedMinimum: 12, jumpYear: '1645' },
  'haus-talfryn': { crest: 'Talfryn', head: 'gareth-talfryn', personMinimum: 38, namedMinimum: 24, jumpYear: '1640' },
  'haus-blevis': { crest: 'Blevis', head: 'iestin-blevis', personMinimum: 33, namedMinimum: 21, jumpYear: '1640' },
  'haus-brogar': { crest: 'Brogar', head: 'malwyn-brogar', personMinimum: 36, namedMinimum: 23, jumpYear: '1648' }
};
const placeholderIds = ['haus-creithiog', 'haus-swynol', 'haus-tarw', 'haus-tynged'];
const neutralEmblem = 'assets/images/placeholders/neutral-crest.png';
const crestRoot = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Llysfaen';
const treeRoot = new URL('../', import.meta.url);

test('the ten territorial identities and the four unchanged placeholders register once', () => {
  const ids = [...Object.keys(reviewedLlysfaen), ...placeholderIds].sort();
  assert.deepEqual(CENYR_TERRITORY_COMMONER_FAMILIES.map(family => family.document.id).sort(), ids);
  for (const id of ids) {
    assert.equal(FAMILY_REGISTRY.filter(record => record.id === id).length, 1, id);
  }
  for (const family of CENYR_TERRITORY_COMMONER_FAMILIES.filter(row => placeholderIds.includes(row.document.id))) {
    const { id } = family.document;
    for (const key of ['persons', 'partnerships', 'parentages', 'cadetBranches', 'timeJumps']) {
      assert.deepEqual(family[key], [], id + ': ' + key);
    }
    assert.equal(family.extensions.sourceRevision, 1, id);
    assert.equal(family.extensions.blankFamily, true, id);
    assert.equal(family.lineage.founderPartnershipId, '', id);
    assert.equal(family.view.focusPersonId, '', id);
    assert.equal(family.lineage.crestFrame, 'iron', id);
  }
});

test('the six reviewed Llysfaen pedigrees retain source ownership, founders and modern households', () => {
  for (const [id, review] of Object.entries(reviewedLlysfaen)) {
    const record = FAMILY_REGISTRY.find(row => row.id === id);
    const { family } = record;
    assert.equal(family.document.houseProfile.seat, 'Llysfaen', id);
    const marriages = { 'haus-jernigan': 2, 'haus-talfryn': 1 };
    const alliances = family.partnerships.filter(entry =>
      entry.extensions?.crossFamilyRelationship?.counterpartFamilyId === 'haus-branwydd');
    assert.equal(alliances.length, marriages[id] ?? 0, id);
    assert.equal(family.extensions.sourceRevision, marriages[id] ? 10 : 9, id);
    assert.equal(family.extensions.registryManagedEntitySourceRevision, 5, id);
    assert.equal(family.extensions.blankFamily, false, id);
    assert.ok(family.persons.length >= review.personMinimum, id + ': total people');
    assert.ok(family.persons.filter(person => person.name && !person.name.startsWith('Unbekannt')).length >= review.namedMinimum, id + ': named people');
    assert.equal(family.view.focusPersonId, review.head, id);
    assert.equal(family.persons.find(person => person.id === review.head)?.status, 'alive', id);
    const founderPartnership = family.partnerships.find(partnership => partnership.id === family.lineage.founderPartnershipId);
    assert.equal(founderPartnership?.id, 'marriage-' + id + '-founders', id);
    assert.equal(founderPartnership.participantIds.length, 2, id);
    const jump = family.timeJumps.find(row => row.parentPartnershipId === founderPartnership.id);
    assert.equal(jump?.toYear, review.jumpYear, id);
    assert.ok(jump.childIds.length > 0 && jump.childIds.every(childId => family.persons.some(person => person.id === childId)), id);
  }
});

test('place hierarchy follows Llysfaen, Craithglyn and Bragwhislyn while service stays in the house profile', () => {
  for (const family of CENYR_TERRITORY_COMMONER_FAMILIES) {
    const profile = family.document.houseProfile, record = FAMILY_REGISTRY.find(record => record.id === family.document.id);
    assert.equal(profile.rankId, 'commoner'); assert.equal(profile.kingdom, 'Cenyr');
    assert.ok(['Llysfaen', 'Craithglyn', 'Bragwhislyn'].includes(profile.seat));
    assert.ok(!record.folderPath.some(part => /Herrschaft (?:der )?(?:Wyrm|Penderyn)/i.test(part)));
    if (profile.seat === 'Bragwhislyn') {
      assert.equal(profile.county, 'Vortigerns Ruh'); assert.equal(profile.barony, 'Tanwens Flamme');
      assert.equal(profile.liegeHouseId, 'haus-penderyn');
    } else {
      assert.equal(profile.county, 'Celtigerns Wacht'); assert.equal(profile.barony, 'Llamreis Ankunft');
      assert.equal(profile.liegeHouseId, 'haus-wyrm');
    }
    assert.ok(FAMILY_REGISTRY.some(record => record.id === profile.liegeHouseId));
    assert.equal(record.folderPath.at(-1), profile.seat);
  }
});

test('reviewed Llysfaen heraldry uses six real crests and keeps the neutral symbol for four houses', () => {
  for (const family of CENYR_TERRITORY_COMMONER_FAMILIES) {
    const { id } = family.document;
    const review = reviewedLlysfaen[id];
    const expected = review ? crestRoot + '/' + review.crest + '.png' : neutralEmblem;
    assert.equal(family.document.emblem, expected, id);
    assert.equal(family.houses.find(house => house.id === family.lineage.houseId)?.emblem, expected, id);
    assert.ok(existsSync(new URL(expected, treeRoot)), id);
    assert.deepEqual(family.extensions.heraldry, review
      ? { status: 'known', systemPlaceholder: false }
      : { status: 'unknown', systemPlaceholder: true }, id);
    if (review) {
      assert.equal(family.extensions.registryManagedDocumentFieldRevisions.emblem, 4, id);
      assert.equal(family.extensions.registryManagedExtensionFieldRevisions.heraldry, 4, id);
    }
  }
});

test('public territorial evidence remains traceable and the external Salach card creates no Cenyr record', () => {
  const root = new URL('../../', import.meta.url);
  for (const definition of CENYR_TERRITORY_COMMONER_DEFINITIONS) {
    assert.ok(existsSync(new URL(definition.evidence.source, root)), definition.id);
    assert.match(definition.evidence.section, /Bürgerliche Häuser/);
    assert.equal(definition.emblemStatus, reviewedLlysfaen[definition.id] ? 'known' : 'unknown-system-placeholder', definition.id);
  }
  assert.ok(!CENYR_TERRITORY_COMMONER_FAMILIES.some(family => /salach/i.test(family.document.id)));
});

test('the actual residential territory cards open all ten matching small house pages', async () => {
  const root = new URL('../../', import.meta.url), context = { window: {} };
  for (const path of ['Kontinente/assets/js/herrschaft-data.js', 'Familien Häuser und Clans/haeuser.registry.js', 'Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Herrschaft der Wyrm/herrschaft.data.js']) {
    vm.runInNewContext(readFileSync(new URL(path, root), 'utf8'), context);
  }
  const previousData = globalThis.ALERIA_HERRSCHAFT_DATA;
  let penderyn;
  try {
    globalThis.ALERIA_HERRSCHAFT_DATA = context.window.ALERIA_HERRSCHAFT_DATA;
    penderyn = (await import('../../Kontinente/Estryll/Königreich Cenyr/Grafschaft Vortigerns Ruh/Herrschaft der Penderyn/herrschaft.data.mjs')).default;
  } finally {
    if (previousData === undefined) delete globalThis.ALERIA_HERRSCHAFT_DATA;
    else globalThis.ALERIA_HERRSCHAFT_DATA = previousData;
  }
  const expected = new Set(CENYR_TERRITORY_COMMONER_DEFINITIONS.map(row => row.id));
  const cards = [context.window.KONTINENTE_DATA, penderyn].flatMap(page => page.view.familySections.flatMap(section => section.cards)).filter(card => expected.has(card.id));
  assert.deepEqual(new Set(cards.map(card => card.id)), expected);
  for (const card of cards) {
    const registered = context.window.HaeuserRegistry.byId(card.id), link = new URL(card.href, 'https://aleria.example/');
    assert.equal(registered.page, 'kleinehaeuser.html', card.id);
    assert.equal(decodeURIComponent(link.pathname), `/Familien Häuser und Clans/${registered.page}`, card.id);
    assert.equal(link.searchParams.get('haus'), card.id);
    assert.equal(card.seat, CENYR_TERRITORY_COMMONER_DEFINITIONS.find(row => row.id === card.id).houseProfile.seat);
  }
});
