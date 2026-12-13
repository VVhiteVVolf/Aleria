import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { readItemDefinitionIndex, prepareUniqueItemClaims } from '../items/item-definition-repository.js';
import { itemDefinitionKey } from '../generated/item-definitions/item-definition-model.js';
import { storeDefinitionInventory } from '../generated/item-definitions/item-definition-resolver.js';
import { hasMechanicalCommentPayload as isMechanicalComment } from '../mechanics/mechanical-comment-payload.js';

const COLLECTIONS = Object.freeze({
  characters: 'characters',
  creatures: 'creatures',
  comments: 'comments',
  commentTurns: 'comment_turns'
});
const MAX_RECORDS = 350;
const MAX_PAYLOAD_BYTES = 8_000_000;

function fail(code, message) {
  throw new HttpsError(code, message);
}

function clonePayload(value) {
  try {
    const serialized = JSON.stringify(value || {});
    if (Buffer.byteLength(serialized, 'utf8') > MAX_PAYLOAD_BYTES) {
      fail('invalid-argument', 'Dieser Importabschnitt ist zu groß.');
    }
    return JSON.parse(serialized);
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    fail('invalid-argument', 'Der Import enthält ungültige Daten.');
  }
}

function cleanId(value) {
  const id = String(value || '').trim();
  if (!id || id.includes('/')) fail('invalid-argument', 'Ein Importdatensatz besitzt keine gültige ID.');
  return id.slice(0, 512);
}

function normalizeImportedComment(record, request, importedAt) {
  const sourceValidated = record.serverValidatedMechanics === true;
  const mechanical = isMechanicalComment(record);
  return {
    ...record,
    ...(mechanical ? {
      serverValidatedMechanics: false,
      sourceServerValidatedMechanics: sourceValidated,
      importedHistoricalMechanics: true,
      importStateAuthority: 'profile-snapshot'
    } : {}),
    importedAt,
    importedBy: request.auth.uid,
    activityAt: FieldValue.serverTimestamp()
  };
}

function normalizeRecord(kind, input, request, importedAt) {
  const source = input && typeof input === 'object' ? { ...input } : {};
  delete source.id;
  if (kind === 'comments') return normalizeImportedComment(source, request, importedAt);
  if (kind === 'commentTurns') {
    source.threadId = String(source.threadId || input?.id || '').trim();
  }
  return {
    ...source,
    importedAt,
    importedBy: request.auth.uid
  };
}

// Module and thread imports are additive. Unlike a full restore, they may
// never replace a newer contribution or turn, even during concurrent writes.
async function importMissingCommentRecords(database, kind, records, request) {
  if (!['comments', 'commentTurns'].includes(kind)) fail('invalid-argument', 'Nur Kommentare und Redestab-Stände können ergänzt werden.');
  const incoming = new Map();
  for (const record of records) {
    const raw = String(record?.id || '').trim();
    const id = cleanId(raw);
    if (id !== raw || incoming.has(id)) fail('invalid-argument', 'Die Import-ID ist zu lang oder doppelt vergeben.');
    if (kind === 'comments' ? !String(record.entryId || '').trim() : record.threadId !== id) {
      fail('invalid-argument', 'Der Kommentarbereich ist ungültig.');
    }
    incoming.set(id, record);
  }
  const collection = database.collection(COLLECTIONS[kind]);
  const refs = [...incoming.keys()].map(id => collection.doc(id));
  const importedAt = new Date().toISOString();
  return database.runTransaction(async transaction => {
    const snapshots = await transaction.getAll(...refs);
    const missing = snapshots.filter(snapshot => !snapshot.exists);
    for (const { id, ref } of missing) {
      transaction.create(ref, normalizeRecord(kind, incoming.get(id), request, importedAt));
    }
    return { kind, imported: missing.length, skipped: snapshots.length - missing.length };
  });
}

export const importBackupRecords = onCall({
  region: 'europe-west1',
  maxInstances: 3,
  concurrency: 5,
  enforceAppCheck: false,
  timeoutSeconds: 60
}, async request => {
  if (!request.auth) fail('unauthenticated', 'Eine Firebase-Anmeldung ist erforderlich.');
  if (!['admin', 'moderator'].includes(request.auth.token?.aleriaRole)) fail('permission-denied', 'Vollbackups können nur durch die Spielleitung importiert werden.');
  const payload = clonePayload(request.data);
  const kind = String(payload.kind || '');
  const collectionName = COLLECTIONS[kind];
  if (!collectionName) fail('invalid-argument', 'Unbekannte Importart.');
  // A distinct field ensures an older deployment rejects an additive
  // request rather than silently treating it as a destructive restore.
  const additive = payload.preserveExisting === true;
  const records = additive ? payload.missingRecords : payload.records;
  if (!Array.isArray(records) || !records.length || records.length > MAX_RECORDS) {
    fail('invalid-argument', `Ein Importabschnitt muss 1 bis ${MAX_RECORDS} Datensätze enthalten.`);
  }

  const database = getFirestore();
  if (additive) return importMissingCommentRecords(database, kind, records, request);
  if (['characters', 'creatures'].includes(kind)) return database.runTransaction(async transaction => {
    const definitions = await readItemDefinitionIndex(database, transaction, records, { verifyHolders: false });
    const claims = [], writes = [];
    for (const record of records) {
      const id = cleanId(record.id), ref = database.collection(collectionName).doc(id);
      const lock = await transaction.get(database.doc(`combat_profile_locks/${collectionName}/records/${id}`));
      if (lock.data()?.activeEncounterKeys?.length) fail('failed-precondition', 'Ein aktiver Kampfbogen darf nicht durch einen Backupimport überschrieben werden.');
      for (const item of record.inventory?.items || []) if (item.definitionRef) {
        const definition = definitions.get(itemDefinitionKey(item.definitionRef));
        if (!definition) fail('failed-precondition', 'Die referenzierten Itemversionen müssen vor dem Inventar wiederhergestellt werden.');
        claims.push({ definition, instanceId: item.instanceId || item.id, quantity: item.quantity ?? 1, holder: { kind, recordId: id, itemId: item.id } });
      }
      const data = normalizeRecord(kind, record, request, new Date().toISOString());
      if (data.inventory) data.inventory = storeDefinitionInventory(data.inventory);
      writes.push({ ref, data });
    }
    const claim = await prepareUniqueItemClaims(database, transaction, claims, { actorUid: request.auth.uid });
    claim(); for (const write of writes) transaction.set(write.ref, write.data);
    return { kind, imported: writes.length, stateAuthority: null };
  });
  const batch = database.batch();
  const importedAt = new Date().toISOString();
  records.forEach(record => {
    const id = cleanId(record?.id || (kind === 'commentTurns' ? record?.threadId : ''));
    const ref = database.collection(collectionName).doc(id);
    batch.set(ref, normalizeRecord(kind, record, request, importedAt), { merge: false });
  });
  await batch.commit();
  return { kind, imported: records.length, stateAuthority: kind === 'comments' ? 'profile-snapshot' : null };
});

export const backupImportInternals = Object.freeze({ isMechanicalComment, normalizeImportedComment, importMissingCommentRecords });
