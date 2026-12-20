import { previousResidentName } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-names.js';
import { sanitizeCharacterBiographyForFirestore } from '../characters/character-save-guard.js';
import { YSGELLFOR_LOCATIONS } from './ysgellfor-locations.mjs';
import { YSGELLFOR_LOCAL_FIGURES } from './ysgellfor-people.mjs';
import { YSGELLFOR_CABINS } from './ysgellfor-residences.mjs';

function locationDocument(place) {
  const link = place.id ? `/AleriaAlmanach/AleriaAlmanach.html?entry=${place.id}` : '/Karten/karte.html?map=caer-ysgellfor';
  return { title: place.title, text: place.summary, link };
}

export function buildYsgellforLocalCharacterExports() {
  return YSGELLFOR_LOCAL_FIGURES.map(person => {
    const place = YSGELLFOR_LOCATIONS.find(location => location.key === person.place);
    const cabin = YSGELLFOR_CABINS.find(home => home.resident === person.key);
    const residence = cabin || YSGELLFOR_LOCATIONS.find(location => location.key === person.residence);
    const priorName = previousResidentName(person.key);
    const birth = String(1740 - person.age);
    // Ohne Stammbaum liefert die Ortsakte selbst die genealogischen Grunddaten.
    const personalData = person.familyId ? {} : {
      birth, sex: person.gender === 'männlich' ? 'male' : person.gender === 'weiblich' ? 'female' : 'unknown', status: 'alive'
    };
    const character = {
      ...(priorName ? { aliases: [priorName] } : {}),
      id: person.worldPersonId, name: person.name, title: person.title, role: person.title,
      gender: person.gender, age: person.age, birth, race: 'Mensch',
      origin: person.origin, currentLocation: 'Caer Ysgellfor', portrait: person.portrait,
      bio: person.bio, archived: false,
      identity: { worldPersonId: person.worldPersonId },
      genealogy: { worldPersonId: person.worldPersonId, sources: [], ...personalData }
    };
    const { biography } = sanitizeCharacterBiographyForFirestore({ biography: {
      schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: person.name,
      stats: [['Name', person.name], ['Alter 1740', `${person.age} Jahre`], [person.roleLabel || 'Tätigkeit', person.title],
        [person.placeLabel, person.workplaceTitle || place.title], ...(residence && person.placeLabel !== 'Wohnort' ? [['Wohnort', residence.title]] : [])],
      biography: { portrait: person.portrait, biographyTitle: person.title, biographyText: `<p>${person.bio}</p>`,
        documentsTitle: residence && residence !== place ? 'Arbeitsort und Wohnort' : person.placeLabel,
        documents: [locationDocument(place), ...(residence && residence !== place ? [locationDocument(residence)] : [])] }
    } });
    const exportedAt = cabin || place.scene ? '2026-12-20T00:00:00.000Z'
      : person.place === 'herberge' || residence ? '2026-11-29T00:00:00.000Z' : '2026-11-28T00:00:00.000Z';
    return { type: 'aleria-character', version: 1, exportedAt, assignedTab: 'Gwynthor',
      mergeStrategy: 'replace-exported-fields', sourcePath: `Charakter Archiv Exporte/Caer Ysgellfor/${person.key}.json`,
      character: { ...character, biography } };
  });
}
