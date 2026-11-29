import { sanitizeCharacterBiographyForFirestore } from '../characters/character-save-guard.js';
import { YSGELLFOR_LOCATIONS } from './ysgellfor-locations.mjs';
import { YSGELLFOR_LOCAL_FIGURES } from './ysgellfor-people.mjs';

export function buildYsgellforLocalCharacterExports() {
  return YSGELLFOR_LOCAL_FIGURES.map(person => {
    const place = YSGELLFOR_LOCATIONS.find(location => location.key === person.place);
    const character = {
      id: person.worldPersonId, name: person.name, title: person.title, role: person.title,
      gender: person.gender, age: person.age, birth: String(1740 - person.age), race: 'Mensch',
      origin: person.origin, currentLocation: 'Caer Ysgellfor', portrait: person.portrait,
      bio: person.bio, archived: false,
      identity: { worldPersonId: person.worldPersonId },
      genealogy: { worldPersonId: person.worldPersonId, sources: [] }
    };
    const { biography } = sanitizeCharacterBiographyForFirestore({ biography: {
      schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: person.name,
      stats: [['Name', person.name], ['Alter 1740', `${person.age} Jahre`], [person.roleLabel || 'Tätigkeit', person.title], [person.placeLabel, place.title]],
      biography: { portrait: person.portrait, biographyTitle: person.title, biographyText: `<p>${person.bio}</p>`,
        documentsTitle: person.placeLabel, documents: [{ title: place.title, text: place.summary,
          link: `/AleriaAlmanach/AleriaAlmanach.html?entry=${place.id}` }] }
    } });
    const exportedAt = person.place === 'herberge' ? '2026-11-29T00:00:00.000Z' : '2026-11-28T00:00:00.000Z';
    return { type: 'aleria-character', version: 1, exportedAt, assignedTab: 'Gwynthor',
      mergeStrategy: 'replace-exported-fields', sourcePath: `Charakter Archiv Exporte/Caer Ysgellfor/${person.key}.json`,
      character: { ...character, biography } };
  });
}
