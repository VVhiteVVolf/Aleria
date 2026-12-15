import { CENYR_TERRITORY_COMMONER_FAMILIES } from './cenyr-territory-commoner-families.js';
import { branwyddHouse } from './branwydd-gwyllach-marriages.js';
import { HOUSE_BRANWYDD_PORTRAITS } from './house-branwydd-portraits.js';
import { addPersonBiography } from './family-chronicle-biography.js';
import { createMarriedAwayBranch } from './family-record-builders.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

const LLYSFAEN_MARRIAGE_REVISION = 10;

// Jahrgänge, Identitäten und Kinder stammen aus den vorhandenen Llysfaener Ehen.
function marriageInLlysfaen(familyId, husbandId, givenName, title, notes) {
  const family = CENYR_TERRITORY_COMMONER_FAMILIES.find(item => item.document.id === familyId);
  const house = family.houses.find(item => item.id === family.lineage.houseId);
  const husband = family.persons.find(item => item.id === husbandId);
  const marriage = family.partnerships.find(item => item.id === `marriage-${husbandId}`);
  const slot = family.persons.find(item => item.id === `partner-${husbandId}`);
  if (!marriage?.participantIds.includes(slot?.id) || slot.name !== 'Unbekannte Partnerin' || slot.houseId) {
    throw new Error(`Ehe in ${familyId} erneut mit der Brânwydd-Akte abgleichen: ${husbandId}`);
  }
  const wife = addPersonBiography({
    ...slot, name: `${givenName} Brânwydd`, title, notes, familyRole: 'core', houseId: branwyddHouse.id,
    portrait: HOUSE_BRANWYDD_PORTRAITS[slot.id], extensions: {}
  });
  const branch = createMarriedAwayBranch({
    id: `married-away-${givenName.toLowerCase()}-branwydd`,
    parentPartnershipId: marriage.id, houseId: house.id, name: house.name,
    targetFamilyId: familyId, emblem: house.emblem, crestFrame: family.lineage.crestFrame,
    notes: `${wife.name} heiratete ${marriage.start} ${husband.name} in Llysfaen.`,
    extensions: { chartAlignBelowPartnership: true }
  });
  return {
    house, wife, branch,
    husband: { ...husband, familyRole: 'married', extensions: { biographyModule: husband.extensions.biographyModule } },
    marriage: { ...marriage, extensions: { crossFamilyRelationship: { linkId: marriage.id, counterpartFamilyId: familyId } } }
  };
}

export const tangwen = marriageInLlysfaen('haus-talfryn', 'elisedd-talfryn', 'Tangwen', 'Kräutergärtnerin',
  'Iorath und Mablen gaben ihrer jüngsten Tochter Ableger der Rosen aus dem Hof der Barbierstube mit. Seit ihrer Heirat mit Elisedd Talfryn zieht Tangwen sie in Llysfaen. Die erste Blüte des Sommers presst sie jedes Jahr in einen Brief an ihren Vater.');
export const gwenfron = marriageInLlysfaen('haus-jernigan', 'ilar-jernigan', 'Gwenfron', 'Sattelnäherin',
  'Gwenfron lernte bei ihrem Vater Cynog die Fuhrleute von Gwynthor kennen. Heute näht sie in Llysfaen die Sitzflächen der Sättel, während ihr Mann Ilar Jernigan die Riemen prüft. Von ihren vier Kindern erkennt nur Gwyneth ihre Nähte auf den ersten Blick.');
export const mairwen = marriageInLlysfaen('haus-jernigan', 'owrell-jernigan', 'Mairwen', 'Pferdepflegerin',
  'Merfyns Tochter Mairwen heiratete Owrell Jernigan. In Llysfaen gewöhnt sie die jungen Arbeitspferde an die Stimmen ihrer künftigen Fuhrleute. Ihren Kindern Elwran und Mairwyn hat sie das Pfeifen beigebracht, mit dem sie die Tiere von der Weide ruft.');

export const llysfaenMarriages = Object.freeze([tangwen, gwenfron, mairwen]);

function identifyWife(slot, wife) {
  const { name, title, notes, portrait, houseId } = wife;
  const updated = replaceSourceManagedFieldValues(slot, { name, title, notes, portrait, houseId }, LLYSFAEN_MARRIAGE_REVISION);
  const { portraitIntentionallyAbsent, ...extensions } = updated.extensions;
  return {
    ...updated,
    extensions: {
      ...extensions, biographyModule: wife.extensions.biographyModule,
      registryManagedExtensionFields: ['portraitIntentionallyAbsent'],
      registryManagedExtensionFieldRevisions: { portraitIntentionallyAbsent: LLYSFAEN_MARRIAGE_REVISION }
    }
  };
}

// Die Zielakte behält ihre Paarachsen, Personenkennungen und Elternverbindungen.
export function withBranwyddWives(family) {
  const matches = llysfaenMarriages.filter(entry => entry.branch.targetFamilyId === family.document.id);
  if (!matches.length) return family;
  return {
    ...family,
    houses: [...family.houses, branwyddHouse],
    persons: family.persons.map(person => {
      const match = matches.find(entry => entry.wife.id === person.id);
      return match ? identifyWife(person, match.wife) : person;
    }),
    partnerships: family.partnerships.map(marriage => {
      if (!matches.some(entry => entry.marriage.id === marriage.id)) return marriage;
      return {
        ...marriage,
        extensions: {
          ...marriage.extensions,
          crossFamilyRelationship: { linkId: marriage.id, counterpartFamilyId: 'haus-branwydd' },
          registryManagedExtensionFields: ['crossFamilyRelationship'],
          registryManagedExtensionFieldRevisions: { crossFamilyRelationship: LLYSFAEN_MARRIAGE_REVISION }
        }
      };
    }),
    extensions: { ...family.extensions, sourceRevision: LLYSFAEN_MARRIAGE_REVISION }
  };
}
