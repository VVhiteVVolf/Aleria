import { buildLocationModule, CENYR_PLAY_ARCHIVE_TAB } from '../cenyr-play-regions/location-scene-modules.mjs';
import art from '../../assets/tiefenwyrm/manifest.json' with { type: 'json' };
import { sceneCast } from './besatzung.mjs';
import { decks, shipRoutes } from './deckplan.mjs';
import { shipBook } from './schiffsbuch.mjs';

const ship = {
  id: 'tiefenwyrm', title: 'Tiefenwyrm', type: 'Schiff',
  symbol: '../Kontinente/modules/administration/assets/tiefenwyrm-mannschaft.png'
};
const path = ['Mobile Orte', 'Schiff', ship.title];
const sections = [
  { icon: './modules/archive/thumbnails/tiefenwyrm-icons-mobile-orte-v1.webp',
    description: 'Schauplätze, die mit ihren Bewohnern reisen.' },
  { icon: './modules/archive/thumbnails/weltpfade-schiffe.webp',
    description: 'An Bord der Schiffe Alerias.' },
  { icon: ship.symbol, description: 'Sir Idwal Draigs schwere Kriegskogge aus Gwynthor.' }
];

function illustration(key) {
  const item = art.active.find(image => image.key === key);
  if (!item) throw Error(`Fehlendes Szenenbild der Tiefenwyrm: ${key}`);
  return item.path.replace(/^AleriaAlmanach\//, './');
}

function deckModule(deck, routes) {
  const location = { ...ship, title: `${ship.title} · ${deck.title}`, subtitle: deck.subtitle };
  const entry = buildLocationModule(location, path, deck, {
    getSceneImage: scene => illustration(scene.id),
    getIntroSupplement: scene => `<p><strong>Hier anzutreffen</strong> · ${scene.cast.join(', ')}</p>`
      + `<p><strong>Wege an Bord</strong> · ${routes.exits(scene.id)}</p>`
      + `<p><a href="./AleriaAlmanach.html?entry=${ship.id}">Zum Deckplan</a></p>`
  });
  const pages = entry.pages.map((page, index) => {
    const scene = deck.scenes[index];
    return {
      ...page, ...sceneCast(scene.cast), enableComments: true,
      imagePosition: scene.imagePosition ?? page.imagePosition,
      sessionEmptyText: scene.hint, sessionHint: scene.hint
    };
  });
  return { ...entry, stamp: location.title, pages };
}

export function buildTiefenwyrmRegistrations() {
  const tab = CENYR_PLAY_ARCHIVE_TAB;
  const routes = shipRoutes(ship);
  const entries = [shipBook(ship, routes, illustration), ...decks.map(deck => deckModule(deck, routes))];
  return [
    ...sections.map((section, index) => ({ tab, path: path.slice(0, index + 1), sectionOnly: true, ...section })),
    ...entries.map(entry => ({ tab, path, entry }))
  ];
}
