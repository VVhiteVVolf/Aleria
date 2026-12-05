import { NORTHERN_FARMS } from '../../../../shared/gwynthor-northern-farms/northern-farms.mjs';
import { LLAMREIS_REGISTRY_PLACES } from './llamreis-registry-places.generated.js';

const root = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft'];
const gwynthor = [...root, 'Gwynthor'];
const formerGwynthor = [...root, 'Bannkreis Gwynthor'];
const relocatedFarms = new Set(NORTHERN_FARMS.map(farm => farm.seat));

export const LLAMREIS_REGISTRY_FOLDERS = LLAMREIS_REGISTRY_PLACES.map(place => {
  const path = place.parent ? [...root, place.parent, place.name] : [...root, place.name];
  const aliases = [...(place.aliases || []), ...(place.name === 'Llysfaen' ? ['Lysfaen'] : [])];
  const formerPaths = aliases.map(alias => [...path.slice(0, -1), alias]);
  if (place.name === 'Gwynthor') {
    formerPaths.push(formerGwynthor, [...root, 'Gwynthors Bannkreis'], [...root, 'Bürgerliche', 'Gwynthor'],
      [...root, 'Herrschaft der Gafyr'], [...root, 'Herrschaft der Saethwyr']);
  }
  if (place.name === 'Gwaulwyn') formerPaths.push(['Cenyr', 'Celtigerns Wacht', 'Herrschaft der Gafyr', place.name]);
  if (place.parent === 'Gwynthor') formerPaths.push(...[place.name, ...aliases].map(name => [...formerGwynthor, name]));
  const formerFarmPath = relocatedFarms.has(place.name) ? [...root, place.name] : null;
  if (formerFarmPath) formerPaths.push(formerFarmPath);
  return {
    path,
    ...(place.description ? { description: place.description } : {}),
    ...(place.icon ? { icon: place.icon } : {}),
    ...(aliases.length ? { searchTerms: aliases } : {}),
    formerPaths,
    ...(place.parent === 'Gwynthor' ? {
      currentSeatFrom: [gwynthor, formerGwynthor, ...(formerFarmPath ? [formerFarmPath] : [])],
    } : {}),
  };
});
