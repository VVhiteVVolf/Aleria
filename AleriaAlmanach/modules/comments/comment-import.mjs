// Additive imports only. Full backup restores have their own explicit,
// destructive workflow. Never fall back to a legacy overwriting adapter.
function validateId(value) {
  const id = String(value || '').trim();
  if (!id || id.length > 512 || id.includes('/')) throw new Error('Ungültige ID im Kommentarimport.');
  return id;
}

async function legacyCommentId(record, index) {
  // Historic exports can lack IDs. The same file must remain retryable after
  // an interrupted import without creating a second copy of an earlier post.
  const bytes = new TextEncoder().encode(JSON.stringify([index, record]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return 'import-' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

function batches(records) {
  const encoder = new TextEncoder();
  const result = [];
  let batch = [], size = 0;
  for (const record of records) {
    const bytes = encoder.encode(JSON.stringify(record)).length;
    if (batch.length && (batch.length >= 200 || size + bytes > 7_000_000)) {
      result.push(batch);
      batch = [];
      size = 0;
    }
    batch.push(record);
    size += bytes;
  }
  if (batch.length) result.push(batch);
  return result;
}

async function appendRecords(backend, kind, records) {
  let imported = 0;
  for (const batch of batches(records)) {
    const result = await backend.importMissingCommentRecords(kind, batch);
    if (!Number.isInteger(result?.imported) || !Number.isInteger(result?.skipped)
        || result.imported + result.skipped !== batch.length) {
      throw new Error('Der Kommentarimport wurde nicht vollständig bestätigt.');
    }
    imported += result.imported;
  }
  return imported;
}

export async function importCommentRecords(backend, { comments = [], turns = [], mapThread, suffix = '' }) {
  if (!backend?.importMissingCommentRecords) {
    throw new Error('Der ergänzende Kommentarimport ist noch nicht verfügbar. Bestehende Beiträge bleiben erhalten.');
  }
  const commentRecords = await Promise.all(comments.map(async (comment, index) => {
    const { id, exportOrder, threadOrder, ...record } = comment;
    record.entryId = validateId(mapThread(record.entryId));
    const original = String(id || '').trim() || await legacyCommentId(record, index);
    return { ...record, id: validateId(original + suffix) };
  }));
  const turnRecords = turns.map(turn => {
    const threadId = validateId(mapThread(validateId(turn.threadId || turn.id)));
    return { ...turn, id: threadId, threadId };
  });
  for (const records of [commentRecords, turnRecords]) {
    if (new Set(records.map(record => record.id)).size !== records.length) {
      throw new Error('Der Kommentarimport enthält doppelte IDs. Bitte die Quelldatei prüfen.');
    }
  }
  const commentCount = await appendRecords(backend, 'comments', commentRecords);
  const turnCount = await appendRecords(backend, 'commentTurns', turnRecords);
  return {
    commentCount, turnCount,
    skipped: commentRecords.length + turnRecords.length - commentCount - turnCount,
    localOnly: backend._localFallback === true
  };
}
