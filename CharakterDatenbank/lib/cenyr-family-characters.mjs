import assert from 'node:assert/strict';
import { buildImportedCharacter, createFamilyPersonCandidate } from '../../AleriaAlmanach/modules/character-genealogy/genealogy-mapping.js';
import { findBestCharacterMatch, getCharacterWorldPersonId } from '../../js/world-identity/person-identity.js';
import '../../AleriaAlmanach/modules/image-library/image-library-model.js';
import { confirmCharacterRecordProjection } from './character-record-confirmation.mjs';

export const CENYR_CHARACTER_FEATURE = 'cenyr-family-branches-20261128';
const authoredAt = '2026-11-28T16:00:00.000Z';
const archive = 'Charakter Archiv Exporte/Cenyr-Familien-20261128';
const imageLibrary = globalThis.AleriaCharacterImageSets;

export function collectCenyrFamilyCharacters(records) {
  const seen = new Set();
  return records.flatMap(record => record.family.persons.flatMap(person => {
    const name = String(person.name || '').trim();
    if (person.houseId !== record.family.lineage.houseId || !['core', 'bastard'].includes(person.familyRole)
      || person.extensions?.preparedPlaceholder || !name || /^\?+|^unbekannt/iu.test(name)) return [];
    const candidate = createFamilyPersonCandidate(record, person);
    assert(person.worldPersonId && !seen.has(candidate.worldPersonId), 'Uneindeutige Weltperson ' + candidate.worldPersonId);
    seen.add(candidate.worldPersonId);
    return [{ candidate, legacyWorldIds: person.extensions?.legacyWorldPersonIds || [] }];
  }));
}

// The public Mathon record predates the already reviewed Curiad genealogy link.
const reviewedLegacyProfiles = new Map([['person--haus-curiad--mathon-curiad', 'HWUuhs0eUIaWLQ5IwdE2']]);

function linkedToCandidate(character, candidate) {
  return [...(character.genealogy?.sources || []), ...(character.localRecord?.classification?.families || [])]
    .some(link => link.familyId === candidate.familyId && link.personId === candidate.personId);
}

export function resolveCenyrCharacter({ candidate, legacyWorldIds }, characters) {
  const knownIds = new Set([candidate.worldPersonId, ...legacyWorldIds]);
  const matches = characters.filter(character => (
    character.id === reviewedLegacyProfiles.get(candidate.worldPersonId) ||
    [character.id, getCharacterWorldPersonId(character), ...(character.localRecord?.firestoreDocumentIds || [])]
      .some(id => knownIds.has(id)) || linkedToCandidate(character, candidate)
  ));
  assert(matches.length < 2, 'Mehrere Charakterakten zu ' + candidate.worldPersonId);
  const current = matches[0];
  if (!current) {
    assert(!findBestCharacterMatch(candidate, characters), 'Namensgleichheit erfordert eine Quellenzuordnung für ' + candidate.displayName);
    return null;
  }
  const worldPersonId = getCharacterWorldPersonId(current);
  assert(!worldPersonId || knownIds.has(worldPersonId), 'Widersprüchliche Weltperson für ' + candidate.displayName);
  return current;
}

function calculateAge(candidate) {
  const year = candidate.status === 'alive' ? '1740' : candidate.death;
  if (!/^\d{4}$/u.test(candidate.birth) || !/^\d{4}$/u.test(year)) return undefined;
  const age = Number(year) - Number(candidate.birth);
  return age >= 0 ? age : undefined;
}

function sourcePath(candidate, suffix = '', directory = archive) {
  const { familyId, personId } = candidate;
  assert(/^[a-z0-9-]+$/iu.test(familyId) && /^[a-z0-9-]+$/iu.test(personId));
  return `${directory}/${familyId}/${personId}${suffix}.json`;
}

function standardSet(character, timestamp = authoredAt) {
  const normalized = imageLibrary.get(character, imageLibrary.defaultId);
  return { ...normalized, createdAt: normalized.createdAt || timestamp, updatedAt: normalized.updatedAt || timestamp };
}

export function buildCenyrCharacterExport(candidate, id = candidate.worldPersonId, {
  exportedAt = authoredAt, archiveDirectory = archive
} = {}) {
  const base = buildImportedCharacter(candidate, null, exportedAt);
  const age = calculateAge(candidate);
  const media = imageLibrary.prepareStorage({ imageSets: [standardSet(base, exportedAt)] });
  return {
    type: 'aleria-character', version: 1, exportedAt,
    sourcePath: sourcePath(candidate, '', archiveDirectory),
    character: {
      ...base, ...media, id, gender: candidate.sex,
      ...(age === undefined ? {} : { age })
    }
  };
}

function missingStandardFields(character, candidate) {
  if (character.imageSets?.some(set => set.id === imageLibrary.defaultId)) return {};
  const standard = standardSet(character);
  const portrait = standard.portrait || candidate.portrait || null;
  return {
    ...(character.portrait ? {} : { portrait }),
    imageSets: [{ ...standard, portrait }, ...(character.imageSets || [])],
    imageSetSchemaVersion: character.imageSetSchemaVersion || imageLibrary.schemaVersion,
    activeImageSetId: character.activeImageSetId || imageLibrary.defaultId
  };
}

export function projectCenyrCharacterDefaults({ candidate, snapshotCharacter, record, path }) {
  const fields = missingStandardFields(snapshotCharacter, candidate);
  if (candidate.personId === 'morcant-curiad' && !snapshotCharacter.genealogy?.birth) {
    fields.age = calculateAge(candidate);
    fields.genealogy = { ...snapshotCharacter.genealogy, birth: candidate.birth };
  }
  if (Object.keys(fields).length === 0) return null;
  const result = confirmCharacterRecordProjection({
    record, snapshotCharacter, path,
    character: { ...record.character, ...fields },
    person: { ...snapshotCharacter, ...fields },
    exportedCharacter: { id: snapshotCharacter.id, name: snapshotCharacter.name, ...fields },
    sourcePath: sourcePath(candidate, '-standard'),
    now: authoredAt
  });
  result.exported.mergeStrategy = 'replace-reviewed-metadata-fields';
  return result;
}
