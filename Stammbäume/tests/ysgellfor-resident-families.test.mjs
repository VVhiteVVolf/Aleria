import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { birthHouseId } from '../assets/js/data/caer-ysgellfor/resident-names.js';
import { YSGELLFOR_NEW_FAMILIES } from '../assets/js/data/caer-ysgellfor/resident-families.js';
import { FAMILY_REGISTRY, getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { assertValidFamily, normalizeFamily } from '../assets/js/domain/family-schema.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';

const households = [
  { familyId: 'haus-haelarn', room: 'schmiede', relatives: 3, couple: ['mabon', 'celyn'], start: '1729', births: [1692, 1703] },
  { familyId: 'haus-caeonwydd', room: 'ackerhof', couple: ['mair', 'brenor'], start: '1721', births: [1694, 1691, 1722, 1723, 1726],
    children: ['gwenella', 'brenwyn', 'iwrban'] },
  { familyId: 'haus-brynlaeth', room: 'viehhof', relatives: 2, couple: ['guto', 'nerys'], start: '1735', births: [1706, 1709, 1711], brother: 'saithwyn' },
  { familyId: 'haus-porthonnen', room: 'vorratshof', couple: ['briallen', 'iwrwyn'], start: '1728', births: [1702, 1701, 1709], brother: 'lleuar', relatives: 3 }
];

test('the four small families use the existing genealogy, house biography and origin chart', () => {
  assert.deepEqual(YSGELLFOR_NEW_FAMILIES.map(({ locality }) => locality.familyId), households.map(({ familyId }) => familyId));
  for (const { familyId, room, couple, start, births, relatives = 0, children = [], brother } of households) {
    const { family, locality, roomKey, residents } = YSGELLFOR_NEW_FAMILIES.find(entry => entry.locality.familyId === familyId);
    const registered = getRegisteredFamily(familyId);
    assert.equal(roomKey, room);
    assert.equal(registered.family, family);
    assert.equal(registered.type, 'commoner');
    assert.equal(family.document.houseProfile.seat, 'Caer Ysgellfor');
    assert.equal(family.document.emblem, locality.emblem);
    assert.equal(family.extensions.houseBiographyModule.house.crestImage, locality.emblem);
    assert.equal(family.persons.length, residents.length + 4 + relatives);
    assert.deepEqual(assertValidFamily(family).diagnostics, []);
    assert.deepEqual(auditFamilyChartLayoutPolicy(family).issues, []);

    const founder = family.partnerships.find(({ id }) => id === family.lineage.founderPartnershipId);
    assert.equal(founder.participantIds.length, 2);
    assert.deepEqual(family.timeJumps.map(jump => jump.childIds), [[`vater-${familyId.slice('haus-'.length)}`]]);
    assert.equal(family.parentages.find(parentage => parentage.partnershipId === founder.id).type, 'claimed');
    assert.deepEqual(residents.map(person => Number(person.birth)), births);
    assert.deepEqual(residents.map(person => person.key), [...couple, ...children, ...(brother ? [brother] : [])]);

    const [head, spouse] = residents;
    assert.equal(head.lineageRole, 'head');
    assert.equal(spouse.familyRole, 'married');
    assert.equal(spouse.houseId, birthHouseId(spouse.key));
    const marriage = family.partnerships.find(partnership => partnership.status === 'active');
    assert.deepEqual(marriage.participantIds, [head.id, spouse.id]);
    assert.equal(marriage.start, start);
    assert.deepEqual(family.parentages.filter(link => link.partnershipId === marriage.id).map(link => link.childId),
      children.map(key => residents.find(person => person.key === key).id));
    const parents = family.parentages.find(link => link.childId === head.id);
    if (brother) assert.deepEqual(family.parentages.find(link => link.childId === residents.at(-1).id).parentIds, parents.parentIds);
    for (const link of family.partnerships.filter(({ start }) => start)) {
      assert(link.participantIds.every(id => Number(link.start) - Number(family.persons.find(person => person.id === id).birth) >= 26));
    }
  }
});

test('named current residents use one stable local world identity and never a namesake', () => {
  const residents = YSGELLFOR_NEW_FAMILIES.flatMap(({ residents }) => residents);
  assert.equal(new Set(residents.map(({ worldPersonId }) => worldPersonId)).size, 13);
  for (const { key, id, familyId, worldPersonId, name, portrait } of residents) {
    assert.equal(worldPersonId, `caer-ysgellfor-${key}`);
    const matches = FAMILY_REGISTRY.flatMap(({ family }) => family.persons.filter(person => person.worldPersonId === worldPersonId));
    const paired = ['mabon', 'celyn', 'mair', 'brenor', 'guto', 'nerys', 'briallen', 'iwrwyn'].includes(key);
    assert.deepEqual(matches.map(person => person.id), paired ? [id, id] : [id]);
    assert.equal(matches[0].name, name);
    assert.equal(matches[0].portrait, portrait);
    assert(getRegisteredFamily(familyId).family.persons.some(person => person.id === id));
  }
});

test('earlier marriages and their resident or historical spouses keep their own links', () => {
  for (const [familyId, marriageId, status, children] of [
    ['haus-ysgellfor', 'marriage-madog-angharad-ysgellfor', 'active', ['gwenonwy-ysgellfor', 'iorwerth-ysgellfor']],
    ['haus-maesren', 'marriage-anwen-maesren', 'widowed', ['tegan-maesren']],
    ['haus-gwenithen', 'marriage-gwenithen-aderys', 'widowed', ['sioned-gwenithen', 'rhunedd-gwenithen']],
    ['haus-gwenithen', 'marriage-gwenithen-sioned', 'active', ['elen-gwenithen', 'iwan-gwenithen', 'nia-gwenithen']],
    ['haus-gwenithen', 'marriage-gwenithen-rhunedd', 'active', ['bedwyr-gwenithen', 'iestyn-gwenithen']],
    ['haus-argall', 'marriage-rhydric-gwenella-argall', 'divorced', ['perwyn-argall']]
  ]) {
    const { family } = getRegisteredFamily(familyId);
    const marriage = family.partnerships.find(({ id }) => id === marriageId);
    assert.equal(marriage.status, status);
    assert.deepEqual(family.parentages.filter(link => link.partnershipId === marriageId).map(link => link.childId), children);
  }
});

test('Ysgellfor portraits complete the earlier family draft without relinking any spouse or overwriting local notes', async () => {
  const { family } = getRegisteredFamily('haus-ysgellfor');
  assert.equal(family.extensions.sourceRevision, 4);
  assert.deepEqual(assertValidFamily(family).diagnostics, []);
  const portrayed = family.persons.filter(person => person.portrait);
  assert.equal(portrayed.length, 11);
  assert.deepEqual(family.persons.filter(person => !person.portrait).map(person => person.name),
    ['Unbekannter Gründer', 'Unbekannte Gründerin']);
  for (const { portrait } of portrayed) await access(new URL(`../..${portrait}`, import.meta.url));

  const previous = structuredClone(family);
  previous.extensions.sourceRevision = 2;
  const updated = previous.persons.filter(person => person.extensions.registryManagedFieldRevisions?.portrait === 3);
  assert.equal(updated.length, 6);
  for (const person of updated) {
    person.portrait = '';
    delete person.extensions.registryManagedFields;
    delete person.extensions.registryManagedFieldRevisions;
    delete person.extensions.registryManagedFieldPreviousValues;
  }
  const spouse = previous.persons.find(person => person.id === 'spouse-rhiwallon-ysgellfor');
  spouse.portrait = '/Stammbäume/assets/images/mein-portraet.webp';
  spouse.notes = 'Eigene Familiennotiz';
  const upgraded = resolveRegisteredFamilyUpgrade(family, previous);
  const normalizedPrevious = normalizeFamily(previous);
  const originalPerson = id => upgraded.persons.find(person => person.id === id);
  assert.equal(upgraded.extensions.sourceRevision, 4);
  assert.deepEqual(upgraded.partnerships, normalizedPrevious.partnerships);
  assert.deepEqual(upgraded.parentages, normalizedPrevious.parentages);
  assert.deepEqual(upgraded.persons.map(person => person.worldPersonId), previous.persons.map(person => person.worldPersonId));
  assert.equal(originalPerson(spouse.id).portrait, spouse.portrait);
  assert.equal(originalPerson(spouse.id).notes, spouse.notes);
  for (const { id } of updated.filter(person => person.id !== spouse.id)) {
    assert.equal(originalPerson(id).portrait, family.persons.find(person => person.id === id).portrait);
  }
});
