import { CENYR_PLAY_ARCHIVE_TAB } from './location-scene-modules.mjs';

const regionArt = '../Stammbäume/assets/images/regions';
const coastArt = `${regionArt}/Cenyr/Celtigerns Wacht/Gwendolyns Ufer`;
const crownArt = `${regionArt}/Cenyr/Vortigerns Ruh`;

const cenyr = ['Cenyr'];
const celtigernsWacht = [...cenyr, 'Celtigerns Wacht'];
const vortigernsRuh = [...cenyr, 'Vortigerns Ruh'];
const gwendolynsUfer = [...celtigernsWacht, 'Gwendolyns Ufer'];
export const ARTUS_STREBEN_PATH = Object.freeze([...celtigernsWacht, 'Artus Streben']);
const rhonwensTraenen = [...celtigernsWacht, 'Rhonwens Tränen'];
const tanwensFlamme = [...vortigernsRuh, 'Tanwens Flamme'];
export const UTHERS_AUFSTIEG_PATH = Object.freeze([...vortigernsRuh, 'Uthers Aufstieg']);

const territories = [
  { path: cenyr, icon: `${regionArt}/koenigreich-cenyr.png` },
  { path: celtigernsWacht, icon: `${regionArt}/celtigerns-wacht.png` },
  { path: gwendolynsUfer, icon: `${regionArt}/gwendolyns-ufer.png` },
  { path: ARTUS_STREBEN_PATH, icon: `${regionArt}/artus-streben.png` },
  { path: rhonwensTraenen, icon: `${regionArt}/rhonwens-traenen.png` },
  { path: vortigernsRuh, icon: `${regionArt}/vortigerns-ruh.png` },
  { path: tanwensFlamme, icon: `${crownArt}/Tanwens Flamme.png` },
  { path: UTHERS_AUFSTIEG_PATH, icon: `${crownArt}/Uthers Aufstieg.png` }
];

const panorama = (place, version) => `./assets/cenyr-play-regions/${place}/scenes/aussenansicht-v${version}.webp`;
const capitals = [
  {
    id: 'abergwint', name: 'Abergwint', territory: gwendolynsUfer,
    placeCrest: `${regionArt}/abergwint.png`,
    previewImage: panorama('castell-gwyvern', 2),
    description: 'Hafenstadt und Sitz des Hauses Gwyvern.'
  },
  {
    id: 'rhosmere', name: 'Rhosmere', territory: ARTUS_STREBEN_PATH,
    placeCrest: `${regionArt}/rhosmere.png`,
    previewImage: panorama('castell-gwefrydd', 2),
    description: 'Hafenstadt und Sitz des Hauses Gwefrydd.'
  },
  {
    id: 'castellbryn', name: 'Castellbryn', territory: rhonwensTraenen,
    placeCrest: `${regionArt}/castellbryn.png`,
    previewImage: panorama('castell-arwydd', 1),
    description: 'Hafenstadt und Sitz des Hauses Arwydd.'
  },
  {
    id: 'mathragon', name: 'Mathragon', territory: tanwensFlamme,
    placeCrest: `${crownArt}/Mathragon.png`,
    previewImage: panorama('mathragon-stadt', 2),
    description: 'Kronstadt des Hauses Pendrag.'
  },
  {
    id: 'calon', name: 'Calon', territory: UTHERS_AUFSTIEG_PATH,
    placeCrest: `${crownArt}/Calon.png`,
    previewImage: panorama('castell-ceirwyn', 2),
    description: 'Stadt und Sitz des Hauses Ceirwyn.'
  }
];

// Settled places in the public Gwendolyns Ufer dominion on the Celtigerns Wacht map.
// Some place crest filenames predate the spellings used in the public map labels.
const coastalSettlements = [
  { id: 'treathgorn', name: 'Treathgorn', description: 'Küstennaher Handelsposten und Hafensiedlung.' },
  { id: 'garwfaen', name: 'Garwfaen', description: 'Handelssiedlung mit Handwerk und Ackerbau.' },
  { id: 'llysbryn', name: 'Llysbryn', crestFileName: 'Lysbryn', description: 'Landwirtschaftlich geprägte Siedlung.' },
  { id: 'morcarryn', name: 'Morcarryn', description: 'Kleiner Handelshafen.' },
  { id: 'traethfael', name: 'Traethfael', crestFileName: 'Treathfael', description: 'Hafensiedlung mit Fischerei.' },
  { id: 'glasdraeth', name: 'Glasdraeth', crestFileName: 'Glasdraith', description: 'Hafensiedlung mit Schiffbau.' },
  { id: 'mwyncarw', name: 'Mwyncarw', description: 'Bergbausiedlung mit Tenebriumabbau.' },
  { id: 'carregmawr', name: 'Carregmawr', description: 'Bergbausiedlung mit tiefen Tenebriumstollen.' },
  { id: 'craithfael', name: 'Craithfael', description: 'Bergbausiedlung im Osten der Baronie.' }
].map(({ crestFileName, ...place }) => ({
  ...place,
  territory: gwendolynsUfer,
  placeCrest: `${coastArt}/${crestFileName ?? place.name}.png`
}));

const places = [...capitals, ...coastalSettlements];

export const CENYR_PLAY_CITY_PATHS = Object.freeze(Object.fromEntries(places.map(({ id, name, territory }) => [
  id, Object.freeze([...territory, `Bannkreis ${name}`, `${name}-Stadt`])
])));

export function buildCenyrPlayRegionSections() {
  const placeSections = places.flatMap(({ id, placeCrest, description, previewImage }) => {
    const cityPath = CENYR_PLAY_CITY_PATHS[id];
    return [
      { path: cityPath.slice(0, -1), icon: placeCrest },
      { path: cityPath, icon: placeCrest, description, previewImage }
    ];
  });
  return [...territories, ...placeSections].map(({ path, icon, description = '', previewImage }) => ({
    sectionOnly: true, tab: CENYR_PLAY_ARCHIVE_TAB, path: [...path], icon, description, ...(previewImage ? { previewImage } : {})
  }));
}
