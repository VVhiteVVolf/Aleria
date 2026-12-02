import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

const portraitRevision = 4;
const portraitDirectory = 'assets/images/portraits/haus-glynmor';
const portraitPersonIds = [
  'glynmor-gruender', 'person-e9652261', 'person-3ccbd57f', 'person-62ba96a8',
  'person-587736d0', 'person-a8c037f7', 'person-0b1973c0', 'person-6acfc5a4',
  'person-317d5918', 'person-fd713153', 'person-0040586f', 'person-9176e0d0',
  'person-0289ab3e', 'person-e2cc718f'
];

export function withGlynmorPortraits(family) {
  const peopleById = new Map(family.persons.map(person => [person.id, person]));
  const portraits = Object.fromEntries(portraitPersonIds.map(id => {
    const person = peopleById.get(id);
    if (person?.worldPersonId !== `person--glynmor--${id}` || person.familyRole !== 'core') {
      throw new Error(`Abweichende Glynmor-Porträtidentität ${id}.`);
    }
    return [id, { portrait: `${portraitDirectory}/${id}-v1.webp` }];
  }));
  const boundedFamily = preserveSourceMetadataBoundaries(family);
  return withSourcePortraitFieldUpgrade(boundedFamily, { revision: portraitRevision, collections: { persons: portraits } }, {
    inventory: 'glynmor-family-portraits-20261202',
    marker: 'glynmorPortraitInventory'
  });
}
