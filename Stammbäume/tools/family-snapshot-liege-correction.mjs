import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

// A public biography can be older than the local family record. Carry over only
// the liege fields and require an exact match to the reviewed public default.
export function correctSnapshotLiege(previous, profile, { familyId, previousBiography }) {
  assert(previous && previous.familyId === familyId && previous.family.document.id === familyId,
    'Bestehender Snapshot der geprüften Familie erforderlich.');
  const { liegeHouseId, liegeHouseName } = profile;
  assert(liegeHouseId && liegeHouseName, 'Lehnsherr muss vollständig belegt sein.');
  const family = structuredClone(previous.family);
  const old = family.document.houseProfile;
  assert((!old.liegeHouseId || old.liegeHouseId === liegeHouseId)
    && (!old.liegeHouseName || old.liegeHouseName === liegeHouseName), 'Abweichender Lehnsherr im gespeicherten Profil.');
  const next = structuredClone(previousBiography);
  const rows = next?.stats?.filter(([label]) => label === 'Lehnsherr');
  assert.equal(rows?.length, 1, 'Eindeutige Lehnsherrzeile in der geprüften Hausbio erforderlich.');
  rows[0][1] = liegeHouseName;
  const biography = family.extensions.houseBiographyModule;
  assert(isDeepStrictEqual(biography, previousBiography) || isDeepStrictEqual(biography, next),
    'Gespeicherte Hausbio weicht vom geprüften Standard ab.');
  Object.assign(old, { liegeHouseId, liegeHouseName });
  family.extensions.houseBiographyModule = next;
  return family;
}
