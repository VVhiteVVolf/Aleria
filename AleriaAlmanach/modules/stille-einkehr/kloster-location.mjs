import { GWYNTHOR_BANNKREIS_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';

export const STILLE_EINKEHR_ID = 'asketenkloster-stille-einkehr';
export const STILLE_EINKEHR_TITLE = 'Asketenkloster der Stillen Einkehr';
export const SYLVANA_ICON = '../Karten/assets/icons/gottheiten/sylvana.png';
export const STILLE_EINKEHR_MAP = '../Karten/karte.html?map=cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis';
const deepCaveScenes = new Set(['tiefengang', 'heilige-quellhoehle']);
const portraitVersions = {
  asketenmeister: 2,
  hueterin: 4,
  hueter: 4,
  'silhouette-waisenkinder': 4,
  'silhouette-schueler': 4,
  'silhouette-akolythen': 4
};
export const sceneImage = id => `./assets/stille-einkehr/scenes/${id}-v${deepCaveScenes.has(id) ? 4 : 3}.webp`;
export const hierarchyImage = id => `./assets/stille-einkehr/hierarchie/${id}-v${portraitVersions[id] ?? 3}.webp`;

export const STILLE_EINKEHR_SECTION = {
  tab: 'Völker & Kulturen',
  path: [...GWYNTHOR_BANNKREIS_PATH, STILLE_EINKEHR_TITLE],
  desc: 'Verlassenes Kloster der Sylvanaeth in den Waldhängen nördlich von Caer Ysgellfor.',
  iconUrl: '../IconOrdner/Welt Pins/Klostersiedlung.png',
  previewImage: sceneImage('klosteransicht')
};
