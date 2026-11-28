import { CHARACTER_DIRECTORY_INDEX_VERSION, projectCharacterDirectoryRecord } from '../../AleriaAlmanach/modules/characters/character-directory-fields.mjs';
export { CHARACTER_DIRECTORY_INDEX_VERSION } from '../../AleriaAlmanach/modules/characters/character-directory-fields.mjs';

export function indexCharacterDirectoryEntry(entry, character) {
  if (typeof entry.contentHash !== 'string' || character?.localRecord?.contentHash !== entry.contentHash) return entry;
  const { id, _directorySummary, ...fields } = projectCharacterDirectoryRecord(character);
  return { ...entry, directory: { sourceHash: entry.contentHash, fields } };
}

export function indexCharacterDirectory(registry, snapshot) {
  const byId = new Map(snapshot.characters.map(character => [character.id, character]));
  return {
    ...registry, directoryVersion: CHARACTER_DIRECTORY_INDEX_VERSION,
    charTabs: snapshot.charTabs || null,
    records: registry.records.map(entry => indexCharacterDirectoryEntry(entry, byId.get(entry.firestoreDocumentId)))
  };
}
