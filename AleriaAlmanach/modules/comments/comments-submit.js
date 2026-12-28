// Comment submit flow.
// Keeps save, fallback, and post-save reload behavior separate from form rendering.

function reportSavedCommentRefreshError(error) {
  console.warn('comment saved; scene refresh failed:', error);
  if (typeof showAppStatus === 'function') {
    showAppStatus('Beitrag gespeichert. Die Szenenanzeige konnte noch nicht aktualisiert werden. Bitte die Szene neu laden.', 'info');
  }
}

async function refreshSavedCommentThread(threadId, options, onSaved) {
  try {
    onSaved?.();
    await loadCommentsIntoPage(threadId, true, options);
    if (typeof refreshCurrentModuleCommenterHighlights === 'function') refreshCurrentModuleCommenterHighlights();
    if (typeof loadSidebarFeed === 'function') await loadSidebarFeed();
  } catch (error) {
    reportSavedCommentRefreshError(error);
  }
}

// Narrator forms share one write boundary. A failed view update after an
// acknowledgement must never submit the same contribution to another store.
async function submitNarratorContribution({
  threadId, text, metadata, commentId, insertAfterId, onSaved, btn, errEl,
  failureMessage = 'Änderungen konnten nicht gespeichert werden.', retryLabel = 'Änderungen speichern'
}) {
  if (btn.disabled) return;
  errEl.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Wird gespeichert …';
  const write = backend => commentId
    ? backend.updateComment(commentId, { text, charName: 'Erzähler', charTitle: '', portrait: null, narrator: true, ...metadata })
    : backend.addComment(threadId, 'Erzähler', '', null, text, COMMENT_DELETE_CODE, true, metadata);
  let fallbackError;
  try {
    const backend = await getCommentBackend({ timeoutMs: 1200 });
    try {
      await write(backend);
    } catch (error) {
      if (!backend || backend._localFallback) throw error;
      await write(getLocalCommentBackend());
      fallbackError = error;
    }
  } catch (error) {
    const message = getFriendlyErrorMessage(error, failureMessage);
    errEl.textContent = message;
    errEl.style.display = 'block';
    if (typeof showAppStatus === 'function') showAppStatus(message, 'error');
    btn.disabled = false;
    btn.textContent = retryLabel;
    return;
  }
  await refreshSavedCommentThread(threadId, commentId || insertAfterId ? {} : { page: 'last' }, () => {
    onSaved();
    if (fallbackError) showCommentFallbackNotice(fallbackError);
  });
}

async function submitComment() {
  syncCommentSegmentsToLegacyText();
  let commentSegments = buildCommentSegmentsForSave();
  const text  = commentSegments.map(segment => segment.text).join('\n\n').trim();
  const errEl = document.getElementById('cf-error');
  const btn   = document.getElementById('cf-submit');
  const threadId = getCurrentCommentThreadId();
  const insertAfterId = _commentInsertAfterId;
  if (_commentMode !== 'narrator') {
    const unposted = _commentSegments.findIndex(s => s.battlefieldOrder && !commentSegmentHasContent(s));
    if (unposted >= 0) {
      errEl.textContent = 'Blase ' + (unposted + 1) + ' enthält einen Kartenplan. Ergänze einen Text oder lösche den Plan.';
      errEl.style.display = 'block';
      document.getElementById(getCommentSegmentTextareaId(_commentSegments[unposted], false))?.focus();
      return;
    }
  }
  if (window.AleriaCommentTwins?.hasIncompletePair(_commentSegments)) {
    errEl.textContent = 'Bitte zwei verschiedene Figuren für den Zwillingsdialog auswählen.';
    errEl.style.display = 'block';
    return;
  }

  let isNarrator = _commentMode === 'narrator';
  let name, title, portrait;
  let commentMetadata = { commentMode: isNarrator ? 'narrator' : 'character' };

  if (isNarrator) {
    name = 'Erzähler'; title = ''; portrait = null;
    commentMetadata = { commentMode: 'narrator', avatarKind: 'narrator', characterId: '', emoteIndex: null };
  } else if (_selectedCharId) {
    const c = getAvailableCommentCharacterById(_selectedCharId);
    if (!c) { errEl.textContent = _commentMode === 'creature' ? 'Kreatur nicht gefunden.' : 'Charakter nicht gefunden.'; errEl.style.display='block'; return; }
    if (!commentActorMatchesComposerMode(c, _commentMode)) {
      errEl.textContent = _commentMode === 'creature' ? 'Bitte eine Kreatur aus dem Kreaturenregister auswählen.' : 'Bitte einen Charakter auswählen.';
      errEl.style.display='block'; return;
    }
    if (!isCommentCharacterAllowedForActivePlayer(c)) {
      errEl.textContent = `${c.name} ist ${getCommentPlayerOwnerLabel(c.playerOwner || c.playedBy || c.player)} zugewiesen.`;
      errEl.style.display='block';
      return;
    }
    _selectedCharId = String(c.id || '').trim();
    const presentation = getSelectedCommentCharacterPresentation(c);
    name = c.name; title = c.title || '';
    const actorMetadata = c.entityType === 'creature'
      ? { actorType: 'creature', creatureId: _selectedCharId }
      : { actorType: 'character', creatureId: '' };
    const actorCommentMode = c.entityType === 'creature' ? 'creature' : 'character';
    if (_selectedEmoteIdx !== null && presentation.emotes && presentation.emotes[_selectedEmoteIdx]) {
      portrait = presentation.emotes[_selectedEmoteIdx].img;
      commentMetadata = { commentMode: actorCommentMode, avatarKind: 'emote', characterId: _selectedCharId, emoteIndex: _selectedEmoteIdx, imageSetId: presentation.selectedImageSetId || '', ...actorMetadata };
    } else {
      portrait = presentation.portrait || null;
      commentMetadata = { commentMode: actorCommentMode, avatarKind: 'portrait', characterId: _selectedCharId, emoteIndex: null, imageSetId: presentation.selectedImageSetId || '', ...actorMetadata };
    }
  } else if (_manualMode) {
    name    = document.getElementById('cf-name').value.trim();
    title   = document.getElementById('cf-title').value.trim();
    portrait = _portraitUrl || null;
    commentMetadata = { commentMode: 'manual', avatarKind: portrait ? 'manual' : 'none', characterId: '', emoteIndex: null };
    if (!name) { errEl.textContent = 'Bitte einen Charakternamen eingeben.'; errEl.style.display='block'; return; }
  } else {
    errEl.textContent = _commentMode === 'creature'
      ? 'Bitte eine Kreatur aus dem Kreaturenregister auswählen.'
      : 'Bitte einen Charakter auswählen oder manuell eingeben.';
    errEl.style.display='block'; return;
  }
  commentMetadata.commentKind = normalizeCommentKind(_commentKind, isNarrator);
  commentMetadata.commentSegments = commentSegments.map(({ clientSegmentId, ...segment }) => segment);
  commentMetadata.orderKey = getNextCommentOrderKey(threadId, insertAfterId);

  if (!text) { errEl.textContent = 'Bitte einen Text schreiben.'; errEl.style.display='block'; return; }
  if (text.length > COMMENT_MAX_LENGTH) { errEl.textContent = `Bitte bei maximal ${COMMENT_MAX_LENGTH} Zeichen bleiben.`; errEl.style.display='block'; return; }
  if (!threadId) { errEl.textContent = 'Der Kommentar konnte keinem Eintrag zugeordnet werden.'; errEl.style.display='block'; return; }
  if (_commentSubmitInFlight) return;
  const draftId = getCommentDraftId();
  persistCommentDraft(true);
  const keepContinuation = typeof commentDraftLibrary !== 'undefined' && commentSegments.some(s =>
    s.battlefieldOrder || s.mechanicMode === 'combat' || s.mechanicMode === 'magic')
    ? commentDraftLibrary.captureContinuation(commentSegments, threadId) : null;
  const automaticSceneDate = globalThis.AleriaSceneDateDefaults?.ensureForCurrentThread?.();
  if (automaticSceneDate && globalThis.AleriaWorldDateModel?.isValid?.(automaticSceneDate)) {
    commentMetadata.sceneStartDateAleria = globalThis.AleriaWorldDateModel.normalize(automaticSceneDate);
  }
  _commentSubmitInFlight = true;
  errEl.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Wird gespeichert...';

  const deleteCode = COMMENT_DELETE_CODE;
  let backend = null;
  let saveConfirmed = false;

  let requestModule;
  try {
    requestModule = await import('./comments-mechanical-request.js?v=20261119-drafts-v1');
    const signature = JSON.stringify({ name, title, portrait, text, actor: commentMetadata.characterId,
      segments: commentMetadata.commentSegments, insertAfterId });
    const requestState = requestModule.mechanicalCommentRequest(threadId, signature, draftId);
    if (requestState.metadata) {
      commentMetadata = structuredClone(requestState.metadata); commentSegments = commentMetadata.commentSegments || [];
    } else {
    window.AleriaSceneItems?.validateSubmission?.(commentSegments);
    if (window.AleriaSkillChecks?.handleSubmission) {
      const skillResult = await window.AleriaSkillChecks.handleSubmission({
        threadId,
        deferToCombat: window.AleriaCombat?.hasCombatSegments?.(commentSegments, { threadId, characterId: commentMetadata.characterId }) === true,
        text,
        charName: name,
        charTitle: title,
        portrait,
        characterId: commentMetadata.characterId || '',
        commentSegments,
        commentMetadata,
        deleteCode
      });
      if (skillResult?.handled && skillResult.commentMetadata && typeof skillResult.commentMetadata === 'object') {
        commentMetadata = { ...commentMetadata, ...skillResult.commentMetadata };
        commentSegments = Array.isArray(commentMetadata.commentSegments) ? commentMetadata.commentSegments : commentSegments;
      }
    }
    if (window.AleriaInventoryUse?.handleSubmission) {
      const inventoryResult = await window.AleriaInventoryUse.handleSubmission({
        threadId,
        text,
        charName: name,
        charTitle: title,
        portrait,
        characterId: commentMetadata.characterId || '',
        commentSegments,
        commentMetadata,
        deleteCode
      });
      if (inventoryResult?.handled && inventoryResult.commentMetadata && typeof inventoryResult.commentMetadata === 'object') {
        commentMetadata = { ...commentMetadata, ...inventoryResult.commentMetadata };
        commentSegments = Array.isArray(commentMetadata.commentSegments) ? commentMetadata.commentSegments : commentSegments;
      }
    }
    if (window.AleriaCombat?.handleSubmission) {
      const combatResult = await window.AleriaCombat.handleSubmission({
        threadId,
        text,
        charName: name,
        charTitle: title,
        portrait,
        characterId: commentMetadata.characterId || '',
        commentSegments,
        commentMetadata,
        deleteCode
      });
      if (combatResult?.handled) {
        if (combatResult.commentMetadata && typeof combatResult.commentMetadata === 'object') {
          commentMetadata = { ...commentMetadata, ...combatResult.commentMetadata };
        }
        if (combatResult.published) {
          saveConfirmed = true;
          requestModule.completeMechanicalCommentRequest(threadId, draftId);
          clearCommentDraft(threadId, draftId);
          closeCommentForm({ preserveDraft: false });
          requestCommentAutoScroll(threadId);
          await refreshSavedCommentThread(threadId, { page: 'last' });
          btn.disabled = false;
          btn.textContent = 'Eintragen';
          _commentSubmitInFlight = false;
          return;
        }
      }
    }
    commentMetadata.operationId = requestState.operationId;
    requestState.metadata = structuredClone(commentMetadata);
    }
    backend = await getCommentBackend({ timeoutMs: 1200 });
    const hasFieldOrder = commentSegments.some(segment => segment.battlefieldOrder);
    if (hasFieldOrder && (!backend?.addCombatComment || backend._localFallback)) throw new Error('Die Kampfkarte benötigt die gemeinsame Online-Szene. Dein Entwurf bleibt erhalten.');
    const hasProfileTransaction = hasFieldOrder || (commentMetadata.commentSegments || [])
      .some(segment => segment?.combatResolution?.resolutionId || segment?.inventoryUse?.usageId);
    const hasSkillTransaction = (commentMetadata.commentSegments || [])
      .some(segment => segment?.skillResolution?.resolutionId);
    const hasSceneItems = commentSegments.some(segment => segment.kind === 'sceneitem');
    if (hasSceneItems && (!backend?.placeSceneItem || backend._localFallback)) throw new Error('Gegenstände können nur mit der gemeinsamen Online-Szene gespeichert werden. Bitte Verbindung und Veröffentlichung prüfen.');
    if (hasProfileTransaction || hasSkillTransaction || hasSceneItems) {
      requestModule.rememberMechanicalCommentRequest(threadId, draftId, requestState);
    }
    const saveResult = hasSceneItems
      ? await backend.placeSceneItem(threadId, { operationId: commentSegments.find(segment => segment.kind === 'sceneitem').sceneItemOperationId,
        commentSegments: commentMetadata.commentSegments, sceneStartDateAleria: commentMetadata.sceneStartDateAleria })
      : hasProfileTransaction && typeof backend.addCombatComment === 'function'
      ? await backend.addCombatComment(threadId, name, title, portrait, text, deleteCode, isNarrator, commentMetadata)
      : (hasSkillTransaction && typeof backend.addSkillComment === 'function'
        ? await backend.addSkillComment(threadId, name, title, portrait, text, deleteCode, isNarrator, commentMetadata)
        : await backend.addComment(threadId, name, title, portrait, text, deleteCode, isNarrator, commentMetadata));
    saveConfirmed = true;
    requestModule.completeMechanicalCommentRequest(threadId, draftId);
    const deferred = saveResult?.mechanics?.deferredSegmentIndexes;
    if (Array.isArray(deferred) && deferred.length) keepContinuation?.(deferred);
    if (Array.isArray(saveResult?.profileUpdates) && saveResult.profileUpdates.length) {
      document.dispatchEvent(new CustomEvent('aleria:combat-profile-committed', {
        detail: { updates: saveResult.profileUpdates }
      }));
    }
    clearCommentDraft(threadId, draftId);
    closeCommentForm({ preserveDraft: false });
    await refreshSavedCommentThread(threadId, insertAfterId ? {} : { page: 'last' });
    btn.textContent = 'Eintragen';
    _commentSubmitInFlight = false;
  } catch(e) {
    if (saveConfirmed) {
      // Rendering and feed refresh happen after the authoritative write. They
      // must never turn that success into a retry or a second local write.
      clearCommentDraft(threadId, draftId);
      closeCommentForm({ preserveDraft: false });
      btn.disabled = false;
      btn.textContent = 'Eintragen';
      _commentSubmitInFlight = false;
      reportSavedCommentRefreshError(e);
      return;
    }
    const hasPersistentCombatTransaction = (commentMetadata.commentSegments || []).some(segment => (
      (['character', 'creature'].includes(segment?.combatResolution?.targetPersistence?.kind)
        && segment?.combatResolution?.targetPersistence?.recordId)
      || (Array.isArray(segment?.combatResolution?.resourceCosts) && segment.combatResolution.resourceCosts.some(cost => cost?.scope !== 'comment')
        && ['character', 'creature'].includes(segment?.combatResolution?.actorPersistence?.kind)
        && segment?.combatResolution?.actorPersistence?.recordId)
      || (Array.isArray(segment?.combatResolution?.actorCombatProfile?.dailyResources)
        && segment.combatResolution.actorCombatProfile.dailyResources.length > 0
        && ['character', 'creature'].includes(segment?.combatResolution?.actorPersistence?.kind)
        && segment?.combatResolution?.actorPersistence?.recordId)
      || (segment?.inventoryUse?.actorPersistence?.kind === 'character'
        && segment?.inventoryUse?.actorPersistence?.recordId)
    ));
    const hasSkillAttempt = commentSegments.some(segment => segment.mechanicMode === 'skill' || segment.skillResolution);
    if (backend && !backend._localFallback && !hasPersistentCombatTransaction && !hasSkillAttempt && !commentSegments.some(segment => segment.kind === 'sceneitem' || segment.battlefieldOrder)) {
      try {
        const localBackend = getLocalCommentBackend();
        const hasProfileTransaction = (commentMetadata.commentSegments || [])
          .some(segment => segment?.combatResolution?.resolutionId || segment?.inventoryUse?.usageId);
        if (hasProfileTransaction) {
          await localBackend.addCombatComment(threadId, name, title, portrait, text, deleteCode, isNarrator, commentMetadata);
        } else {
          await localBackend.addComment(threadId, name, title, portrait, text, deleteCode, isNarrator, commentMetadata);
        }
        showCommentFallbackNotice();
        requestModule?.completeMechanicalCommentRequest(threadId, draftId);
        clearCommentDraft(threadId, draftId);
        closeCommentForm({ preserveDraft: false });
        await refreshSavedCommentThread(threadId, insertAfterId ? {} : { page: 'last' });
        btn.disabled = false;
        btn.textContent = 'Eintragen';
        _commentSubmitInFlight = false;
        return;
      } catch (localError) {
        console.warn('local comment fallback save failed:', localError);
      }
    }
    const message = getFriendlyErrorMessage(e, 'Fehler beim Speichern. Bitte erneut versuchen.');
    errEl.textContent = message;
    errEl.style.display = 'block';
    if (typeof showAppStatus === 'function') showAppStatus(message, 'error');
    btn.disabled = false;
    btn.textContent = 'Eintragen';
    _commentSubmitInFlight = false;
  }
}
