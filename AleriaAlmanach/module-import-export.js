// Modul-Import, Modul-Export und Masterpakete.
// Aus app.js ausgelagert, damit der Editor-Code uebersichtlicher bleibt.

function exportModulePayload(payload, download = true, context = {}) {
  const validation = assertValidModulePayload(payload, { ...context, skipIdConflict: true });
  const json = validation.json || modulePayloadToJson({ section: validation.section, entry: validation.entry });
  const textarea = document.getElementById('me-json');
  if (textarea) textarea.value = json;
  if (!download) return;
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${slugify(payload.entry?.title || payload.entry?.id || 'aleriamodul')}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

async function buildModulePackageExportPayload(payload, context = {}) {
  const validation = assertValidModulePayload(payload, { ...context, skipIdConflict: true });
  const modulePayload = {
    type: 'aleria-module',
    version: MODULE_EXPORT_SCHEMA_VERSION,
    section: {
      key: validation.section.key,
      tab: validation.section.tab || validation.section.key,
      desc: validation.section.desc || '',
      path: getSectionPathParts(validation.section),
      nodeId: validation.section.nodeId || ''
    },
    entry: sanitizeModuleEntry(validation.entry)
  };
  const commentsExport = await buildModuleCommentExportPayload(modulePayload);
  return buildModulePackagePayloadFromCommentExport(modulePayload, commentsExport);
}

function buildModulePackagePayloadFromCommentExport(modulePayload, commentsExport) {
  return {
    type: 'aleria-module-package',
    version: MODULE_PACKAGE_EXPORT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    module: modulePayload,
    commentsExport,
    summary: {
      moduleId: modulePayload.entry.id,
      moduleTitle: modulePayload.entry.title || '',
      pageCount: Array.isArray(modulePayload.entry.pages) ? modulePayload.entry.pages.length : 0,
      threadCount: commentsExport.summary?.threadCount || 0,
      commentCount: commentsExport.summary?.commentCount || 0,
      turnCount: commentsExport.summary?.turnCount || 0
    }
  };
}

async function exportModulePackage(payload, context = {}) {
  const packagePayload = await buildModulePackageExportPayload(payload, context);
  const textarea = document.getElementById('me-json');
  if (textarea) textarea.value = JSON.stringify(packagePayload, null, 2);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const moduleSlug = slugify(packagePayload.summary.moduleTitle || packagePayload.summary.moduleId || 'aleria-modulpaket');
  downloadJsonFile(packagePayload, `${moduleSlug}-modulpaket-${stamp}.json`);
  return packagePayload;
}

async function exportCurrentModule() {
  if (!currentEntry?.id) return;
  const payload = buildModuleExportPayload(currentEntry.id);
  if (!payload) return;
  try {
    const packagePayload = await exportModulePackage(payload, { mode: 'edit', sourceEntryId: currentEntry.id });
    showAppStatus(`Modulpaket exportiert: ${packagePayload.summary.commentCount} Kommentare eingebettet.`, 'success');
  } catch (error) {
    console.error('module package export failed:', error);
    showAppStatus(getFriendlyErrorMessage(error, 'Modulpaket konnte nicht exportiert werden.'), 'error');
  }
}

async function exportModuleFromEditor() {
  try {
    setModuleEditorStatus('Modulpaket wird erstellt...');
    const packagePayload = await exportModulePackage(collectModuleEditorPayload(), _moduleEditorContext || {});
    setModuleEditorStatus(`Modulpaket erstellt: ${packagePayload.summary.commentCount} Kommentare in ${packagePayload.summary.threadCount} Threads eingebettet.`);
  } catch (error) {
    console.error('module package export failed:', error);
    setModuleEditorStatus(getFriendlyErrorMessage(error, 'Export fehlgeschlagen.'), true);
  }
}

function remapModuleCommentThreadId(threadId, sourceEntryId, targetEntryId) {
  const raw = String(threadId || '').trim();
  const sourceId = String(sourceEntryId || '').trim();
  const targetId = String(targetEntryId || '').trim();
  if (!raw || !sourceId || !targetId || sourceId === targetId) return raw;
  const location = parseCommentThreadLocation(raw);
  if (location.baseEntryId !== sourceId) return raw;
  if (location.kind === 'session') return getSessionThreadId(targetId, location.pageKey || location.pageIndex);
  if (location.kind === 'page') return getPageCommentThreadId(targetId, location.pageKey || location.pageIndex);
  return targetId;
}

function getModuleCommentBundleSourceId(bundle, targetEntryId = '') {
  const direct = String(bundle?.source?.moduleId || '').trim();
  if (direct) return direct;
  const firstCommentThread = String(bundle?.comments?.find(comment => comment?.entryId)?.entryId || '').trim();
  if (firstCommentThread) return parseCommentThreadLocation(firstCommentThread).baseEntryId;
  const firstTurnThread = String(bundle?.commentTurns?.find(turn => turn?.threadId || turn?.id)?.threadId || bundle?.commentTurns?.find(turn => turn?.id)?.id || '').trim();
  if (firstTurnThread) return parseCommentThreadLocation(firstTurnThread).baseEntryId;
  return String(targetEntryId || '').trim();
}

async function importModuleCommentsBundle(bundle, targetEntryId, backend = null) {
  const normalized = normalizeModuleCommentImportBundle(bundle, { id: targetEntryId });
  if (!normalized) return { commentCount: 0, turnCount: 0, skipped: 0 };
  const commentBackend = backend || await getCommentBackend({ timeoutMs: 1200 });
  const sourceId = getModuleCommentBundleSourceId(normalized, targetEntryId);
  const targetId = String(targetEntryId || '').trim();
  const { importCommentRecords } = await import('./modules/comments/comment-import.mjs?v=20261213-additive-v1');
  return importCommentRecords(commentBackend, {
    comments: normalized.comments,
    turns: normalized.commentTurns,
    suffix: sourceId === targetId ? '' : '__' + slugify(targetId),
    mapThread(threadId) {
      if (!threadId) return targetId;
      if (parseCommentThreadLocation(threadId).baseEntryId !== sourceId) {
        throw new Error('Das Paket enthält Kommentare eines anderen Moduls. Bitte die Quelldatei prüfen.');
      }
      return remapModuleCommentThreadId(threadId, sourceId, targetId);
    }
  });
}

function collectAllModuleExportPayloads() {
  const modules = [];
  const seen = new Set();
  getValidSections().forEach(section => {
    const sectionPayload = {
      key: section.key,
      tab: section.tab || section.key,
      desc: section.desc || '',
      path: getSectionPathParts(section),
      nodeId: section.nodeId || ''
    };
    (section.entries || []).forEach(entry => {
      const cleanEntry = sanitizeModuleEntry(entry);
      if (!cleanEntry.id || seen.has(cleanEntry.id)) return;
      seen.add(cleanEntry.id);
      modules.push({
        type: 'aleria-module',
        version: MODULE_EXPORT_SCHEMA_VERSION,
        section: sectionPayload,
        entry: cleanEntry
      });
    });
  });
  return modules;
}

async function buildAllModulePackagesExportPayload() {
  const modules = collectAllModuleExportPayloads();
  const commentBackend = typeof getCommentBackend === 'function'
    ? await getCommentBackend({ timeoutMs: 1200 })
    : window._fb;
  if (!commentBackend?.loadAllComments) {
    throw new Error('Kommentar-Export ist nicht verfügbar.');
  }
  const [allComments, allTurns] = await Promise.all([
    commentBackend.loadAllComments(),
    commentBackend.loadAllCommentTurns ? commentBackend.loadAllCommentTurns() : Promise.resolve([])
  ]);
  const packages = modules.map(modulePayload => {
    const commentsExport = buildModuleCommentExportPayloadFromLoaded(modulePayload, allComments, allTurns);
    return buildModulePackagePayloadFromCommentExport(modulePayload, commentsExport);
  });
  const summary = packages.reduce((acc, item) => {
    acc.moduleCount += 1;
    acc.pageCount += item.summary.pageCount || 0;
    acc.threadCount += item.summary.threadCount || 0;
    acc.commentCount += item.summary.commentCount || 0;
    acc.turnCount += item.summary.turnCount || 0;
    return acc;
  }, { moduleCount: 0, pageCount: 0, threadCount: 0, commentCount: 0, turnCount: 0 });
  return {
    type: 'aleria-module-master-package',
    version: 1,
    exportedAt: new Date().toISOString(),
    summary,
    modules: packages
  };
}

async function exportAllModulePackages() {
  try {
    setModuleEditorStatus('Masterpaket wird erstellt...');
    updateFirebaseSyncStatus('syncing', 'Alle Module und Kommentare werden gelesen...');
    const payload = await buildAllModulePackagesExportPayload();
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadJsonFile(payload, `aleria-module-masterpaket-${stamp}.json`);
    setModuleEditorStatus(`Masterpaket erstellt: ${payload.summary.moduleCount} Module, ${payload.summary.commentCount} Kommentare.`);
    updateFirebaseSyncStatus(_firebaseSyncState === 'error' ? 'error' : 'synced', 'Masterpaket exportiert.');
  } catch (error) {
    console.error('master module export failed:', error);
    setModuleEditorStatus(getFriendlyErrorMessage(error, 'Masterpaket konnte nicht erstellt werden.'), true);
    updateFirebaseSyncStatus('error', 'Master-Export fehlgeschlagen.');
  }
}

function normalizeMasterModulePackagePayload(parsed) {
  if (!parsed || typeof parsed !== 'object' || parsed.type !== 'aleria-module-master-package') {
    throw new Error('Das ist kein Masterpaket für Module.');
  }
  const items = Array.isArray(parsed.modules) ? parsed.modules : [];
  const modules = items.map(item => normalizeModuleImportPayload(item));
  if (!modules.length) throw new Error('Das Masterpaket enthält keine Module.');
  if (new Set(modules.map(item => item.entry.id)).size !== modules.length) {
    throw new Error('Das Masterpaket enthält dieselbe Modul-ID mehrfach. Bitte die Quelldatei prüfen.');
  }
  return {
    version: Number(parsed.version) || 1,
    summary: parsed.summary || {},
    modules
  };
}

async function persistModuleImport(items, { master = false, onLocalSave } = {}) {
  const bundles = items.filter(item => item.commentBundle);
  const syncNow = master || bundles.length > 0;
  const payload = await commitModuleImportLocally(items, syncNow);
  onLocalSave?.();
  const result = { commentCount: 0, turnCount: 0, skipped: 0, localOnly: true };
  if (!syncNow) return result;

  let step = 'Online-Abgleich';
  try {
    const backend = bundles.length ? await getCommentBackend({ timeoutMs: 1200 }) : null;
    if (!backend?._localFallback) {
      updateFirebaseSyncStatus('syncing', 'Import lokal gespeichert. Online-Abgleich läuft …');
      await syncImportedModuleStore(payload);
      result.localOnly = false;
    } else {
      scheduleRemoteModuleStoreSave(payload);
    }
    step = 'Kommentarimport';
    for (const item of bundles) {
      const saved = await importModuleCommentsBundle(item.commentBundle, item.entry.id, backend);
      result.commentCount += saved.commentCount;
      result.turnCount += saved.turnCount;
      result.skipped += saved.skipped;
      result.localOnly ||= saved.localOnly;
    }
  } catch (error) {
    const message = `Module lokal gespeichert. ${step} unvollständig. ${error.message || ''} Beim Wiederholen bleiben vorhandene Kommentare erhalten.`;
    updateFirebaseSyncStatus('error', message);
    throw new Error(message, { cause: error });
  }
  updateFirebaseSyncStatus(result.localOnly ? 'local' : 'synced', result.localOnly ? 'Import nur lokal gespeichert.' : 'Import synchronisiert.');
  return result;
}

async function applyAllModulePackagesPayload(parsed) {
  const master = normalizeMasterModulePackagePayload(parsed);
  if (!confirmDiscardModuleEditorChanges('Masterpaket importieren')) return;
  const summary = master.modules.reduce((acc, item) => {
    const commentSummary = getModuleImportCommentSummary(item.commentBundle);
    acc.commentCount += commentSummary.commentCount;
    acc.threadCount += commentSummary.threadCount;
    acc.turnCount += commentSummary.turnCount;
    return acc;
  }, { commentCount: 0, threadCount: 0, turnCount: 0 });
  if (!confirmBackupBeforeDestructiveImport('Masterpaket importieren', `Module: ${master.modules.length}\nKommentare: ${summary.commentCount} in ${summary.threadCount} Threads\nRedestab-Staende: ${summary.turnCount}`)) {
    return;
  }
  if (!confirm(`Masterpaket importieren?\n\nModule: ${master.modules.length}\nKommentare: ${summary.commentCount} in ${summary.threadCount} Threads\nRedestab-Stände: ${summary.turnCount}\n\nModule mit gleicher ID werden ersetzt. Vorhandene Kommentare und Redestab-Stände bleiben erhalten.`)) {
    return;
  }

  setModuleEditorStatus('Masterpaket wird importiert...');
  updateFirebaseSyncStatus('syncing', 'Masterpaket wird eingespielt...');

  const result = await persistModuleImport(master.modules, { master: true, onLocalSave: renderAll });
  _moduleEditorPendingCommentImport = null;
  clearModuleEditorUndoSnapshot();
  loadSidebarFeed();
  const message = `Masterpaket importiert. ${master.modules.length} Module. ${summarizeCommentImport(result)}`;
  setModuleEditorStatus(message);
  showAppStatus(message, 'success');
  return result;
}

function getDirectModuleImportTargetSection(sectionSignature) {
  const signature = String(sectionSignature || '').trim();
  const found = signature ? findSectionBySignature(signature) : null;
  if (!found) throw new Error('Bitte waehle einen Zielbereich fuer den Modulimport.');
  const target = cleanCustomSection({ ...found, entries: [] });
  target.nodeId = target.nodeId || ensureModuleNodeForSection(target);
  return cleanCustomSection(target);
}

function getDirectModuleImportOverwriteNotice(entryId) {
  const id = String(entryId || '').trim();
  if (!id) return '';
  const existing = findCurrentSectionByEntryId(id) || resolveModuleRecord(id);
  if (!existing && !_entryOverrides[id]) return '';
  const oldSection = existing?.section ? `\nBisheriger Bereich: ${getSectionOptionLabel(existing.section)}` : '';
  const previous = existing?.entry || _entryOverrides[id];
  return `\n\nDas vorhandene Modul „${previous.title || id}“ (${id}) wird ersetzt.${oldSection}`;
}

async function applySingleModuleImportToSection(parsed, sectionSignature, options = {}) {
  const imported = normalizeModuleImportPayload(parsed);
  const targetSection = getDirectModuleImportTargetSection(sectionSignature);
  const entryInput = sanitizeModuleEntry(imported.entry);
  const titleOverride = String(options.titleOverride || '').trim();
  const idOverride = String(options.idOverride || '').trim();
  if (idOverride && !MODULE_ID_PATTERN.test(idOverride)) {
    throw new Error('Ungültige neue Modul-ID. Bitte nur Kleinbuchstaben, Zahlen und Bindestriche verwenden, höchstens 80 Zeichen.');
  }
  if (titleOverride) entryInput.title = titleOverride;
  if (idOverride) entryInput.id = idOverride;
  const validation = assertValidModulePayload({
    section: targetSection,
    entry: entryInput
  }, { skipIdConflict: true });
  const entry = sanitizeModuleEntry(validation.entry);
  const section = cleanCustomSection({ ...validation.section, entries: [] });
  const commentSummary = getModuleImportCommentSummary(imported.commentBundle);
  const overwriteNotice = getDirectModuleImportOverwriteNotice(entry.id);

  if (options.confirm !== false) {
    const details = [
      `Modul: ${entry.title || entry.id}`,
      `Original-ID: ${imported.entry.id}`,
      `Ziel-ID: ${entry.id}`,
      `Zielbereich: ${getSectionOptionLabel(section)}`,
      `Seiten: ${Array.isArray(entry.pages) ? entry.pages.length : 0}`,
      `Kommentare: ${commentSummary.commentCount}`,
      `Redestab-Stände: ${commentSummary.turnCount}`,
      'Vorhandene Kommentare und Redestab-Stände bleiben erhalten.'
    ].join('\n');
    if (!confirm(`Modul direkt einfuegen?\n\n${details}${overwriteNotice}`)) {
      return { cancelled: true, entry, section, commentCount: 0, turnCount: 0 };
    }
  }

  const result = await persistModuleImport([{ section, entry, commentBundle: imported.commentBundle }], {
    onLocalSave: renderAll
  });
  if (typeof loadSidebarFeed === 'function') loadSidebarFeed();
  return { cancelled: false, entry, section, ...result };
}

function importModuleFileIntoSection(file, sectionSignature, options = {}) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Keine Moduldatei ausgewaehlt.'));
      return;
    }
    if (file.size > MODULE_JSON_MAX_CHARS) {
      reject(new Error(`Datei ist zu gross. Limit: ${Math.round(MODULE_JSON_MAX_CHARS / 1000)} KB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const raw = String(reader.result || '');
        validateModuleJsonSize(raw);
        const parsed = JSON.parse(raw);
        if (parsed?.type === 'aleria-module-master-package') {
          throw new Error('Masterpakete bitte ueber den Masterimport laden. Dieser Direktimport ist fuer einzelne Module gedacht.');
        }
        resolve(await applySingleModuleImportToSection(parsed, sectionSignature, options));
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
    reader.readAsText(file, 'utf-8');
  });
}

function applyModuleJsonToEditor() {
  try {
    if (!confirmDiscardModuleEditorChanges('JSON übernehmen')) return;
    const raw = document.getElementById('me-json')?.value || '';
    validateModuleJsonSize(raw);
    const parsed = JSON.parse(raw);
    const imported = normalizeModuleImportPayload(parsed);
    const nextPayload = { section: imported.section, entry: imported.entry };
    if (!confirmModuleImportPayload(nextPayload, 'JSON in den aktuellen Editor übernehmen', imported.commentBundle)) return;
    try {
      setModuleEditorUndoSnapshot(collectModuleEditorPayload(), _moduleEditorContext || {}, 'JSON');
    } catch {}
    const currentContext = _moduleEditorContext || { mode: 'new', sourceKind: 'new', sourceEntryId: '' };
    const isSceneModuleContext = currentContext.sourceKind === 'scene-comment-module';
    _moduleEditorPendingCommentImport = isSceneModuleContext ? null : imported.commentBundle;
    const editorPayload = isSceneModuleContext
      ? { section: getSceneModuleInsertSection(), entry: nextPayload.entry }
      : nextPayload;
    populateModuleEditor({
      section: editorPayload.section,
      entry: editorPayload.entry
    }, {
      ...currentContext,
      sectionSignature: isSceneModuleContext
        ? (currentContext.sectionSignature || makeSectionSignature(editorPayload.section))
        : imported.sectionSignature
    }, { resetBaseline: false });
    setModuleEditorStatus(!isSceneModuleContext && imported.commentBundle
      ? 'Modulpaket übernommen. Die eingebetteten Kommentare werden beim Speichern importiert.'
      : 'JSON übernommen.');
  } catch (error) {
    setModuleEditorStatus(error.message || 'JSON konnte nicht gelesen werden.', true);
  }
}

function loadModuleJsonFromTextarea() {
  try {
    if (!confirmDiscardModuleEditorChanges('als neues Modul laden')) return;
    const raw = document.getElementById('me-json')?.value || '';
    validateModuleJsonSize(raw);
    const parsed = JSON.parse(raw);
    const imported = normalizeModuleImportPayload(parsed);
    const nextPayload = { section: imported.section, entry: imported.entry };
    if (!confirmModuleImportPayload(nextPayload, 'JSON als neues Modul laden', imported.commentBundle)) return;
    try {
      setModuleEditorUndoSnapshot(collectModuleEditorPayload(), _moduleEditorContext || {}, 'Import');
    } catch {}
    const currentContext = _moduleEditorContext || {};
    const isSceneModuleContext = currentContext.sourceKind === 'scene-comment-module';
    _moduleEditorPendingCommentImport = isSceneModuleContext ? null : imported.commentBundle;
    const editorPayload = isSceneModuleContext
      ? { section: getSceneModuleInsertSection(), entry: nextPayload.entry }
      : nextPayload;
    populateModuleEditor(editorPayload, isSceneModuleContext
      ? {
          ...currentContext,
          mode: currentContext.commentId ? 'edit' : 'new',
          sourceKind: 'scene-comment-module',
          sectionSignature: currentContext.sectionSignature || makeSectionSignature(editorPayload.section),
          skipIdConflict: true
        }
      : {
          mode: 'new',
          sourceKind: 'new',
          sourceEntryId: '',
          sectionSignature: imported.sectionSignature
        },
      { resetBaseline: false });
    setModuleEditorStatus(!isSceneModuleContext && imported.commentBundle
      ? 'Modulpaket geladen. Die eingebetteten Kommentare werden beim Speichern importiert.'
      : 'JSON geladen.');
  } catch (error) {
    setModuleEditorStatus(error.message || 'JSON konnte nicht geladen werden.', true);
  }
}

function handleModuleImportFile(input) {
  const file = input?.files?.[0];
  if (!file) return;
  if (file.size > MODULE_JSON_MAX_CHARS) {
    setModuleEditorStatus(`Datei ist zu groß. Limit: ${Math.round(MODULE_JSON_MAX_CHARS / 1000)} KB.`, true);
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const raw = String(reader.result || '');
      validateModuleJsonSize(raw);
      const textarea = document.getElementById('me-json');
      if (textarea) textarea.value = raw;
      const parsed = JSON.parse(raw);
      if (parsed?.type === 'aleria-module-master-package') {
        await applyAllModulePackagesPayload(parsed);
      } else {
        loadModuleJsonFromTextarea();
      }
    } catch (error) {
      setModuleEditorStatus(error.message || 'JSON konnte nicht geladen werden.', true);
    } finally {
      input.value = '';
    }
  };
  reader.onerror = () => {
    setModuleEditorStatus('Datei konnte nicht gelesen werden.', true);
  };
  reader.readAsText(file, 'utf-8');
}


