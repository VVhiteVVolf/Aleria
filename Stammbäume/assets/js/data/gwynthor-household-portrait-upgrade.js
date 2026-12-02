import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

const portraitInventoryKey = 'gwynthorHouseholdPortraitInventory';
const remembrance = '../Anzeigetafeln/assets/images/notices/castell-ysgellfor/gedenken';
const breweryPortraitInventory = 'bragwen-eiddfer-portraits-20261202';
const batches = {
  'haus-llythfor': {
    revision: 9,
    members: ['gwyddno-llythfor', 'gwenddydd-spouse-llythfor', 'edern-llythfor',
      'efrddyl-spouse-llythfor', 'lliwen-llythfor', 'gwrhyr-llythfor']
  },
  'haus-dolweth': {
    revision: 3,
    members: ['aled-dolweth', 'sioned-spouse-dolweth', 'lleian-dolweth', 'peredur-dolweth',
      'arwel-dolweth', 'meirwen-spouse-dolweth', 'cynan-dolweth', 'lowri-dolweth', 'gwion-dolweth', 'elin-dolweth'],
    familyTreeIds: ['sioned-spouse-dolweth', 'meirwen-spouse-dolweth'],
    retainedPortraits: { 'lleian-dolweth': `${remembrance}/lleian-dolweth-v2.webp` }
  },
  'haus-brynial': {
    revision: 3,
    members: ['rhydderch-brynial', 'gwenith-spouse-brynial', 'ianto-brynial', 'anwen-brynial',
      'blethyn-brynial', 'gwenora-spouse-brynial', 'emrys-brynial', 'sian-brynial', 'talwyn-brynial', 'nesta-brynial'],
    familyTreeIds: ['gwenith-spouse-brynial', 'gwenora-spouse-brynial'],
    retainedPortraits: { 'gwenith-spouse-brynial': `${remembrance}/gwenith-v2.webp` }
  },
  'haus-bragwen': {
    revision: 3,
    inventory: breweryPortraitInventory,
    members: ['owain-bragwen', 'eleri-spouse-bragwen', 'iestyn-bragwen', 'rhiain-eiddfer',
      'catrin-bragwen', 'nerys-bragwen', 'hywel-bragwen', 'gwenfara-spouse-bragwen',
      'aneurin-bragwen', 'ceryn-bragwen', 'meurig-bragwen', 'edwen-bragwen', 'rhunor-bragwen', 'eilwen-bragwen'],
    familyTreeIds: ['eleri-spouse-bragwen', 'gwenfara-spouse-bragwen'],
    counterpartFamilies: { 'rhiain-eiddfer': 'haus-eiddfer' },
    retainedPortraits: { 'catrin-bragwen': `${remembrance}/catrin-bragwen-v2.webp` }
  },
  'haus-eiddfer': {
    revision: 3,
    inventory: breweryPortraitInventory,
    members: ['cadell-eiddfer', 'ffion-spouse-eiddfer', 'rhiain-eiddfer', 'iestyn-bragwen',
      'tegid-eiddfer', 'gwyndor-eiddfer', 'elenna-spouse-eiddfer', 'mabon-eiddfer',
      'gwennor-eiddfer', 'cadwyn-eiddfer', 'luned-eiddfer', 'morwen-eiddfer'],
    familyTreeIds: ['ffion-spouse-eiddfer', 'elenna-spouse-eiddfer'],
    counterpartFamilies: { 'iestyn-bragwen': 'haus-bragwen' },
    retainedPortraits: { 'morwen-eiddfer': `${remembrance}/morwen-eiddfer-v2.webp` }
  }
};

export function withGwynthorHouseholdPortraits(family) {
  const familyId = family.document.id;
  const {
    revision, members, familyTreeIds = [], counterpartFamilies = {}, retainedPortraits = {},
    inventory = 'llythfor-dolweth-brynial-portraits-20261202'
  } = batches[familyId];
  const peopleById = new Map(family.persons.map(person => [person.id, person]));
  const portraits = Object.fromEntries(members.map(id => {
    const nativeFamily = counterpartFamilies[id] || familyId;
    const identityScope = familyTreeIds.includes(id) ? 'family-tree' : nativeFamily;
    if (peopleById.get(id)?.worldPersonId !== `person--${identityScope}--${id}`) {
      throw new Error(`Abweichende Porträtidentität ${id} in ${familyId}.`);
    }
    return [id, { portrait: retainedPortraits[id] || `assets/images/portraits/${nativeFamily}/${id}-v1.webp` }];
  }));
  const boundedFamily = preserveSourceMetadataBoundaries(family);
  const upgraded = withSourcePortraitFieldUpgrade(boundedFamily, { revision, collections: { persons: portraits } }, {
    inventory,
    marker: portraitInventoryKey
  });
  // The portrait revision does not reopen other people or relationship records.
  return Object.freeze({
    ...family,
    persons: upgraded.persons.map((person, index) => Object.hasOwn(portraits, person.id) ? person : family.persons[index]),
    extensions: {
      ...upgraded.extensions,
      registryManagedExtensionFieldRevisions: {
        ...upgraded.extensions.registryManagedExtensionFieldRevisions, [portraitInventoryKey]: revision
      }
    }
  });
}
