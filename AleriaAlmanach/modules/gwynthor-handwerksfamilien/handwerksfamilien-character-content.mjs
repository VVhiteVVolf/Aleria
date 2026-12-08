import { ALERIA_CURRENT_YEAR } from '../../../Stammbäume/assets/js/config/chronology.js';
import { HOUSE_GLYNNAER_FAMILY } from '../../../Stammbäume/assets/js/data/house-glynnaer-family.js';
import { HOUSE_LLETHWYN_FAMILY } from '../../../Stammbäume/assets/js/data/house-llethwyn-family.js';
import {
  buildFamilyPersonViewUrl, buildImportedCharacter, createFamilyCandidates
} from '../character-genealogy/genealogy-mapping.js';
import { sanitizeCharacterBiographyForFirestore } from '../characters/character-save-guard.js';

const authoredAt = '2026-12-08T12:00:00.000Z';
const exportDirectory = 'Charakter Archiv Exporte/Gwynthorer Handwerksfamilien';
const families = [HOUSE_GLYNNAER_FAMILY, HOUSE_LLETHWYN_FAMILY];
export const handwerksfamilienCharacterCandidates = Object.freeze(families.flatMap(family => createFamilyCandidates({
  id: family.document.id,
  title: family.document.title,
  folderPath: family.document.houseProfile.folderPath,
  family
})));
const candidatesById = new Map(handwerksfamilienCharacterCandidates.map(candidate => [candidate.worldPersonId, candidate]));
const portraitsByPersonId = new Map(handwerksfamilienCharacterCandidates
  .map(candidate => [candidate.personId, candidate.portrait]));
const familyIdPrefixes = families.map(family => `person--${family.document.id}--`);

export function handwerksfamilienPortrait(personId) {
  return portraitsByPersonId.get(personId) || '';
}

const characterProfiles = {
  'cadwyn-glynnaer': {
    role: 'Inhaber der Grünen Sehne',
    bio: 'Cadwyn führt die Grüne Sehne mit seinem Bruder Branoc. Er verantwortet die Bogenwerkstatt, nimmt besondere Aufträge an und prüft die Stücke vor der Übergabe.'
  },
  'branoc-glynnaer': {
    role: 'Leitung der Pfeilwerkstatt',
    bio: 'Branoc führt die Pfeilwerkstatt der Grünen Sehne und vertritt seinen Bruder Cadwyn bei der gemeinsamen Auftragsannahme.'
  },
  'partner-cadwyn-glynnaer': { displayName: 'Cadwyns Ehepartnerin', role: 'Kontor und Kasse' },
  'partner-branoc-glynnaer': { displayName: 'Branocs Ehepartnerin', role: 'Auftragsbuch und Ladendienst' },
  'bedwyr-glynnaer': { role: 'Bogengeselle' },
  'goron-glynnaer': { role: 'Pfeilgeselle und Ausgabe' },
  'mared-glynnaer': { role: 'Lehrplatz in der Bogenwerkstatt' },
  'ynyran-glynnaer': { role: 'Lehrplatz in der Pfeilwerkstatt' },
  'eirwen-glynnaer': { role: 'Leitung der Ladentheke' },
  'rhydan-glynnaer': { role: 'Lager und Lieferhof' },
  'elgan-glynnaer': {
    role: 'Leitung des Holzhofs', location: 'Holzhof am Eschenrain · Bannkreis Gwynthor',
    bio: 'Elgan führt den Holzhof am Eschenrain. Er plant die Lieferungen für die Grüne Sehne und nimmt eigene Holzarbeiten an.'
  },
  'gwennan-glynnaer': {
    role: 'Lagerbuch und Ausgabe', location: 'Holzhof am Eschenrain · Bannkreis Gwynthor',
    bio: 'Gwennan hält das Lagerbuch am Eschenrain und gleicht gekennzeichnete Bündel mit der Ausgabeliste für Gwynthor ab.'
  },
  'rheon-glynnaer': {
    role: 'Leitung von Jagdhaus und Falkenhof', location: 'Jagdhaus am Stillen Horst · Bannkreis Gwynthor',
    bio: 'Rheon betreut das Jagdhaus und den Falkenhof am Stillen Horst. Er kennt die Wege am Revier und empfängt die Besucher des Hauses.'
  },
  'anarawd-llethwyn': {
    role: 'Inhaber der Drei Saiten',
    bio: 'Anarawd führt die Instrumentenmacherei Zu den Drei Saiten. Er bespricht Anfertigungen und Reparaturen und hält den fachlichen Austausch mit den Sgrechiwr in Lynthor.'
  },
  'lleucu-llethwyn': { role: 'Werkstattleitung und Auftragsabnahme' },
  'madryn-llethwyn': { role: 'Auftragsbuch' },
  'ioan-llethwyn': { role: 'Lehrling im Instrumentenbau' },
  'seren-llethwyn': {
    role: 'Bardin und Schauspielerin',
    bio: 'Seren tritt mit Liedern und auf der Bühne auf. In der Anspielstube der Drei Saiten probt sie Stücke und bringt Erfahrungen aus dem Künstlerzweig der Llethwyn ein.'
  },
  'tegwen-llethwyn': {
    role: 'Lyrik und Vortrag',
    bio: 'Tegwen schreibt lyrische Texte und arbeitet an deren Vortrag. Gelegentlich probt sie mit Seren in der Anspielstube ihres Onkels Anarawd.'
  },
  'elidyr-llethwyn': {
    role: 'Inhaber der Bunten Stube',
    bio: 'Elidyr führt die Bunte Stube. Er nimmt Aufträge für Puppen und Figurensätze an und prüft Spielsachen vor der Übergabe.'
  },
  'partner-elidyr-llethwyn': { displayName: 'Elidyrs Ehepartnerin', role: 'Nähstube und Auftragsannahme' }
};

function findCast(entryList) {
  const cast = new Map();
  for (const entry of entryList) {
    for (const source of [...(entry.pages || []), entry]) {
      const details = new Map((source.sessionCastDetails || []).map(detail => [detail.id, detail.role]));
      for (const id of new Set([...(source.sessionCast || []), ...details.keys()])) {
        const candidate = candidatesById.get(id);
        if (!candidate) {
          if (familyIdPrefixes.some(prefix => id.startsWith(prefix))) throw new Error(`Unbekannte Familienfigur im Szenencast: ${id}`);
          continue;
        }
        if (candidate.status !== 'alive') throw new Error(`Familienfigur im Szenencast ist nicht als lebend belegt: ${id}`);
        if (!cast.has(id)) cast.set(id, { candidate, entry, sceneRole: details.get(id) });
      }
    }
  }
  return [...cast.values()].sort((left, right) => left.candidate.personId.localeCompare(right.candidate.personId, 'de'));
}

function buildCharacter({ candidate, entry, sceneRole }) {
  const profile = characterProfiles[candidate.personId] || {};
  const imported = buildImportedCharacter(candidate, null, authoredAt);
  const name = profile.displayName || candidate.displayName;
  const role = profile.role || sceneRole || 'Familienangehörige';
  const area = entry.category?.includes('Bannkreis') ? 'Bannkreis Gwynthor' : 'Gwynthor-Stadt';
  const currentLocation = profile.location || `${entry.title} · ${area}`;
  const portrait = imported.portrait;
  const age = candidate.birthYear ? ALERIA_CURRENT_YEAR - candidate.birthYear : null;
  const bio = profile.bio || `${name} gehört zur Familie und ist in den Szenen des Betriebs anzutreffen.`;
  const biography = sanitizeCharacterBiographyForFirestore({
    biography: {
      schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: name,
      stats: [
        ['Name', name], ['Geburtsjahr', candidate.birth], ['Tätigkeit', role], ['Ort', currentLocation]
      ],
      biography: {
        ...(portrait ? { portrait } : {}),
        biographyTitle: role,
        biographyText: bio,
        documentsTitle: 'Familie und Ort',
        documents: [
          { title: candidate.familyTitle, text: 'Eintrag im Stammbaum.', link: buildFamilyPersonViewUrl(candidate) },
          { title: entry.title, text: 'Ort im Almanach.', link: `./AleriaAlmanach.html?entry=${entry.id}` }
        ]
      }
    }
  }).biography;
  return {
    type: 'aleria-character', version: 1, exportedAt: authoredAt, assignedTab: 'Gwynthor',
    mergeStrategy: 'replace-exported-fields',
    sourcePath: `${exportDirectory}/${candidate.personId}.json`,
    source: { familyId: candidate.familyId, personId: candidate.personId },
    character: {
      ...imported, id: candidate.worldPersonId, name, title: role, role, currentLocation, portrait, bio, biography,
      ...(Number.isInteger(age) ? { age } : {})
    }
  };
}

export function buildHandwerksfamilienCharacters(entryList) {
  return findCast(entryList).map(buildCharacter);
}
