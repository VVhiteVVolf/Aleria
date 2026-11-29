import { stateHash } from '../../tools/generated-map-output.mjs';
import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { fleischsammlerFamilyLocality } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/localities.mjs';
import { YSGELLFOR_MILITARY_INVESTIGATOR } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-assigned-services.mjs';
import { YSGELLFOR_INN_STAFF } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-inn.mjs';
import { ysgellforPerson, ysgellforPersonActorId } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-people.mjs';
import { ysgellforHouseholdAt, ysgellforResidentKeys } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-residences.mjs';
import { YSGELLFOR_ARMS_STAFF } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-watch.mjs';
import {
  YSGELLFOR_ART, YSGELLFOR_MAP, YSGELLFOR_MAP_ID, YSGELLFOR_MAP_IMAGE as absoluteMapImage, YSGELLFOR_SCENES,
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
const scenePeople = new Map(Object.values(YSGELLFOR_SCENES).flat().map(scene => [scene.id, scene.people]));
const categories = [
  { id: 'ysgellfor-burg', label: 'Burg und Zoll', color: '#685464' },
  { id: 'ysgellfor-vorraete', label: 'Versorgung', color: '#6a794a' },
  { id: 'ysgellfor-gewerbe', label: 'Herberge und Gewerbe', color: '#9a683d' }
];

function localHousehold(roomKey, workers = []) {
  const { locality } = ysgellforHouseholdAt(roomKey);
  return { residence: roomKey, family: locality.familyId, crest: locality.emblem, house: `Familie ${locality.surname}`,
    people: [...new Set([...workers, ...ysgellforResidentKeys(roomKey)])] };
}

// Die Positionen werden als Bildanteile von der linken oberen Ecke aus gelesen.
// Die Personen gehören mit ihrem Haushalt oder ihrem regelmäßigen Dienst zum Ort.
const places = [
  { scene: 'zollstation-westen', icon: 'zoll', title: 'Südwestliche Zollstation', at: [.28, .68], category: 'burg', type: 'militaer',
    steward: 'Rhiwallon Ysgellfor und die Torwache', use: 'Ausgang nach Gwynthor',
    text: 'Am südwestlichen Ende der Durchfahrt werden Frachtbriefe und Ausgangsvermerke für die Wagen nach Gwynthor abgeglichen.' },
  { scene: 'zollstation-osten', icon: 'zoll', title: 'Nordöstliche Zollstation', at: [.72, .28], category: 'burg', type: 'militaer',
    steward: 'Idwal und Gwenonwy Ysgellfor', use: 'Eingang aus dem Nordosten',
    text: 'Idwal weist die Fuhren aus Bronhir und Bronfelen zur Durchfahrt oder zur Annahme am Vorratshof. Gwenonwy prüft unklare Frachtangaben. Rhiwallon führt weiterhin die Abgabenbücher.' },
  { scene: 'burghof', icon: 'burg', title: 'Hauptburg und Burghof', at: [.65, .57], category: 'burg', type: 'militaer',
    people: [
      'rhydric', 'aelwyn', 'perwyn', 'madog', 'iwrwyn', 'rhewella', 'helban', 'helygae',
      'eluned', 'neryn', 'perdwen', 'firric', 'abaelor', 'oeneth', 'brenor', 'kyrban', 'cyror',
      'abaelen', 'neddyr', 'saithen', 'kyror', 'uwchban'
    ],
    steward: 'Statthalter und Hauptmann Rhydric Argall', use: 'Örtliche Amtsführung und Wache',
    text: 'Die kleine Hauptburg steht südlich der Straßendurchfahrt. Hier liegen die Amtsstube, die Wirtschaftsräume und der Hof des Hauptmanns.' },
  { scene: 'brunnenhof', icon: 'brunnen', title: 'Brunnenhof', at: [.49, .57], category: 'burg', type: 'gebaeude',
    people: ['eluned', 'perdwen', 'oeneth'],
    steward: 'Burgküche und Hofmeierei', use: 'Wasser für den täglichen Burgbetrieb',
    text: 'Der Brunnen versorgt Burgküche, Wache und die Arbeitsbereiche am Hof.' },
  { scene: 'ysgellfor-wohnstube', icon: 'haus', title: 'Haus Ysgellfor', at: [.29, .56], category: 'burg', type: 'gebaeude',
    people: ['madog', 'angharad', 'rhiwallon', 'gwenonwy', 'iorwerth'],
    steward: 'Burgvogt Madog Ysgellfor und seine Familie', use: 'Wohnhaus und Schreibkammer',
    text: 'Die bürgerliche Beamtenfamilie lebt seit der Errichtung der Burg hier und führt ihre zivile Verwaltung.',
    family: ysgellforLocality.familyId, house: `Familie ${ysgellforLocality.surname}`, crest: `/Stammbäume/${ysgellforLocality.emblem}` },
  { scene: 'annahmehof', icon: 'vorratshof', title: 'Vorratshof und Kornspeicher', at: [.60, .34], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('vorratshof', ['angharad', 'gwenonwy', 'briallen', 'madog', 'iorwerth', 'tegid']),
    steward: 'Angharad, Gwenonwy Ysgellfor und Briallen an der Waage', use: 'Fracht prüfen, einlagern und für Gwynthor bereitstellen',
    text: 'Briallen wiegt die Lieferungen, Gwenonwy führt das Frachtbuch und Angharad weist den Lagerplatz zu. Tegid liefert Wildbret und Felle. Lleuar arbeitet im Speicher, Thalen an Waage und Remise. Briallen wohnt mit ihrem Bruder Lleuar und ihrem Mann Iwrwyn am Hof. Iwrwyn arbeitet in der Burgschreibstube.' },
  { scene: 'warenlager', icon: 'vorratshof', title: 'Warenlager', at: [.47, .37], category: 'vorraete', type: 'gebaeude',
    steward: 'Hofmeierei und Annahme', use: 'Obst, Gemüse, Fleisch, Holz und Felle zwischenlagern',
    text: 'Die unterschiedlichen Lieferungen warten in getrennten Lagerbereichen auf die Weiterfahrt.' },
  { scene: 'mannschaftsstube', icon: 'burg', title: 'Wachunterkunft', at: [.41, .65], category: 'burg', type: 'militaer',
    people: ['maeron', 'cefin', ...YSGELLFOR_ARMS_STAFF, 'nerys', 'idwal', 'talyfer', YSGELLFOR_MILITARY_INVESTIGATOR.key],
    steward: 'Wachvogt Maeron', use: 'Unterkunft und Ablösung der örtlichen Wache',
    text: 'Die Wachunterkunft steht innerhalb der Palisade an der Zufahrt zur Hauptburg. Von hier gehen die Ablösungen zu den Toren und auf die Straßenstreife.' },
  { scene: 'remise', icon: 'remise', title: 'Wagenremise', at: [.36, .43], category: 'vorraete', type: 'gebaeude',
    people: ['iorwerth', 'briallen', 'thalen'],
    steward: 'Hofmeierei und Annahme', use: 'Wagen bereitstellen und abstellen',
    text: 'Unter dem Vordach stehen Wagen und Abdeckplanen für die Versorgung des Bannkreises bereit.' },
  { scene: 'aehrengarbe-schankstube', icon: 'herberge', title: 'Herberge Zur Ährengarbe', at: [.18, .71], category: 'gewerbe', type: 'gebaeude',
    people: YSGELLFOR_INN_STAFF.map(person => person.key),
    steward: `Familie ${GWENITHEN_LOCALITY.surname} mit Ifan und Llinos`, use: 'Bewirtung, Übernachtung und Gastpferde',
    text: 'Sioned Gwenithen führt die Straßenherberge mit ihrer Familie. Llinos hilft in Schankstube und Gästekammer. Ifan nimmt Reisepferde im kleinen Gästehof an.',
    family: GWENITHEN_LOCALITY.familyId, house: `Familie ${GWENITHEN_LOCALITY.surname}`, crest: GWENITHEN_LOCALITY.emblem },
  { scene: 'schmiedewerkstatt', icon: 'schmiede', title: 'Schmiede und Stellmacherei', at: [.78, .16], category: 'gewerbe', type: 'handwerk',
    ...localHousehold('schmiede', ['mabon', 'celyn', 'brenwyn']),
    steward: 'Mabon und Celyn', use: 'Hufbeschlag, Wagen- und Gerätereparatur',
    text: 'Mabon und Celyn wohnen am Werkstatthof. Brenwyn kommt zur Lehre in die Schmiede und kehrt abends auf den Ackerhof zurück. Cyrwen lernt bei Celyn und übernachtet in der Werkstattunterkunft.' },
  { scene: 'maesren-kraemerladen', icon: 'kraemerladen', title: 'Maesrens Reisebedarf', at: [.83, .24], category: 'gewerbe', type: 'handel',
    people: ['anwen', 'rhufan', 'tegan'],
    steward: 'Anwen, Rhufan und Tegan Maesren', use: 'Alltagswaren und haltbarer Reiseproviant',
    text: 'Am nordöstlichen Straßenrand führen die Maesren einen kleinen Krämerladen. Durchreisende kaufen hier Haltbares und Dinge, die unterwegs fehlen.',
    family: 'haus-maesren', house: 'Familie Maesren', crest: `${YSGELLFOR_ART}/icons/maesren-wappen.webp` },
  { scene: 'ackerhof', icon: 'ackerhof', title: 'Kleiner Ackerhof', at: [.14, .37], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('ackerhof'),
    steward: 'Mair', use: 'Gemüse, Obst und ein kleiner Getreideacker',
    text: 'Mair und Gwenella bewirtschaften den Hof. Iwrban hilft rund um Haus und Garten. Brenor arbeitet in der Burgmetzgerei und Brenwyn in der Schmiede. Beide wohnen bei der Familie auf dem Ackerhof.' },
  { scene: 'viehhof', icon: 'viehhof', title: 'Kleiner Viehhof', at: [.85, .72], category: 'vorraete', type: 'landwirtschaft',
    ...localHousehold('viehhof'),
    steward: 'Guto', use: 'Nutzvieh, Winterfutter und Abgaben',
    text: 'Guto spricht Lieferungen mit der Waage ab. Saithwyn vertritt ihn bei Fuhren. Avelin übernimmt die Milcharbeit und wohnt in der Hofunterkunft. Nerys wohnt am Viehhof und hält Wache am Südwesttor.' },
  { scene: 'burgkapelle', icon: 'haus', title: 'Burgkapelle', at: [.51, .72], category: 'burg', type: 'gebaeude',
    steward: 'Abaelen, Neddyr und Saithen', use: 'Andacht und seelsorgliche Gespräche',
    text: 'Die schlichte Kapelle liegt am südlichen Palisadenrand. Ein Fußweg führt von hier zum Gräberfeld.' },
  { scene: 'burggrabfeld', icon: 'grabfeld', marker: '/Karten/assets/icons/welt/l-ndlicher-friedhof.png',
    title: 'Gräberfeld am Burgrand', at: [.51, .82], category: 'burg', type: 'gebaeude',
    steward: 'Kyror und Uwchban', use: 'Ruhestätte der Burg und der nahen Höfe',
    text: 'Südlich der Palisade pflegen die beiden Büßer die Grabzeichen. Neddyr und Saithen kommen von der Kapelle über den Pfad.' },
  { scene: 'hundezwinger', icon: 'remise', title: 'Hundezwinger und Auslauf', at: [.73, .65], category: 'burg', type: 'gebaeude',
    steward: 'Abaelor und Oeneth', use: 'Versorgung der Burg- und Jagdhunde',
    text: 'Direkt hinter dem Betriebshof liegen das Vordach und der umzäunte Auslauf. Abaelor teilt die Hunde mit dem Wachvogt und Tegid zum Dienst ein.' }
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
    householdLayer: false, peopleLayer: buildPeopleLayer(),
    pinSceneImages: Object.fromEntries(places.map(({ scene }) => [scenePinId(scene), ysgellforSceneImage(scene)])) };
}

function markerImage({ icon, marker }) {
  return marker || `${YSGELLFOR_ART}/icons/${icon}.webp`;
}

function scenePinId(scene) {
  return `ysgellfor-${scene}`;
}

function buildPeopleLayer() {
  return { label: 'Personen', scope: 'places', narrowPortraits: { belowWidth: 360, count: 1 },
    groups: places.map(({ scene, people, residence }) => ({
      pinId: scenePinId(scene),
      members: (people ?? scenePeople.get(scene)).map(key => {
        const person = ysgellforPerson(key);
        const id = ysgellforPersonActorId(person);
        const isHome = residence && person.residence === residence && person.place !== residence;
        return { id, name: person.name, role: isHome ? `${person.title} · wohnt hier` : person.title, portrait: person.portrait,
          href: `/AleriaAlmanach/AleriaAlmanach.html?character=${encodeURIComponent(id)}` };
      })
    })) };
}

function makePin(place) {
  const { href: sceneLink } = ysgellforSceneDestination(place.scene);
  return { id: scenePinId(place.scene), title: place.title, x: place.at[0], y: place.at[1],
    cat: `ysgellfor-${place.category}`, kind: 'place', templateId: place.type, region,
    pinMarker: markerImage(place), pinMarkerScale: 0.78,
    img: ysgellforSceneImage(place.scene), imgLink: sceneLink, crest: place.crest || '',
    crestLink: place.crest ? `/Stammbäume/Stammbaum.html?family=${place.family}&mode=view` : '', banner: '', bannerLink: '',
    house: place.house || '', faction: '',
    ...(place.family ? { residentFamilyIds: [place.family] } : {}),
    table: [{ k: 'Zuständig', v: place.steward }, { k: 'Aufgabe', v: place.use }, { k: 'Ort', v: region }],
    text: `${place.text}\n\n[URL=${sceneLink}]Interaktive Szene im Almanach öffnen[/URL]`, secret: false };
}

export function buildYsgellforMap() {
  const markers = new Map();
  for (const place of places) {
    const { icon, title: placeTitle } = place;
    if (!markers.has(icon)) markers.set(icon, { id: `ysgellfor-${icon}`, url: markerImage(place),
      name: icon === 'zoll' ? 'Zollstation' : placeTitle, group: title });
  }
  const state = { pins: places.map(makePin), cats: categories, dotSize: 22, lblSize: 13,
    showMarkers: true, showPinLabels: false, markerPresentation: 'symbols', pinVisibilityVersion: 1,
    regionTitle: title, regionIcon: '', mapImages: images, layerNames, extraLayers: [],
    dominions: [], dm: { sessions: [], notes: '', groupStatus: {} }, markerCatalog: [...markers.values()] };
  return { schemaVersion: 1, dataPath, revision: 1, updatedAt: '2026-11-29T00:00:00.000Z', generatedStateHash: stateHash(state), state };
}
