import { locationModuleId, locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { weatherDecks } from './aufbauten.mjs';
import { lowerDecks } from './unter-deck.mjs';

export const decks = [...weatherDecks, ...lowerDecks];

// Record each physical passage once. The links at both ends use the same
// module ids and thread keys as the archive and the scene transition picker.
const passages = [
  ['hauptmast', 'beiboot'], ['hauptmast', 'kraehennest'], ['hauptmast', 'bug'],
  ['hauptmast', 'pinne'], ['hauptmast', 'logis'], ['hauptmast', 'proviant'],
  ['bug', 'waffenkammer'], ['waffenkammer', 'bordwache'], ['waffenkammer', 'beiboot'],
  ['pinne', 'idwals-kajuete'], ['pinne', 'trevors-kammer'], ['pinne', 'kartenstube'],
  ['pinne', 'wachkammer'], ['trevors-kammer', 'idwals-kajuete'], ['idwals-kajuete', 'kartenstube'],
  ['logis', 'wachkammer'], ['logis', 'bordwache'], ['logis', 'kombuese'],
  ['logis', 'verbandsplatz'], ['verbandsplatz', 'hauptmast'], ['kombuese', 'proviant'],
  ['proviant', 'segellast'], ['segellast', 'bilge']
];

export function shipRoutes(ship) {
  const links = new Map();
  const neighbors = new Map();
  for (const deck of decks) {
    for (const scene of deck.scenes) {
      if (links.has(scene.id)) throw Error(`Doppelter Schauplatz: ${scene.id}`);
      links.set(scene.id, locationSceneLink(locationModuleId(ship, deck), scene.id, scene.title));
      neighbors.set(scene.id, new Set());
    }
  }
  for (const [a, b] of passages) {
    if (!links.has(a) || !links.has(b) || a === b || neighbors.get(a).has(b)) {
      throw Error(`Ungültiger Bordweg: ${a} / ${b}`);
    }
    neighbors.get(a).add(b);
    neighbors.get(b).add(a);
  }
  function link(id) {
    if (!links.has(id)) throw Error(`Unbekannter Schauplatz: ${id}`);
    return links.get(id);
  }
  return {
    link,
    exits(id) {
      return [...neighbors.get(id)].map(link).join(' · ');
    }
  };
}
