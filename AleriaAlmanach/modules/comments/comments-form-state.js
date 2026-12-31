// Shared state and lightweight state transitions for the new-comment form.
const COMMENT_MAX_LENGTH = 250000;
const COMMENT_DRAFT_PREFIX = 'aleria-comment-draft:';
const COMMENT_DELETE_CODE = '7777';
let _commentDraftTimer = null;
let _portraitUrl = null;
let _commentMode = 'charakter'; // 'charakter' | 'creature' | 'narrator'
let _commentKind = 'speech';
let _commentPlayerFilter = ''; // '' | 'erdi' | 'patrick'
let _commentSegments = [];
let _commentSegmentSeq = 0;
let _commentInsertAfterId = null;
let _commentSubmitInFlight = false;

function normalizeCommentPlayerOwner(value) {
  const normalized = normalizeSearchText(value || '');
  if (normalized === 'erdi') return 'erdi';
  if (normalized === 'patrick') return 'patrick';
  return '';
}

function getCommentPlayerFilter() {
  return _commentPlayerFilter;
}

function getCommentPlayerOwnerLabel(value) {
  const owner = normalizeCommentPlayerOwner(value);
  if (owner === 'erdi') return 'Erdi';
  if (owner === 'patrick') return 'Patrick';
  return '';
}

function isCommentCharacterAllowedForActivePlayer(char) {
  const activePlayer = normalizeCommentPlayerOwner(_commentPlayerFilter);
  if (!activePlayer) return true;
  const owner = normalizeCommentPlayerOwner(char?.playerOwner || char?.playedBy || char?.player);
  return !owner || owner === activePlayer;
}

function setCommentPlayerFilter(player, options = {}) {
  _commentPlayerFilter = normalizeCommentPlayerOwner(player);
  document.querySelectorAll('[data-comment-player-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.commentPlayerFilter === _commentPlayerFilter);
  });
  const activeLabel = document.getElementById('cf-player-filter-active');
  if (activeLabel) {
    activeLabel.textContent = _commentPlayerFilter
      ? `${getCommentPlayerOwnerLabel(_commentPlayerFilter)}s Figuren`
      : 'Alle Figuren';
  }
  if (_selectedCharId) {
    const selected = getAvailableCommentCharacterById(_selectedCharId);
    if (selected && !isCommentCharacterAllowedForActivePlayer(selected)) {
      _selectedCharId = null;
      _selectedEmoteIdx = null;
      _selectedImageSetId = CHARACTER_IMAGE_SET_DEFAULT_ID;
      document.getElementById('cf-selected-name').textContent = '';
    }
  }
  if (options.render !== false && typeof renderCharPickerInForm === 'function') renderCharPickerInForm();
  if (options.render !== false && window.AleriaCommentTwins?.snapshot().twinPair?.enabled) renderCommentSegmentList();
  if (options.render !== false) updateCommentFormPreview();
  if (options.persist !== false) persistCommentDraft();
}

function setCommentKind(kind, options = {}) {
  _commentKind = normalizeCommentKind(kind);
  if (_commentKind === 'narrator') _commentKind = 'speech';
  document.querySelectorAll('[data-comment-kind]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.commentKind === _commentKind);
  });
  if (options.render !== false) updateCommentFormPreview();
  if (options.persist !== false) persistCommentDraft();
}

function normalizeImageUrlForStorage(value) {
  const raw = String(value || '').trim();
  if (!raw || /^data:/i.test(raw)) return null;
  return sanitizeImageSrc(raw) ? raw : null;
}

function setCommentPortraitUrl(value) {
  const url = normalizeImageUrlForStorage(value);
  _portraitUrl = url;
  const input = document.getElementById('cf-portrait-url');
  const preview = document.getElementById('cf-portrait-preview');
  const errEl = document.getElementById('cf-error');
  if (input && input.value !== String(value || '')) input.value = String(value || '');
  if (preview && url) {
    preview.src = url;
    preview.style.display = 'block';
  } else if (preview) {
    preview.removeAttribute('src');
    preview.style.display = 'none';
  }
  if (errEl && value && !url) {
    errEl.textContent = 'Bitte eine gueltige http(s)-Bild-URL verwenden.';
    errEl.style.display = 'block';
  } else if (errEl) {
    errEl.style.display = 'none';
  }
  updateCommentFormPreview();
  persistCommentDraft(true);
}

function isCommentFormOpen() {
  return document.getElementById('comment-form-overlay')?.classList.contains('active');
}

function getCommentDraftKey(threadId = getCurrentCommentThreadId()) {
  return threadId ? `${COMMENT_DRAFT_PREFIX}${threadId}` : '';
}

function showCommentDraftNote(message = '') {
  const note = document.getElementById('cf-draft-note');
  if (note) note.textContent = message;
}

function setCommentFormCounter() {
  const textarea = document.getElementById('cf-text');
  const counter = document.getElementById('cf-counter');
  if (!textarea || !counter) return;
  const length = textarea.value.length;
  counter.textContent = `${length} / ${COMMENT_MAX_LENGTH} Zeichen`;
  counter.classList.toggle('limit', length > COMMENT_MAX_LENGTH - 200);
}

function applyCommentCharacterFilter({ edit = false } = {}) {
  const prefix = edit ? 'ec' : 'cf';
  const picker = document.getElementById(`${prefix}-char-picker`);
  if (!picker) return;
  const input = document.getElementById(`${prefix}-char-search`);
  const empty = document.getElementById(`${prefix}-char-search-empty`);
  const needle = normalizeSearchText(input?.value || '');
  const grouped = picker.dataset?.sessionGuests === 'true';
  let heading;
  let visible = 0;
  picker.querySelectorAll(grouped ? '.cf-char-picker-group, .cf-char-option' : '.cf-char-option').forEach(option => {
    if (grouped && option.classList.contains('cf-char-picker-group')) {
      heading = option;
      heading.hidden = true;
      return;
    }
    const show = !needle || option.dataset.searchText.includes(needle);
    const display = show ? '' : 'none';
    if (option.style.display !== display) option.style.display = display;
    if (show && heading) {
      heading.hidden = false;
      heading = null;
    }
    if (show) visible++;
  });
  if (empty) empty.style.display = visible ? 'none' : 'block';
}

function normalizeCommentComposerMode(mode) {
  if (mode === 'narrator') return 'narrator';
  if (mode === 'creature') return 'creature';
  return 'charakter';
}

function commentActorMatchesComposerMode(actor, mode) {
  if (!actor) return false;
  return normalizeCommentComposerMode(mode) === 'creature'
    ? actor.entityType === 'creature'
    : actor.entityType !== 'creature';
}

function updateCommentActorModeCopy(mode) {
  const creatureMode = mode === 'creature';
  const heading = document.getElementById('cf-actor-heading');
  const search = document.getElementById('cf-char-search');
  const empty = document.getElementById('cf-char-search-empty');
  const playerFilter = document.getElementById('cf-player-filter');
  const manualToggle = document.getElementById('cf-manual-toggle');
  if (heading) heading.textContent = creatureMode ? 'Kreatur wählen' : 'Charakter wählen';
  if (search) search.placeholder = creatureMode ? 'Kreatur suchen...' : 'Figur suchen...';
  if (empty) empty.textContent = creatureMode
    ? 'Keine passende Kreatur im Kreaturenregister gefunden.'
    : 'Keine passende Figur gefunden. Du kannst stattdessen manuell schreiben.';
  if (playerFilter) playerFilter.hidden = creatureMode;
  if (manualToggle) manualToggle.hidden = creatureMode;
}

function setCommentMode(mode, options = {}) {
  mode = normalizeCommentComposerMode(mode);
  _commentMode = mode;
  document.getElementById('cf-mode-char')?.classList.toggle('active', mode === 'charakter');
  document.getElementById('cf-mode-creature')?.classList.toggle('active', mode === 'creature');
  document.getElementById('cf-mode-narrator')?.classList.toggle('active', mode === 'narrator');
  const charSection = document.getElementById('cf-char-section');
  const narratorHint = document.getElementById('cf-narrator-hint');
  const selectedActor = _selectedCharId ? getAvailableCommentCharacterById(_selectedCharId) : null;
  if (mode !== 'narrator' && _selectedCharId && !commentActorMatchesComposerMode(selectedActor, mode)) {
    _selectedCharId = null;
    _selectedEmoteIdx = null;
    _selectedImageSetId = CHARACTER_IMAGE_SET_DEFAULT_ID;
    document.getElementById('cf-selected-name').textContent = '';
  }
  if (mode !== 'charakter' && _manualMode) {
    _manualMode = false;
    document.getElementById('cf-manual-fields').style.display = 'none';
  }
  if (mode === 'narrator') {
    charSection.style.display = 'none';
    narratorHint.style.display = 'block';
    _commentKind = 'action';
    coerceCommentSegmentsForMode(false);
    _selectedCharId = null;
    _manualMode = false;
    document.getElementById('cf-selected-name').textContent = '';
  } else {
    charSection.style.display = 'block';
    charSection.dataset.actorMode = mode;
    narratorHint.style.display = 'none';
    updateCommentActorModeCopy(mode);
    if (options.render !== false && typeof renderCharPickerInForm === 'function') renderCharPickerInForm();
  }
  if (options.render !== false) {
    window.AleriaCommentSceneCast?.render?.();
    renderCommentSegmentActions(false);
    renderCommentSegmentList();
    updateCommentFormPreview();
  }
  if (options.persist !== false) persistCommentDraft();
}
