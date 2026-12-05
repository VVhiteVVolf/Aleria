import assert from 'node:assert/strict';
import test from 'node:test';
import { buildNorthernFarmHouseContent } from '../../shared/gwynthor-northern-farms/northern-farm-house-content.mjs';
import { NORTHERN_FARMS } from '../../shared/gwynthor-northern-farms/northern-farms.mjs';
import { getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { normalizeFamily } from '../assets/js/domain/family-schema.js';
import { mergePublishedRegistryRecords } from '../assets/js/modules/family-registry/published-registry-merge.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';

const barony = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft'];

test('northern farm sources and house pages agree on Gwynthor as the parent of each distinct seat', () => {
  for (const farm of NORTHERN_FARMS) {
    const record = getRegisteredFamily(farm.familyId);
    const content = buildNorthernFarmHouseContent(farm.slug);
    assert.deepEqual(record.folderPath, [...barony, 'Gwynthor', farm.seat]);
    assert.deepEqual(content.hierarchy.slice(4, 6).map(place => place.name), ['Gwynthor', farm.seat]);
    assert.equal(record.houseProfile.seat, farm.seat);
    assert.equal(record.houseProfile.liegeHouseName, farm.liegeName);
  }
});

test('the previous farm placements migrate without replacing local family content', () => {
  for (const farm of NORTHERN_FARMS) {
    const record = getRegisteredFamily(farm.familyId);
    const old = structuredClone(record.family);
    old.extensions.sourceRevision = 1;
    delete old.document.houseProfile.folderPath;
    old.persons[0].notes = 'Ergänzung aus einem lokalen Entwurf';
    const upgraded = resolveRegisteredFamilyUpgrade(record.family, old);
    assert.deepEqual(upgraded.document.houseProfile.folderPath, record.folderPath);
    assert.equal(upgraded.document.houseProfile.seat, farm.seat);
    assert.equal(upgraded.persons[0].notes, old.persons[0].notes);
    assert.deepEqual(upgraded.partnerships, normalizeFamily(old).partnerships);

    const merged = mergePublishedRegistryRecords([record], [{
      familyId: farm.familyId,
      sourceRevision: 1,
      folderPath: [...barony, farm.seat]
    }]);
    assert.equal(merged.length, 1);
    assert.deepEqual(merged[0].folderPath, record.folderPath);
  }
});
