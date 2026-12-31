let _selectedCharId = null;
let _manualMode = false;
let _selectedEmoteIdx = null;
let _selectedImageSetId = CHARACTER_IMAGE_SET_DEFAULT_ID;

// The option and its search text share a lifetime. Rebuilding the picker after
// an actor change also replaces all searchable names, sets and expressions.
function getCommentCharacterOptionSearchText(character) {
  return normalizeSearchText([
    character.name,
    character.title,
    ...normalizeCharacterImageSets(character).flatMap(set => [set.name, ...set.emotes.map(emote => emote.label)])
  ].filter(Boolean).join(' '));
}

function getCommentSessionGuests(mode) {
  if (mode !== 'charakter' || typeof getCurrentCommentThread !== 'function') return [];
  const thread = getCurrentCommentThread();
  if (thread?.kind !== 'session' || !thread.page?.sessionGuests?.length) return [];

  // Also exclude aliases and records hidden by the current player filter.
  const nameKey = key => window.AleriaLandingModel?.groupNameKey?.(key) ?? key;
  const known = new Set();
  for (const actor of getAllCharacterRecords()) {
    for (const name of getCharacterNameKeys(actor)) known.add(nameKey(name));
  }
  return sanitizeModuleSessionGuests(thread.page.sessionGuests).filter(guest => {
    const key = nameKey(normalizeSearchText(guest.name));
    if (!key || known.has(key) || !isCommentCharacterAllowedForActivePlayer(guest)) return false;
    known.add(key);
    return true;
  });
}

function selectGuestForComment(name) {
  if (!isCommentFormOpen() || !isCommentFormActorsReady() || _commentSubmitInFlight) return;
  // Resolve against the live scene again, never trust an old button's portrait or role.
  const guest = getCommentSessionGuests(_commentMode).find(item => item.name === name);
  if (!guest) return;
  if (!_manualMode) toggleManualMode({ render: false, persist: false });
  document.getElementById('cf-name').value = guest.name;
  document.getElementById('cf-title').value = guest.role;
  if (typeof renderCommentSegmentList === 'function') renderCommentSegmentList();
  setCommentPortraitUrl(guest.portrait);
}

function renderCharPickerInForm() {
  const picker = document.getElementById('cf-char-picker');
  if (!picker) return;
  if (typeof isCommentFormOpen === 'function' && !isCommentFormOpen()) return;
  // Actor loading can notify listeners before the scheduled initial render.
  if (typeof isCommentFormActorsReady === 'function' && !isCommentFormActorsReady()) return;
  const fragment = document.createDocumentFragment();
  const mode = typeof _commentMode === 'undefined' ? 'charakter' : _commentMode;
  const creatureMode = mode === 'creature';
  const characters = getAvailableCommentCharacters({ includeCreatures: creatureMode })
    .filter(char => commentActorMatchesComposerMode(char, mode));
  const activeCharacters = new Set(characters.filter(isCharacterCommentedInCurrentModule));
  const playerFilter = !creatureMode && typeof getCommentPlayerFilter === 'function'
    ? normalizeCharacterPlayerOwner(getCommentPlayerFilter())
    : '';
  picker.dataset.playerView = playerFilter ? 'true' : 'false';

  let grouped;
  if (creatureMode) {
    grouped = [{ label: 'Kreaturenregister', chars: characters, kind: 'creatures' }];
  } else if (playerFilter) {
    const playerCharacters = characters;
    const playerLabel = getCharacterPlayerOwnerLabel(playerFilter);
    const owned = playerCharacters.filter(char => normalizeCharacterPlayerOwner(char.playerOwner) === playerFilter);
    const unassigned = playerCharacters.filter(char => !normalizeCharacterPlayerOwner(char.playerOwner));
    grouped = [
      { label: `${playerLabel}s Charaktere`, chars: owned, kind: 'owned' },
      { label: 'Nicht zugewiesen', chars: unassigned, kind: 'unassigned' }
    ].filter(group => group.chars.length);
  } else {
    const active = [...activeCharacters];
    const inactive = characters.filter(char => !activeCharacters.has(char));
    grouped = [
      { label: active.length ? 'Bereits im Modul aktiv' : '', chars: active.length ? active : inactive },
      ...(active.length ? [{ label: 'Weitere Charaktere', chars: inactive }] : [])
    ].filter(group => group.chars.length);
  }

  const guests = getCommentSessionGuests(mode);
  if (guests.length) {
    picker.dataset.sessionGuests = 'true';
    if (grouped.length && !grouped[0].label) grouped[0].label = 'Weitere Charaktere';
    grouped.unshift({ label: 'Gäste dieser Szene · manuell', chars: guests, kind: 'guests' });
  } else {
    delete picker.dataset.sessionGuests;
  }

  const addCharacterOption = (c, isGuest) => {
    const safeName = escapeHtml(c.name);
    const portraitSrc = sanitizeImageSrc(c.portrait);
    const hasCommented = activeCharacters.has(c);
    const playerOwner = normalizeCharacterPlayerOwner(c.playerOwner);
    const playerOwnerLabel = getCharacterPlayerOwnerLabel(playerOwner);
    const isPlayerBlocked = !creatureMode && !playerFilter && typeof isCommentCharacterAllowedForActivePlayer === 'function'
      ? !isCommentCharacterAllowedForActivePlayer(c)
      : false;
    const opt = document.createElement('button');
    opt.type = 'button';
    const selected = !isGuest && _selectedCharId === c.id;
    opt.setAttribute('aria-pressed', String(selected));
    opt.className = 'cf-char-option'
      + (selected ? ' selected' : '')
      + (hasCommented ? ' has-commented' : '')
      + (isPlayerBlocked ? ' player-blocked' : '');
    if (isGuest) {
      opt.dataset.guestName = c.name;
      opt.dataset.action = 'select-comment-guest';
      opt.dataset.searchText = normalizeSearchText(`${c.name} ${c.role}`);
      opt.title = [c.name, c.role].filter(Boolean).join(' · ');
    } else {
      opt.dataset.id = c.id;
      opt.dataset.action = 'select-comment-character';
      opt.dataset.searchText = getCommentCharacterOptionSearchText(c);
    }
    if (isPlayerBlocked) {
      opt.disabled = true;
      opt.setAttribute('aria-disabled', 'true');
      opt.title = `${c.name} wird von ${playerOwnerLabel} gespielt.`;
    }
    opt.innerHTML = `
      ${portraitSrc
        ? `<img src="${portraitSrc}" alt="" loading="lazy" decoding="async">`
        : `<span class="cf-char-option-placeholder">${getInitialChar(c.name)}</span>`}
      <span class="cf-char-option-name">${safeName}</span>
      ${playerOwnerLabel ? `<span class="cf-char-player-badge">${escapeHtml(playerOwnerLabel)}</span>` : ''}
      ${hasCommented ? '<span class="cf-char-commented-badge">aktiv</span>' : ''}`;
    fragment.appendChild(opt);
  };

  grouped.forEach(group => {
    if (group.label) {
      const label = document.createElement('div');
      label.className = 'cf-char-picker-group' + (group.kind ? ` ${group.kind}` : '');
      label.textContent = group.label;
      fragment.appendChild(label);
    }
    group.chars.forEach(c => addCharacterOption(c, group.kind === 'guests'));
  });
  picker.replaceChildren(fragment);
  applyCommentCharacterFilter();
}

function getSelectedCommentCharacterPresentation(character) {
  if (!character) return character;
  return applyCharacterImageSetPresentation(character, _selectedImageSetId);
}

function selectCharForComment(id, options = {}) {
  const c = getAvailableCommentCharacterById(id);
  if (!c || (typeof commentActorMatchesComposerMode === 'function' && !commentActorMatchesComposerMode(c, _commentMode))) {
    const errEl = document.getElementById('cf-error');
    if (errEl) {
      errEl.textContent = _commentMode === 'creature' ? 'Diese Kreatur ist nicht mehr verfügbar.' : 'Dieser Charakter ist nicht mehr verfügbar.';
      errEl.style.display = 'block';
    }
    return;
  }
  if (c && typeof isCommentCharacterAllowedForActivePlayer === 'function' && !isCommentCharacterAllowedForActivePlayer(c)) {
    const ownerLabel = getCharacterPlayerOwnerLabel(c.playerOwner);
    const errEl = document.getElementById('cf-error');
    if (errEl) {
      errEl.textContent = `${c.name} ist ${ownerLabel} zugewiesen.`;
      errEl.style.display = 'block';
    }
    return;
  }
  const selectedId = String(c.id || '').trim();
  const characterChanged = _selectedCharId !== selectedId;
  _selectedCharId = selectedId;
  _selectedEmoteIdx = null;
  const requestedImageSetId = String(options.imageSetId || CHARACTER_IMAGE_SET_DEFAULT_ID);
  _selectedImageSetId = normalizeCharacterImageSets(c).some(set => set.id === requestedImageSetId)
    ? requestedImageSetId
    : CHARACTER_IMAGE_SET_DEFAULT_ID;
  if (Array.isArray(_commentSegments) && characterChanged && !options.preserveSegmentImageSets) {
    _commentSegments.forEach(segment => {
      if (!['action', 'foreignvoice'].includes(segment.kind)) {
        segment.imageSetId = _selectedImageSetId;
        segment.emoteIndex = null;
      }
    });
  }
  _manualMode = false;
  document.querySelectorAll('#cf-char-picker .cf-char-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.id === selectedId);
    el.setAttribute('aria-pressed', String(el.dataset.id === selectedId));
  });
  updateCommentManualFields();
  document.getElementById('cf-selected-name').textContent = c ? `Als ${c.name} kommentieren` : '';

  if (options.render !== false) {
    if (typeof renderCommentSegmentList === 'function') renderCommentSegmentList();
    window.AleriaCommentSceneCast?.render?.();
    updateCommentFormPreview();
  }
  if (options.persist !== false) persistCommentDraft();
}

function selectEmote(idx, options = {}) {
  _selectedEmoteIdx = idx;
  if (Array.isArray(_commentSegments) && _commentSegments.length && !['action', 'foreignvoice'].includes(_commentSegments[0].kind)) {
    _commentSegments[0].emoteIndex = idx;
    _commentSegments[0].imageSetId = _selectedImageSetId;
    if (options.render !== false && typeof renderCommentSegmentList === 'function') renderCommentSegmentList();
  }
  if (options.render !== false) updateCommentFormPreview();
  if (options.persist !== false) persistCommentDraft();
}

function updateCommentManualFields() {
  document.getElementById('cf-manual-fields').style.display = _manualMode ? 'block' : 'none';
  const toggle = document.getElementById('cf-manual-toggle');
  if (toggle) toggle.textContent = _manualMode ? '<- Charakter auswählen' : '+ Manuell eingeben';
}

function toggleManualMode(options = {}) {
  if (_commentMode === 'creature') return;
  _manualMode = !_manualMode;
  _selectedCharId = null;
  _selectedEmoteIdx = null;
  _selectedImageSetId = CHARACTER_IMAGE_SET_DEFAULT_ID;
  document.querySelectorAll('#cf-char-picker .cf-char-option').forEach(el => {
    el.classList.remove('selected');
    el.setAttribute('aria-pressed', 'false');
  });
  updateCommentManualFields();
  document.getElementById('cf-selected-name').textContent = '';
  if (options.render !== false) {
    if (typeof renderCommentSegmentList === 'function') renderCommentSegmentList();
    updateCommentFormPreview();
  }
  if (options.persist !== false) persistCommentDraft();
}
