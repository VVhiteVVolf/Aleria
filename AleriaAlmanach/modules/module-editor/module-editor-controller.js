function collectModuleEditorPayload() {
  const sectionSelect = document.getElementById('me-section-select');
  const isNewSection = sectionSelect?.value === '__new__';
  let section;

  if (isNewSection) {
    const key = document.getElementById('me-new-section-key')?.value.trim() || '';
    const tab = document.getElementById('me-new-section-tab')?.value.trim() || key;
    if (!key) throw new Error('Bitte gib einen Namen für den neuen Bereich an.');
    const path = parseSectionPathInput(key);
    section = {
      key: path[path.length - 1] || key,
      tab: tab || key,
      desc: document.getElementById('me-new-section-desc')?.value.trim() || '',
      path
    };
    // The preview and draft signature run on every keystroke. Only the save
    // path may materialize missing ancestors in the shared archive.
    section.nodeId = getModulePathNodeId(section.tab, section.path);
  } else {
    const target = getValidSections().find(item => makeSectionSignature(item) === sectionSelect?.value);
    if (!target) throw new Error('Bitte wähle einen Zielbereich.');
    section = {
      key: target.key,
      tab: target.tab || target.key,
      desc: target.desc || '',
      path: getSectionPathParts(target),
      nodeId: target.nodeId || getModulePathNodeId(target.tab || target.key, getSectionPathParts(target))
    };
  }

  const title = document.getElementById('me-title')?.value.trim() || '';
  if (!title) throw new Error('Das Modul braucht einen Titel.');

  const cards = Array.from(document.querySelectorAll('#me-pages .module-page-card'));
  if (!cards.length) throw new Error('Bitte lege mindestens eine Seite an.');

  const pages = cards.map((card, index) => {
    try {
      return collectModulePageFromCard(card);
    } catch (error) {
      throw new Error(`Seite ${index + 1}: ${error.message}`);
    }
  });

  const globalCast = parseModuleCastIds(document.getElementById('me-session-cast-global')?.value || '');
  const globalCastDetails = collectModuleCastDetailsFromField(document.getElementById('me-session-cast-global')?.closest('.me-cast-field'), globalCast);
  const entry = sanitizeModuleEntry({
    id: document.getElementById('me-entry-id')?.value.trim() || slugify(title || 'modul'),
    title,
    subtitle: document.getElementById('me-subtitle')?.value.trim() || '',
    type: document.getElementById('me-type')?.value.trim() || '',
    category: document.getElementById('me-category')?.value.trim() || '',
    moduleWidth: document.getElementById('me-module-width')?.value || MODULE_SIZE_DEFAULT,
    moduleHeight: document.getElementById('me-module-height')?.value || MODULE_SIZE_DEFAULT,
    image: document.getElementById('me-image')?.value.trim() || pages[0]?.image || '',
    previewImage: document.getElementById('me-preview-image')?.value.trim() || '',
    stamp: document.getElementById('me-stamp')?.value.trim() || '',
    icon: document.getElementById('me-icon')?.value.trim() || '',
    symbol: document.getElementById('me-symbol')?.value.trim() || '',
    locked: !!document.getElementById('me-locked')?.checked,
    multipage: true,
    appendCommentsPage: false,
    ...(document.getElementById('me-entry-id')?.dataset.economyCalculationDeferred === 'true' ? { economyCalculationDeferred: true } : {}),
    ...(document.getElementById('me-entry-id')?.dataset.zitteraaleRevision ? { zitteraaleRevision: document.getElementById('me-entry-id').dataset.zitteraaleRevision } : {}),
    commentThreadAliases: _moduleEditorContext?.commentThreadAliases,
    enablePageComments: !!document.getElementById('me-page-comments-enabled')?.checked,
    sessionCast: globalCast,
    sessionCastDetails: globalCastDetails,
    pages
  });

  return { section, entry };
}

function updateModuleSizeEditorLabels() {
  const width = clampModuleSizeValue(document.getElementById('me-module-width')?.value, MODULE_SIZE_DEFAULT);
  const height = clampModuleSizeValue(document.getElementById('me-module-height')?.value, MODULE_SIZE_DEFAULT);
  const widthLabel = document.getElementById('me-module-width-label');
  const heightLabel = document.getElementById('me-module-height-label');
  if (widthLabel) widthLabel.textContent = `${width}%`;
  if (heightLabel) heightLabel.textContent = `${height}%`;
}

function applyModuleEditorContextChrome(context = {}) {
  const isSceneCommentModule = context?.sourceKind === 'scene-comment-module';
  const overlay = document.getElementById('module-editor-overlay');
  if (overlay) overlay.dataset.editorContext = isSceneCommentModule ? 'scene-comment-module' : '';
  const title = document.getElementById('module-editor-title');
  if (title) title.textContent = isSceneCommentModule
    ? (context?.mode === 'edit' ? 'Szenenmodul bearbeiten' : 'Szenenmodul einfuegen')
    : 'Modul-Editor';
  const saveButton = document.getElementById('me-save-btn');
  if (saveButton) saveButton.textContent = isSceneCommentModule
    ? (context?.mode === 'edit' ? 'In Szene speichern' : 'In Szene einfuegen')
    : 'Speichern';
  const moduleKicker = document.getElementById('me-module-section-kicker');
  if (moduleKicker) moduleKicker.textContent = isSceneCommentModule ? 'Darstellung' : 'Modul';
  const templateHelp = document.getElementById('me-template-help');
  if (templateHelp) templateHelp.textContent = isSceneCommentModule
    ? 'Ersetzt nur den Inhalt dieses eingebetteten Szenenmoduls. Bestehende Almanach-Module werden nicht beruehrt.'
    : 'Ersetzt die Seitenstruktur durch eine bearbeitbare Vorlage. ID, Bereich und Kommentar-Cast bleiben erhalten.';
  const widthTitle = document.getElementById('me-module-width-title');
  if (widthTitle) widthTitle.textContent = isSceneCommentModule ? 'Fensterbreite' : 'Breite';
  const heightTitle = document.getElementById('me-module-height-title');
  if (heightTitle) heightTitle.textContent = isSceneCommentModule ? 'Fensterhöhe / Länge' : 'Höhe / Länge';
  const sizeHelp = document.getElementById('me-module-size-help');
  if (sizeHelp) sizeHelp.textContent = isSceneCommentModule
    ? 'Steuert die Größe des Modulfensters, das beim Anklicken in der interaktiven Szene geöffnet wird.'
    : 'Bestimmt die Anzeigegröße des Modalfensters.';
  return isSceneCommentModule;
}

function syncModuleJsonPreview() {
  const output = document.getElementById('me-json');
  if (!output) return;
  refreshModuleEditorCardTitles();
  updateModuleStoreSizePanel();
  try {
    const payload = collectModuleEditorPayload();
    output.value = modulePayloadToJson(payload);
    setModuleEditorStatus('');
    if (typeof refreshModuleCommentThreadIoOptions === 'function') {
      refreshModuleCommentThreadIoOptions(payload);
    }
    renderModuleEditorPreview(payload);
  } catch (error) {
    output.value = '';
    if (typeof refreshModuleCommentThreadIoOptions === 'function') {
      refreshModuleCommentThreadIoOptions(null);
    }
    renderModuleEditorPreview(null, error.message || 'Vorschau konnte nicht erzeugt werden.');
  }
}

function populateModuleEditor(payload, context, options = {}) {
  _moduleEditorHydrating = true;
  _moduleEditorContext = context;
  if (context) context.commentThreadAliases = payload.entry?.commentThreadAliases;
  const isSceneCommentModule = applyModuleEditorContextChrome(context);
  const preferredSignature = makeSectionSignature(payload.section || getPreferredEditorSection());
  buildModuleEditorSectionOptions(context?.sectionSignature || preferredSignature);

  const knownSignatures = new Set(getValidSections().map(section => makeSectionSignature(section)));
  const effectiveSignature = context?.sectionSignature === '__new__'
    ? '__new__'
    : (knownSignatures.has(preferredSignature) ? preferredSignature : '__new__');

  document.getElementById('me-section-select').value = effectiveSignature;
  toggleModuleEditorSectionMode();

  document.getElementById('me-new-section-key').value = effectiveSignature === '__new__' ? (getSectionPathLabel(payload.section) || payload.section?.key || '') : '';
  document.getElementById('me-new-section-tab').value = effectiveSignature === '__new__' ? (payload.section?.tab || '') : '';
  document.getElementById('me-new-section-desc').value = effectiveSignature === '__new__' ? (payload.section?.desc || '') : '';

  document.getElementById('me-entry-id').value = payload.entry?.id || '';
  document.getElementById('me-entry-id').dataset.economyCalculationDeferred = String(payload.entry?.economyCalculationDeferred === true);
  document.getElementById('me-entry-id').dataset.zitteraaleRevision = payload.entry?.zitteraaleRevision || '';
  document.getElementById('me-entry-id').disabled = context?.mode === 'edit';
  document.getElementById('me-title').value = payload.entry?.title || '';
  document.getElementById('me-subtitle').value = payload.entry?.subtitle || '';
  if (document.getElementById('me-template')) {
    document.getElementById('me-template').innerHTML = buildModuleTemplateOptions(inferModuleTemplateType(payload.entry));
  }
  document.getElementById('me-type').value = payload.entry?.type || '';
  document.getElementById('me-category').value = payload.entry?.category || '';
  document.getElementById('me-module-width').value = clampModuleSizeValue(payload.entry?.moduleWidth, MODULE_SIZE_DEFAULT);
  document.getElementById('me-module-height').value = clampModuleSizeValue(payload.entry?.moduleHeight, MODULE_SIZE_DEFAULT);
  updateModuleSizeEditorLabels();
  document.getElementById('me-image').value = payload.entry?.image || '';
  document.getElementById('me-preview-image').value = payload.entry?.previewImage || '';
  document.getElementById('me-stamp').value = payload.entry?.stamp || '';
  document.getElementById('me-icon').value = payload.entry?.icon || '✦';
  document.getElementById('me-symbol').value = payload.entry?.symbol || '';
  document.getElementById('me-locked').checked = !!payload.entry?.locked;
  document.getElementById('me-page-comments-enabled').checked = !!payload.entry?.enablePageComments;
  document.getElementById('me-session-cast-global').value = getModuleCastIdsFromSource(payload.entry).join(', ');
  renderModuleGlobalCastPicker(getModuleCastIdsFromSource(payload.entry), getModuleCastDetailsFromSource(payload.entry));

  _moduleEditorPreviewPageIndex = 0;
  renderModuleEditorPages(payload.entry?.pages?.length ? payload.entry.pages : [createDefaultModulePage()]);
  document.getElementById('me-delete-btn').style.display = context?.mode === 'edit' ? 'inline-block' : 'none';
  document.getElementById('me-delete-btn').textContent = context?.sourceKind === 'custom' ? 'Modul löschen' : 'Änderungen verwerfen';
  if (isSceneCommentModule) {
    document.getElementById('me-delete-btn').textContent = 'Aus Szene loeschen';
  }
  setModuleEditorStatus('');
  syncModuleJsonPreview();
  if (options.resetBaseline === false) {
    setModuleEditorDirtyState(true);
  } else {
    setModuleEditorCleanBaseline();
  }
  _moduleEditorHydrating = false;
}

function isModuleEditorAuthBypassed(context = _moduleEditorContext) {
  // Scene-embedded modules are only ever stored inside one Firestore comment doc that
  // the narrator already controls from within the scene, so the shared Redaktionscode
  // gate (meant for the main archive) is just friction here.
  return context?.sourceKind === 'scene-comment-module';
}

let _moduleEditorFormRequest = 0;

async function showModuleEditorForm() {
  const request = ++_moduleEditorFormRequest;
  const context = _moduleEditorContext;
  const authorized = canEditModuleContent() || isModuleEditorAuthBypassed();
  document.getElementById('module-editor-gate').style.display = authorized ? 'none' : 'flex';
  const body = document.getElementById('module-editor-body');
  const loading = document.getElementById('module-editor-loading');
  body.classList.toggle('visible', false);
  if (loading) {
    loading.hidden = !authorized;
    loading.textContent = 'Szenenfiguren werden geladen …';
  }
  try {
    if (authorized && context?.payload && typeof loadSceneActorData === 'function') await loadSceneActorData();
  } catch {
    if (request === _moduleEditorFormRequest && context === _moduleEditorContext && loading) {
      loading.textContent = 'Szenenfiguren konnten nicht geladen werden. Bitte schließe den Editor und versuche es erneut.';
    }
    return false;
  }
  if (request !== _moduleEditorFormRequest || context !== _moduleEditorContext) return false;
  if (loading) loading.hidden = true;
  body.classList.toggle('visible', authorized);
  if (authorized && _moduleEditorContext?.payload) {
    if (_moduleEditorContext.restoredRecoveryDraft && _moduleEditorContext.recoveryBasePayload) {
      populateModuleEditor(_moduleEditorContext.recoveryBasePayload, _moduleEditorContext);
      populateModuleEditor(_moduleEditorContext.payload, _moduleEditorContext, { resetBaseline: false });
      _moduleEditorContext.restoredRecoveryDraft = false;
      setModuleEditorStatus('Lokaler Entwurf wiederhergestellt. Speichern bestaetigt die Aenderungen.');
    } else {
      populateModuleEditor(_moduleEditorContext.payload, _moduleEditorContext);
    }
  }
  return authorized;
}

function openModuleEditorAccessGate(onAuthorized) {
  _moduleEditorContext = { sourceKind: 'content-access', onAuthorized };
  applyModuleEditorContextChrome(_moduleEditorContext);
  document.getElementById('module-editor-title').textContent = 'Bearbeitung freischalten';
  document.getElementById('me-code').value = '';
  document.getElementById('me-code-error').style.display = 'none';
  showModuleEditorForm();
  activateDialog('module-editor-overlay', { initialFocus: '#me-code' });
}

function openModuleEditor(payload, context) {
  const recovery = typeof resolveModuleEditorRecoveryDraft === 'function'
    ? resolveModuleEditorRecoveryDraft(payload, context)
    : { payload, context: { ...context, payload } };
  _moduleEditorContext = { ...recovery.context, payload: recovery.payload };
  applyModuleEditorContextChrome(_moduleEditorContext);
  _moduleEditorPendingCommentImport = recovery.pendingComments || null;
  clearModuleEditorUndoSnapshot();
  bindModuleEditorLiveSync();
  document.getElementById('me-code').value = '';
  document.getElementById('me-code-error').style.display = 'none';
  showModuleEditorForm().then(ready => { if (ready) scheduleModuleEditorPreviewRefresh(); });
  const authorized = canEditModuleContent() || isModuleEditorAuthBypassed(_moduleEditorContext);
  activateDialog('module-editor-overlay', {
    initialFocus: authorized ? '#me-title, #me-json, button, input, textarea, select' : '#me-code'
  });
}

function closeModuleEditor() {
  if (_moduleEditorContext?.sourceKind === 'content-access') {
    _moduleEditorContext = null;
    deactivateDialog('module-editor-overlay');
    return;
  }
  if (!confirmDiscardModuleEditorChanges('schließen')) return;
  ++_moduleEditorFormRequest;
  const loading = document.getElementById('module-editor-loading');
  if (loading) loading.hidden = true;
  const pages = document.getElementById('me-pages');
  if (pages) globalThis.AleriaFamily?.workbench?.unmount?.({ root: pages });
  deactivateDialog('module-editor-overlay');
  setModuleEditorStatus('');
  clearModuleDragMarkers();
  setModuleEditorDirtyState(false);
}

async function unlockModuleEditor() {
  const input = document.getElementById('me-code');
  const error = document.getElementById('me-code-error');
  const code = (input?.value || '').trim();
  if (!code) {
    error.style.display = 'block';
    error.textContent = 'Bitte Code eingeben.';
    return;
  }

  try {
    const hash = await hashModuleEditorCode(code);
    const storedHash = getStoredModuleEditorCodeHash();
    if (!storedHash) {
      setStoredModuleEditorCodeHash(hash);
      error.style.display = 'none';
      setModuleEditorStatus('Lokaler Redaktionscode fuer diesen Browser gesetzt.');
    } else if (hash !== storedHash) {
      error.style.display = 'block';
      error.textContent = 'Falscher Code.';
      return;
    } else {
      error.style.display = 'none';
    }
    if (_moduleEditorContext?.sourceKind !== 'content-access' && window._fb?.setCommentAdminCode) {
      try {
        await window._fb.setCommentAdminCode(code);
      } catch (adminError) {
        console.error('comment admin code sync failed:', adminError);
        showFriendlyAppError(adminError, 'Redaktionscode wurde lokal akzeptiert, aber nicht als Kommentar-Admincode synchronisiert.');
      }
    }
  } catch (e) {
    error.style.display = 'block';
    error.textContent = getFriendlyErrorMessage(e, 'Code konnte nicht geprueft werden.');
    return;
  }

  _moduleEditorAuthorized = true;
  window.dispatchEvent(new Event('aleria:module-editor-access-changed'));
  if (_moduleEditorContext?.sourceKind === 'content-access') {
    const onAuthorized = _moduleEditorContext.onAuthorized;
    _moduleEditorContext = null;
    deactivateDialog('module-editor-overlay');
    onAuthorized?.();
    return;
  }
  if (await showModuleEditorForm()) scheduleModuleEditorPreviewRefresh();
}


function refreshAfterModuleChange(entryIdToOpen) {
  const modalWasOpen = document.getElementById('modal-overlay')?.classList.contains('active');
  const previousPage = currentPage;
  const next = entryIdToOpen ? findCurrentSectionByEntryId(entryIdToOpen) : null;
  if (next) {
    _archiveSearch = '';
    _archiveSearchNeedle = '';
    selectArchiveSection(next.section, next.entry);
  }
  renderAll();
  loadSidebarFeed();
  if (!modalWasOpen) return;
  if (next) {
    currentEntry = next.entry;
    currentPage = Math.min(previousPage, Math.max(0, getPages(currentEntry).length - 1));
    renderPage(currentPage, 0);
    activateDialog('modal-overlay', { initialFocus: '.modal-close' });
    document.body.style.overflow = 'hidden';
  } else {
    closeModal();
  }
}

function trackSavedModuleEditorEntry(context, entryId) {
  const field = document.getElementById('me-entry-id');
  if (field.value.trim() && field.value.trim() !== entryId) return;
  context.recoveryIdentity = getModuleEditorDraftIdentity(context);
  context.mode = 'edit';
  context.sourceKind = resolveModuleRecord(entryId).sourceKind;
  context.sourceEntryId = entryId;
  field.disabled = true;
}

async function saveModuleFromEditor() {
  const activeContext = _moduleEditorContext;
  try {
    const payload = collectModuleEditorPayload();
    const context = _moduleEditorContext || { mode: 'new', sourceKind: 'new', sourceEntryId: '' };
    if (context.sourceKind === 'scene-comment-module') {
      const validation = assertValidModulePayload(payload, { ...context, skipIdConflict: true });
      await persistSceneModuleInsertFromEditor({ section: validation.section, entry: validation.entry }, context);
      return;
    }
    if (context.mode === 'edit' && context.sourceEntryId) payload.entry.id = context.sourceEntryId;
    const validation = assertValidModulePayload(payload, context);
    const { section, entry } = validation;
    const savedSignature = modulePayloadToJson(payload);
    if (document.getElementById('me-section-select')?.value === '__new__') {
      section.nodeId = ensureModuleNodeForSection({ ...section, nodeId: '' });
    }
    const pendingCommentImport = _moduleEditorPendingCommentImport;
    let importedCommentSummary = null;
    if (pendingCommentImport) {
      importedCommentSummary = await persistModuleImport([{ section, entry, commentBundle: pendingCommentImport }], {
        onLocalSave() {
          if (_moduleEditorContext !== activeContext) return;
          // A retry after an interrupted comment import edits the committed
          // record. Keep the pending bundle and recovery draft until success.
          trackSavedModuleEditorEntry(context, entry.id);
          saveModuleEditorRecoveryDraft(context);
          setModuleEditorStatus('Modul lokal gespeichert. Kommentare werden ergänzt …');
        }
      });
      if (_moduleEditorContext !== activeContext || _moduleEditorPendingCommentImport !== pendingCommentImport) return;
      _moduleEditorPendingCommentImport = null;
    } else {
      storeModuleRecord(section, entry);
      if (saveModuleStore() === false) return;
      await moduleStoreLocalPersistence.flush();
    }
    if (_moduleEditorContext !== activeContext) return;
    if (getModuleEditorDraftSignature() !== savedSignature) {
      // Input remained available while the local and online writes completed.
      // Do not repopulate the form or clear a newer recovery draft.
      trackSavedModuleEditorEntry(context, entry.id);
      setModuleEditorDirtyState(true);
      saveModuleEditorRecoveryDraft(context);
      setModuleEditorStatus('Der vorherige Stand ist gespeichert. Neuere Änderungen sind noch offen.');
      return;
    }
    if (typeof clearModuleEditorRecoveryDraft === 'function') clearModuleEditorRecoveryDraft(context);
    refreshAfterModuleChange(entry.id);
    const savedPayload = buildModuleExportPayload(entry.id);
    if (savedPayload) {
      const { sourceKind } = resolveModuleRecord(entry.id);
      populateModuleEditor(savedPayload, {
        mode: 'edit',
        sourceKind,
        sourceEntryId: entry.id,
        sectionSignature: makeSectionSignature(savedPayload.section)
      });
    }
    if (importedCommentSummary) {
      setModuleEditorStatus(`Modul gespeichert. ${summarizeCommentImport(importedCommentSummary)}`);
    } else {
      setModuleEditorStatus('Modul gespeichert ✓');
    }
  } catch (error) {
    if (_moduleEditorContext !== activeContext) return;
    setModuleEditorStatus(error.message || 'Modul konnte nicht gespeichert werden.', true);
  }
}

function deleteModuleFromEditorLegacyUnused() {
  const context = _moduleEditorContext;
  if (!context || context.mode !== 'edit') return;
  if (!confirm(context.sourceKind === 'custom'
      ? 'Dieses benutzerdefinierte Modul wirklich löschen?'
      : 'Die lokale Bearbeitung dieses Moduls wirklich verwerfen und auf den HTML-Stand zurücksetzen?')) {
    return;
  }

  if (context.sourceKind === 'custom') {
    removeCustomModuleById(context.sourceEntryId);
  } else {
    delete _entryOverrides[context.sourceEntryId];
    clearModuleSectionMove(context.sourceEntryId);
  }

  saveModuleStore();
  setModuleEditorDirtyState(false);
  closeModuleEditor();
  refreshAfterModuleChange(context.sourceEntryId);
}

function deleteModuleFromEditor() {
  const context = _moduleEditorContext;
  if (!context || context.mode !== 'edit') return;
  if (context.sourceKind === 'scene-comment-module') {
    deleteSceneModuleInsertFromEditor(context).catch(error => {
      setModuleEditorStatus(error.message || 'Szenenmodul konnte nicht geloescht werden.', true);
    });
    return;
  }
  const result = deleteModuleById(context.sourceEntryId, { requireCode: true, deferSave: true });
  if (!result.ok) return;
  if (typeof clearModuleEditorRecoveryDraft === 'function') clearModuleEditorRecoveryDraft(context);
  saveModuleStore();
  setModuleEditorDirtyState(false);
  closeModuleEditor();
  refreshAfterModuleChange(result.kind === 'builtin' ? '' : context.sourceEntryId);
  showAppStatus(result.kind === 'builtin'
    ? 'Basis-Modul wurde ausgeblendet.'
    : 'Modul wurde geloescht.',
    'success');
}
