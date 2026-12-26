import { boundSchools } from './gebundene-magie/schools.js';
import { scholarlyEditions } from './scholarly-editions.js';
import { cantripSections } from './schnellzauber-v2/sections.js';

// The school identity is stable. Saved spells retain the sections of their own edition.
const schools = [
  { id: 'elemente', name: 'Elemente', sections: [
    { id: 'F', name: 'Feuer', subtitle: 'Glut, Wärme und verzehrende Flammen' },
    { id: 'W', name: 'Wasser', subtitle: 'Strömung, Quellen und gebundenes Eis' },
    { id: 'L', name: 'Wind', subtitle: 'Atem, Auftrieb und bewegte Luft' },
    { id: 'DN', name: 'Donner', subtitle: 'Schall, Druck und Widerhall' },
    { id: 'BL', name: 'Blitz', subtitle: 'Ladung, Entladung und Erdung' },
    { id: 'E', name: 'Erde', subtitle: 'Boden, Stein und tragende Formen' },
    { id: 'Z', name: 'Sonstiges & Zusammenspiel', subtitle: 'Wo mehrere Elemente einander begegnen' }
  ] },
  { id: 'restitution', name: 'Restitution', sections: [
    { id: 'versorgung', name: 'Notfall & Grundversorgung', subtitle: 'Den Lebensfaden halten, Wunden schließen' },
    { id: 'koerper', name: 'Gewebe & Körperaufbau', subtitle: 'Was verletzt wurde, wieder zusammenfügen' },
    { id: 'reinigung', name: 'Entgiftung & Zustandsbehandlung', subtitle: 'Die Ursache erkennen, die richtige Beeinträchtigung lösen' },
    { id: 'lebenskraft', name: 'Erholung & Lebenskraft', subtitle: 'Den geschwächten Körper zu seiner eigenen Kraft zurückführen' },
    { id: 'wahrung', name: 'Lebenswahrung & heilendes Licht', subtitle: 'Vorsorge, Schutz und ein Licht für den nächsten Atemzug' },
    { id: 'gemeinschaft', name: 'Gemeinschaft & Meisterkunst', subtitle: 'Heilung teilen, größere Wunden versorgen' }
  ] },
  ...scholarlyEditions.map(({ school }) => school)
];

const currentSchools = schools.map(school => ({
  ...school, sections: cantripSections[school.id] ?? school.sections
}));

export function listSpellCatalogSchools({ revision, includeBound = false } = {}) {
  return structuredClone(revision === 1 ? schools : includeBound ? [...currentSchools, ...boundSchools] : currentSchools);
}
export function getSpellCatalogSchool(id = 'elemente', revision) {
  const school = (revision === 1 ? schools : [...currentSchools, ...boundSchools]).find(entry => entry.id === id);
  return school ? structuredClone(school) : null;
}
