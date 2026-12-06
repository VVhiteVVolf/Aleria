import { createMarriage } from './family-record-builders.js';

export const MELYN_FAMILY_ID = 'haus-melyn';
export const MELYN_HOUSE_ID = 'house-melyn';
export const MELYN_EMBLEM = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/melyn.png';

export function createTegidAnestMarriage(tegidId, anestId, counterpartFamilyId, extensions = {}) {
  const id = 'marriage-tegid-hyfryd-anest-melyn';
  return createMarriage(id, tegidId, anestId, {
    start: '1723',
    extensions: {
      ...extensions,
      crossFamilyRelationship: { linkId: id, counterpartFamilyId }
    }
  });
}
