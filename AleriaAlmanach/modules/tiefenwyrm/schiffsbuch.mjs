import { decks } from './deckplan.mjs';
import { crewHierarchyPage, quarters } from './besatzung.mjs';

function overview(pageTitle, key, image, description, stats, sceneBlocks, imagePosition = 'center') {
  return {
    schemaVersion: 1, pageTitle, commentThreadKey: key, enableComments: false,
    image, imageWidth: 32, imageTall: true, imageFit: 'cover', imagePosition,
    description, stats, sceneBlocks
  };
}

function deckPlan(routes, image) {
  const areas = decks.map(deck => ({
    type: 'intro',
    text: `<strong>${deck.title}</strong><p>${deck.route}</p>`
      + `<p>${deck.scenes.map(scene => routes.link(scene.id)).join(' · ')}</p>`
  }));
  return overview('Deckplan', 'deckplan', image,
    'Von <strong>Gwynthor</strong> aus jagt Sir Idwal Draig Piraten vor der Küste von Celtigerns Wacht und geleitet Handelsschiffe durch die westlichen Gewässer. Die Seeleute erzählen, schon sein Urgroßvater Cahir der Schwarze sei mit dieser schnellen Kogge gefahren. Ihren Namen gab ihr Idwal zur Erinnerung an den gefallenen Drachenfürsten Uffyrmael.',
    [['Kapitän', 'Sir Idwal Draig'], ['Feste Kojen', String(fixed)], ['Reserve', `${extra} Hängematten`]], areas, 'center 74%');
}

const fixed = quarters.reduce((sum, room) => sum + room.fixed, 0);
const extra = quarters.reduce((sum, room) => sum + (room.extra || 0), 0);

function berthPlan(routes, image) {
  const rooms = quarters.map(room => ({
    type: 'intro',
    text: `<strong>${routes.link(room.room)} · ${room.fixed === 1 ? '1 Koje' : room.fixed + ' Kojen'}${room.extra ? ' und ' + room.extra + ' Hängematten' : ''}</strong>`
      + `<p>${room.residents.join(', ')}</p><p>${room.note}</p>`
  }));
  return overview('Kojenplan', 'kojenplan', image,
    'Jedes Mitglied der Stammbesatzung hat eine eigene Koje. Kommt Verstärkung mit, werden nach dem Essen die Hängematten im Logis aufgespannt. Die Liege hinter dem Segeltuch bleibt den Kranken und Verwundeten vorbehalten. Bwmbo und Uffel suchen sich ihre Plätze selbst.',
    [['Feste Kojen', String(fixed)], ['Zusätzliche Hängematten', String(extra)], ['Höchstens an Bord', `${fixed + extra} Menschen`]], rooms);
}

export function shipBook(ship, routes, illustration) {
  const image = illustration(ship.id);
  return {
    schemaVersion: 1, id: ship.id, title: 'Tiefenwyrm · Schiffsbuch',
    subtitle: 'Deckplan, Quartiere und Mannschaft', type: 'Schiff', category: 'Schwere Kriegskogge',
    stamp: 'Haus Draig · Heimathafen Gwynthor', image, previewImage: image, symbol: ship.symbol,
    moduleWidth: 100, moduleHeight: 100, multipage: true,
    appendCommentsPage: false, enablePageComments: false,
    pages: [
      deckPlan(routes, image),
      berthPlan(routes, illustration('logis')),
      crewHierarchyPage()
    ]
  };
}
