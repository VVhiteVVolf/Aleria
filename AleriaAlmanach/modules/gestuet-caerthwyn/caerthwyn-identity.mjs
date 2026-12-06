import { HOUSE_CAERTHWYN_FAMILY } from '../../../Stammbäume/assets/js/data/house-caerthwyn-family.js';

const familyById = new Map(HOUSE_CAERTHWYN_FAMILY.persons.map(person => [person.id, person]));

export function caerthwynFamilyPerson(person) {
  if (!person.familyPersonId) return undefined;
  const member = familyById.get(person.familyPersonId);
  if (!member?.worldPersonId) throw new Error(`Caerthwyn family person missing: ${person.familyPersonId}`);
  return member;
}

export function caerthwynActorId(person) {
  return caerthwynFamilyPerson(person)?.worldPersonId ?? `caerthwyn-${person.id}`;
}
