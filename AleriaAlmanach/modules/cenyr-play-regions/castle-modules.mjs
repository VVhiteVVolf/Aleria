import { CENYR_CASTLE_ART_VERSIONS } from './castle-art-versions.mjs';
import { CASTLE_AREA_CONNECTIONS } from './castle-area-connections.mjs';
import { CASTELL_ARWYDD_COMPLEX } from './castell-arwydd-complex.mjs';
import { CASTELL_CEIRWYN_COMPLEX } from './castell-ceirwyn-complex.mjs';
import { CASTELL_GWEFRYDD_COMPLEX } from './castell-gwefrydd-complex.mjs';
import { CASTELL_PENDRAG_COMPLEX } from './castell-pendrag-complex.mjs';
import { CENYR_CASTLE_LOCATIONS } from './castle-locations.mjs';
import { CENYR_CASTLE_WARDS } from './castle-wards.mjs';
import { buildLocationModule, CENYR_PLAY_ARCHIVE_TAB, locationModuleId, locationSceneLink } from './location-scene-modules.mjs';
import { MATHRAGON_CITY } from './mathragon-city.mjs';
import { CASTELL_PENDRAG } from './pendrag-castle.mjs';
import { buildCenyrPlayRegionSections, CENYR_PLAY_CITY_PATHS } from './region-sections.mjs';
import { buildUathneachsHeimRegistrations } from './uathneachs-heim.mjs';

const complexes = {
  'castell-arwydd': CASTELL_ARWYDD_COMPLEX,
  'castell-ceirwyn': CASTELL_CEIRWYN_COMPLEX,
  'castell-gwefrydd': CASTELL_GWEFRYDD_COMPLEX,
  'castell-pendrag': CASTELL_PENDRAG_COMPLEX
};

function sceneImage(location, scene) {
  const version = scene.artVersion ?? CENYR_CASTLE_ART_VERSIONS[location.id]?.[scene.id] ?? 1;
  return `./assets/cenyr-play-regions/${location.id}/scenes/${scene.id}-v${version}.webp`;
}

const locationSubtitle = location => location.subtitle || `Sitz des Hauses ${location.title.slice('Castell '.length)}`;

function buildCastleLocationModule(location, path, area = location, passages = '') {
  const model = { ...location, symbol: location.crest, subtitle: locationSubtitle(location), type: location.type || 'Burg' };
  const mapUrl = `../Karten/karte.html?map=${encodeURIComponent(location.mapId)}`;
  return buildLocationModule(model, path, area, {
    getSceneImage: scene => sceneImage(location, scene),
    getIntroSupplement: (scene, index) => {
      const mapLink = scene.id === 'aussenansicht' ? `<p><a href="${mapUrl}" target="_blank" rel="noopener">Zur Karte</a></p>` : '';
      const interiorLink = index === 0 && area.interiorMapId
        ? `<p><a href="../Karten/karte.html?map=${encodeURIComponent(area.interiorMapId)}" target="_blank" rel="noopener">Innenplan öffnen</a></p>` : '';
      return mapLink + interiorLink + (index === 0 ? passages : '');
    }
  });
}

function extendCastleAreas(castle, baseAreas) {
  const areas = new Map(baseAreas.map(area => [area.id || '', area]));
  for (const { id, title, scenes, interiorMapId } of complexes[castle.id] || []) {
    const previous = areas.get(id);
    if (!previous && (!id || !title)) throw new Error(`Ungültiger Burgbereich für ${castle.id}: ${id}`);
    areas.set(id, { id, title: title ?? previous.title, scenes: [...(previous?.scenes ?? []), ...scenes],
      ...(interiorMapId && { interiorMapId }) });
  }
  const scenes = [...areas.values()].flatMap(area => area.scenes.map(scene => scene.id));
  if (new Set(scenes).size !== scenes.length) throw new Error(`Doppelte Szenenkennung für ${castle.id}`);
  return areas;
}

function buildAreaPassages(castle, areas) {
  const passages = new Map();
  for (const [left, right] of CASTLE_AREA_CONNECTIONS[castle.id] || []) {
    for (const [from, to] of [[left, right], [right, left]]) {
      const target = areas.get(to);
      if (!areas.has(from) || !target?.scenes.length || from === to) throw new Error(`Ungültiger Burgzugang für ${castle.id}: ${from} → ${to}`);
      const id = locationModuleId(castle, target);
      const links = passages.get(from) || [];
      links.push(`<li>${locationSceneLink(id, target.scenes[0].id, target.title)}</li>`);
      passages.set(from, links);
    }
  }
  return passages;
}

function buildCastleRegistrations(castle, areas) {
  const city = CENYR_PLAY_CITY_PATHS[castle.placeId];
  if (!city) throw new Error(`Kein Stadtpfad für ${castle.id}`);
  const path = [...city, castle.title];
  const expanded = extendCastleAreas(castle, areas);
  const passages = buildAreaPassages(castle, expanded);
  return [
    { sectionOnly: true, tab: CENYR_PLAY_ARCHIVE_TAB, path, icon: castle.crest, description: locationSubtitle(castle) },
    ...[...expanded].map(([id, area]) => {
      const links = passages.get(id);
      return { tab: CENYR_PLAY_ARCHIVE_TAB, path, entry: buildCastleLocationModule(castle, path, area,
        links ? `<p>Weiter in der Burg</p><ul>${links.join('')}</ul>` : '') };
    })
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
  return [...sections, ...castles, { tab: CENYR_PLAY_ARCHIVE_TAB, path: cityPath, entry: buildCastleLocationModule(MATHRAGON_CITY, cityPath) },
    ...buildCastleRegistrations(CASTELL_PENDRAG, CASTELL_PENDRAG.areas), ...buildUathneachsHeimRegistrations()];
}
