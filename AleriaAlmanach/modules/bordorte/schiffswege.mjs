import { locationModuleId, locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';

export function shipRoutes(ship, decks, passages) {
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
