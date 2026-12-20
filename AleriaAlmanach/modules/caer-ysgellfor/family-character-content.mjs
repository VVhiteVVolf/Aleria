import { YSGELLFOR_FAMILY, YSGELLFOR_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/ysgellfor-family.js';
import { createFamilyCandidates, buildFamilyPersonViewUrl, buildImportedCharacter } from '../character-genealogy/genealogy-mapping.js';

const authoredAt = '2026-11-28T00:00:00.000Z';

export function buildResidentCharacterCandidates(family, residents) {
  const residentIds = new Set(residents.map(person => person.id));
  const { id, houseProfile } = family.document;
  return createFamilyCandidates({ id, folderPath: houseProfile.folderPath, family })
    .filter(candidate => residentIds.has(candidate.personId))
    .map(candidate => ({ ...candidate, url: buildFamilyPersonViewUrl(candidate) }));
}

// Der Hauptbaum liefert Ehe und Kinder. Die Herkunftsakte ergänzt die Eltern
// derselben Weltperson, ohne einen zweiten Ortsdatensatz anzulegen.
export function withBirthParents(entries, candidates, families) {
  const households = new Map(families.map(family => [family.document.id, family]));
  const primary = new Map(candidates.map(candidate => [candidate.worldPersonId, candidate]));
  return entries.map(entry => {
    const { character } = entry;
    const candidate = primary.get(character.id);
    if (candidate?.familyRole !== 'married') return entry;
    const spouse = households.get(candidate.familyId).persons.find(p => p.id === candidate.personId);
    const origin = spouse.extensions.birthFamilyId;
    if (!origin) return entry;
    const family = households.get(origin);
    const child = family?.persons.find(p => p.worldPersonId === character.id && p.familyRole === 'core');
    if (!child) throw new Error('Herkunftsakte fehlt für ' + character.name);
    const [birth] = buildResidentCharacterCandidates(family, [child]);
    const { parents } = birth.relationships;
    if (!parents.length) throw new Error('Eltern fehlen für ' + character.name);
    const relationships = { ...candidate.relationships, parents };
    return { ...entry, character: { ...character, genealogy: { ...character.genealogy, relationships } } };
  });
}

export function buildResidentCharacterExports(residents, candidates) {
  const byId = new Map(candidates.map(candidate => [candidate.personId, candidate]));
  return residents.map(person => {
    const candidate = byId.get(person.id);
    if (candidate?.worldPersonId !== person.worldPersonId) throw new Error(`Stammbaumidentität fehlt für ${person.name}.`);
    return {
      type: 'aleria-character', version: 1, exportedAt: person.exportedAt || authoredAt, assignedTab: 'Gwynthor',
      sourcePath: `Charakter Archiv Exporte/Caer Ysgellfor/${person.id}.json`,
      character: {
        ...buildImportedCharacter(candidate, null, authoredAt),
        id: person.worldPersonId,
        name: person.name,
        role: person.title,
        race: 'Mensch',
        age: 1740 - Number(person.birth),
        portrait: person.portrait,
        currentLocation: person.currentLocation || 'Caer Ysgellfor · Bannkreis Gwynthor',
        origin: 'Rheunwaith · Cenyr',
        bio: person.notes
      }
    };
  });
}

export function buildYsgellforFamilyCharacterCandidates() {
  return buildResidentCharacterCandidates(YSGELLFOR_FAMILY, YSGELLFOR_LOCAL_PERSONS);
}

export function buildYsgellforFamilyCharacterExports(candidates = buildYsgellforFamilyCharacterCandidates()) {
  return buildResidentCharacterExports(YSGELLFOR_LOCAL_PERSONS, candidates);
}
