import assert from 'node:assert/strict';
import test from 'node:test';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { GWENITHEN_FAMILY as family, GWENITHEN_LOCAL_PERSONS as residents } from '../assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { assertValidFamily, normalizeFamily } from '../assets/js/domain/family-schema.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';

const newBranches = [
  ['sioned', 'sioned-ehemann', ['elen', 'iwan', 'nia']],
  ['rhunedd', 'rhunedd-ehefrau', ['bedwyr', 'iestyn']]
];

function familyBeforePortraits() {
  const before = structuredClone(family);
  before.extensions.sourceRevision = 3;
  for (const person of before.persons.filter(person => person.extensions.registryManagedFieldRevisions?.portrait === 4)) {
    person.portrait = '';
    delete person.extensions.registryManagedFields;
    delete person.extensions.registryManagedFieldRevisions;
    delete person.extensions.registryManagedFieldPreviousValues;
  }
  return before;
}

test('Sioned and Rhunedd each have a spouse and their own group of children in the inn household', () => {
  const people = new Map(family.persons.map(person => [person.id, person]));
  const allResidentIds = new Set(residents.map(person => person.worldPersonId));
  assert.deepEqual(assertValidFamily(family).diagnostics, []);
  assert.deepEqual(auditFamilyChartLayoutPolicy(family).issues, []);
  assert.deepEqual(family.timeJumps[0].childIds, ['aderys-gwenithen']);
  assert.deepEqual(family.parentages.filter(link => link.partnershipId === 'marriage-gwenithen-aderys')
    .map(link => link.childId), ['sioned-gwenithen', 'rhunedd-gwenithen']);

  for (const [sibling, spouseId, childNames] of newBranches) {
    const spouse = people.get(spouseId);
    assert.equal(spouse.familyRole, 'married');
    assert.equal(spouse.houseId, sibling === 'sioned' ? 'house-rhoslan' : 'house-maesren');
    assert.equal(spouse.name, sibling === 'sioned' ? 'Dyren Gwenithen' : 'Maelin Gwenithen');
    assert.equal(spouse.extensions.authoredStatus, 'draft');
    assert(allResidentIds.has(spouse.worldPersonId));

    const marriage = family.partnerships.find(link => link.id === `marriage-gwenithen-${sibling}`);
    assert.equal(marriage.type, 'marriage');
    assert.equal(marriage.status, 'active');
    assert.deepEqual(new Set(marriage.participantIds), new Set([`${sibling}-gwenithen`, spouseId]));
    assert(marriage.participantIds.every(id => Number(marriage.start) - Number(people.get(id).birth) >= 26));

    const childLinks = family.parentages.filter(link => link.partnershipId === marriage.id);
    assert.deepEqual(childLinks.map(link => link.childId), childNames.map(name => `${name}-gwenithen`));
    for (const link of childLinks) {
      const child = people.get(link.childId);
      assert.equal(link.type, 'biological');
      assert.deepEqual(link.parentIds, marriage.participantIds);
      assert.equal(child.familyRole, 'core');
      assert.equal(child.extensions.authoredStatus, 'draft');
      assert(Number(child.birth) >= Number(marriage.start) && Number(child.birth) <= 1740);
      assert(child.title && child.notes && allResidentIds.has(child.worldPersonId));
    }
  }
  assert.equal(residents.length, 10);
  assert.equal(allResidentIds.size, residents.length);
});

test('the local revision adds both branches and replaces only the known former house biography', () => {
  const registered = familyBeforePortraits();
  const before = structuredClone(registered);
  const originalPersonIds = ['haus-gwenithen-gruender', 'haus-gwenithen-gruenderin', 'sioned-gwenithen',
    'rhunedd-gwenithen', 'aderys-gwenithen', 'vater-gwenithen'];
  const addedMarriageIds = new Set(newBranches.map(([id]) => `marriage-gwenithen-${id}`));
  before.extensions.sourceRevision = 2;
  delete before.extensions.registryManagedEntitySourceRevision;
  before.persons = before.persons.filter(person => originalPersonIds.includes(person.id));
  before.partnerships = before.partnerships.filter(link => !addedMarriageIds.has(link.id));
  before.parentages = before.parentages.filter(link => !addedMarriageIds.has(link.partnershipId));
  Object.assign(before.extensions.houseBiographyModule.house, {
    biographyText: '<p>Die Gwenithen wohnen in der Herberge Zur Ährengarbe am südwestlichen Zugang nach Caer Ysgellfor. Die Geschwister Sioned und Rhunedd betreiben das Haus gemeinsam. Ihre Mutter Aderys führt Vorräte und Wäsche.</p>',
    historyText: '<p>Sioned leitet die Küche, Rhunedd den Ausschank und die Gästeaufnahme. Die Angestellten Ifan und Llinos kümmern sich um Gastpferde sowie um Schank- und Zimmerdienst.</p>'
  });

  const upgraded = resolveRegisteredFamilyUpgrade(registered, before);
  assert.equal(upgraded.extensions.sourceRevision, 3);
  assert.deepEqual(upgraded.extensions.houseBiographyModule, registered.extensions.houseBiographyModule);
  for (const collection of ['persons', 'partnerships', 'parentages', 'timeJumps']) {
    for (const original of normalizeFamily(before)[collection]) {
      assert.deepEqual(upgraded[collection].find(entity => entity.id === original.id), original);
    }
    assert.equal(upgraded[collection].length, registered[collection].length);
  }
  assert.deepEqual(resolveRegisteredFamilyUpgrade(registered, upgraded), upgraded);

  const localNote = 'Eigene Aufzeichnung zu Sioned';
  const localHistory = '<p>Meine ergänzte Ortschronik.</p>';
  before.persons.find(person => person.id === 'sioned-gwenithen').notes = localNote;
  before.extensions.houseBiographyModule.house.historyText = localHistory;
  const locallyEdited = resolveRegisteredFamilyUpgrade(registered, before);
  assert.equal(locallyEdited.persons.find(person => person.id === 'sioned-gwenithen').notes, localNote);
  assert.equal(locallyEdited.extensions.houseBiographyModule.house.historyText, localHistory);
});

test('resident portrait revision fills known blanks and preserves personal portraits and relationships', () => {
  const before = familyBeforePortraits();
  const customPortrait = '/Stammbäume/assets/images/eigenes-portraet.png';
  const localAderys = before.persons.find(person => person.id === 'aderys-gwenithen');
  localAderys.portrait = customPortrait;
  localAderys.notes = 'Eigene Aufzeichnung zu Aderys';

  const upgraded = resolveRegisteredFamilyUpgrade(family, before);
  assert.equal(upgraded.extensions.sourceRevision, 5);
  const paths = residents.map(({ worldPersonId }) =>
    `/AleriaAlmanach/assets/caer-ysgellfor/portraits/${worldPersonId.slice('caer-ysgellfor-'.length)}.webp`);
  assert.deepEqual(residents.map(person => person.portrait), paths);
  const expected = new Map(residents.map(({ id, portrait }) => [id, portrait]));
  expected.set(localAderys.id, customPortrait);
  const normalizedBefore = normalizeFamily(before);
  const beforeById = new Map(normalizedBefore.persons.map(person => [person.id, person]));
  for (const person of upgraded.persons) {
    const original = beforeById.get(person.id);
    assert.deepEqual(person, { ...original, portrait: person.portrait, extensions: person.extensions });
    for (const [key, value] of Object.entries(original.extensions)) assert.deepEqual(person.extensions[key], value);
    assert.equal(person.portrait, expected.get(person.id) ?? '');
  }
  assert.deepEqual(upgraded.partnerships, normalizedBefore.partnerships);
  assert.deepEqual(upgraded.parentages, normalizedBefore.parentages);
  assert.deepEqual(upgraded.timeJumps, normalizedBefore.timeJumps);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, upgraded), upgraded);
});
