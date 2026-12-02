import assert from 'node:assert/strict';
import test from 'node:test';
import { FAMILY_REGISTRY } from '../../Stammbäume/assets/js/data/families.registry.js';
import { protectedAlbicFamilies, reviewHash } from './support/albic-review-baseline.mjs';
import { projectReviewedLaterFamilySource } from './support/reviewed-later-family-source-projection.mjs';
import review from './support/albic-later-family-review-20261202.json' with { type: 'json' };

const source = id => FAMILY_REGISTRY.find(record => record.id === id);
const copy = id => structuredClone(source(id));

test('geprüfte Gegenporträts und Hausdarstellungen passen vollständig zum veröffentlichten Vorbestand', () => {
  for (const { familyId, proof } of review.reviews) {
    const record = source(familyId);
    const before = reviewHash(record);
    assert.equal(before, proof.expectedCurrentSha256, familyId);
    assert.equal(reviewHash(projectReviewedLaterFamilySource(record)), proof.expectedHistoricalSha256, familyId);
    assert.equal(reviewHash(record), before, familyId);
  }
});

test('Fremdänderungen an Identität, Beziehungen oder ungeprüften Bildzuordnungen bleiben unzulässig', () => {
  for (const [familyId, edit] of [
    ['haus-estmere', record => { record.family.persons.find(person => person.id === 'person-1334198a').worldPersonId = 'unreviewed-person'; }],
    ['haus-estmere', record => { record.family.persons.find(person => person.id === 'person-1334198a').portrait = 'unreviewed.png'; }],
    ['haus-pendrwn', record => { record.family.persons[0].portrait = 'unreviewed.png'; }],
    ['haus-aelmor', record => { record.family.parentages.pop(); }],
    ['haus-eneiniog', record => { record.houseProfile.liegeHouseName = 'Unreviewed liege'; }],
    ['haus-valerus', record => { record.family.extensions.registryManagedHouseProfileFieldRevisions.rankId = 99; }],
  ]) {
    const record = copy(familyId);
    edit(record);
    assert.throws(() => protectedAlbicFamilies([record]), new RegExp(familyId, 'u'));
  }
});
