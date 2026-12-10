import { CELTIGERNS_SETTLEMENTS } from './celtigerns-settlements.mjs?v=20261210-bannkreis-heraldik';
import { CENYR_PLAY_ARCHIVE_TAB } from './location-scene-modules.mjs';

const regionArt = '../Stammbäume/assets/images/regions';
const countyArt = `${regionArt}/Cenyr/Celtigerns Wacht`;
const countyIcons = './assets/cenyr-play-regions/territory-icons';
const coastArt = `${countyArt}/Gwendolyns Ufer`;
const crownArt = `${regionArt}/Cenyr/Vortigerns Ruh`;
const lordshipArt = '../Familien Häuser und Clans/Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft';

const cenyr = ['Cenyr'];
const celtigernsWacht = [...cenyr, 'Celtigerns Wacht'];
const vortigernsRuh = [...cenyr, 'Vortigerns Ruh'];
const gwendolynsUfer = [...celtigernsWacht, 'Gwendolyns Ufer'];
export const ARTUS_STREBEN_PATH = Object.freeze([...celtigernsWacht, 'Artus Streben']);
const rhonwensTraenen = [...celtigernsWacht, 'Rhonwens Tränen'];
const tanwensFlamme = [...vortigernsRuh, 'Tanwens Flamme'];
export const UTHERS_AUFSTIEG_PATH = Object.freeze([...vortigernsRuh, 'Uthers Aufstieg']);

const lordships = ['Wyrm', 'Gafyr', 'Saethwyr'].map(house => ({
  path: [...celtigernsWacht, 'Llamreis Ankunft', `Herrschaft der ${house}`],
  icon: `${lordshipArt}/Haus_${house}/assets/herrschaftsbanner.png`
}));

const territories = [
  { path: cenyr, icon: `${regionArt}/koenigreich-cenyr.png` },
  { path: celtigernsWacht, icon: `${regionArt}/celtigerns-wacht.png` },
  { path: gwendolynsUfer, icon: `${regionArt}/gwendolyns-ufer.png` },
  { path: ARTUS_STREBEN_PATH, icon: `${regionArt}/artus-streben.png` },
  { path: rhonwensTraenen, icon: `${regionArt}/rhonwens-traenen.png` },
  { path: vortigernsRuh, icon: `${regionArt}/vortigerns-ruh.png` },
  { path: tanwensFlamme, icon: `${crownArt}/Tanwens Flamme.png` },
  { path: UTHERS_AUFSTIEG_PATH, icon: `${crownArt}/Uthers Aufstieg.png` },
  ...lordships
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

const existingCities = [...capitals, ...coastalSettlements].map(place => ({
  ...place,
  label: `${place.name}-Stadt`
}));

const placesWithExistingCrests = new Set(['Gwendolyns Ufer', 'Llamreis Ankunft']);
const settlements = CELTIGERNS_SETTLEMENTS.flatMap(({ region, lordship, places }) => {
  const territory = [...celtigernsWacht, region, ...(lordship ? [lordship] : [])];
  return places.map(({ crestFileName, placeCrest, ...place }) => ({
    ...place,
    territory,
    label: place.name,
    placeCrest: placeCrest ?? (placesWithExistingCrests.has(region)
      ? `${countyArt}/${region}/${crestFileName ?? place.name}.png`
      : `${countyIcons}/${place.id}-wappen-v1.webp`)
  }));
});

function bannkreisPath({ territory, name }) {
  return [...territory, `Bannkreis ${name}`];
}

function placePath(place) {
  return [...bannkreisPath(place), place.label];
}

export const CENYR_PLAY_CITY_PATHS = Object.freeze(Object.fromEntries(existingCities.map(place => [
  place.id, Object.freeze(placePath(place))
])));

export function getCenyrPlaySettlementPath(id) {
  const place = settlements.find(place => place.id === id);
  return place ? placePath(place) : null;
}

function buildPlaceSections(place) {
  const { id, territory, placeCrest, description, previewImage, bannkreisDescription, historicPlaceName, ortId } = place;
  const icon = territory[1] === celtigernsWacht[1] ? `${countyIcons}/${id}-banner-v1.webp` : placeCrest;
  const section = {
    path: placePath(place), icon: placeCrest, description, previewImage,
    ...(historicPlaceName ? { previousPath: [...territory, historicPlaceName] } : {}),
    ...(ortId ? { placeHref: `../Orte/grossstadt.html?ort=${encodeURIComponent(ortId)}` } : {})
  };
  return [{ path: bannkreisPath(place), icon, description: bannkreisDescription }, section];
}

export function buildCenyrPlayRegionSections() {
  const placeSections = [...existingCities, ...settlements].flatMap(buildPlaceSections);
  return [...territories, ...placeSections].map(({ path, icon, description = '', previewImage, placeHref, previousPath }) => ({
    sectionOnly: true, tab: CENYR_PLAY_ARCHIVE_TAB, path: [...path], icon, description,
    ...(previewImage ? { previewImage } : {}),
    ...(placeHref ? { placeHref } : {}),
    ...(previousPath ? { previousPath } : {})
  }));
}
