import { createWorldPersonId } from '../domain/family-schema.js';
import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

const portraitRevision = 2;
const portraitInventory = 'gwynthor-handwerksfamilien-portraitserie-20261208';
const portraitInventoryKey = 'gwynthorHandwerksfamilienPortraitInventory';

export function withHandwerksfamilienPortraits(family, portraitPaths) {
  const entries = Object.entries(portraitPaths);
  if (!entries.length) return Object.freeze(family);
  const familyId = family.document.id;
  const peopleById = new Map(family.persons.map(person => [person.id, person]));
  const persons = Object.fromEntries(entries.map(([id, portrait]) => {
    if (peopleById.get(id)?.worldPersonId !== createWorldPersonId(familyId, id)) {
      throw new Error(`Abweichende Porträtidentität ${id} in ${familyId}.`);
    }
    return [id, { portrait }];
  }));
  const boundedFamily = preserveSourceMetadataBoundaries(family);
  const upgraded = withSourcePortraitFieldUpgrade(boundedFamily, {
    revision: portraitRevision,
    collections: { persons }
  }, {
    inventory: portraitInventory,
    marker: portraitInventoryKey
  });
  return Object.freeze({
    ...family,
    persons: upgraded.persons.map((person, index) => Object.hasOwn(persons, person.id) ? person : family.persons[index]),
    extensions: {
      ...upgraded.extensions,
      registryManagedExtensionFieldRevisions: {
        ...upgraded.extensions.registryManagedExtensionFieldRevisions,
        [portraitInventoryKey]: portraitRevision
      }
    }
  });
}
