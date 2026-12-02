const archiveTab = 'Völker & Kulturen';
const regionArt = '../Stammbäume/assets/images/regions';
const houseArt = '../Stammbäume/assets/images/houses';
const coastArt = `${regionArt}/Cenyr/Celtigerns Wacht/Gwendolyns Ufer`;
const crownArt = `${regionArt}/Cenyr/Vortigerns Ruh`;

const cenyr = ['Cenyr'];
const celtigernsWacht = [...cenyr, 'Celtigerns Wacht'];
const vortigernsRuh = [...cenyr, 'Vortigerns Ruh'];
const gwendolynsUfer = [...celtigernsWacht, 'Gwendolyns Ufer'];
const artusStreben = [...celtigernsWacht, 'Artus Streben'];
const rhonwensTraenen = [...celtigernsWacht, 'Rhonwens Tränen'];
const tanwensFlamme = [...vortigernsRuh, 'Tanwens Flamme'];
const uthersAufstieg = [...vortigernsRuh, 'Uthers Aufstieg'];

const territories = [
  { path: cenyr, icon: `${regionArt}/koenigreich-cenyr.png` },
  { path: celtigernsWacht, icon: `${regionArt}/celtigerns-wacht.png` },
  { path: gwendolynsUfer, icon: `${regionArt}/gwendolyns-ufer.png` },
  { path: artusStreben, icon: `${regionArt}/artus-streben.png` },
  { path: rhonwensTraenen, icon: `${regionArt}/rhonwens-traenen.png` },
  { path: vortigernsRuh, icon: `${regionArt}/vortigerns-ruh.png` },
  { path: tanwensFlamme, icon: `${crownArt}/Tanwens Flamme.png` },
  { path: uthersAufstieg, icon: `${crownArt}/Uthers Aufstieg.png` }
];

const gwyvernCrest = `${houseArt}/Gwendolyns Ufer/haus-gwyvern.png`;
const panorama = (place, version) => `./assets/cenyr-play-regions/${place}/scenes/aussenansicht-v${version}.webp`;
const capitals = [
  {
    id: 'abergwint', name: 'Abergwint', territory: gwendolynsUfer,
    banner: `${regionArt}/abergwint.png`, crest: gwyvernCrest,
    previewImage: panorama('castell-gwyvern', 2),
    description: 'Hafenstadt und Sitz des Hauses Gwyvern.'
  },
  {
    id: 'rhosmere', name: 'Rhosmere', territory: artusStreben,
    banner: `${regionArt}/rhosmere.png`, crest: `${houseArt}/Artus Streben/haus-gwefrydd.png`,
    previewImage: panorama('castell-gwefrydd', 2),
    description: 'Hafenstadt und Sitz des Hauses Gwefrydd.'
  },
  {
    id: 'castellbryn', name: 'Castellbryn', territory: rhonwensTraenen,
    banner: `${regionArt}/castellbryn.png`, crest: `${houseArt}/Rhonwens Tränen/haus-arwydd.png`,
    previewImage: panorama('castell-arwydd', 1),
    description: 'Hafenstadt und Sitz des Hauses Arwydd.'
  },
  {
    id: 'mathragon', name: 'Mathragon', territory: tanwensFlamme,
    banner: `${crownArt}/Mathragon.png`, crest: `${houseArt}/Vortigerns Ruh/haus-pendrag.png`,
    previewImage: panorama('mathragon-stadt', 2),
    description: 'Kronstadt des Hauses Pendrag.'
  },
  {
    id: 'calon', name: 'Calon', territory: uthersAufstieg,
    banner: `${crownArt}/Calon.png`, crest: `${houseArt}/Vortigerns Ruh/Uthers Aufstieg/haus-ceirwyn.png`,
    previewImage: panorama('castell-ceirwyn', 2),
    description: 'Stadt und Sitz des Hauses Ceirwyn.'
  }
];

// Settled places in the public Gwendolyns Ufer dominion on the Celtigerns Wacht map.
// Some banner filenames predate the spellings used in the public map labels.
const coastalSettlements = [
  { id: 'treathgorn', name: 'Treathgorn', description: 'Küstennaher Handelsposten und Hafensiedlung.' },
  { id: 'garwfaen', name: 'Garwfaen', description: 'Handelssiedlung mit Handwerk und Ackerbau.' },
  { id: 'llysbryn', name: 'Llysbryn', bannerName: 'Lysbryn', crest: gwyvernCrest, description: 'Landwirtschaftlich geprägte Siedlung.' },
  { id: 'morcarryn', name: 'Morcarryn', description: 'Kleiner Handelshafen.' },
  { id: 'traethfael', name: 'Traethfael', bannerName: 'Treathfael', description: 'Hafensiedlung mit Fischerei.' },
  { id: 'glasdraeth', name: 'Glasdraeth', bannerName: 'Glasdraith', crest: `${houseArt}/Gwendolyns Ufer/Ritterliche/Taranvyr.png`, description: 'Hafensiedlung mit Schiffbau.' },
  { id: 'mwyncarw', name: 'Mwyncarw', description: 'Bergbausiedlung mit Tenebriumabbau.' },
  { id: 'carregmawr', name: 'Carregmawr', description: 'Bergbausiedlung mit tiefen Tenebriumstollen.' },
  { id: 'craithfael', name: 'Craithfael', description: 'Bergbausiedlung im Osten der Baronie.' }
].map(place => ({
  ...place,
  territory: gwendolynsUfer,
  banner: `${coastArt}/${place.bannerName || place.name}.png`
}));

const places = [...capitals, ...coastalSettlements];

export const CENYR_PLAY_CITY_PATHS = Object.freeze(Object.fromEntries(places.map(({ id, name, territory }) => [
  id, Object.freeze([...territory, `Bannkreis ${name}`, `${name}-Stadt`])
])));

export function buildCenyrPlayRegionSections() {
  const placeSections = places.flatMap(({ id, banner, crest, description, previewImage }) => {
    const cityPath = CENYR_PLAY_CITY_PATHS[id];
    return [
      { path: cityPath.slice(0, -1), icon: crest || banner },
      { path: cityPath, icon: banner, description, previewImage }
    ];
  });
  return [...territories, ...placeSections].map(({ path, icon, description = '', previewImage }) => ({
    sectionOnly: true, tab: archiveTab, path: [...path], icon, description, ...(previewImage ? { previewImage } : {})
  }));
}
