import { buildLocationModule, CENYR_PLAY_ARCHIVE_TAB } from '../cenyr-play-regions/location-scene-modules.mjs';
import { shipRoutes } from './schiffswege.mjs';

const parentSections = [
  { icon: './modules/archive/thumbnails/tiefenwyrm-icons-mobile-orte-v1.webp',
    description: 'Schauplätze, die mit ihren Bewohnern reisen.' },
  { icon: './modules/archive/thumbnails/weltpfade-schiffe.webp',
    description: 'An Bord der Schiffe Alerias.' }
];

function sceneViews(scene, illustration) {
  if (!scene.views?.length) return {};
  return {
    imageTabLabel: scene.imageLabel,
    imageTabs: scene.views.map(({ id, label }) => ({ label, image: illustration(id) }))
  };
}

function deckModule(deck, { ship, path, routes, artwork, sceneCast, sceneAliases }) {
  const { illustration, sidebarIcon } = artwork;
  const location = {
    id: ship.id, type: ship.type, symbol: ship.symbol,
    title: `${ship.title} · ${deck.title}`, subtitle: deck.subtitle
  };
  const entry = buildLocationModule(location, path, deck, {
    getSceneImage: scene => illustration(scene.id),
    getIntroSupplement: scene => `<p><strong>Hier anzutreffen</strong> · ${scene.cast.join(', ')}</p>`
      + `<p><strong>Wege an Bord</strong> · ${routes.exits(scene.id)}</p>`
      + `<p><a href="./AleriaAlmanach.html?entry=${ship.id}">Zum Deckplan</a></p>`
  });
  const pages = entry.pages.map((page, index) => {
    const scene = deck.scenes[index];
    return {
      ...page, ...sceneViews(scene, illustration), ...sceneCast(scene.cast), enableComments: true,
      imagePosition: scene.imagePosition ?? page.imagePosition,
      sessionEmptyText: scene.hint, sessionHint: scene.hint
    };
  });
  const aliases = sceneAliases?.(ship, deck) ?? [];
  return {
    ...entry, previewImage: sidebarIcon(deck.id), stamp: ship.title, pages,
    ...(aliases.length ? { commentThreadAliases: aliases } : {})
  };
}

export function registerShip({ ship, description, decks, passages, artwork, shipBook, sceneCast, sceneAliases }) {
  const tab = CENYR_PLAY_ARCHIVE_TAB;
  const parentPath = ['Mobile Orte', 'Schiff'];
  const path = [...parentPath, ship.title];
  const folder = { icon: ship.symbol, description };
  if (ship.previousTitle) folder.previousPath = [...parentPath, ship.previousTitle];
  const sections = [...parentSections, folder];
  const routes = shipRoutes(ship, decks, passages);
  const book = { ...shipBook(ship, routes, artwork.illustration), previewImage: artwork.sidebarIcon('schiffsbuch') };
  const context = { ship, path, routes, artwork, sceneCast, sceneAliases };
  const entries = [book, ...decks.map(deck => deckModule(deck, context))];
  return [
    ...sections.map((section, index) => ({ tab, path: path.slice(0, index + 1), sectionOnly: true, ...section })),
    ...entries.map(entry => ({ tab, path, entry }))
  ];
}
