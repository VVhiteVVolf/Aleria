import { ALERIA_CURRENT_YEAR } from '../../../Stammbäume/assets/js/config/chronology.js';
import { HOUSE_BRANWYDD_FAMILY as family } from '../../../Stammbäume/assets/js/data/house-branwydd-family.js';
import { buildFamilyPersonViewUrl, buildImportedCharacter, createFamilyPersonCandidate } from '../character-genealogy/genealogy-mapping.js';
import { sanitizeCharacterBiographyForFirestore } from '../characters/character-save-guard.js';
import { BARBER_ID, BARBER_TITLE, paragraphs } from './barbierstube-layout.mjs';
import { BARBER_STAFF } from './barbierstube-staff.mjs';

const exportedAt = '2026-12-15T12:00:00.000Z';
const currentLocation = `${BARBER_TITLE} · Gwynthor-Stadt`;
const record = { family, folderPath: family.document.houseProfile.folderPath };

function staffCharacter({ person, role, detail }) {
  // Auch der Fingerabdruck der Quellenverknüpfung enthält die Berufsbezeichnung.
  const candidate = createFamilyPersonCandidate(record, { ...person, title: role, tags: [] });
  const imported = buildImportedCharacter(candidate, null, exportedAt);
  const biography = sanitizeCharacterBiographyForFirestore({ biography: {
    schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: imported.name,
    stats: [['Geburtsjahr', candidate.birth], ['Tätigkeit', role], ['Ort', currentLocation]],
    biography: {
      portrait: imported.portrait, biographyTitle: role, biographyText: paragraphs(detail),
      documentsTitle: 'Familie und Barbierstube',
      documents: [
        { title: candidate.familyTitle, text: 'Eintrag im Stammbaum.', link: buildFamilyPersonViewUrl(candidate) },
        { title: BARBER_TITLE, text: 'Die Barbierstube am Markt von Gwynthor.', link: `./AleriaAlmanach.html?entry=${BARBER_ID}` }
      ]
    }
  } }).biography;
  const source = {
    type: 'aleria-character', version: 1, exportedAt, assignedTab: 'Gwynthor',
    mergeStrategy: 'replace-exported-fields',
    sourcePath: `Charakter Archiv Exporte/Barbierstube Branwydd/${candidate.personId}.json`,
    source: { familyId: candidate.familyId, personId: candidate.personId },
    character: {
      ...imported, id: candidate.worldPersonId, role, currentLocation, bio: detail, biography,
      ...(Number.isInteger(candidate.birthYear) ? { age: ALERIA_CURRENT_YEAR - candidate.birthYear } : {})
    }
  };
  return { candidate, source };
}

export function buildBranwyddStaffCharacters() {
  return BARBER_STAFF.map(staffCharacter);
}
