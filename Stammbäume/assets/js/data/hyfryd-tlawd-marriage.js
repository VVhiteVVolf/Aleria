import { createFamilyPerson, createMarriage, createMarriedAwayBranch } from './family-record-builders.js';
import { HYFRYD_PREVIOUS_PORTRAITS, HYFRYD_REPLACED_PORTRAITS } from './house-hyfryd-portraits.js';
import { HYFRYD_EMBLEM, HYFRYD_FAMILY_ID, HYFRYD_HOUSE_ID, HYFRYD_PEOPLE } from './hyfryd-people.js';
import { preserveSourceEntityBoundaries, sourceManagedFields } from './source-family-field-upgrade.js';

const { emyr, modlen } = HYFRYD_PEOPLE;
const TLAWD_FAMILY_ID = 'haus-tlawd';

export function createEmyrModlenMarriage(counterpartFamilyId) {
  const id = 'marriage-emyr-hyfryd-modlen-tlawd';
  return createMarriage(id, emyr.id, modlen.id, {
    start: '1697',
    extensions: {
      crossFamilyRelationship: { linkId: id, counterpartFamilyId },
      ...(counterpartFamilyId === TLAWD_FAMILY_ID
        ? { chartAlignChildGroupBelowParentPair: true }
        : {})
    }
  });
}

export function withHyfrydTlawdMarriage(source) {
  const family = preserveSourceEntityBoundaries(source);
  const nativeModlen = family.persons.find(person => person.id === modlen.id);
  if (nativeModlen?.worldPersonId !== modlen.worldPersonId || nativeModlen.birth !== modlen.birth
    || nativeModlen.portrait !== modlen.portrait) {
    throw new Error('Die Quellenidentität von Modlen Tlawd weicht von der Hyfryd-Verbindung ab.');
  }
  const marriage = createEmyrModlenMarriage(HYFRYD_FAMILY_ID);
  const revision = 4;
  const portraitRevision = 6;
  const emyrSourceFields = sourceManagedFields({
    registryManagedSourceRevision: 3,
    registryManagedFieldPreviousValues: {
      notes: ['Iorwerths jüngerer Bruder. Er ist mit Modlen Tlawd verheiratet und Vater von Gwenan, Rhidian und Elin. Er begleitet die Mandanten zu Anhörungen und vertritt sie vor dem Gericht. Bei der Vorbereitung geht er ihre Schilderung mit ihnen durch, damit sie auch auf Nachfragen antworten können.'],
      portrait: ['', HYFRYD_PREVIOUS_PORTRAITS[emyr.id], HYFRYD_REPLACED_PORTRAITS[emyr.id]]
    }
  }, ['notes'], revision);
  return {
    ...family,
    persons: [...family.persons, createFamilyPerson({
      ...emyr,
      notes: emyr.description,
      houseId: HYFRYD_HOUSE_ID,
      familyRole: 'married',
      extensions: sourceManagedFields(emyrSourceFields, ['portrait'], portraitRevision)
    })],
    partnerships: [...family.partnerships, marriage],
    houses: [...family.houses, { id: HYFRYD_HOUSE_ID, name: 'Familie Hyfryd', emblem: HYFRYD_EMBLEM, status: 'active' }],
    cadetBranches: [...family.cadetBranches, createMarriedAwayBranch({
      id: 'married-away-modlen-tlawd-hyfryd',
      name: 'Familie Hyfryd',
      parentPartnershipId: marriage.id,
      houseId: HYFRYD_HOUSE_ID,
      targetFamilyId: HYFRYD_FAMILY_ID,
      emblem: HYFRYD_EMBLEM,
      crestFrame: 'iron',
      notes: 'Modlen heiratete 1697 Emyr Hyfryd. Gwenan, Rhidian, Elin und Morfudd werden in der Hyfryd-Akte fortgeführt.',
      extensions: sourceManagedFields({
        chartAlignBelowPartnership: true,
        registryManagedSourceRevision: 3,
        registryManagedFieldPreviousValues: {
          notes: ['Modlen heiratete 1697 Emyr Hyfryd. Gwenan, Rhidian und Elin werden in der Hyfryd-Akte fortgeführt.']
        }
      }, ['notes'], revision)
    })],
    extensions: {
      ...family.extensions,
      sourceRevision: portraitRevision,
      registryManagedEntitySourceRevision: source.extensions.sourceRevision,
      sourceNote: `${family.extensions.sourceNote} Autorenentscheidung: Modlen Tlawd heiratet 1697 Emyr Hyfryd und behält ihre belegte Identität sowie ihr Porträt. Ihre Nachkommen stehen ausschließlich bei Hyfryd.`
    }
  };
}
