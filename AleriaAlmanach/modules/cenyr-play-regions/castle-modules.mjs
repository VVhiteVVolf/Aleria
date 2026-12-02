import { CENYR_CASTLE_ART_VERSIONS } from './castle-art-versions.mjs';
import { CENYR_CASTLE_LOCATIONS } from './castle-locations.mjs';
import { CENYR_CASTLE_WARDS } from './castle-wards.mjs';
import { MATHRAGON_CITY } from './mathragon-city.mjs';
import { CASTELL_PENDRAG } from './pendrag-castle.mjs';
import { buildCenyrPlayRegionSections, CENYR_PLAY_CITY_PATHS } from './region-sections.mjs';

const archiveTab = 'Völker & Kulturen';
function sceneImage(location, scene) {
  const version = CENYR_CASTLE_ART_VERSIONS[location.id]?.[scene.id] ?? scene.artVersion ?? 1;
  return `./assets/cenyr-play-regions/${location.id}/scenes/${scene.id}-v${version}.webp`;
}

function buildLocationScene(location, scene) {
  const isExterior = scene.id === 'aussenansicht';
  const mapUrl = `../Karten/karte.html?map=${encodeURIComponent(location.mapId)}`;
  const mapLink = isExterior ? `<p><a href="${mapUrl}" target="_blank" rel="noopener">Zur Karte</a></p>` : '';
  return {
    schemaVersion: 1,
    pageTitle: scene.title,
    commentThreadKey: scene.id,
    sessionPage: true,
    image: sceneImage(location, scene),
    imageWidth: isExterior ? 40 : 32,
    imageFit: isExterior ? 'contain' : 'cover',
    imagePosition: 'center',
    ...(isExterior ? { imageLandscape: true } : { imageTall: true }),
    sessionIntro: scene.intro.map(line => `<p>${line}</p>`).join('') + mapLink,
    sessionLocation: `${location.title} · ${scene.title}`,
    sessionStatus: 'active',
    sessionParticipants: [],
    sessionEmptyTitle: scene.title,
    sessionEmptyText: 'Hier kann eine neue Szene beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

const locationSubtitle = location => location.subtitle || `Sitz des Hauses ${location.title.slice('Castell '.length)}`;

function buildLocationModule(location, path, area = location) {
  const pages = area.scenes.map(scene => buildLocationScene(location, scene));
  const id = area === location || !area.id ? location.id : `${location.id}-${area.id}`;
  return {
    id,
    title: area.title,
    subtitle: locationSubtitle(location),
    type: location.type || 'Burg',
    category: path.at(-1),
    image: pages[0].image,
    previewImage: pages[0].image,
    symbol: location.crest,
    stamp: `${path.at(-1)} · ${path[1]} · Cenyr`,
    moduleWidth: 100,
    moduleHeight: 100,
    schemaVersion: 1,
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    sessionCast: [],
    sessionCastDetails: [],
    pages
  };
}

function buildCastleRegistrations(castle, areas) {
  const city = CENYR_PLAY_CITY_PATHS[castle.placeId];
  if (!city) throw new Error(`Kein Stadtpfad für ${castle.id}`);
  const path = [...city, castle.title];
  return [
    { sectionOnly: true, tab: archiveTab, path, icon: castle.crest, description: locationSubtitle(castle) },
    ...areas.map(area => ({ tab: archiveTab, path, entry: buildLocationModule(castle, path, area) }))
  ];
}

export function buildCenyrPlayRegistrations() {
  const sections = buildCenyrPlayRegionSections();
  const castles = CENYR_CASTLE_LOCATIONS.flatMap(castle => {
    const { title, entrance, wards } = CENYR_CASTLE_WARDS[castle.id];
    const approach = { title, scenes: [...castle.scenes, entrance] };
    return buildCastleRegistrations(castle, [approach, ...wards]);
  });
  const cityPath = CENYR_PLAY_CITY_PATHS.mathragon;
  return [...sections, ...castles, { tab: archiveTab, path: cityPath, entry: buildLocationModule(MATHRAGON_CITY, cityPath) },
    ...buildCastleRegistrations(CASTELL_PENDRAG, CASTELL_PENDRAG.areas)];
}
