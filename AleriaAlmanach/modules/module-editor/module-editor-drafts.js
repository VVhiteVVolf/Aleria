const MODULE_EDITOR_DRAFT_PREFIX = 'aleria-module-editor-draft-v1:';
const MODULE_EDITOR_DRAFT_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const MODULE_EDITOR_DRAFT_SAVE_DELAY = 600;
let _moduleEditorDraftSaveTimer = null;

function getModuleEditorDraftIdentity(context = _moduleEditorContext) {
  if (!context || context.sourceKind === 'scene-comment-module') return '';
  if (context.recoveryIdentity) return context.recoveryIdentity;
  // The import dialog gets a fresh generated module ID every time it opens.
  // Its unsaved draft must remain reachable on the next visit.
  if (context.mode === 'new' && !context.sourceEntryId) return 'new-module';
  const sourceId = String(context.sourceEntryId || context.payload?.entry?.id || '').trim();
  return sourceId ? `entry:${sourceId}` : '';
}

function getModuleEditorDraftStorageKey(context = _moduleEditorContext) {
  const identity = getModuleEditorDraftIdentity(context);
  return identity ? `${MODULE_EDITOR_DRAFT_PREFIX}${identity}` : '';
}

function clearPendingModuleEditorDraftSave() {
  if (_moduleEditorDraftSaveTimer) clearTimeout(_moduleEditorDraftSaveTimer);
  _moduleEditorDraftSaveTimer = null;
}

function clearModuleEditorRecoveryDraft(context = _moduleEditorContext) {
  clearPendingModuleEditorDraftSave();
  const key = getModuleEditorDraftStorageKey(context);
  if (!key) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // Lokale Wiederherstellung ist optional; Speichern des eigentlichen Moduls bleibt unbeeinflusst.
  }
}

function saveModuleEditorRecoveryDraft(context = _moduleEditorContext) {
  clearPendingModuleEditorDraftSave();
  if (!hasUnsavedModuleEditorChanges()) return;
  const key = getModuleEditorDraftStorageKey(context);
  if (!key) return;
  try {
    const payload = collectModuleEditorPayload();
    const snapshot = {
      version: 1,
      savedAt: Date.now(),
      payload
    };
    if (_moduleEditorPendingCommentImport) {
      // The normalized flat lists already contain every thread entry. Avoid
      // storing the duplicate grouped export or adding it to module exports.
      const { source, comments, commentTurns } = _moduleEditorPendingCommentImport;
      snapshot.pendingComments = { source, comments, commentTurns };
      if (context.mode === 'edit') snapshot.committedEntryId = context.sourceEntryId;
    }
    try {
      localStorage.setItem(key, JSON.stringify(snapshot));
    } catch (error) {
      if (!snapshot.pendingComments) throw error;
      // A large comment bundle must not prevent recovery of the form itself.
      delete snapshot.pendingComments;
      snapshot.needsCommentFile = true;
      localStorage.setItem(key, JSON.stringify(snapshot));
    }
  } catch {
    // Quota-, Datenschutz- oder private Browsermodi duerfen den Editor nicht blockieren.
  }
}

function scheduleModuleEditorRecoveryDraft(context = _moduleEditorContext) {
  clearPendingModuleEditorDraftSave();
  if (!hasUnsavedModuleEditorChanges() || !getModuleEditorDraftIdentity(context)) return;
  _moduleEditorDraftSaveTimer = setTimeout(() => saveModuleEditorRecoveryDraft(context), MODULE_EDITOR_DRAFT_SAVE_DELAY);
}

function readModuleEditorRecoveryDraft(context) {
  const key = getModuleEditorDraftStorageKey(context);
  if (!key) return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    const savedAt = Number(parsed?.savedAt) || 0;
    if (!parsed?.payload?.entry || !savedAt || Date.now() - savedAt > MODULE_EDITOR_DRAFT_MAX_AGE) {
      localStorage.removeItem(key);
      return null;
    }
    return {
      savedAt,
      committedEntryId: parsed.committedEntryId,
      pendingComments: parsed.pendingComments,
      needsCommentFile: parsed.needsCommentFile,
      payload: {
        section: parsed.payload.section || context?.payload?.section || {},
        entry: sanitizeModuleEntry(parsed.payload.entry)
      }
    };
  } catch {
    try { localStorage.removeItem(key); } catch { /* optional */ }
    return null;
  }
}

function resolveModuleEditorRecoveryDraft(payload, context = {}) {
  const safeContext = { ...context, payload };
  const recovery = readModuleEditorRecoveryDraft(safeContext);
  if (!recovery) return { payload, context: safeContext };
  const savedLabel = new Date(recovery.savedAt).toLocaleString('de-DE');
  const notice = recovery.needsCommentFile ? '\nDie Kommentare müssen erneut aus der Datei geladen werden.'
    : recovery.pendingComments ? '\nBeim Speichern werden fehlende Kommentare ergänzt.' : '';
  if (!confirm(`Lokalen Entwurf vom ${savedLabel} wiederherstellen?\n\nDer gespeicherte Modulstand bleibt unverändert, bis du erneut speicherst.${notice}`)) {
    clearModuleEditorRecoveryDraft(safeContext);
    return { payload, context: safeContext };
  }
  if (recovery.committedEntryId && recovery.committedEntryId === recovery.payload.entry.id) {
    const record = resolveModuleRecord(recovery.committedEntryId);
    if (record && getCanonicalModuleStoreJson(sanitizeModuleEntry(record.entry)) === getCanonicalModuleStoreJson(recovery.payload.entry)) {
      safeContext.recoveryIdentity = getModuleEditorDraftIdentity(safeContext);
      safeContext.mode = 'edit';
      safeContext.sourceKind = record.sourceKind;
      safeContext.sourceEntryId = recovery.committedEntryId;
    }
  }
  return {
    payload: recovery.payload,
    pendingComments: recovery.pendingComments,
    context: { ...safeContext, recoveryBasePayload: payload, restoredRecoveryDraft: true }
  };
}

window.addEventListener('pagehide', () => {
  if (hasUnsavedModuleEditorChanges()) saveModuleEditorRecoveryDraft();
});
