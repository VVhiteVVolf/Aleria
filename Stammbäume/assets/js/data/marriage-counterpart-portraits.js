import { preserveSourceMetadataBoundaries, replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

const inventory = 'assets/data/source-inventories/marriage-portraits-20261201.json';
const directory = 'assets/images/portraits';

// Je Korrektur sind dieselbe Weltperson und dieselbe Ehe in beiden Akten belegt.
const reviews = {
  'haus-aelmor': { revision: 6, persons: [
    ['bryn-braglas', 'person--haus-braglas--bryn-braglas', 'haus-braglas/bryn-braglas-v1.webp']
  ] },
  'haus-blach': { revision: 4, persons: [
    ['meiriona-morforwyn', 'person--haus-morforwyn--meiriona-morforwyn', 'haus-morforwyn/meiriona-morforwyn.png']
  ] },
  'haus-braglas': { revision: 6, persons: [
    ['anwen-aelmor', 'person--haus-aelmor--anwen-aelmor', 'haus-aelmor/anwen-aelmor-v1.webp']
  ] },
  'haus-estmere': { revision: 6, persons: [
    ['person-1334198a', 'person--haus-estmere--aethelbeth-estmere', 'haus-pysgod/aethelbeth-estmere.jpg']
  ] },
  'haus-feuerherz': { revision: 9, persons: [
    ['nvjar-goldglanz', 'person--haus-goldglanz--nvjar-goldglanz', 'haus-goldglanz/nvjar-goldglanz.png']
  ] },
  'haus-morthwyll': { revision: 6, persons: [
    ['ursula-skogg', 'person--haus-skogg--ursula-skogg', 'haus-skogg/ursula-skogg.png']
  ] },
  'haus-neidr': { revision: 12, persons: [
    ['iowaneth-pyrth', 'person--haus-pyrth--iowaneth-pyrth', 'haus-pyrth/iowaneth-pyrth.png']
  ] },
  'haus-pendrag': { revision: 9, persons: [
    ['annegrit-vaeren', 'person--haus-vaeren--annegrit-vaeren', 'haus-vaeren/annegrit-vaeren.png']
  ] },
  'haus-pendrwn': { revision: 7, persons: [
    ['caradog-draenmelyn', 'person--haus-draenmelyn--caradog-draenmelyn', 'haus-draenmelyn/caradog-draenmelyn-v1.webp'],
    ['eirwen-swyll', 'person--haus-swyll--eirwen-swyll', 'haus-swyll/eirwen-swyll-v1.webp'],
    ['gwenith-pendrwn', 'person--haus-pendrwn--gwenith-pendrwn', 'haus-pendrwn/gwenith-pendrwn.png'],
    ['meilyr-pendrwn', 'person--haus-pendrwn--meilyr-pendrwn', 'haus-pendrwn/meilyr-pendrwn.png']
  ] },
  'haus-skogg': { revision: 6, persons: [
    ['freydis-freiwinter', 'person--haus-freiwinter--freydis-freiwinter', 'haus-freiwinter/freydis-freiwinter.png']
  ] },
  'haus-ui-talamh': { revision: 3, persons: [
    ['daithin-cumhail', 'person--haus-cumhail--daithin-cumhail', 'haus-mac-ard-cumhaill/daithin-cumhail.jpg']
  ] },
  'haus-varangr': { revision: 13, persons: [
    ['siglif-skogg', 'person--haus-skogg--siglif-skogg', 'haus-skogg/siglif-skogg.png']
  ] },
  'haus-wylan': { revision: 13, persons: [
    ['tyreke-wylan', 'person--haus-wylan--tyreke-wylan', 'haus-tir-addawol/tyreke-wylan.jpg']
  ] }
};

export function withMarriageCounterpartPortraits(family) {
  const review = reviews[family.document.id];
  if (!review) return family;

  const byId = new Map(review.persons.map(([id, worldPersonId, file]) => [id, { worldPersonId, portrait: `${directory}/${file}` }]));
  const persons = family.persons.map(person => {
    const correction = byId.get(person.id);
    if (!correction || person.worldPersonId !== correction.worldPersonId) return person;
    if (person.portrait && person.portrait !== correction.portrait) return person;
    if (person.extensions?.registryManagedFieldRevisions?.portrait >= review.revision) return person;
    return replaceSourceManagedFieldValues(person, { portrait: correction.portrait }, review.revision, { portrait: [''] });
  });
  if (persons.every((person, index) => person === family.persons[index])) return family;

  const { extensions } = preserveSourceMetadataBoundaries(family);
  const previousRevision = Number(extensions.sourceRevision) || 0;
  return {
    ...family, persons,
    extensions: {
      ...extensions,
      registryManagedEntitySourceRevision: extensions.registryManagedEntitySourceRevision ?? previousRevision,
      sourceRevision: Math.max(previousRevision, review.revision),
      marriagePortraitInventory: inventory
    }
  };
}
