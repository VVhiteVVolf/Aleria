import art from '../../assets/bordorte/manifest.json' with { type: 'json' };
import { ariansSchiff } from './arians-schiff.mjs';
import { crewOf } from './besatzung.mjs';
import { leereFlasche } from './leere-flasche.mjs';
import { seebaer } from './seebaer.mjs';
import { shipArtwork } from './schiffsbilder.mjs';
import { berthSections, bookEntry, deckSections, overview } from './schiffsbuch.mjs';
import { registerShip } from './schiffsregister.mjs';

const fleet = new Map([leereFlasche, ariansSchiff, seebaer].map(ship => [ship.id, ship]));
export const shipIds = [...fleet.keys()];

// Each ship keeps its last authored edition when another crew changes.
export function shipEdition(id) {
  const exportedAt = id === 'arians-schiff' ? '2026-12-31T16:17:00Z' : '2026-12-30T19:00:00Z';
  return { exportedAt, edition: exportedAt.slice(0, 10) };
}

function passagesFor(decks) {
  const rooms = new Set(decks.flatMap(deck => deck.scenes.map(scene => scene.id)));
  const passages = [
    ['oberdeck', 'kajuete'], ['oberdeck', 'kartenstube'], ['kajuete', 'kartenstube'],
    ['oberdeck', 'logis'], ['oberdeck', 'kammer'], ['oberdeck', 'proviant'],
    ['logis', 'kammer'], ['logis', 'kombuese'], ['kombuese', 'proviant'], ['proviant', 'bilge']
  ];
  if (rooms.has('maate')) passages.push(['oberdeck', 'maate'], ['maate', 'kajuete']);
  for (const infirmary of ['heilkammer', 'lazarett']) {
    if (rooms.has(infirmary)) passages.push(['logis', infirmary]);
  }
  return passages;
}

function castFor(members) {
  const roster = new Map(members.map(member => [member.name, member]));
  return names => {
    const sessionCastDetails = [];
    const sessionGuests = [];
    for (const name of names) {
      const member = roster.get(name);
      if (!member?.role) throw Error(`Unbekannte Besetzung: ${name}`);
      const { characterId: id, role, portrait } = member;
      if (id) sessionCastDetails.push({ schemaVersion: 1, id, role });
      else sessionGuests.push({ name, role, portrait });
    }
    return {
      ...(sessionCastDetails.length ? { sessionCastDetails, sessionCast: sessionCastDetails.map(item => item.id) } : {}),
      ...(sessionGuests.length ? { sessionGuests } : {})
    };
  };
}

function berthStats(ship, members) {
  const residents = ship.quarters.flatMap(room => room.residents);
  const assigned = new Set(residents);
  if (assigned.size !== residents.length || residents.length !== members.length || members.some(m => !assigned.has(m.name))) {
    throw Error(`Kojenplan und Besatzung weichen ab: ${ship.title}`);
  }
  // The sources give no capacity for Arian's ship.
  if (ship.quarters.every(room => room.fixed == null)) return ship.duties;
  let fixed = 0;
  let extra = 0;
  for (const room of ship.quarters) {
    if (!Number.isInteger(room.fixed) || room.fixed < room.residents.length) throw Error(`Kojen fehlen: ${room.room}`);
    fixed += room.fixed;
    extra += room.extra ?? 0;
  }
  return [['Feste Kojen', String(fixed)], ['Reserve', extra + ' Hängematten'], ['Plätze insgesamt', String(fixed + extra)]];
}

function bookFor({ hierarchyPage, members }) {
  return (ship, routes, illustration) => {
    const image = illustration(ship.id);
    const stats = berthStats(ship, members);
    return bookEntry(ship, image, [
      overview('Deckplan', 'deckplan', image, ship.intro, [ship.captain, ...stats.slice(0, 2)],
        deckSections(ship.decks, routes), { imageWidth: 41, imagePosition: ship.coverPosition }),
      overview('Kojenplan', 'kojenplan', illustration('logis'), ship.berths, stats, berthSections(ship.quarters, routes)),
      hierarchyPage
    ]);
  };
}

export function buildShipRegistrations(id) {
  const ship = fleet.get(id);
  if (!ship) throw Error(`Unbekanntes Schiff: ${id}`);
  const crew = crewOf(id);
  return registerShip({
    ship, description: ship.description, decks: ship.decks, passages: passagesFor(ship.decks),
    artwork: shipArtwork(art, id), shipBook: bookFor(crew), sceneCast: castFor(crew.members)
  });
}
