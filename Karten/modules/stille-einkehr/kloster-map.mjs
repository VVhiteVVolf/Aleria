import { stateHash } from '../../tools/generated-map-output.mjs';
import { buildStilleEinkehrModules } from '../../../AleriaAlmanach/modules/stille-einkehr/kloster-module.mjs';
import { STILLE_EINKEHR_TITLE as title } from '../../../AleriaAlmanach/modules/stille-einkehr/kloster-location.mjs';
import {
  KLOSTER_FOLDER, KLOSTER_MAP_ID, KLOSTER_SLUG, KLOSTER_PLACES, KLOSTER_REFERENCE_SIZE, klosterPinId
} from '../../../shared/stille-einkehr/kloster-orte.mjs';
import { KLOSTER_DETAILS } from './kloster-details.mjs';

export const KLOSTER_PARENT_PIN = 'gwynthor-marking-065';
export const KLOSTER_IMAGE = `${KLOSTER_FOLDER}/Kartenbilder/Kloster.webp`;
const images = { normal: KLOSTER_IMAGE, pins: KLOSTER_IMAGE };
const layerNames = { normal: 'Normal', pins: 'Markierungen' };
const dataPath = `${KLOSTER_FOLDER}/data.json`;
const raster = {
  source: KLOSTER_IMAGE, width: 4096, height: 3072,
  levels: [
    { width: 2048, src: `${KLOSTER_FOLDER}/Kartenbilder/display/kloster-2048.webp` },
    { width: 4096, src: KLOSTER_IMAGE }
  ]
};
const cats = [
  { id: 'kloster-wege', label: 'Wege und Ufer', color: '#316272' },
  { id: 'kloster-hof', label: 'Höfe und Einkehr', color: '#76512a' },
  { id: 'kloster-haus', label: 'Wohnräume', color: '#713839' },
  { id: 'kloster-werk', label: 'Handwerk und Vorräte', color: '#536432' }
];

export function klosterMapRegistryEntry() {
  return {
    id: KLOSTER_MAP_ID, title, status: 'active', type: 'local',
    hierarchy: [
      { level: 'kingdom', slug: 'cenyr', title: 'Cenyr' },
      { level: 'county', slug: 'celtigerns-wacht', title: 'Celtigerns Wacht' },
      { level: 'barony', slug: 'llamrais-ankunft', title: 'Llamreis Ankunft' },
      { level: 'region', slug: 'gwynthor-bannkreis', title: 'Gwynthors Bannkreis' },
      { level: 'local', slug: KLOSTER_SLUG, title }
    ],
    folder: KLOSTER_FOLDER, config: `${KLOSTER_FOLDER}/template.config.js`, images, dataPath,
    link: `karte.html?map=${KLOSTER_MAP_ID}`
  };
}

// Ausschließlich die zugeordneten Szenen verknüpfen. Ein Gebäude kann mehrere
// bestehende Szenen enthalten, ein reiner Orientierungspunkt braucht keine.
const sceneIndex = new Map(buildStilleEinkehrModules().flatMap(entry =>
  entry.pages.filter(page => page.sessionPage).map(page => [page.commentThreadKey, {
    title: page.pageTitle, image: `/AleriaAlmanach/${page.image.slice(2)}`,
    href: `/AleriaAlmanach/AleriaAlmanach.html?entry=${entry.id}&thread=${encodeURIComponent(entry.id + '::session:' + page.commentThreadKey)}`
  }])
));

function sceneFor(key) {
  const scene = sceneIndex.get(key);
  if (!scene) throw Error(`Unbekannte Klosterszene: ${key}`);
  return scene;
}

function viewFor(place) {
  return place.image ? `/AleriaAlmanach/assets/stille-einkehr/scenes/${place.image}-v1.webp`
    : sceneFor(place.scenes[0]).image;
}

export function klosterMapConfig() {
  return {
    mapId: KLOSTER_MAP_ID, title, documentTitle: `${title} – Aleria`,
    categoryBarMode: 'used', fitAboveCategoryBar: true, householdLayer: false,
    images, layerNames, markerPresentation: 'symbols', storage: { dataPath },
    rasterImages: { normal: raster, pins: raster },
    pinSceneImages: Object.fromEntries(KLOSTER_PLACES.map(place => [klosterPinId(place.key), viewFor(place)]))
  };
}

function makePin(place) {
  const { key, at, category, type, template, scenes } = place;
  const { text, facts } = KLOSTER_DETAILS[key];
  const links = scenes.map(sceneFor).map(scene =>
    `[URL=${scene.href}]${scenes.length > 1 ? scene.title : 'Interaktive Szene im Almanach öffnen'}[/URL]`);
  return {
    id: klosterPinId(key), title: place.title,
    x: at[0] / KLOSTER_REFERENCE_SIZE[0], y: at[1] / KLOSTER_REFERENCE_SIZE[1],
    cat: `kloster-${category}`, templateId: template, kind: 'place',
    pinMarker: `/Karten/assets/icons/${place.icon}.png`, pinMarkerAnchorY: 0.976,
    pinMarkerScale: key === 'kapelle' ? 1.25 : 1,
    img: viewFor(place), imgLink: '', crest: '', crestLink: '', banner: '', bannerLink: '',
    region: 'Stille Einkehr · Bannkreis Gwynthor', house: '', faction: '', dominionId: '',
    table: [{ k: 'Typ', v: type }, ...facts.map(([k, v]) => ({ k, v }))],
    text: links.length ? `${text}\n\n${links.join(' · ')}` : text, secret: false
  };
}

export function buildKlosterMap() {
  const pins = KLOSTER_PLACES.map(makePin);
  const state = {
    pins, cats, dotSize: 80, lblSize: 50, displaySettingsVersion: 1,
    showMarkers: true, showPinLabels: false, markerPresentation: 'symbols', pinVisibilityVersion: 1,
    regionTitle: title, regionIcon: '', mapImages: images, layerNames, extraLayers: [], dominions: [],
    dm: { sessions: [], notes: '', groupStatus: {} },
    markerCatalog: pins.map(pin => ({ id: pin.id, url: pin.pinMarker, name: pin.title, group: 'Stille Einkehr' }))
  };
  return { schemaVersion: 1, dataPath, revision: 0, updatedAt: '2026-12-23T00:00:00Z',
    generatedStateHash: stateHash(state), state };
}
