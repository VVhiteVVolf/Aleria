import { CHARACTER_DIRECTORY_INDEX_VERSION, indexCharacterDirectoryEntry } from './character-directory-index.mjs';

// Replace only explicitly selected records in the three database projections.
// Other characters, classifications, local notes and report details stay intact.
function replaceProjectionEntries(current, replacements, key, selected) {
  const remaining = new Map(replacements.map(row => [row[key], row]));
  const result = current.flatMap(row => {
    if (!selected.has(row[key])) return [row];
    const replacement = remaining.get(row[key]);
    remaining.delete(row[key]);
    return replacement ? [replacement] : [];
  });
  return [...result, ...remaining.values()];
}

export function mergeCharacterRecordProjections({ registry, snapshot, report }, records, exports, charTabs) {
  const ids = new Set(records.map(item => item.snapshotCharacter.id));
  const recordIds = new Set(records.map(item => item.record.recordId));
  const hasDirectory = registry.directoryVersion === CHARACTER_DIRECTORY_INDEX_VERSION;
  const nextRegistry = records.map(({ record, path, snapshotCharacter }) => {
    const row = { recordId: record.recordId, name: record.identity.name, aliases: record.identity.aliases,
      worldPersonId: record.identity.worldPersonId, firestoreDocumentId: record.links.firestore.documentId, firestoreDocumentIds: record.links.firestore.documentIds,
      primary: record.classification.primary, familyStatus: record.classification.familyStatus, path, contentHash: record.sync.contentHash };
    return hasDirectory ? indexCharacterDirectoryEntry(row, snapshotCharacter) : row;
  });
  const registryRows = replaceProjectionEntries(registry.records, nextRegistry, 'recordId', recordIds);
  const characters = replaceProjectionEntries(snapshot.characters, records.map(item => item.snapshotCharacter), 'id', ids);
  const overlays = [...new Set([...(registry.sourceOverlays || []), ...exports.map(e => e.sourcePath)])].sort();
  const latest = [...exports.map(e => e.exportedAt), registry.sourceExportedAt].filter(Boolean).sort().at(-1);
  const summary = { ...report.summary, sourceDocuments: registryRows.reduce((sum, row) => sum + (Array.isArray(row.firestoreDocumentIds) ? row.firestoreDocumentIds.length : 1), 0),
    total: registryRows.length };
  const counted = (key, count) => { summary[key] = registryRows.filter(count).length; };
  counted('familyLinked', r => r.familyStatus === 'linked'); counted('familyAmbiguous', r => r.familyStatus === 'ambiguous'); counted('familyPending', r => r.familyStatus === 'pending');
  for (const [key, kind] of Object.entries({ primaryFamily: 'family', primaryGroup: 'group', primaryPlace: 'place', primaryUnassigned: 'unassigned' })) counted(key, r => r.primary.kind === kind);
  const pending = records.filter(item => item.record.classification.familyStatus !== 'linked').map(({ record }) => ({ recordId: record.recordId, name: record.identity.name,
    status: record.classification.familyStatus, primary: record.classification.primary, familyAlternatives: record.classification.familyAlternatives }));
  return { records, registry: { ...registry, ...(hasDirectory ? { charTabs } : {}), sourceOverlays: overlays, sourceExportedAt: latest, count: registryRows.length, records: registryRows },
    snapshot: { ...snapshot, sourceOverlays: overlays, sourceExportedAt: latest, charTabs, characters },
    report: { ...report, sourceExportedAt: latest, summary, pending: replaceProjectionEntries(report.pending, pending, 'recordId', recordIds) } };
}
