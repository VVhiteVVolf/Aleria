import { locationModuleId } from '../cenyr-play-regions/location-scene-modules.mjs';
import { weatherDecks } from './aufbauten.mjs';
import { lowerDecks } from './unter-deck.mjs';

export const decks = [...weatherDecks, ...lowerDecks];

// Record each physical passage once. The links at both ends use the same
// module ids and thread keys as the archive and the scene transition picker.
export const passages = [
  ['hauptmast', 'waffenkammer'], ['hauptmast', 'idwals-kajuete'], ['hauptmast', 'trevors-kammer'],
  ['hauptmast', 'kartenstube'], ['hauptmast', 'wachkammer'], ['hauptmast', 'logis'], ['hauptmast', 'proviant'],
  ['trevors-kammer', 'idwals-kajuete'], ['idwals-kajuete', 'kartenstube'],
  ['waffenkammer', 'bordwache'], ['logis', 'wachkammer'], ['logis', 'bordwache'],
  ['logis', 'kombuese'], ['kombuese', 'proviant'], ['proviant', 'bilge']
];

// Empty former scenes retain their links. The destination owns all new play.
const formerScenes = {
  hauptmast: ['hauptdeck::session:beiboot', 'hauptdeck::session:kraehennest',
    'vorderkastell::session:bug', 'achterkastell::session:pinne'],
  waffenkammer: ['vorderkastell::session:waffenkammer'],
  logis: ['zwischendeck::session:verbandsplatz'],
  proviant: ['unterraum::session:segellast']
};

export function sceneAliases(ship, deck) {
  const entryId = locationModuleId(ship, deck);
  return deck.scenes.flatMap(({ id }) => (formerScenes[id] ?? []).map(previous => ({
    from: `${ship.id}-${previous}`,
    to: `${entryId}::session:${id}`
  })));
}
