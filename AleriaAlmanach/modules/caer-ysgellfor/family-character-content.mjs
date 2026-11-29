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

export function buildResidentCharacterExports(residents, candidates) {
  const byId = new Map(candidates.map(candidate => [candidate.personId, candidate]));
  return residents.map(person => {
    const candidate = byId.get(person.id);
    if (candidate?.worldPersonId !== person.worldPersonId) throw new Error(`Stammbaumidentität fehlt für ${person.name}.`);
    return {
      type: 'aleria-character', version: 1, exportedAt: authoredAt, assignedTab: 'Gwynthor',
      sourcePath: `Charakter Archiv Exporte/Caer Ysgellfor/${person.id}.json`,
      character: {
        ...buildImportedCharacter(candidate, null, authoredAt),
        id: person.worldPersonId,
        name: person.name,
        role: person.title,
        race: 'Mensch',
        age: 1740 - Number(person.birth),
        portrait: person.portrait,
        currentLocation: 'Caer Ysgellfor · Bannkreis Gwynthor',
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
