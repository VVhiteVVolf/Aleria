import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

const portraitRevision = 6;
const portraitInventoryKey = 'falchdynPortraitInventory';
const portraitDirectory = 'assets/images/portraits/haus-falchdyn';
const portraitPeople = new Map([
  ['eirlys-spouse-falchdyn', 'family-tree'], ['mabli-spouse-falchdyn', 'family-tree'],
  ['seren-spouse-falchdyn', 'family-tree'], ['madoc-falchdyn', 'haus-falchdyn'],
  ['angharad-falchdyn', 'haus-falchdyn'], ['efa-falchdyn', 'haus-falchdyn'],
  ['nest-falchdyn', 'haus-falchdyn'], ['tegid-falchdyn', 'haus-falchdyn'],
  ['eluned-falchdyn', 'haus-falchdyn'], ['seren-falchdyn', 'haus-falchdyn'],
  ['aled-falchdyn', 'haus-falchdyn'], ['maredudd-falchdyn', 'haus-falchdyn'],
  ['ffion-falchdyn', 'haus-falchdyn'], ['idris-falchdyn', 'haus-falchdyn']
]);

export function withFalchdynPortraits(family) {
  const peopleById = new Map(family.persons.map(person => [person.id, person]));
  const portraits = Object.fromEntries([...portraitPeople].map(([id, identityScope]) => {
    if (peopleById.get(id)?.worldPersonId !== `person--${identityScope}--${id}`) {
      throw new Error(`Abweichende Falchdyn-Porträtidentität ${id}.`);
    }
    return [id, { portrait: `${portraitDirectory}/${id}-v1.webp` }];
  }));
  const boundedFamily = preserveSourceMetadataBoundaries(family);
  const upgraded = withSourcePortraitFieldUpgrade(boundedFamily, { revision: portraitRevision, collections: { persons: portraits } }, {
    inventory: 'falchdyn-family-portraits-20261202',
    marker: portraitInventoryKey
  });
  // Keep the shared Maerllys relationship and its two person records identical.
  return Object.freeze({
    ...family,
    persons: upgraded.persons.map((person, index) => portraitPeople.has(person.id) ? person : family.persons[index]),
    extensions: {
      ...upgraded.extensions,
      registryManagedExtensionFieldRevisions: {
        ...upgraded.extensions.registryManagedExtensionFieldRevisions, [portraitInventoryKey]: portraitRevision
      }
    }
  });
}
