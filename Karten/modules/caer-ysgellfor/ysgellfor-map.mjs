import { stateHash } from '../../tools/generated-map-output.mjs';
import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { fleischsammlerFamilyLocality } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/localities.mjs';
import {
  YSGELLFOR_ART, YSGELLFOR_MAP, YSGELLFOR_MAP_ID, YSGELLFOR_MAP_IMAGE as absoluteMapImage,
  ysgellforSceneDestination, ysgellforSceneImage
} from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-scenes.mjs';

export { YSGELLFOR_MAP_ID };
export const YSGELLFOR_BANNKREIS = 'Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis';
export const YSGELLFOR_PARENT_PIN = 'gwynthor-marking-091';
export const YSGELLFOR_MAP_FOLDER = `${YSGELLFOR_BANNKREIS}/${YSGELLFOR_MAP_ID}`;
export const YSGELLFOR_MAP_IMAGE = absoluteMapImage.slice('/Karten/'.length);
export const YSGELLFOR_MAP_LINK = YSGELLFOR_MAP;

const dataPath = `${YSGELLFOR_MAP_FOLDER}/data.json`;
const title = 'Caer Ysgellfor';
const images = { normal: YSGELLFOR_MAP_IMAGE, pins: YSGELLFOR_MAP_IMAGE };
const layerNames = { normal: 'Normal', pins: 'Markierungen' };
const region = 'Caer Ysgellfor · Bannkreis Gwynthor';
const ysgellforLocality = fleischsammlerFamilyLocality('ysgellfor');
const categories = [
  { id: 'ysgellfor-burg', label: 'Burg und Zoll', color: '#685464' },
  { id: 'ysgellfor-vorraete', label: 'Versorgung', color: '#6a794a' },
  { id: 'ysgellfor-gewerbe', label: 'Herberge und Gewerbe', color: '#9a683d' }
];

// Die Positionen werden als Bildanteile von der linken oberen Ecke aus gelesen.
const places = [
  { scene: 'zollstation-westen', icon: 'zoll', title: 'Südwestliche Zollstation', at: [.27, .68], category: 'burg', type: 'militaer',
    steward: 'Rhiwallon Ysgellfor und die Torwache', use: 'Ausgang nach Gwynthor',
    text: 'Am südwestlichen Ende der Durchfahrt werden Frachtbriefe und Ausgangsvermerke für die Wagen nach Gwynthor abgeglichen.' },
  { scene: 'zollstation-osten', icon: 'zoll', title: 'Nordöstliche Zollstation', at: [.66, .30], category: 'burg', type: 'militaer',
    steward: 'Rhiwallon Ysgellfor und die Torwache', use: 'Eingang aus dem Nordosten',
    text: 'Hier kommen Fuhrwerke aus Richtung Bronhir und Bronfelen an. Ihre Ladungen werden der Durchfahrt oder der Annahme am Vorratshof zugewiesen.' },
  { scene: 'burghof', icon: 'burg', title: 'Hauptburg und Burghof', at: [.59, .58], category: 'burg', type: 'militaer',
    steward: 'Statthalter und Hauptmann Rhydric Argall', use: 'Örtliche Amtsführung und Wache',
    text: 'Die kleine Hauptburg steht südlich der Straßendurchfahrt. Hier liegen die Amtsstube, die Wachunterkunft und der Hof des Hauptmanns.' },
  { scene: 'brunnenhof', icon: 'brunnen', title: 'Brunnenhof', at: [.49, .44], category: 'burg', type: 'gebaeude',
    steward: 'Burgküche und Hofmeierei', use: 'Wasser für den täglichen Burgbetrieb',
    text: 'Der Brunnen versorgt Burgküche, Wache und die Arbeitsbereiche am Hof.' },
  { scene: 'ysgellfor-wohnstube', icon: 'haus', title: 'Haus Ysgellfor', at: [.32, .51], category: 'burg', type: 'gebaeude',
    steward: 'Burgvogt Madog Ysgellfor und seine Familie', use: 'Wohnhaus und Schreibkammer',
    text: 'Die bürgerliche Beamtenfamilie lebt seit der Errichtung der Burg hier und führt ihre zivile Verwaltung.',
    family: ysgellforLocality.familyId, house: `Familie ${ysgellforLocality.surname}`, crest: `/Stammbäume/${ysgellforLocality.emblem}` },
  { scene: 'annahmehof', icon: 'vorratshof', title: 'Vorratshof und Kornspeicher', at: [.38, .40], category: 'vorraete', type: 'landwirtschaft',
    steward: 'Angharad, Gwenonwy Ysgellfor und Briallen an der Waage', use: 'Fracht prüfen, einlagern und für Gwynthor bereitstellen',
    text: 'Briallen wiegt die Lieferung, Gwenonwy führt das Frachtbuch und Angharad weist den Lagerplatz zu. Getreide kommt in den Kornspeicher. Die Ausgangsliste folgt der wartenden Fuhre bis zum südwestlichen Tor.' },
  { scene: 'warenlager', icon: 'vorratshof', title: 'Warenlager', at: [.67, .41], category: 'vorraete', type: 'gebaeude',
    steward: 'Hofmeierei und Annahme', use: 'Obst, Gemüse, Fleisch, Holz und Felle zwischenlagern',
    text: 'Die unterschiedlichen Lieferungen warten in getrennten Lagerbereichen auf die Weiterfahrt.' },
  { scene: 'mannschaftsstube', icon: 'burg', title: 'Wachunterkunft', at: [.41, .67], category: 'burg', type: 'militaer',
    steward: 'Wachvogt Maeron', use: 'Unterkunft und Ablösung der örtlichen Wache',
    text: 'Die Wachunterkunft steht innerhalb der Palisade an der Zufahrt zur Hauptburg. Von hier gehen die Ablösungen zu den Toren und auf die Straßenstreife.' },
  { scene: 'remise', icon: 'remise', title: 'Wagenremise', at: [.52, .31], category: 'vorraete', type: 'gebaeude',
    steward: 'Hofmeierei und Annahme', use: 'Wagen bereitstellen und abstellen',
    text: 'Unter dem Vordach stehen Wagen und Abdeckplanen für die Versorgung des Bannkreises bereit.' },
  { scene: 'aehrengarbe-schankstube', icon: 'herberge', title: 'Herberge Zur Ährengarbe', at: [.17, .73], category: 'gewerbe', type: 'gebaeude',
    steward: `Familie ${GWENITHEN_LOCALITY.surname} mit Ifan und Llinos`, use: 'Bewirtung, Übernachtung und Gastpferde',
    text: 'Sioned Gwenithen führt die Straßenherberge mit ihrer Familie. Llinos hilft in Schankstube und Gästekammer. Ifan nimmt Reisepferde im kleinen Gästehof an.',
    family: GWENITHEN_LOCALITY.familyId, house: `Familie ${GWENITHEN_LOCALITY.surname}`, crest: GWENITHEN_LOCALITY.emblem },
  { scene: 'schmiedewerkstatt', icon: 'schmiede', title: 'Schmiede und Stellmacherei', at: [.72, .19], category: 'gewerbe', type: 'handwerk',
    steward: 'Mabon und Celyn', use: 'Hufbeschlag, Wagen- und Gerätereparatur',
    text: 'Celyn prüft Wagenholz, Naben und Speichen. Mabon passt Eisenreifen und Beschläge an. Längere Arbeiten werden am Werkstatttor zur Abholung vereinbart.' },
  { scene: 'maesren-kraemerladen', icon: 'kraemerladen', title: 'Maesrens Reisebedarf', at: [.709, .26], category: 'gewerbe', type: 'handel',
    steward: 'Anwen, Rhufan und Tegan Maesren', use: 'Alltagswaren und haltbarer Reiseproviant',
    text: 'Am nordöstlichen Straßenrand führen die Maesren einen kleinen Krämerladen. Durchreisende kaufen hier Haltbares und Dinge, die unterwegs fehlen.',
    family: 'haus-maesren', house: 'Familie Maesren', crest: `${YSGELLFOR_ART}/icons/maesren-wappen.webp` },
  { scene: 'ackerhof', icon: 'ackerhof', title: 'Kleiner Ackerhof', at: [.22, .21], category: 'vorraete', type: 'landwirtschaft',
    steward: 'Mair', use: 'Gemüse, Obst und ein kleiner Getreideacker',
    text: 'Mair hält Saatgut und Wintervorrat zurück und meldet den Ertrag für die Fuhren. Bei der Ernte helfen Nachbarn und bestellte Erntekräfte.' },
  { scene: 'viehhof', icon: 'viehhof', title: 'Kleiner Viehhof', at: [.76, .78], category: 'vorraete', type: 'landwirtschaft',
    steward: 'Guto', use: 'Nutzvieh, Winterfutter und Abgaben',
    text: 'Guto versorgt den Bestand und spricht Lieferungen mit der Waage ab. Bei Fuhren übernimmt eine Stallhilfe die Versorgung. Futter und Stallmist tauscht er mit Mair vom Ackerhof.' }
];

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
    pinSceneImages: Object.fromEntries(places.map(({ scene }) => [scenePinId(scene), ysgellforSceneImage(scene)])) };
}

function markerImage(name) {
  return `${YSGELLFOR_ART}/icons/${name}.webp`;
}

function scenePinId(scene) {
  return `ysgellfor-${scene}`;
}

function makePin(place) {
  const { href: sceneLink } = ysgellforSceneDestination(place.scene);
  return { id: scenePinId(place.scene), title: place.title, x: place.at[0], y: place.at[1],
    cat: `ysgellfor-${place.category}`, kind: 'place', templateId: place.type, region,
    pinMarker: markerImage(place.icon), pinMarkerScale: 0.78,
    img: ysgellforSceneImage(place.scene), imgLink: sceneLink, crest: place.crest || '',
    crestLink: place.crest ? `/Stammbäume/Stammbaum.html?family=${place.family}&mode=view` : '', banner: '', bannerLink: '',
    house: place.house || '', faction: '',
    ...(place.family ? { residentFamilyIds: [place.family] } : {}),
    table: [{ k: 'Zuständig', v: place.steward }, { k: 'Aufgabe', v: place.use }, { k: 'Ort', v: region }],
    text: `${place.text}\n\n[URL=${sceneLink}]Interaktive Szene im Almanach öffnen[/URL]`, secret: false };
}

export function buildYsgellforMap() {
  const markers = new Map();
  for (const { icon, title: placeTitle } of places) {
    if (!markers.has(icon)) markers.set(icon, { id: `ysgellfor-${icon}`, url: markerImage(icon),
      name: icon === 'zoll' ? 'Zollstation' : placeTitle, group: title });
  }
  const state = { pins: places.map(makePin), cats: categories, dotSize: 22, lblSize: 13,
    showMarkers: true, showPinLabels: false, markerPresentation: 'symbols', pinVisibilityVersion: 1,
    regionTitle: title, regionIcon: '', mapImages: images, layerNames, extraLayers: [],
    dominions: [], dm: { sessions: [], notes: '', groupStatus: {} }, markerCatalog: [...markers.values()] };
  return { schemaVersion: 1, dataPath, revision: 0, updatedAt: '2026-11-28T00:00:00.000Z', generatedStateHash: stateHash(state), state };
}
