import { createFamilyPerson, createMarriage, createMarriedAwayBranch } from './family-record-builders.js';
import { HOUSE_GLYNMOR_FAMILY } from './house-glynmor-family.js';
import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';

export const BRYNFAEL_HOUSE = Object.freeze({
  id: 'house-brynfael', name: 'Haus Brynfael', motto: '', status: 'active',
  emblem: 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Brynfael/brynfael-emblem.png'
});
export const BRYNFAEL_APPEARANCE = Object.freeze({ hairColor: 'orange', eyeColor: 'blaugrau' });
export const GLYNMOR_HOUSE = HOUSE_GLYNMOR_FAMILY.houses.find(house => house.id === 'house-glynmor');

const GLYNMOR_MARRIAGE_REVISION = 5;
const MARRIAGE_ID = 'marriage-edric-brynfael-ffraid-glynmor';
const ffraid = HOUSE_GLYNMOR_FAMILY.persons.find(person => person.id === 'person-8615e1f2');
if (ffraid?.worldPersonId !== 'person--glynmor--person-8615e1f2' || ffraid.houseId !== GLYNMOR_HOUSE.id) {
  throw new Error('Ffraids Herkunft in der Glynmor-Akte prüfen.');
}

export const FFRAID_GLYNMOR = Object.freeze(createFamilyPerson({
  ...ffraid, name: 'Ffraid Glynmor', familyRole: 'married',
  extensions: { biographyModule: ffraid.extensions.biographyModule }
}));
export const EDRIC_BRYNFAEL = Object.freeze(createFamilyPerson({
  id: 'edric-brynfael', worldPersonId: 'person--gwynthor-stadtwache--edric-brynfael',
  name: 'Edric Brynfael', sex: 'male', birth: '1708', houseId: BRYNFAEL_HOUSE.id,
  title: 'Leutnant der Cochllamwyr', lineageRole: 'mainline',
  portrait: '/AleriaAlmanach/assets/gwynthor-stadtwache/portraits/edric-brynfael.png',
  notes: 'Edric teilt die Wachen für den Tordienst in Gwynthor ein und meldet besondere Vorkommnisse seinem Hauptmann.',
  extensions: { appearance: BRYNFAEL_APPEARANCE }
}));

export function brynfaelGlynmorMarriage(counterpartFamilyId) {
  return createMarriage(MARRIAGE_ID, EDRIC_BRYNFAEL.id, ffraid.id, {
    start: '1738',
    extensions: {
      crossFamilyRelationship: { linkId: MARRIAGE_ID, counterpartFamilyId },
      ...(counterpartFamilyId === 'glynmor' ? { chartAlignParentPairOverChildPersonId: 'eira-brynfael' } : {})
    }
  });
}

// Das generierte Glynmor-Inventar bleibt die Herkunftsquelle. Nur die Ehe und
// der Übergang zu Eiras fortgeführter Linie kommen in dieser Revision hinzu.
export function withBrynfaelMarriage(family) {
  if (family.document.id !== 'glynmor') throw new Error('Die Herkunftsakte von Ffraid ist Glynmor.');
  if (family.partnerships.some(pair => pair.id === MARRIAGE_ID)) return family;
  const origin = preserveSourceMetadataBoundaries(family);
  const targetFamilyId = 'haus-brynfael';
  const branch = createMarriedAwayBranch({
    id: 'married-away-ffraid-glynmor-brynfael', name: BRYNFAEL_HOUSE.name,
    parentPartnershipId: MARRIAGE_ID, houseId: BRYNFAEL_HOUSE.id,
    targetFamilyId, emblem: BRYNFAEL_HOUSE.emblem, crestFrame: 'iron',
    notes: 'Ffraid und Edric heirateten 1738. Ihre Tochter Eira wird im Stammbaum der Brynfael geführt.'
  });
  return {
    ...origin,
    houses: [...origin.houses, BRYNFAEL_HOUSE],
    persons: [...origin.persons, { ...EDRIC_BRYNFAEL, familyRole: 'married', lineageRole: 'branch' }],
    partnerships: [...origin.partnerships, brynfaelGlynmorMarriage(targetFamilyId)],
    cadetBranches: [...origin.cadetBranches, branch],
    extensions: {
      ...origin.extensions,
      sourceRevision: Math.max(origin.extensions.sourceRevision, GLYNMOR_MARRIAGE_REVISION),
      brynfaelMarriageInventory: 'assets/data/source-inventories/brynfael-20261228.json'
    }
  };
}
