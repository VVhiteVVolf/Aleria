import { stateHash } from '../../tools/generated-map-output.mjs';
import { ysgellforPinTable } from './ysgellfor-pin-details.mjs';
import { CASTELL_YSGELLFOR_BOARD_ID } from '../../../AleriaAlmanach/modules/caer-ysgellfor/castell-ysgellfor.mjs';
import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { fleischsammlerFamilyLocality } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/localities.mjs';
import { ysgellforHouseholdAt } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-residences.mjs';
import {
  YSGELLFOR_ART, YSGELLFOR_MAP, YSGELLFOR_MAP_ID, YSGELLFOR_MAP_IMAGE as absoluteMapImage,
  ysgellforSceneDestination, ysgellforSceneImage
} from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-scenes.mjs';
import { YSGELLFOR_MAP_PLACES, YSGELLFOR_PLAN_SIZE, placePinId, planPoint } from './ysgellfor-ortsplan.mjs';
import { buildYsgellforPeopleLayer } from './ysgellfor-bewohner.mjs';

export { YSGELLFOR_MAP_ID };
export const YSGELLFOR_BANNKREIS = 'Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis';
export const YSGELLFOR_PARENT_PIN = 'gwynthor-marking-091';
export const YSGELLFOR_MAP_FOLDER = `${YSGELLFOR_BANNKREIS}/${YSGELLFOR_MAP_ID}`;
export const YSGELLFOR_MAP_IMAGE = absoluteMapImage.slice('/Karten/'.length);
export const YSGELLFOR_MAP_LINK = YSGELLFOR_MAP;

const dataPath = `${YSGELLFOR_MAP_FOLDER}/data.json`;
const title = 'Caer Ysgellfor';
const images = { normal: YSGELLFOR_MAP_IMAGE, pins: YSGELLFOR_MAP_IMAGE };
const raster = {
  source: YSGELLFOR_MAP_IMAGE, ...YSGELLFOR_PLAN_SIZE,
  levels: [
    { width: 2048, src: `${YSGELLFOR_MAP_FOLDER}/Kartenbilder/display/caer-ysgellfor-v7-2048.webp` },
    { width: YSGELLFOR_PLAN_SIZE.width, src: YSGELLFOR_MAP_IMAGE }
  ]
};
const layerNames = { normal: 'Normal', pins: 'Markierungen' };
const region = 'Caer Ysgellfor · Bannkreis Gwynthor';
const ysgellforLocality = fleischsammlerFamilyLocality('ysgellfor');
const categories = [
  { id: 'ysgellfor-burg', label: 'Burg und Zoll', color: '#685464' },
  { id: 'ysgellfor-vorraete', label: 'Versorgung', color: '#6a794a' },
  { id: 'ysgellfor-gewerbe', label: 'Herberge und Gewerbe', color: '#9a683d' }
];

function localHousehold(roomKey) {
  const { locality } = ysgellforHouseholdAt(roomKey);
  return { family: locality.familyId, crest: locality.emblem, house: `Familie ${locality.surname}` };
}

const scenePlaces = [
  { scene: 'zollstation-westen', icon: 'zoll', title: 'Südwestliche Zollstation', at: [1255, 1938], category: 'burg', type: 'militaer',
    steward: 'Rhiwallon Ysgellfor und die Torwache', use: 'Ausgang nach Gwynthor',
    text: 'Im quadratischen Zollhaus mit dem blauen Dach neben dem Südwesttor prüft die Wache Frachtbriefe und Ausgangsvermerke für die Wagen nach Gwynthor.' },
  { scene: 'zollstation-osten', icon: 'zoll', title: 'Nordöstliche Zollstation', at: [2781, 1091], category: 'burg', type: 'militaer',
    steward: 'Idwal und Gwenonwy Ysgellfor', use: 'Eingang aus dem Nordosten',
    text: 'Vom blau gedeckten Zollhaus neben dem Nordosttor aus weist Idwal die Fuhren aus Bronhir und Bronfelen zur Durchfahrt oder zur Waage. Gwenonwy prüft unklare Frachtangaben. Rhiwallon führt weiterhin die Abgabenbücher.' },
  { scene: 'burghof', icon: 'burg', title: 'Hauptburg und Burghof', at: [2370, 2296], category: 'burg', type: 'militaer',
    steward: 'Statthalter und Hauptmann Rhydric Argall', use: 'Örtliche Amtsführung und Wache',
    text: 'Die kleine Hauptburg steht südlich der Straßendurchfahrt. Hier liegen die Amtsstube, die Wirtschaftsräume und der Hof des Hauptmanns.' },
  { scene: 'brunnenhof', icon: 'brunnen', title: 'Brunnenhof und Anzeigetafel', at: [2418, 2076], category: 'burg', type: 'gebaeude',
    steward: 'Burgküche und Hofmeierei', use: 'Wasserversorgung und Aushänge',
    links: [{ href: `/Anzeigetafeln/tafel.html?tafel=${CASTELL_YSGELLFOR_BOARD_ID}`, label: 'Anzeigetafel öffnen' }],
    text: 'Am Brunnen holen die Leute der Burgküche und der Wache ihr Wasser. Direkt daneben steht die Anzeigetafel mit den aktuellen Aushängen.' },
  { scene: 'ysgellfor-wohnstube', icon: 'anwesen', marker: '/Karten/assets/icons/welt/anwesen.png',
    title: 'Anwesen der Ysgellfor', at: [1935, 1110], category: 'burg', type: 'gebaeude',
    steward: 'Burgvogt Madog Ysgellfor und seine Familie', use: 'Wohnhaus und Schreibkammer',
    text: 'Die bürgerliche Beamtenfamilie lebt seit der Errichtung der Burg hier und führt ihre zivile Verwaltung.',
    family: ysgellforLocality.familyId, house: `Familie ${ysgellforLocality.surname}`, crest: `/Stammbäume/${ysgellforLocality.emblem}` },
  { scene: 'annahmehof', icon: 'vorratshof', title: 'Warenannahme und Waage', at: [1653, 2157], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('vorratshof'),
    steward: 'Angharad, Gwenonwy Ysgellfor und Briallen an der Waage', use: 'Lieferungen wiegen und erfassen',
    links: [{ href: ysgellforSceneDestination('kornspeicher').href, label: 'Kornspeicher öffnen' }],
    text: 'Gleich unterhalb der Herberge wiegt Briallen die Lieferungen der Bauernhöfe. Gwenonwy führt das Frachtbuch und Angharad weist den Lagerplatz zu. Thalen bringt die gewogenen Säcke zu Lleuar in den Kornspeicher.' },
  { scene: 'warenlager', icon: 'lagerhof', marker: '/Karten/assets/icons/orte/lagerpin.png',
    title: 'Lagerhof an der Burgmauer', at: [1808, 2388], category: 'vorraete', type: 'gebaeude',
    steward: 'Hofmeierei und Annahme', use: 'Zwischenlager für Getreide und weitere Erzeugnisse der Bauernhöfe',
    text: 'Im Hof zwischen der Herberge und der Burgmauer lagern Getreidesäcke, Obst, Gemüse und andere Lieferungen der Höfe bis zur Weiterfahrt. Der Platz wird knapp. Deshalb entsteht jenseits der Straße ein größeres Lagerhaus.' },
  { scene: 'mannschaftsstube', icon: 'wache', marker: '/Karten/assets/icons/orte/wachepin.png',
    title: 'Wachunterkünfte', at: [2700, 2035], category: 'burg', type: 'militaer',
    steward: 'Wachvogt Maeron', use: 'Unterkunft und Ablösung der örtlichen Wache',
    text: 'Die Wachunterkünfte liegen an der Ostseite des Brunnenhofs. Von hier gehen die Ablösungen zu den Toren und auf die Straßenstreife.' },
  { scene: 'remise', icon: 'wagenmacher', marker: '/Karten/assets/icons/orte/wagenmacher.png',
    title: 'Wagenmacher und Fuhrstelle', at: [2240, 710], category: 'vorraete', type: 'gebaeude',
    links: [{ href: ysgellforSceneDestination('stellmacherei').href, label: 'Stellmacherei öffnen' }],
    steward: 'Celyn und die Fuhrleute der Hofmeierei', use: 'Wagenbau und Warenfahrten in die Burg',
    text: 'Die Fuhrleute holen Getreide und andere Waren von den Bauernhöfen ab und bringen sie zur Waage in der Burg. An der nördlichen Palisade halten Celyn und Cyrwen die Wagen instand und ersetzen gebrochene Speichen und Achsen.' },
  { scene: 'aehrengarbe-schankstube', icon: 'herberge', title: 'Herberge Zur Ährengarbe', at: [1755, 1945], category: 'gewerbe', type: 'gebaeude',
    steward: `Familie ${GWENITHEN_LOCALITY.surname} mit Ifan und Llinos`, use: 'Bewirtung, Übernachtung und Gastpferde',
    text: 'Sioned Gwenithen führt die Straßenherberge mit ihrer Familie. Llinos hilft in Schankstube und Gästekammer. Ifan nimmt Reisepferde im kleinen Gästehof an.',
    family: GWENITHEN_LOCALITY.familyId, house: `Familie ${GWENITHEN_LOCALITY.surname}`, crest: GWENITHEN_LOCALITY.emblem },
  { scene: 'schmiedewerkstatt', icon: 'schmiede', title: 'Schmiede', at: [2720, 2380], category: 'gewerbe', type: 'handwerk',
    ...localHousehold('schmiede'),
    steward: 'Mabon', use: 'Hufbeschlag, Eisenreifen und Gerätereparatur',
    text: 'In der Südostecke der Hauptburg beschlägt Mabon Pferde und setzt Werkzeuge instand. Für die Wagenmacher schmiedet er die eisernen Radreifen. Brenwyn geht hier in die Lehre.' },
  { scene: 'maesren-kraemerladen', icon: 'kraemerladen', title: 'Krämerladen · Maesrens Reisebedarf', at: [1450, 1680], category: 'gewerbe', type: 'handel',
    steward: 'Anwen, Rhufan und Tegan Maesren', use: 'Alltagswaren und haltbarer Reiseproviant',
    text: 'Gegenüber der Herberge führen die Maesren ihren Krämerladen. Durchreisende kaufen hier Haltbares und Dinge, die unterwegs fehlen.',
    family: 'haus-maesren', house: 'Familie Maesren', crest: `${YSGELLFOR_ART}/icons/maesren-wappen.webp` },
  { scene: 'ackerhof', icon: 'ackerhof', title: 'Ackerhof von Mair', at: [787, 645], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('ackerhof'),
    steward: 'Mair', use: 'Gemüse, Obst und ein kleiner Getreideacker',
    text: 'Mair und Gwenella bewirtschaften den Hof. Iwrban hilft rund um Haus und Garten. Brenor arbeitet in der Burgmetzgerei und Brenwyn in der Schmiede. Beide wohnen bei der Familie auf dem Ackerhof.' },
  { scene: 'viehhof', icon: 'viehhof', title: 'Viehhof von Guto', at: [3600, 1770], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('viehhof'),
    steward: 'Guto', use: 'Nutzvieh, Winterfutter und Abgaben',
    text: 'Guto spricht Lieferungen mit der Waage ab. Saithwyn vertritt ihn bei Fuhren. Avelin übernimmt die Milcharbeit und wohnt in der Hofunterkunft. Nerys wohnt am Viehhof und hält Wache am Südwesttor.' },
  { scene: 'burgkapelle', icon: 'kapelle', marker: '/Karten/assets/icons/orte/kleruspin.png',
    title: 'Burgkapelle', at: [3280, 2830], category: 'burg', type: 'gebaeude',
    steward: 'Abaelen, Neddyr und Saithen', use: 'Andacht und seelsorgliche Gespräche',
    text: 'Die Kapelle steht im Südosten vor den Mauern der Burg. Ein kurzer Weg führt zum benachbarten Friedhof.' },
  { scene: 'burggrabfeld', icon: 'grabfeld', marker: '/Karten/assets/icons/welt/l-ndlicher-friedhof.png',
    title: 'Friedhof', at: [2902, 2606], category: 'burg', type: 'gebaeude',
    steward: 'Kyror und Uwchban', use: 'Ruhestätte der Burg und der nahen Höfe',
    text: 'Auf dem Friedhof vor der südöstlichen Burgmauer pflegen die beiden Büßer die Grabzeichen. Neddyr und Saithen kommen von der Kapelle über den Pfad.' },
  { scene: 'hundezwinger', icon: 'hundezwinger', marker: '/Karten/assets/icons/hoforte/hundezwinger-pin-v1.png',
    title: 'Hundezwinger und Auslauf', at: [2540, 1800], category: 'burg', type: 'gebaeude',
    steward: 'Abaelor und Oeneth', use: 'Versorgung der Burg- und Jagdhunde',
    text: 'An der Nordmauer der Hauptburg liegen der Zwinger und der umzäunte Auslauf. Gleich daneben beginnt das Gestüt. Abaelor teilt die Hunde mit dem Wachvogt und Tegid zum Dienst ein.' }
];
function worksitePin({ family, ...place }) {
  if (!family) return place;
  const slug = family.toLowerCase();
  return { ...place, family: 'haus-' + slug, house: 'Familie ' + family,
    crest: `${YSGELLFOR_ART}/icons/${slug}-wappen.webp` };
}
const places = [...scenePlaces, ...YSGELLFOR_MAP_PLACES.map(worksitePin)];

export function ysgellforMapRegistryEntry() {
  return { id: YSGELLFOR_MAP_ID, title, status: 'active', type: 'local', hierarchy: [
    { level: 'kingdom', slug: 'cenyr', title: 'Cenyr' },
    { level: 'county', slug: 'celtigerns-wacht', title: 'Celtigerns Wacht' },
    { level: 'barony', slug: 'llamrais-ankunft', title: 'Llamreis Ankunft' },
    { level: 'region', slug: 'gwynthor-bannkreis', title: 'Bannkreis Gwynthor' },
    { level: 'local', slug: YSGELLFOR_MAP_ID, title }
  ], folder: YSGELLFOR_MAP_FOLDER, config: `${YSGELLFOR_MAP_FOLDER}/template.config.js`,
  images, dataPath, link: `karte.html?map=${YSGELLFOR_MAP_ID}`, rulingHouse: 'Statthalterschaft Gwynthor' };
}

export function ysgellforMapConfig() {
  return { mapId: YSGELLFOR_MAP_ID, title, documentTitle: `${title} – Aleria`, categoryBarMode: 'used',
    images, layerNames, markerPresentation: 'symbols', storage: { dataPath },
    fitAboveCategoryBar: true, rasterImages: { normal: raster, pins: raster },
    householdLayer: false, peopleLayer: buildYsgellforPeopleLayer(),
    pinSceneImages: Object.fromEntries(places.map(({ scene }) => [placePinId(scene), ysgellforSceneImage(scene)])) };
}

function markerImage({ icon, marker }) {
  return marker || `${YSGELLFOR_ART}/icons/${icon}.webp`;
}

function makePin(place) {
  const sceneLink = place.scene ? ysgellforSceneDestination(place.scene).href : '';
  const links = [...(place.links || [])];
  if (sceneLink) links.push({ href: sceneLink, label: 'Interaktive Szene im Almanach öffnen' });
  const table = ysgellforPinTable(place);
  return { id: placePinId(place.scene || place.key), title: place.title,
    ...planPoint(place.at),
    cat: `ysgellfor-${place.category}`, kind: 'place', templateId: place.type, region,
    pinMarker: markerImage(place), pinMarkerScale: 1, imgPosition: 'full',
    img: place.scene ? ysgellforSceneImage(place.scene) : '', imgLink: sceneLink, crest: place.crest || '',
    crestLink: place.crest ? `/Stammbäume/Stammbaum.html?family=${place.family}&mode=view` : '', banner: '', bannerLink: '',
    house: place.house || '', faction: '',
    ...(place.family && !['sattlerei', 'baeckerei'].includes(place.key) ? { residentFamilyIds: [place.family] } : {}),
    table, text: [place.text, ...links.map(({ href, label }) => `[URL=${href}]${label}[/URL]`)].join('\n\n'),
    secret: false };
}

export function buildYsgellforMap() {
  const markers = new Map();
  for (const place of places) {
    const { icon = place.key, title: placeTitle } = place;
    if (!markers.has(icon)) markers.set(icon, { id: `ysgellfor-${icon}`, url: markerImage(place),
      name: icon === 'zoll' ? 'Zollstation' : placeTitle, group: title });
  }
  const state = { pins: places.map(makePin), cats: categories, dotSize: 80, lblSize: 50, displaySettingsVersion: 1,
    showMarkers: true, showPinLabels: false, markerPresentation: 'symbols', pinVisibilityVersion: 1,
    regionTitle: title, regionIcon: '', mapImages: images, layerNames, extraLayers: [],
    dominions: [], dm: { sessions: [], notes: '', groupStatus: {} }, markerCatalog: [...markers.values()] };
  return { schemaVersion: 1, dataPath, revision: 4, updatedAt: '2026-12-20T02:54:45.000Z', generatedStateHash: stateHash(state), state };
}
