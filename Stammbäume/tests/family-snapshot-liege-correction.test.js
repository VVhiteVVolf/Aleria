import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { correctSnapshotLiege } from '../tools/family-snapshot-liege-correction.mjs';
import { publishFamilySnapshots } from '../tools/publish-family-snapshots.mjs';

const familyId = 'haus-marchwern';
const previousBiography = JSON.parse(readFileSync(new URL(
  './fixtures/house-biography/marchwern-household-v2.json', import.meta.url
), 'utf8'));
const reviewedLiegeCorrection = { familyId, previousBiography };
const target = { liegeHouseId: 'haus-wyrm', liegeHouseName: 'Haus Wyrm', seat: 'Anderer Ort' };
const previous = {
  familyId, family: {
    document: { id: familyId, houseProfile: { liegeHouseId: '', liegeHouseName: '', seat: 'Marchwern-Gestüt' } },
    extensions: { houseBiographyModule: structuredClone(previousBiography), sourceRevision: 2 },
    persons: [{ id: 'existing', notes: 'Eigene Notiz' }]
  }
};

test('correct only reviewed liege fields, preserving all other public data and the earlier snapshot', () => {
  const before = structuredClone(previous);
  const updated = correctSnapshotLiege(previous, target, reviewedLiegeCorrection);
  const expected = structuredClone(previous.family);
  Object.assign(expected.document.houseProfile, { liegeHouseId: 'haus-wyrm', liegeHouseName: 'Haus Wyrm' });
  expected.extensions.houseBiographyModule.stats.find(([label]) => label === 'Lehnsherr')[1] = 'Haus Wyrm';
  assert.deepEqual(updated, expected);
  assert.deepEqual(previous, before);
  assert.deepEqual(correctSnapshotLiege({ familyId, family: updated }, target, reviewedLiegeCorrection), updated);
});

test('missing, edited or removed biographies and conflicting profiles cannot be overwritten', () => {
  const correct = value => correctSnapshotLiege(value, target, reviewedLiegeCorrection);
  assert.throws(() => correct(null), /Bestehender Snapshot/);
  const edited = structuredClone(previous);
  edited.family.extensions.houseBiographyModule.house.biographyText = 'Eigene Chronik';
  assert.throws(() => correct(edited), /Hausbio weicht/);
  edited.family.extensions.houseBiographyModule = null;
  assert.throws(() => correct(edited), /Hausbio weicht/);
  const local = structuredClone(previous);
  local.family.document.houseProfile.liegeHouseId = 'haus-local';
  assert.throws(() => correct(local), /Abweichender Lehnsherr/);
});

test('a reviewed liege correction requires explicit profile-only mode for exactly one family', async () => {
  await assert.rejects(publishFamilySnapshots([familyId], { reviewedLiegeCorrection }), /houseProfilesOnly/);
  const options = { houseProfilesOnly: true, reviewedLiegeCorrection };
  await assert.rejects(publishFamilySnapshots([familyId, 'haus-wyrm'], options), /geprüfte Familie/);
  await assert.rejects(publishFamilySnapshots(['haus-wyrm'], options), /geprüfte Familie/);
});
