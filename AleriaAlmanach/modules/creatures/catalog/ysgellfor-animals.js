import { YSGELLFOR_ANIMALS } from '../../caer-ysgellfor/ysgellfor-animals.mjs';
import { createHouseholdCompanion } from './household-companion-profiles.js';

const ownerName = 'Caer Ysgellfor';

export const YSGELLFOR_CREATURES = YSGELLFOR_ANIMALS.map(animal => {
  const creature = createHouseholdCompanion({
    profile: animal.size === 'Klein' ? 'lapdog' : 'dog', slug: animal.key, ownerSlug: 'caer-ysgellfor', ownerId: '', ownerName,
    name: animal.name, species: animal.species, level: animal.level, portrait: animal.portrait,
    location: 'Gwynthor', house: ownerName, habitat: 'Caer Ysgellfor · Bannkreis Gwynthor',
    description: animal.bio, bonds: `Burghund von Caer Ysgellfor. Betreuung durch ${animal.caretaker}.`
  });
  return {
    ...creature, id: animal.id, itemOrigin: null,
    biography: { ...creature.biography, facts: [
      { label: 'Alter', value: `${animal.age} Jahre` }, { label: 'Geschlecht', value: animal.gender },
      { label: 'Aufgabe', value: animal.role }, { label: 'Aussehen', value: animal.appearance },
      { label: 'Besitz', value: ownerName }, { label: 'Betreuung', value: animal.caretaker }
    ] },
    loot: { ...creature.loot, notes: 'Burghund der Straßenburg.' }
  };
});
