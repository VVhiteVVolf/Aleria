import assert from 'node:assert/strict';
import test from 'node:test';
import { getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { SELFAEN_EMBLEM, SELFAEN_FAMILY_ID, SELFAEN_PEOPLE } from '../../shared/selfaen/selfaen-family.mjs';

const record = getRegisteredFamily(SELFAEN_FAMILY_ID);
const { family } = record;
const people = new Map(family.persons.map(person => [person.id, person]));

test('Sêlfaen registers fourteen unique named people behind one historical gap', () => {
  assert.deepEqual(assertValidFamily(family).diagnostics, []);
  assert.equal(record.houseProfile.rankId, 'commoner');
  assert.equal(record.houseProfile.liegeHouseName, 'Haus Eneiniog');
  assert.equal(family.document.emblem, SELFAEN_EMBLEM);
  assert.equal(family.persons.length, 24);
  assert.equal(SELFAEN_PEOPLE.length, 14);
  assert.equal(family.timeJumps.length, 1);
  const [gap] = family.timeJumps;
  assert.deepEqual(gap.childIds, ['eurddan-selfaen']);
  const initialParentage = family.parentages.find(parentage => parentage.childId === gap.childIds[0]);
  assert.equal(initialParentage.type, 'claimed');
  assert.equal(initialParentage.extensions.timeJumpId, gap.id);
  assert.equal(family.cadetBranches.length, 2);
  for (const branch of family.cadetBranches) {
    assert.equal(branch.linkType, 'married-away');
    assert.equal(branch.targetFamilyId, 'haus-unbekannt');
    assert.deepEqual(branch.childIds, []);
  }
  for (const person of SELFAEN_PEOPLE) {
    assert.equal(people.get(person.id).worldPersonId, person.worldPersonId);
    assert.equal(people.get(person.id).portrait, person.portrait);
    assert.equal(people.get(person.id).name, person.name);
  }
  const spouses = family.persons.filter(person => person.id.endsWith('-spouse'));
  assert.equal(spouses.length, 8);
  for (const spouse of spouses) {
    assert.equal(spouse.familyRole, 'married');
    assert.equal(spouse.portrait, '');
    assert.equal(spouse.birth, '');
    assert.equal(spouse.death, '');
    assert.match(spouse.name, /^Unbekannt/);
  }
});

test('Known life years and marriage timing agree with the four named generations', () => {
  const named = new Map(SELFAEN_PEOPLE.map(person => [person.id, person]));
  for (const person of named.values()) {
    const lastYear = Number(person.death || 1740);
    assert(person.age > 0 && lastYear <= 1740, person.name);
    assert.equal(person.age, lastYear - Number(person.birth));
  }
  const datedPartnerships = family.partnerships.filter(partnership => partnership.start);
  for (const partnership of datedPartnerships) {
    const [personId] = partnership.participantIds;
    const partner = named.get(personId);
    assert(Number(partnership.start) - Number(partner.birth) >= 26, partner.name);
    if (partnership.end) assert.equal(partnership.end, partner.death);
  }
  for (const parentage of family.parentages.filter(parentage => parentage.type === 'biological')) {
    const partnership = datedPartnerships.find(partnership => partnership.id === parentage.partnershipId);
    const child = named.get(parentage.childId);
    const parent = named.get(partnership.participantIds[0]);
    assert(Number(child.birth) > Number(partnership.start), child.name);
    assert(Number(child.birth) < Number(parent.death || 1740), child.name);
  }
  const adultsWithoutPartner = [...named.values()].filter(person => !person.death && person.age >= 26 &&
    !datedPartnerships.some(partnership => partnership.participantIds.includes(person.id)));
  assert.deepEqual(adultsWithoutPartner.map(person => person.id), ['eurig-selfaen', 'morys-selfaen']);
});

test('Family and service house biographies link to their matching native entries', () => {
  const familyLinks = family.extensions.houseBiographyModule.house.documents.map(document => document.link);
  assert(familyLinks.some(link => link.endsWith('?haus=haus-selfaen')));
  assert(familyLinks.some(link => link.endsWith('?haus=haus-eneiniog')));
  assert(familyLinks.some(link => link.endsWith('?entry=selfaen-schmiede')));
  const eneiniogLinks = getRegisteredFamily('haus-eneiniog').family.extensions.houseBiographyModule.house.documents;
  assert(eneiniogLinks.some(document => document.link.endsWith('?haus=haus-selfaen')));
  const coedduLinks = getRegisteredFamily('haus-coeddu').family.extensions.houseBiographyModule.house.documents;
  assert(coedduLinks.some(document => document.link.endsWith('?entry=coeddu-schmiede')));
});
