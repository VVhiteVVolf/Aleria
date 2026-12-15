import { formatAge } from '../domain/person-presentation.js';

export function biographyStats(person) {
  return [
    ['Vollständiger Name', person.name],
    ['Tätigkeit', person.title],
    ['Geboren', person.birth],
    ['Gestorben', person.death || (person.status === 'dead' ? 'Jahr unbekannt' : '')],
    ['Alter', person.status === 'dead' && !person.death ? '' : formatAge(person)]
  ].filter(([, value]) => value).map(([label, value]) => ({ label, value }));
}

export function addPersonBiography(person, attestation, portraitPages, text = person.notes) {
  if (!text || person.extensions?.biographyModule !== undefined) return person;
  return {
    ...person,
    extensions: {
      ...person.extensions,
      biographyModule: {
        schema: 'aleria.biography-module',
        schemaVersion: 1,
        stats: biographyStats(person),
        biography: {
          ...portraitPages,
          biographyTitle: 'Aus der Familienchronik',
          biographyText: text,
          footer: attestation === 'source' ? 'Lebensdaten und ergänzte Verwandtschaft im Entwurf' : 'Genealogischer Entwurf'
        }
      }
    }
  };
}
