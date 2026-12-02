import { SELFAEN_FAMILY_ID, SELFAEN_NAME, SELFAEN_WORKSHOP_ID, selfaenPortraitHref } from '../../../shared/selfaen/selfaen-family.mjs';
import { buildFamilyPersonViewUrl, buildImportedCharacter, createFamilyCandidates } from '../character-genealogy/genealogy-mapping.js';
import { sanitizeCharacterBiographyForFirestore } from '../characters/character-save-guard.js';
import { paragraphs, SELFAEN_LOCATION, SELFAEN_WORKSHOP_STAFF, SELFAEN_WORKSHOP_TITLE, selfaenHouseDocument } from './selfaen-details.mjs';

export const SELFAEN_CHARACTER_FEATURE = SELFAEN_WORKSHOP_ID;
const authoredAt = '2026-12-02T03:37:33.000Z';

export function buildSelfaenCharacterCandidates(records) {
  const record = records.find(candidate => candidate.id === SELFAEN_FAMILY_ID);
  if (!record) throw new Error('Die Sêlfaen-Familienakte fehlt im Stammbaumregister.');
  const staffIds = new Set(SELFAEN_WORKSHOP_STAFF.map(person => person.id));
  return createFamilyCandidates(record).filter(candidate => staffIds.has(candidate.personId));
}

function buildBiography(person, candidate, portrait) {
  const documents = [
    selfaenHouseDocument,
    { title: 'Person im Stammbaum', text: 'Lebensdaten und Verwandtschaft in der Familienakte.', link: buildFamilyPersonViewUrl(candidate) },
    { title: SELFAEN_WORKSHOP_TITLE, text: 'Werkstattleute, Güter, Dienste und Szenen in der Kirchenschmiede.', link: `../AleriaAlmanach/AleriaAlmanach.html?entry=${SELFAEN_WORKSHOP_ID}` }
  ];
  return sanitizeCharacterBiographyForFirestore({ biography: {
    schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: person.name,
    stats: [['Name', person.name], ['Geburt', person.birth], ['Alter 1740', `${person.age} Jahre`], ['Aufgabe', person.title]],
    biography: { portrait, biographyTitle: 'Familie und Werkstatt', biographyText: paragraphs(person.notes), documentsTitle: 'Verknüpfte Akten', documents }
  } }).biography;
}

export function buildSelfaenCharacterExports(candidates) {
  const byId = new Map(candidates.map(candidate => [candidate.personId, candidate]));
  return SELFAEN_WORKSHOP_STAFF.map(person => {
    const candidate = byId.get(person.id);
    if (candidate?.worldPersonId !== person.worldPersonId || candidate.status !== 'alive') {
      throw new Error(`Abweichende Stammbaumidentität für ${person.name}.`);
    }
    const portrait = selfaenPortraitHref(person);
    return {
      type: 'aleria-character', version: 1, exportedAt: authoredAt, assignedTab: 'Gwynthor',
      mergeStrategy: 'replace-exported-fields', sourcePath: `Charakter Archiv Exporte/Kirchenschmiede Sêlfaen/${person.id}.json`,
      character: {
        ...buildImportedCharacter(candidate, null, authoredAt), id: person.worldPersonId,
        identity: { worldPersonId: person.worldPersonId }, name: person.name, title: person.title, role: person.title,
        race: 'Mensch', age: person.age, origin: 'Rheunwaith · Cenyr', currentLocation: SELFAEN_LOCATION,
        fraktion: SELFAEN_NAME, portrait, bio: person.notes, biography: buildBiography(person, candidate, portrait)
      }
    };
  });
}
