import { overview, deckSections, berthSections, bookEntry } from '../bordorte/schiffsbuch.mjs';
import { decks } from './deckplan.mjs';
import { crewHierarchyPage, quarters } from './besatzung.mjs';

function deckPlan(routes, image) {
  const areas = deckSections(decks, routes);
  return overview('Deckplan', 'deckplan', image,
    'Die Tiefenwyrm trägt schwarzrote Segel an drei Masten. Am Vorsteven reckt ein geschnitzter weißer Drache mit roten Augen den schmalen Kopf über die Gischt. Von <strong>Gwynthor</strong> aus jagt Sir Idwal Draig Piraten vor der Küste von Celtigerns Wacht und geleitet Handelsschiffe durch die westlichen Gewässer. Die Seeleute erzählen, schon sein Urgroßvater Cahir der Schwarze sei mit dieser schnellen Kogge gefahren. Ihren Namen gab ihr Idwal zur Erinnerung an den gefallenen Drachenfürsten Uffyrmael.',
    [['Kapitän', 'Sir Idwal Draig'], ['Feste Kojen', String(fixed)], ['Reserve', `${extra} Hängematten`]], areas,
    { imageWidth: 37, imagePosition: 'center 52%' });
}

const fixed = quarters.reduce((sum, room) => sum + room.fixed, 0);
const extra = quarters.reduce((sum, room) => sum + (room.extra || 0), 0);

function berthPlan(routes, image) {
  const rooms = berthSections(quarters, routes);
  return overview('Kojenplan', 'kojenplan', image,
    'Jedes Mitglied der Stammbesatzung hat eine eigene Koje. Kommt Verstärkung mit, werden nach dem Essen die Hängematten im Logis aufgespannt. Die Liege hinter dem Segeltuch bleibt den Kranken und Verwundeten vorbehalten. Bwmbo und Uffel suchen sich ihre Plätze selbst.',
    [['Feste Kojen', String(fixed)], ['Zusätzliche Hängematten', String(extra)], ['Höchstens an Bord', `${fixed + extra} Menschen`]], rooms);
}

export function shipBook(ship, routes, illustration) {
  const image = illustration(ship.id);
  return bookEntry({ ...ship, category: 'Schwere Kriegskogge', stamp: 'Haus Draig · Heimathafen Gwynthor' }, image, [
    deckPlan(routes, image),
    berthPlan(routes, illustration('logis')),
    crewHierarchyPage()
  ]);
}
