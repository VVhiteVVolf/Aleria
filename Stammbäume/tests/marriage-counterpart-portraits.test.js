import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { reconcileFamilyWithProjectOrigin } from '../assets/js/modules/family-sync/project-origin-reconciliation.js';

const root = new URL('../', import.meta.url);
const inventory = JSON.parse(await readFile(new URL('assets/data/source-inventories/marriage-portraits-20261201.json', root), 'utf8'));
const families = new Map(FAMILY_REGISTRY.map(record => [record.id, record.family]));
const personById = (family, id) => family.persons.find(person => person.id === id);
const withExtensions = entity => ({ ...entity, extensions: entity.extensions || {} });
const savedPortrait = 'assets/images/portraits/local-custom.webp';

function spouseIds(family, personId) {
  return family.partnerships.filter(pair => pair.type === 'marriage' && pair.visibility === 'public'
    && pair.participantIds.includes(personId)).map(pair => {
    const spouseId = pair.participantIds.find(id => id !== personId);
    return personById(family, spouseId).worldPersonId;
  });
}

test('Geprüfte öffentliche Gegenakten teilen das vorhandene Porträt derselben Eheperson', async () => {
  for (const { worldPersonId, target, donors, portrait } of inventory.entries) {
    const family = families.get(target.familyId);
    const person = personById(family, target.personId);
    assertValidFamily(family);
    assert.equal(person.worldPersonId, worldPersonId);
    assert.equal(person.portrait, portrait);
    assert.equal(person.extensions.registryManagedFieldRevisions.portrait, target.sourceRevision);
    await access(new URL(portrait, root));
    for (const donor of donors) {
      const donorFamily = families.get(donor.familyId);
      const donorPerson = personById(donorFamily, donor.personId);
      assert.equal(donorPerson.worldPersonId, worldPersonId);
      assert.equal(donorPerson.portrait, portrait);
      for (const spouseId of donor.spouseWorldPersonIds) {
        assert.ok(spouseIds(donorFamily, donor.personId).includes(spouseId));
        assert.ok(spouseIds(family, target.personId).includes(spouseId));
      }
    }
  }
});

test('Die Migration füllt alte Lücken und wahrt eigene Porträts und Beziehungen', () => {
  for (const { target, portrait } of inventory.entries) {
    const family = assertValidFamily(families.get(target.familyId)).family;
    for (const localPortrait of ['', savedPortrait]) {
      const draft = structuredClone(family);
      draft.extensions.sourceRevision = target.previousSourceRevision;
      const person = personById(draft, target.personId);
      person.portrait = localPortrait;
      person.notes = 'Eigene lokale Familiennotiz';
      const { family: updated, upgraded } = reconcileFamilyWithProjectOrigin({ family: draft, projectOriginFamily: family });
      assert.ok(upgraded, target.personId);
      const after = personById(updated, target.personId);
      assert.equal(after.portrait, localPortrait || portrait, target.personId);
      assert.equal(after.notes, person.notes, target.personId);
      assert.equal(after.worldPersonId, person.worldPersonId);
      for (const key of ['partnerships', 'parentages', 'cadetBranches', 'houses', 'timeJumps']) {
        assert.deepEqual(updated[key].map(withExtensions), draft[key].map(withExtensions), `${target.personId} ${key}`);
      }
      assert.equal(updated.persons.length, draft.persons.length);
      assert.equal(reconcileFamilyWithProjectOrigin({ family: updated, projectOriginFamily: family }).upgraded, false);
    }
  }
});

test('Pendrwns archivierter Stand erhält auch bereits in der Projektquelle vorhandene Porträts', async () => {
  const { family } = JSON.parse(await readFile(new URL('assets/data/published-families/haus-pendrwn.json', root), 'utf8'));
  const { family: updated } = reconcileFamilyWithProjectOrigin({ family, projectOriginFamily: families.get('haus-pendrwn') });
  for (const { target, portrait } of inventory.entries.filter(entry => entry.savedSnapshotOnly)) {
    assert.equal(personById(updated, target.personId).portrait, portrait, target.personId);
  }
  for (const card of inventory.establishedBlankCards) {
    assert.equal(personById(families.get(card.familyId), card.personId).portrait, '');
  }
});
