import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

const revision = 3;
const marker = 'aurddenBankPortraitInventory';
const inventory = '../AleriaAlmanach/docs/art/gwynthor-bank-family-portraits-20261202/generation.json';
const portraits = Object.freeze(Object.fromEntries(
  ['oeneth-aurdden', 'pereth-aurdden', 'ellric-aurdden', 'neddan-aurdden'].map(id => [
    id, { portrait: `assets/images/portraits/haus-aurdden/${id}-v1.webp` }
  ])
));

export function withAurddenBankPortraits(family) {
  const peopleById = new Map(family.persons.map(person => [person.id, person]));
  for (const id of Object.keys(portraits)) {
    const person = peopleById.get(id);
    if (person?.worldPersonId !== `person--haus-aurdden--${id}`
      || person.familyRole !== 'core' || person.extensions.aurddenBranch !== 'bank') {
      throw new Error(`Abweichende Aurdden-Porträtidentität: ${id}.`);
    }
  }
  const bounded = preserveSourceMetadataBoundaries(family);
  const upgraded = withSourcePortraitFieldUpgrade(bounded, { revision, collections: { persons: portraits } }, { inventory, marker });
  if (upgraded === bounded) return family;
  return Object.freeze({
    ...family,
    persons: upgraded.persons.map(person => {
      if (!Object.hasOwn(portraits, person.id)) return peopleById.get(person.id);
      const extensions = person.extensions;
      return {
        ...person,
        extensions: {
          ...extensions,
          portraitIntentionallyAbsent: false,
          registryManagedExtensionFields: [...new Set([...(extensions.registryManagedExtensionFields || []), 'portraitIntentionallyAbsent'])],
          registryManagedExtensionFieldRevisions: {
            ...extensions.registryManagedExtensionFieldRevisions, portraitIntentionallyAbsent: revision
          }
        }
      };
    }),
    extensions: {
      ...upgraded.extensions,
      registryManagedExtensionFieldRevisions: {
        ...upgraded.extensions.registryManagedExtensionFieldRevisions, [marker]: revision
      }
    }
  });
}
