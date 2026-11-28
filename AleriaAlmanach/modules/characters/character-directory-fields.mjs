// Field list for the read-only register, shared by its local and online sources.
export const CHARACTER_DIRECTORY_INDEX_VERSION = 1;
export const CHARACTER_DIRECTORY_FIELDS = Object.freeze([
  'name', 'title', 'portrait', 'aliases', 'fraktion', 'faction', 'role', 'status',
  'relevance', 'taxonomyPath', 'currentLocation', 'origin', 'plotNode', 'playerOwner', 'birth', 'birthYear',
  'playedBy', 'player', 'archived', 'createdAt', 'updatedAt', 'identity.worldPersonId',
  'mergeIdentity.status', 'mergeIdentity.canonicalCharacterId', 'mergeIdentity.canonicalWorldPersonId',
  'genealogy.worldPersonId', 'genealogy.houseId', 'genealogy.houseName',
  'genealogy.birth', 'genealogy.death', 'genealogy.sources', 'localRecord.firestoreDocumentIds'
]);

const paths = CHARACTER_DIRECTORY_FIELDS.map(field => field.split('.'));

export function projectCharacterDirectoryRecord(record) {
  const summary = { id: record.id, _directorySummary: true };
  for (const path of paths) {
    const value = path.reduce((source, key) => source?.[key], record);
    if (value === undefined) continue;
    let target = summary;
    for (const key of path.slice(0, -1)) target = target[key] ||= {};
    target[path.at(-1)] = path[1] === 'sources' && Array.isArray(value)
      ? value.filter(source => source?.familyId && source?.personId).map(({ familyId, personId }) => ({ familyId, personId }))
      : structuredClone(value);
  }
  return summary;
}
