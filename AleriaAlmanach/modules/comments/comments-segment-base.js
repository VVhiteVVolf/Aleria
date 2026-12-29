// Comment segment editor.
// Shared by compose and edit flows for segmented speech/action/thought content.

function normalizeCommentSegmentSide(side) {
  return String(side || 'left') === 'right' ? 'right' : 'left';
}

function commentSegmentUsesSide(kind, edit = false) {
  const mode = edit ? _editMode : _commentMode;
  const normalized = normalizeCommentKind(kind);
  return mode === 'narrator'
    ? ['foreignvoice', 'secretaction'].includes(normalized)
    : normalized !== 'action';
}

const COMMENT_SEGMENT_MECHANIC_MODES = new Set(['normal', 'skill', 'combat', 'magic']);

function normalizeCommentSegmentMechanicMode(value, kind = 'speech', settings = {}) {
  if (kind === 'foreignvoice' || kind === 'twins') return 'normal';
  const mode = String(value || '').trim().toLowerCase();
  if (COMMENT_SEGMENT_MECHANIC_MODES.has(mode)) return mode;
  if (settings?.storedCombatResolution || settings?.storedCombatAction || settings?.combatResolution || settings?.combatAction) {
    return ['spell', 'prayer', 'song'].includes(normalizeCommentKind(kind)) ? 'magic' : 'combat';
  }
  return 'normal';
}

function commentSegmentUsesCombatResolution(segment = {}) {
  const mode = normalizeCommentSegmentMechanicMode(segment.mechanicMode, segment.kind || segment.commentKind, segment);
  return mode === 'combat' || mode === 'magic';
}

// One transport shape for the editors, draft storage and the combat controller.
// Old comments can supply the selection from their confirmed action and receipt.
function getCommentCombatSelection(settings = {}) {
  const action = settings.storedCombatAction || settings.combatAction || {};
  const receipt = settings.storedCombatResolution || settings.combatResolution || {};
  const target = settings.targetId ?? settings.combatTargetId ?? action.targetId ?? '';
  const targets = settings.targetIds ?? settings.combatTargetIds ?? action.targetIds;
  const payment = settings.paymentMode ?? settings.combatPaymentMode ?? action.paymentMode;
  const rollMode = settings.rollMode ?? settings.combatRollMode ?? action.rollMode;
  const selections = settings.combatRuleSelections ?? action.ruleSelections;
  const distance = settings.distanceMeters ?? settings.combatDistanceMeters ?? receipt.auraContext?.distanceMeters;
  return {
    combatTargetId: String(target),
    combatTargetIds: [...new Set((Array.isArray(targets) ? targets : [target]).filter(Boolean).map(String))],
    combatActionId: String(settings.actionId ?? settings.combatActionId ?? action.profileActionId ?? ''),
    combatLoadout: settings.loadout ?? settings.combatLoadout ?? action.loadout ?? null,
    combatRollMode: ['advantage', 'disadvantage'].includes(rollMode) ? rollMode : 'normal',
    combatWeaponGrip: (settings.weaponGrip ?? settings.combatWeaponGrip ?? action.weaponGrip ?? receipt.weaponGrip) === 'two-handed'
      ? 'two-handed' : 'one-handed',
    ...(settings.combatCircumstance || action.circumstance ? {combatCircumstance:String(settings.combatCircumstance || action.circumstance).slice(0,320)} : {}),
    ...((settings.combatClarify ?? action.clarify) === true ? {combatClarify:true} : {}),
    ...((settings.combatIntent ?? action.intent) === 'incapacitate' ? {combatIntent:'incapacitate'} : {}),
    ...(settings.combatSpellChoice || action.spellChoice ? {combatSpellChoice:String(settings.combatSpellChoice || action.spellChoice).slice(0,240)} : {}),
    ...(settings.combatSpellFactFor || action.spellFactFor ? {combatSpellFactFor:String(settings.combatSpellFactFor || action.spellFactFor).slice(0,4096)} : {}),
    combatCastLevel: Math.max(0, Math.min(10, Number(settings.castLevel ?? settings.combatCastLevel ?? action.castLevel) || 0)),
    combatDistanceMeters: distance ?? null,
    combatPaymentMode: ['aura', 'mana-substitute', 'cheat'].includes(payment) ? payment : 'standard',
    combatPaymentConfirmed: Boolean(settings.paymentConfirmed ?? settings.combatPaymentConfirmed),
    combatRuleSelections: Array.isArray(selections) ? selections.filter(selection => selection && typeof selection === 'object').map(selection => ({
      ...selection, ...(selection.sourcePersistence ? { sourcePersistence: { ...selection.sourcePersistence } } : {})
    })) : []
  };
}

function getStoredCommentCombatSelection(segment) {
  const action = segment.combatAction || {};
  const receipt = segment.combatResolution || {};
  const distance = receipt.auraContext && 'distanceMeters' in receipt.auraContext
    ? receipt.auraContext.distanceMeters : segment.combatDistanceMeters;
  return getCommentCombatSelection({
    ...segment,
    targetId: action.targetId,
    targetIds: action.targetIds ?? (action.targetId ? [action.targetId] : segment.combatTargetIds),
    actionId: action.profileActionId,
    weaponGrip: action.weaponGrip ?? receipt.weaponGrip,
    loadout: action.loadout,
    castLevel: action.castLevel,
    paymentMode: action.paymentMode,
    combatRuleSelections: action.ruleSelections ?? segment.combatRuleSelections,
    combatDistanceMeters: distance,
    distanceMeters: distance,
    paymentConfirmed: true
  });
}

// A detached, bounded transport value shared by compose, edit and local drafts.
function normalizeCommentSkillSaveContext(value = {}) {
  const actionKind = ['spell', 'prayer', 'song', 'weapon', 'technique'].includes(value?.actionKind) ? value.actionKind : '';
  const type = String(value?.damageType || '').trim().toLocaleLowerCase('de');
  const damageType = ['hieb', 'stich', 'wucht', 'feuer', 'kälte', 'blitz', 'gift', 'säure', 'donner', 'nekrotisch', 'strahlend', 'psychisch'].includes(type) ? type : '';
  const saveTags = [...new Set((Array.isArray(value?.saveTags) ? value.saveTags : []).filter(tag => ['fear', 'poison', 'bleeding', 'prone', 'forced-movement'].includes(tag)))].sort();
  if (damageType === 'gift' && !saveTags.includes('poison')) saveTags.push('poison');
  saveTags.sort();
  return { actionKind, damageType, saveTags };
}

function makeCommentSegment(kind = 'speech', text = '', emoteIndex = null, side = 'left', durationSeconds = SCENE_TIME_DEFAULT_SEGMENT_SECONDS, language = COMMENT_LANGUAGE_DEFAULT, languageColor = '', combatSettings = {}) {
  const normalizedKind = normalizeCommentKind(kind);
  const mechanicMode = normalizeCommentSegmentMechanicMode(combatSettings?.mechanicMode, normalizedKind, combatSettings);
  const usesCombatResolution = mechanicMode === 'combat' || mechanicMode === 'magic';
  _commentSegmentSeq += 1;
  return {
    id: `seg-${Date.now().toString(36)}-${_commentSegmentSeq}`,
    kind: normalizedKind,
    ...(combatSettings.templateVoiceChoice ? { templateVoiceChoice: true } : {}),
    ...(normalizedKind === 'twins' ? { twin: AleriaTwinDialogue.normalize(combatSettings.twin) } : {}),
    actionIconId: String(combatSettings?.actionIconId || '').slice(0, 40),
    challengeReplyToCommentId: String(combatSettings?.challengeReplyToCommentId || '').slice(0, 200),
    ...(normalizedKind === 'foreignvoice' ? AleriaCommentForeignVoice.normalize(combatSettings) : {}),
    text: String(text || ''),
    ...(combatSettings.battlefieldOrder ? { battlefieldOrder: structuredClone(combatSettings.battlefieldOrder) } : {}),
    sceneItemDraft: combatSettings.sceneItemDraft ? JSON.parse(JSON.stringify(combatSettings.sceneItemDraft)) : null,
    sceneItemOperationId: String(combatSettings.sceneItemOperationId || ''),
    emoteIndex: normalizedKind !== 'foreignvoice' && Number.isInteger(emoteIndex) ? emoteIndex : null,
    imageSetId: normalizedKind === 'foreignvoice' ? '' : String(combatSettings?.imageSetId || ''),
    side: normalizedKind === 'action' ? '' : normalizeCommentSegmentSide(side),
    durationSeconds: normalizeSceneTimeDurationSeconds(durationSeconds),
    language: normalizeCommentLanguage(language),
    languageColor: commentKindUsesLanguage(normalizedKind)
      ? normalizeCommentLanguageColor(languageColor, normalizedKind)
      : '',
    mechanicMode,
    skillId: String(combatSettings?.skillId || ''),
    skillCustomModifier: Number(combatSettings?.skillCustomModifier || 0),
    skillDifficulty: Number(combatSettings?.skillDifficulty || 10),
    ...(combatSettings?.skillSaveContext ? { skillSaveContext: normalizeCommentSkillSaveContext(combatSettings.skillSaveContext) } : {}),
    ...(combatSettings?.skillRequiredSense ? { skillRequiredSense: String(combatSettings.skillRequiredSense).slice(0, 20) } : {}),
    skillRollMode: ['advantage', 'disadvantage'].includes(combatSettings?.skillRollMode) ? combatSettings.skillRollMode : 'normal',
    skillTargetActorKey: String(combatSettings?.skillTargetActorKey || ''),
    skillTargetChallengeId: String(combatSettings?.skillTargetChallengeId || ''),
    skillChallengeId: String(combatSettings?.skillChallengeId || ''),
    skillChallengeEnabled: !!combatSettings?.skillChallengeEnabled,
    skillChallengeTitle: String(combatSettings?.skillChallengeTitle || ''),
    skillChallengeRevealedText: String(combatSettings?.skillChallengeRevealedText || ''),
    skillChallengeDifficulty: Number(combatSettings?.skillChallengeDifficulty || 10),
    skillChallengePreferredSkills: Array.isArray(combatSettings?.skillChallengePreferredSkills) ? [...combatSettings.skillChallengePreferredSkills] : [],
    skillChallengePreferredModifier: Number(combatSettings?.skillChallengePreferredModifier ?? 0),
    skillChallengeAlternativeModifier: Number(combatSettings?.skillChallengeAlternativeModifier ?? 0),
    skillChallengeDefenseMode: combatSettings?.skillChallengeDefenseMode === 'fixed' ? 'fixed' : 'passive',
    skillChallengeDefenseSkillId: String(combatSettings?.skillChallengeDefenseSkillId || 'deception'),
    skillRuleSelections: Array.isArray(combatSettings?.skillRuleSelections) ? combatSettings.skillRuleSelections.map(selection => ({ ...selection })) : [],
    storedSkillResolution: combatSettings?.storedSkillResolution || null,
    storedSkillChallenge: combatSettings?.storedSkillChallenge || null,
    ...getCommentCombatSelection(usesCombatResolution ? combatSettings : {}),
    actorId: normalizedKind === 'foreignvoice' ? '' : String(combatSettings?.actorId || combatSettings?.sceneActorId || ''),
    storedCombatAction: usesCombatResolution && combatSettings?.storedCombatAction
      ? combatSettings.storedCombatAction
      : null,
    storedCombatResolution: usesCombatResolution && combatSettings?.storedCombatResolution
      ? combatSettings.storedCombatResolution
      : null,
    ...(window.AleriaInventoryUse?.serializeSelection?.(combatSettings) || {}),
    inventoryItemId: String(combatSettings?.inventoryItemId || combatSettings?.storedInventoryUse?.item?.id || ''),
    inventoryUseMode: ['consume', 'use'].includes(combatSettings?.inventoryUseMode) ? combatSettings.inventoryUseMode : 'auto',
    storedInventoryUse: combatSettings?.storedInventoryUse || null
  };
}

function getCommentSegmentDurationControl(segment, edit = false) {
  const action = edit ? 'set-edit-comment-segment-duration' : 'set-comment-segment-duration';
  return `<label class="comment-segment-duration"><span>Dauer</span><input type="number" min="0" max="86400" step="1" value="${getSceneTimeSegmentDuration(segment)}" data-action="${action}" data-segment-id="${escapeHtml(segment.id)}"><span>Sek.</span></label>`;
}

function buildCommentForeignVoiceSegment(segment) {
  return {
    clientSegmentId: segment.id, kind: 'foreignvoice', commentKind: 'foreignvoice',
    text: segment.text, narrator: false, ...AleriaCommentForeignVoice.getPresentation(segment),
    side: normalizeCommentSegmentSide(segment.side), mechanicMode: 'normal',
    durationSeconds: getSceneTimeSegmentDuration(segment)
  };
}

function buildCommentNarratorSecretActionSegment(segment) {
  return {
    clientSegmentId: segment.id, kind: 'secretaction', commentKind: 'secretaction',
    text: segment.text, ...getCommentNarratorSecretActionPresentation(),
    side: normalizeCommentSegmentSide(segment.side), mechanicMode: 'normal',
    durationSeconds: getSceneTimeSegmentDuration(segment)
  };
}

function getCommentDurationTotal(edit = false) {
  const segments = edit ? _editCommentSegments : _commentSegments;
  const filled = edit ? segments : segments.filter(commentSegmentHasContent);
  return filled.reduce((sum, segment) => sum + getSceneTimeSegmentDuration(segment), 0);
}

function commentSegmentHasContent(segment) {
  return segment.kind === 'sceneitem' || !!getCommentSegmentText(segment);
}

function getCommentSegmentText(segment) {
  return segment.kind === 'twins' ? AleriaTwinDialogue.readText(segment) : String(segment.text || '').trim();
}

function isUntouchedCommentSpeech(segment) {
  return segment.kind === 'speech' && !segment.text && segment.mechanicMode === 'normal'
    && !segment.skillChallengeEnabled && !segment.inventoryItemId && !segment.challengeReplyToCommentId && !segment.actorId
    && segment.emoteIndex === null && segment.side === 'left'
    && getSceneTimeSegmentDuration(segment) === SCENE_TIME_DEFAULT_SEGMENT_SECONDS;
}

function renderCommentDurationTotal(edit = false) {
  return `<div class="comment-duration-total">Beitragsdauer: <strong>${getCommentDurationTotal(edit)} Sek.</strong></div>`;
}

function getAllowedCommentSegmentKinds(edit = false) {
  const mode = edit ? _editMode : _commentMode;
  return mode === 'narrator'
    ? (edit ? ['action', 'foreignvoice', 'secretaction'] : ['action', 'sceneitem', 'foreignvoice', 'secretaction'])
    : ['speech', 'action', 'interact', 'consume', 'thought', 'whisper', 'shout', 'performance', 'combataction', 'foreign', 'song', 'telepathy', 'animal', 'spell', 'prayer', 'flirt', 'madness', 'secretaction', 'foreignvoice',
      ...(!edit && mode === 'charakter' && window.AleriaCommentTwins?.canAdd() ? ['twins'] : [])];
}

const COMMENT_SEGMENT_MODE_KINDS = Object.freeze({
  skill: Object.freeze(['speech', 'whisper', 'shout', 'performance', 'thought', 'animal', 'interact', 'flirt']),
  combat: Object.freeze(['combataction']),
  magic: Object.freeze(['spell', 'prayer', 'song'])
});

function getCommentSegmentKindsForMechanicMode(mode = 'normal', edit = false) {
  const normalizedMode = normalizeCommentSegmentMechanicMode(mode);
  const allowedForCommentMode = getAllowedCommentSegmentKinds(edit);
  const mechanicKinds = COMMENT_SEGMENT_MODE_KINDS[normalizedMode];
  return mechanicKinds
    ? mechanicKinds.filter(kind => allowedForCommentMode.includes(kind))
    : allowedForCommentMode;
}

function isCommentSegmentKindAllowedForMechanicMode(segment = {}, kind = segment.kind, edit = false) {
  if (segment.skillChallengeEnabled) return normalizeCommentKind(kind) === 'performance';
  return getCommentSegmentKindsForMechanicMode(segment.mechanicMode, edit).includes(normalizeCommentKind(kind));
}

function applyCommentSegmentMechanicMode(segment = {}, mode = 'normal', edit = false) {
  const normalizedMode = normalizeCommentSegmentMechanicMode(mode, segment.kind, segment);
  const allowedKinds = getCommentSegmentKindsForMechanicMode(normalizedMode, edit);
  segment.mechanicMode = normalizedMode;
  if (segment.skillChallengeEnabled) {
    segment.kind = 'performance';
    segment.mechanicMode = 'normal';
  } else if (!allowedKinds.includes(segment.kind)) {
    segment.kind = allowedKinds[0] || 'speech';
    segment.emoteIndex = null;
  }
  if (segment.kind === 'action') {
    segment.side = '';
    segment.emoteIndex = null;
  } else {
    segment.side = normalizeCommentSegmentSide(segment.side);
  }
  if (segment.mechanicMode !== 'combat' && segment.mechanicMode !== 'magic') {
    segment.combatPaymentConfirmed = false;
  }
  return segment;
}

globalThis.AleriaCommentSegmentModeRules = Object.freeze({
  applyMode: applyCommentSegmentMechanicMode,
  getAllowedKinds: getCommentSegmentKindsForMechanicMode,
  isKindAllowed: isCommentSegmentKindAllowedForMechanicMode
});

function coerceCommentSegmentsForMode(edit = false) {
  const segments = edit ? _editCommentSegments : _commentSegments;
  const allowed = getAllowedCommentSegmentKinds(edit);
  segments.forEach(segment => {
    if (segment.kind === 'twins') return;
    if ((edit ? _editMode : _commentMode) === 'narrator' && ['foreignvoice', 'secretaction'].includes(segment.kind)) {
      segment.mechanicMode = 'normal';
      segment.skillChallengeEnabled = false;
      segment.emoteIndex = null;
      segment.imageSetId = '';
      segment.actorId = '';
    }
    if (segment.kind === 'foreignvoice') {
      Object.assign(segment, AleriaCommentForeignVoice.normalize(segment), { emoteIndex: null, imageSetId: '', actorId: '' });
    }
    if (!allowed.includes(segment.kind)) {
      segment.kind = allowed[0];
      segment.emoteIndex = null;
    }
    if (segment.kind === 'action') {
      segment.emoteIndex = null;
      segment.side = '';
    } else {
      segment.side = normalizeCommentSegmentSide(segment.side);
    }
    applyCommentSegmentMechanicMode(segment, segment.mechanicMode, edit);
  });
}

const COMMENT_SEGMENT_COMPACT_LABELS = Object.freeze({
  whisper: 'Flüstern',
  secretaction: 'Geheim\u00ADaktion',
  combataction: 'Kampf\u00ADbeschreibung'
});

function buildCommentSegmentKindButton(kind, { action, segmentId = '', active = false, add = false, disabled = false } = {}) {
  const label = COMMENT_SEGMENT_COMPACT_LABELS[kind] || getCommentKindLabel(kind);
  const spokenLabel = escapeHtml(label.replace('\u00AD', ''));
  const actionAttrs = add
    ? ` aria-label="${spokenLabel} hinzufügen"`
    : ` data-segment-id="${segmentId}" aria-label="${spokenLabel}" aria-pressed="${active}"`;
  return `
    <button type="button" class="${add ? 'comment-segment-add' : 'comment-segment-type'}${active ? ' active' : ''}" data-action="${action}"${actionAttrs} data-kind="${kind}" title="${escapeHtml(getCommentKindLabel(kind))}"${disabled ? ' disabled aria-disabled="true"' : ''}>
      ${getCommentKindButtonIconMarkup(kind, 'comment-segment-type-icon')}
      <span>${add ? '<span class="comment-segment-plus">+ </span>' : ''}${escapeHtml(label)}</span>
    </button>`;
}

function renderCommentSegmentActions(edit = false) {
  const selector = edit
    ? '#ec-segment-list + .comment-segment-actions'
    : '#cf-segment-list + .comment-segment-actions';
  const actions = document.querySelector(selector);
  if (!actions) return;
  const action = edit ? 'add-edit-comment-segment' : 'add-comment-segment';
  actions.innerHTML = getAllowedCommentSegmentKinds(edit)
    .map(kind => buildCommentSegmentKindButton(kind, { action, add: true }))
    .join('');
}

function getSegmentTypeButtons(segment, edit = false) {
  const action = edit ? 'set-edit-comment-segment-kind' : 'set-comment-segment-kind';
  const segmentId = escapeHtml(segment.id);
  const challengeDisguised = !!segment.skillChallengeEnabled;
  return getAllowedCommentSegmentKinds(edit).filter(kind => kind !== 'twins').map(kind => buildCommentSegmentKindButton(kind, {
    action,
    segmentId,
    active: challengeDisguised ? kind === 'speech' : segment.kind === kind,
    disabled: challengeDisguised || !isCommentSegmentKindAllowedForMechanicMode(segment, kind, edit)
  })).join('');
}

function buildCommentSegmentHeader(segment, index, { edit = false, canRemove }) {
  const twins = segment.kind === 'twins';
  const label = `Abschnitt ${index + 1}`;
  const remove = edit ? 'remove-edit-comment-segment' : 'remove-comment-segment';
  return `
    <div class="comment-segment-head${canRemove ? ' has-remove' : ''}">
      <div class="comment-segment-title">${label}${twins ? ' · Zwillingsdialog' : ''}</div>
      ${getCommentSegmentDurationControl(segment, edit)}
      ${twins ? '' : `<div class="comment-segment-types">${getSegmentTypeButtons(segment, edit)}</div>`}
      ${canRemove ? `<button type="button" class="comment-segment-remove" data-action="${remove}" data-segment-id="${escapeHtml(segment.id)}" aria-label="${label} entfernen" title="Abschnitt entfernen"></button>` : ''}
    </div>`;
}

function getCommentSegmentActor(segment, edit = false) {
  if (segment?.kind === 'foreignvoice' || (edit ? _editMode : _commentMode) === 'narrator') return null;
  const sceneActor = window.AleriaCommentSceneCast?.getActor?.(segment?.actorId, edit);
  if (sceneActor) return applyCharacterImageSetPresentation(sceneActor, segment?.imageSetId || CHARACTER_IMAGE_SET_DEFAULT_ID);
  const selectedId = edit ? _editSelectedCharId : _selectedCharId;
  const character = selectedId ? getAvailableCommentCharacterById(selectedId) : null;
  if (!character) return character;
  const selectedSetId = edit ? _editSelectedImageSetId : _selectedImageSetId;
  return applyCharacterImageSetPresentation(character, segment?.imageSetId || selectedSetId || CHARACTER_IMAGE_SET_DEFAULT_ID);
}

function getCommentSegmentImageSetContext(segment, edit = false) {
  const mode = edit ? _editMode : _commentMode;
  if (!['charakter', 'creature'].includes(mode) || ['action', 'foreignvoice'].includes(normalizeCommentKind(segment?.kind))) return null;

  const character = getCommentSegmentActor(segment, edit);
  if (!character) return null;

  const imageSets = normalizeCharacterImageSets(character);
  const fallbackSetId = edit ? _editSelectedImageSetId : _selectedImageSetId;
  const requestedSetId = String(segment?.imageSetId || fallbackSetId || CHARACTER_IMAGE_SET_DEFAULT_ID);
  const selectedSet = imageSets.find(set => set.id === requestedSetId)
    || imageSets.find(set => set.id === CHARACTER_IMAGE_SET_DEFAULT_ID);
  return selectedSet ? { imageSets, selectedSet } : null;
}

function applyCommentSegmentEmoteSelection(segment, value, edit = false) {
  if (!segment || segment.kind === 'foreignvoice') return false;

  const actor = getCommentSegmentActor(segment, edit);
  if (!actor) return false;

  const imageSetContext = getCommentSegmentImageSetContext(segment, edit);
  const emotes = imageSetContext?.selectedSet?.emotes || (Array.isArray(actor.emotes) ? actor.emotes : []);
  const requestedIndex = value === '' ? null : Number(value);
  segment.emoteIndex = Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < emotes.length
    ? requestedIndex
    : null;

  // Das Set des Abschnitts ist die Quelle der Avatar-Auswahl. Das globale Set
  // dient nur als Vorgabe für neue Abschnitte und darf diese Auswahl nicht ersetzen.
  if (imageSetContext?.selectedSet) segment.imageSetId = imageSetContext.selectedSet.id;
  return true;
}

function getCommentSegmentImageSetPicker(segment, edit = false) {
  const context = getCommentSegmentImageSetContext(segment, edit);
  if (!context || context.imageSets.length < 2) return '';

  const action = edit ? 'set-edit-comment-segment-image-set' : 'set-comment-segment-image-set';
  const segmentId = escapeHtml(segment.id);
  return `
    <div class="comment-segment-image-set-picker" aria-label="Avatar-Set für diesen Abschnitt wählen">
      <span class="comment-segment-image-set-label">Avatar-Set</span>
      <div class="comment-segment-image-set-options">
        ${context.imageSets.map(set => `
          <button type="button" class="comment-segment-image-set-option${set.id === context.selectedSet.id ? ' active' : ''}"
            data-action="${action}" data-segment-id="${segmentId}" data-image-set-id="${escapeHtml(set.id)}"
            aria-pressed="${set.id === context.selectedSet.id ? 'true' : 'false'}">
            <span>${escapeHtml(set.name)}</span><small>${set.emotes.length}</small>
          </button>`).join('')}
      </div>
    </div>`;
}

function getCommentSegmentActorControl(segment, edit = false) {
  const mode = edit ? _editMode : _commentMode;
  if (mode !== 'creature' || ['action', 'foreignvoice'].includes(segment.kind)) return '';
  const actors = window.AleriaCommentSceneCast?.getActors?.(edit) || [];
  if (!actors.length) return '';
  if (!actors.some(actor => actor.id === segment.actorId)) segment.actorId = actors[0].id;
  const action = edit ? 'set-edit-comment-segment-actor' : 'set-comment-segment-actor';
  return `
    <label class="comment-segment-actor">
      <span>Sprecher / Instanz</span>
      <select data-action="${action}" data-segment-id="${escapeHtml(segment.id)}">
        ${actors.map(actor => `<option value="${escapeHtml(actor.id)}"${actor.id === segment.actorId ? ' selected' : ''}>${escapeHtml(actor.name)} · ${escapeHtml(actor.id)}</option>`).join('')}
      </select>
    </label>`;
}

function renderSegmentAvatarThumb(src, fallbackName, label) {
  const safeLabel = escapeHtml(label || fallbackName || 'Ausdruck');
  const safeSrc = sanitizeImageSrc(src || '');
  return safeSrc
    ? `<img src="${safeSrc}" alt="${safeLabel}" loading="lazy" decoding="async">`
    : `<span class="comment-segment-avatar-initial">${getInitialChar(fallbackName || label || '?')}</span>`;
}

function getSegmentEmotePalette(segment, edit = false) {
  const char = getCommentSegmentActor(segment, edit);
  if (!char) return '';

  const action = edit ? 'set-edit-comment-segment-emote' : 'set-comment-segment-emote';
  return renderCommentAvatarPalette(char, segment.emoteIndex, { action, segmentId: segment.id });
}

function renderCommentAvatarPalette(char, emoteIndex, { action, segmentId, label = 'Ausdruck wählen' }) {
  const selected = Number.isInteger(emoteIndex) ? String(emoteIndex) : '';
  const emotes = Array.isArray(char.emotes) ? char.emotes : [];
  const avatars = [{ img: char.portrait, label: 'Standard' }, ...emotes].map((avatar, offset) => {
    const index = offset === 0 ? '' : String(offset - 1);
    const title = offset === 0 ? 'Standardportrait' : avatar.label || `Ausdruck ${offset}`;
    const active = index === selected;
    return `
      <button type="button" class="comment-segment-avatar${active ? ' active' : ''}" data-action="${escapeHtml(action)}"
        data-segment-id="${escapeHtml(segmentId)}" data-emote-index="${index}" aria-pressed="${active}" title="${escapeHtml(title)}">
        ${renderSegmentAvatarThumb(avatar.img, char.name, title)}
        <span>${escapeHtml(avatar.label || String(offset))}</span>
      </button>`;
  }).join('');
  return `<div class="comment-segment-avatar-row" aria-label="${escapeHtml(label)}">${avatars}</div>`;
}

// Keep focus and scroll position when switching expressions in a long palette.
function syncCommentAvatarPalette(trigger, emoteIndex) {
  const row = trigger.closest('.comment-segment-avatar-row');
  if (!row) return;
  const index = Number.isInteger(emoteIndex) ? String(emoteIndex) : '';
  const selected = row.querySelector(`[data-emote-index="${index}"]`);
  const previous = row.querySelector('[data-emote-index][aria-pressed="true"]');
  if (!selected || previous === selected) return;
  previous?.classList.remove('active');
  previous?.setAttribute('aria-pressed', 'false');
  selected.classList.add('active');
  selected.setAttribute('aria-pressed', 'true');
}

function getCommentSegmentTextareaId(segment, edit = false) {
  return `${edit ? 'ec' : 'cf'}-segment-text-${String(segment?.id || '').replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

function getCommentSegmentPlaceholder(kind) {
  const normalized = normalizeCommentKind(kind);
  if (normalized === 'foreignvoice') return 'Was sagt die fremde Person?';
  if (normalized === 'action') return 'Was geschieht?';
  if (normalized === 'interact') return 'Wie interagiert die Figur mit ihrer Umgebung oder einer anderen Person?';
  if (normalized === 'consume') return 'Wie benutzt oder verbraucht die Figur den ausgewählten Gegenstand?';
  if (normalized === 'performance') return 'Was spielt, behauptet oder führt die Figur vor?';
  if (normalized === 'thought') return 'Was denkt die Figur?';
  if (normalized === 'whisper') return 'Was wird geflüstert?';
  if (normalized === 'shout') return 'Was wird gerufen?';
  if (normalized === 'song') return 'Was wird gesungen?';
  if (normalized === 'telepathy') return 'Welche Gedanken werden gesendet?';
  if (normalized === 'animal') return 'Was wird in Tiersprache geäußert?';
  if (normalized === 'foreign') return 'Was wird in der gewählten Fremdsprache gesagt?';
  if (normalized === 'spell') return 'Welche Zauberformel wird gesprochen?';
  if (normalized === 'madness') return 'Was bricht aus dem Wahn hervor?';
  if (normalized === 'prayer') return 'Welches Gebet, welcher Schwur oder welche heilige Anrufung wird gewirkt?';
  if (normalized === 'flirt') return 'Was wird charmant gesagt?';
  if (normalized === 'combataction') return 'Beschreibe den Angriff rollenspielerisch. Ob er gelingt, entscheidet danach die Kampfauswertung.';
  if (normalized === 'secretaction') return 'Welche geheime Handlung geschieht, verborgen vor allen Blicken?';
  return 'Was wird gesagt?';
}

function getSegmentSideControl(segment, edit = false) {
  if (!commentSegmentUsesSide(segment.kind, edit)) return '';
  const action = edit ? 'set-edit-comment-segment-side' : 'set-comment-segment-side';
  const segmentId = escapeHtml(segment.id);
  const side = normalizeCommentSegmentSide(segment.side);
  return `
    <div class="comment-segment-side" aria-label="Sprechseite">
      <span>Seite</span>
      <button type="button" class="${side === 'left' ? 'active' : ''}" data-action="${action}" data-segment-id="${segmentId}" data-side="left" aria-pressed="${side === 'left'}">Links</button>
      <button type="button" class="${side === 'right' ? 'active' : ''}" data-action="${action}" data-segment-id="${segmentId}" data-side="right" aria-pressed="${side === 'right'}">Rechts</button>
    </div>`;
}

function buildCommentSegmentFormatToolbar(textareaId) {
  const targetId = escapeHtml(textareaId);
  return `
    <div class="fmt-toolbar comment-segment-format-toolbar" aria-label="Formatierung">
      <button type="button" class="fmt-btn fmt-bold" data-action="format-comment-segment-wrap" data-target-id="${targetId}" data-wrap-before="**" data-wrap-after="**" title="Fett">B</button>
      <button type="button" class="fmt-btn fmt-italic" data-action="format-comment-segment-wrap" data-target-id="${targetId}" data-wrap-before="*" data-wrap-after="*" title="Kursiv">I</button>
      <button type="button" class="fmt-btn fmt-under" data-action="format-comment-segment-wrap" data-target-id="${targetId}" data-wrap-before="__" data-wrap-after="__" title="Unterstrichen">U</button>
      <button type="button" class="fmt-btn" data-action="format-comment-segment-wrap" data-target-id="${targetId}" data-wrap-before="***" data-wrap-after="***" title="Fett+Kursiv" style="font-weight:700;font-style:italic;font-family:'EB Garamond',serif;">BI</button>
      <div class="fmt-separator"></div>
      <div class="fmt-color-row" title="Farbe wählen">
        <button type="button" class="fmt-color-swatch" style="background:#c0392b" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="rot" title="Rot" aria-label="Rot"></button>
        <button type="button" class="fmt-color-swatch" style="background:#d4b464" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="gold" title="Gold" aria-label="Gold"></button>
        <button type="button" class="fmt-color-swatch" style="background:#a8b8c8" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="silber" title="Silber" aria-label="Silber"></button>
        <button type="button" class="fmt-color-swatch" style="background:#5a8a5a" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="gruen" title="Gruen" aria-label="Gruen"></button>
        <button type="button" class="fmt-color-swatch" style="background:#4a7ab0" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="blau" title="Blau" aria-label="Blau"></button>
        <button type="button" class="fmt-color-swatch" style="background:#8b5fa0" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="lila" title="Lila" aria-label="Lila"></button>
        <button type="button" class="fmt-color-swatch" style="background:#e8e0d0" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="weiss" title="Weiss" aria-label="Weiss"></button>
        <button type="button" class="fmt-color-swatch" style="background:#888880" data-action="format-comment-segment-color" data-target-id="${targetId}" data-color="grau" title="Grau" aria-label="Grau"></button>
      </div>
      <div class="fmt-separator"></div>
      <button type="button" class="fmt-btn" data-action="format-comment-segment-wrap" data-target-id="${targetId}" data-wrap-before="||" data-wrap-after="||" title="Spoiler">Spoiler</button>
      <button type="button" class="fmt-btn" data-action="format-comment-segment-tooltip" data-target-id="${targetId}" title="Tooltip">Tooltip</button>
    </div>`;
}
