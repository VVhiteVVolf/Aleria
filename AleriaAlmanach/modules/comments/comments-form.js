// Comment form dialog lifecycle.
let _commentFormInitialRenderToken = 0;

function isCommentFormActorsReady() {
  return document.getElementById('comment-form-overlay')?.dataset.actorLoading !== 'true';
}

function setCommentFormActorsLoading(loading) {
  const overlay = document.getElementById('comment-form-overlay');
  if (!overlay) return;
  overlay.dataset.actorLoading = String(loading);
  overlay.setAttribute('aria-busy', String(loading));
  overlay.querySelectorAll('.cf-mode-toggle, .comment-compose-layout').forEach(node => { node.inert = loading; });
  document.getElementById('cf-submit').disabled = loading;
  let status = overlay.querySelector('[data-comment-actor-loading]');
  const layout = overlay.querySelector('.comment-compose-layout');
  if (!status && layout) {
    status = document.createElement('p'); status.dataset.commentActorLoading = '';
    status.className = 'comment-form-draft'; status.setAttribute('role', 'status');
    status.textContent = 'Figuren werden geladen …'; layout.before(status);
  }
  if (status) status.hidden = !loading;
}

function scheduleCommentFormInitialRender(token, focusSection) {
  const scheduleFrame = typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame
    : callback => setTimeout(callback, 0);
  scheduleFrame(() => setTimeout(() => {
    if (token !== _commentFormInitialRenderToken || !isCommentFormOpen()) return;
    renderCharPickerInForm();
    renderCommentSegmentList();
    setCommentFormCounter();
    updateCommentFormPreview();
    if (typeof focusSection === 'function') focusSection();
    else document.querySelector('#cf-segment-list textarea, #cf-editor, #cf-text')?.focus?.({ preventScroll: true });
  }, 0));
}

async function openCommentForm(options = {}) {
  if (_commentSubmitInFlight) return false;
  const initialRenderToken = ++_commentFormInitialRenderToken;
  const thread = getCurrentCommentThread();
  const currentThreadId = () => typeof getCurrentCommentThreadId === 'function'
    ? getCurrentCommentThreadId() : String(getCurrentCommentThread()?.threadId || '');
  const threadId = currentThreadId();
  if (typeof resetCommentDraftIdentity === 'function') resetCommentDraftIdentity();
  if (typeof commentSectionEditor !== 'undefined') commentSectionEditor.reset();
  if (typeof commentDraftLibrary !== 'undefined') commentDraftLibrary.reset();
  window.AleriaCommentTwins?.restore();
  if (typeof setCommentPreviewPanelState === 'function') setCommentPreviewPanelState('split');
  _commentInsertAfterId = null;
  _portraitUrl = null;
  _selectedCharId = null;
  _selectedEmoteIdx = null;
  _selectedImageSetId = CHARACTER_IMAGE_SET_DEFAULT_ID;
  _manualMode = false;
  _commentMode = 'charakter';
  _commentKind = 'speech';
  _commentSegments = [makeCommentSegment('speech')];
  window.AleriaCommentSceneCast?.resetCreate?.();
  document.getElementById('cf-name').value    = '';
  document.getElementById('cf-title').value   = '';
  setRichEditorContent('cf-text', '');
  document.getElementById('cf-error').style.display = 'none';
  const prev = document.getElementById('cf-portrait-preview');
  if (prev) {
    prev.removeAttribute('src');
    prev.style.display = 'none';
  }
  const portraitUrlInput = document.getElementById('cf-portrait-url');
  if (portraitUrlInput) portraitUrlInput.value = '';
  document.getElementById('cf-manual-fields').style.display = 'none';
  document.getElementById('cf-manual-toggle').textContent = '+ Manuell eingeben';
  document.getElementById('cf-selected-name').textContent = '';
  document.getElementById('cf-char-search').value = '';
  setCommentPlayerFilter('', { render: false, persist: false });
  showCommentDraftNote('');
  document.getElementById('cf-submit').disabled = false;
  document.getElementById('cf-submit').textContent = 'Eintragen';
  if (typeof resetCommentAssistant === 'function') resetCommentAssistant();
  document.getElementById('comment-form-title').textContent = (thread?.formTitle || 'Stimme hinterlassen').replace(/^✦\s*|\s*✦$/g, '');
  document.getElementById('cf-text').placeholder = thread?.formPlaceholder || 'Schreibe aus der Sicht deines Charakters...';
  if (document.getElementById('cf-editor')) {
    document.getElementById('cf-editor').dataset.placeholder = thread?.formPlaceholder || 'Schreibe aus der Sicht deines Charakters...';
  }
  // Reset mode to charakter
  setCommentMode('charakter', { render: false, persist: false });
  setCommentKind('speech', { render: false, persist: false });
  if (typeof refreshCurrentModuleCommenterHighlights === 'function') {
    refreshCurrentModuleCommenterHighlights();
  }
  document.getElementById('cf-char-picker')?.replaceChildren();
  document.getElementById('cf-segment-list')?.replaceChildren();
  document.getElementById('cf-preview')?.replaceChildren();
  setCommentFormCounter();
  setCommentFormActorsLoading(true);
  // Focus the loading shell before the first rendered section takes focus.
  if (!isCommentFormOpen()) activateDialog('comment-form-overlay', { initialFocus: '[data-action="close-comment-form"]', delay: 0 });
  if (typeof initCommentPreviewSplitter === 'function') initCommentPreviewSplitter();
  if (typeof applyCommentPreviewLayout === 'function') applyCommentPreviewLayout();
  try {
    if (typeof loadSceneActorData === 'function') await loadSceneActorData();
    if (initialRenderToken !== _commentFormInitialRenderToken || !isCommentFormOpen() || threadId !== currentThreadId()) return false;
    restoreCommentDraft({ render: false, ...(options.draft ? { draft: options.draft } : {}) });
    // A normal opening explicitly opts out of challenge reply placement.
    if (!options.preserveReplies) _commentSegments.forEach(segment => { segment.challengeReplyToCommentId = ''; });
    setCommentFormActorsLoading(false);
    const focusSection = options.afterReady?.();
    if (options.draft) persistCommentDraft(true);
    scheduleCommentFormInitialRender(initialRenderToken, focusSection);
    return true;
  } catch (error) {
    if (initialRenderToken !== _commentFormInitialRenderToken || !isCommentFormOpen() || threadId !== currentThreadId()) return false;
    const message = document.getElementById('cf-error');
    message.textContent = error.message || 'Figuren konnten nicht geladen werden. Bitte das Fenster erneut öffnen.';
    message.setAttribute('role', 'alert');
    const overlay = document.getElementById('comment-form-overlay');
    overlay.setAttribute('aria-busy', 'false');
    const status = overlay.querySelector('[data-comment-actor-loading]'); if (status) status.hidden = true;
    message.style.display = 'block'; return false;
  }
}

function openCommentFormAfter(commentId, options = {}) {
  return openCommentForm({ ...options, afterReady() {
    _commentInsertAfterId = String(commentId || '');
    const title = document.getElementById('comment-form-title');
    if (title) title.textContent = '*  Nachträglich antworten  *';
    showCommentDraftNote('Antwort wird an der gewählten Stelle eingefügt');
  } });
}

// A map can be opened from an unsaved contribution or from the scene itself.
// Only the latter should load the draft, and only after the actors are ready.
async function openCommentFormForField(request) {
  const { threadId, actorId } = request;
  if (!threadId || !actorId || threadId !== getCurrentCommentThreadId() || _commentSubmitInFlight) return false;
  if (isCommentFormOpen()) return !!commentSectionEditor.insertFromField(request);
  if (request.segmentId) return false;
  let inserted;
  const opened = await openCommentForm({
    preserveReplies: true,
    afterReady() {
      inserted = commentSectionEditor.insertFromField(request, { deferRender: true });
      return inserted;
    }
  });
  return !!(opened && inserted);
}

// The comment composer owns its draft. Challenge features hand over a target;
// they do not reach into segment state or synthesize DOM change events.
function openCommentFormForSkillChallenge(challenge, skillId = '', fieldActorId = '') {
  if (fieldActorId) return openCommentFormForField({
    threadId: getCurrentCommentThreadId(), actorId: fieldActorId,
    action: 'challenge', challenge, skillId
  });
  const settings = window.AleriaSkillChecks?.getChallengeAttemptSettings?.(challenge, skillId);
  if (!settings) return;
  return openCommentForm({ afterReady() {
    setCommentMode('charakter', { render: false, persist: false });
    const segment = makeChallengeCommentSegment(challenge, settings);
    const emptyDefault = _commentSegments.length === 1 && !commentSegmentHasContent(_commentSegments[0]) && _commentSegments[0].mechanicMode === 'normal';
    if (settings.actorId && emptyDefault) selectCharForComment(settings.actorId, { render: false, persist: false, preserveSegmentImageSets: true });
    if (emptyDefault) _commentSegments = [segment];
    else _commentSegments.push(segment);
    _commentKind = settings.kind;
    persistCommentDraft();
  } });
}

function makeChallengeCommentSegment(challenge, settings) {
  const segment = makeCommentSegment(settings.kind, '', null, 'left', SCENE_TIME_DEFAULT_SEGMENT_SECONDS, COMMENT_LANGUAGE_DEFAULT, '', settings);
  segment.challengeReplyToCommentId = window.AleriaSkillChecks?.getChallengeReactionInsertAfterId?.(
    challenge, getCachedCommentsForThread(getCurrentCommentThreadId())
  ) || '';
  showCommentDraftNote(segment.challengeReplyToCommentId
    ? 'Reaktion wird bei den bisherigen Antworten auf diese Herausforderung eingefügt.'
    : 'Erste Reaktion auf diese Herausforderung.');
  return segment;
}

function closeCommentForm({ preserveDraft = true } = {}) {
  if (preserveDraft && _commentSubmitInFlight) return;
  if (preserveDraft) persistCommentDraft(true);
  _commentFormInitialRenderToken += 1;
  window.AleriaCombat?.releaseComposer?.(document.getElementById('cf-segment-list'));
  deactivateDialog('comment-form-overlay');
  _commentInsertAfterId = null;
}


// Delete confirm helpers live in modules/comments/comments-delete.js.
// Showcase cards are narrator-side inserts for items, places, maps or people.
