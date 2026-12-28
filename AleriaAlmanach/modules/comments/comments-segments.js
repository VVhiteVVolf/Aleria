function renderCommentSegmentList() {
  const list = document.getElementById('cf-segment-list');
  if (!list) return;
  if (!_commentSegments.length) _commentSegments = [makeCommentSegment('speech')];
  window.AleriaCommentTwins?.refresh(_commentSegments);
  coerceCommentSegmentsForMode(false);
  renderCommentSegmentActions(false);
  list.innerHTML = commentSectionEditor.renderGap(0) + _commentSegments.map((segment, idx) => {
    const twins = segment.kind === 'twins';
    const canUseEmote = !twins && segment.kind !== 'action' && _commentMode !== 'narrator' && !!getCommentSegmentActor(segment, false)?.emotes?.length;
    const canRemove = _commentSegments.length > 1;
    const textareaId = getCommentSegmentTextareaId(segment, false);
    return `
      <div class="comment-segment-card comment-segment-${segment.kind}" data-segment-id="${segment.id}">
        ${buildCommentSegmentHeader(segment, idx, { canRemove })}
        ${twins ? AleriaCommentTwins.renderEditor(segment) : segment.kind === 'sceneitem' ? window.AleriaSceneItems?.renderComposer?.(segment) || '' : `
        ${getCommentSegmentActorControl(segment, false)}
        ${getSegmentSideControl(segment, false)}
        ${getCommentLanguageControls(segment, false)}
        ${getCommentSegmentImageSetPicker(segment, false)}
        ${segment.kind === 'foreignvoice' ? getCommentForeignVoiceControls(segment, false) : ''}
        ${canUseEmote ? getSegmentEmotePalette(segment, false) : ''}
        ${segment.kind === 'action' ? '<div class="comment-segment-note">Handlungen werden als Erzähler-Abschnitt ausgegeben.</div>' : ''}
        ${segment.kind === 'secretaction' ? '<div class="comment-segment-note">Erscheint anonym mit Silhouette statt Portrait und Name.</div>' : ''}
        <div class="comment-segment-mechanics-host" data-segment-mechanics-host></div>
        ${buildCommentSegmentFormatToolbar(textareaId)}
        <textarea id="${textareaId}" class="comment-segment-textarea" rows="3" placeholder="${getCommentSegmentPlaceholder(segment.kind)}" data-action="set-comment-segment-text" data-segment-id="${escapeHtml(segment.id)}">${escapeHtml(segment.text)}</textarea>
        `}
        ${commentSectionEditor.renderControls(segment, idx)}
      </div>${commentSectionEditor.renderGap(idx + 1)}`;
  }).join('') + renderCommentDurationTotal(false);
  commentSectionEditor.refresh();
  window.AleriaSceneItems?.mountComposer?.(list, { segments: _commentSegments, onRender: renderCommentSegmentList,
    onChange() { syncCommentSegmentsToLegacyText(); scheduleCommentFormPreviewUpdate(); persistCommentDraft(); } });
  window.AleriaSkillChecks?.mountComposer?.(list, {
    segments: _commentSegments,
    selectedCharacterId: _selectedCharId || '',
    sceneActors: window.AleriaCommentSceneCast?.getActors?.(false) || [],
    threadId: getCurrentCommentThreadId()
  });
  window.AleriaCombat?.mountComposer?.(list, {
    onFieldChange() {
      renderCommentSegmentList();
      updateCommentFormPreview();
      persistCommentDraft();
    },
    onFieldPickup(segment, actorId, sceneItemId, name) {
      const index = _commentSegments.indexOf(segment);
      if (index < 0 && segment) return;
      const pickup = makeCommentSegment('interact', 'Hebt ' + name + ' auf.');
      Object.assign(pickup, { actorId, inventorySource: 'scene', sceneItemId, inventoryOperation: 'pickup', inventoryPaymentResource: '' });
      _commentSegments.splice(index < 0 ? _commentSegments.length : index + 1, 0, pickup);
      renderCommentSegmentList();
      updateCommentFormPreview();
      persistCommentDraft();
    },
    segments: _commentSegments,
    selectedCharacterId: _selectedCharId || '',
    sceneActors: window.AleriaCommentSceneCast?.getActors?.(false) || [],
    threadId: getCurrentCommentThreadId()
  });
  window.AleriaInventoryUse?.mountComposer?.(list, {
    segments: _commentSegments,
    selectedCharacterId: _selectedCharId || '',
    sceneActors: window.AleriaCommentSceneCast?.getActors?.(false) || [],
    threadId: getCurrentCommentThreadId()
  });
  syncCommentSegmentsToLegacyText();
}

function setCommentSegmentDuration(id, value) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment) return;
  segment.durationSeconds = normalizeSceneTimeDurationSeconds(value);
  renderCommentSegmentList();
  updateCommentFormPreview();
  persistCommentDraft();
}

function syncCommentSegmentsToLegacyText() {
  const text = _commentSegments.map(getCommentSegmentText).filter(Boolean).join('\n\n');
  const textarea = document.getElementById('cf-text');
  if (textarea) textarea.value = text;
  const duration = document.getElementById('cf-segment-list')?.querySelector?.('.comment-duration-total strong');
  if (duration) duration.textContent = `${getCommentDurationTotal()} Sek.`;
  setCommentFormCounter();
}

function setCommentSegmentKind(id, kind) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment) return;
  if (!getAllowedCommentSegmentKinds(false).includes(kind)) kind = 'action';
  if (!isCommentSegmentKindAllowedForMechanicMode(segment, kind, false)) return;
  segment.kind = normalizeCommentKind(kind);
  if (['action', 'foreignvoice', 'twins', 'sceneitem'].includes(segment.kind)) delete segment.battlefieldOrder;
  if (segment.kind === 'foreignvoice') {
    Object.assign(segment, AleriaCommentForeignVoice.normalize(segment), { emoteIndex: null, imageSetId: '', actorId: '' });
  }
  if (segment.kind !== 'performance') {
    segment.skillChallengeEnabled = false;
  }
  if (segment.kind === 'action') {
    segment.emoteIndex = null;
    segment.side = '';
  } else {
    segment.side = normalizeCommentSegmentSide(segment.side);
  }
  if (segment.kind === 'action') {
    segment.mechanicMode = 'normal';
    segment.combatTargetId = '';
    segment.combatTargetIds = [];
    segment.combatActionId = '';
    segment.combatLoadout = null;
    segment.combatCastLevel = 0;
    segment.combatRollMode = 'normal';
    segment.combatWeaponGrip = 'one-handed';
    segment.combatDistanceMeters = null;
    segment.combatRuleSelections = [];
    segment.combatPaymentMode = 'standard';
    segment.combatPaymentConfirmed = false;
  }
  if (!['consume', 'interact'].includes(segment.kind)) {
    segment.inventoryItemId = '';
    segment.inventorySource = 'inventory';
    segment.sceneItemId = '';
    segment.inventoryUseMode = 'auto';
  }
  renderCommentSegmentList();
  updateCommentFormPreview();
  persistCommentDraft();
}

function setCommentSegmentText(id, value) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment) return;
  segment.text = String(value || '');
  syncCommentSegmentsToLegacyText();
  scheduleCommentFormPreviewUpdate();
  persistCommentDraft();
}

function setCommentSegmentActor(id, actorId) {
  const segment = _commentSegments.find(item => item.id === id);
  const actor = window.AleriaCommentSceneCast?.getActor?.(actorId, false);
  if (!segment || !actor || segment.kind === 'foreignvoice' || _commentMode === 'narrator') return;
  if (segment.battlefieldOrder?.actorId !== actor.id) delete segment.battlefieldOrder;
  segment.actorId = actor.id;
  segment.emoteIndex = null;
  segment.combatActionId = '';
  segment.combatCastLevel = 0;
  segment.combatPaymentConfirmed = false;
  if (segment.combatTargetId === actor.id) segment.combatTargetId = '';
  segment.combatTargetIds = (segment.combatTargetIds || []).filter(id => String(id) !== String(actor.id));
  renderCommentSegmentList();
  updateCommentFormPreview();
  persistCommentDraft();
}

function setCommentSegmentLanguage(id, value) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment || !commentKindUsesLanguage(segment.kind)) return;
  segment.language = normalizeCommentLanguage(value);
  updateCommentFormPreview();
  persistCommentDraft();
}

function setCommentSegmentLanguageColor(id, value) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment || !commentKindUsesLanguage(segment.kind)) return;
  segment.languageColor = normalizeCommentLanguageColor(value, segment.kind);
  updateCommentFormPreview();
  persistCommentDraft();
}

function setCommentSegmentSide(id, side) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!segment || !commentSegmentUsesSide(segment.kind, false)) return;
  segment.side = normalizeCommentSegmentSide(side);
  renderCommentSegmentList();
  updateCommentFormPreview();
  persistCommentDraft();
}

function setCommentSegmentEmote(id, value) {
  const segment = _commentSegments.find(item => item.id === id);
  if (!applyCommentSegmentEmoteSelection(segment, value, false)) return;
  updateCommentFormPreview();
  persistCommentDraft();
  return segment.emoteIndex;
}

function setCommentSegmentImageSet(id, setId) {
  const segment = _commentSegments.find(item => item.id === id);
  const context = segment ? getCommentSegmentImageSetContext(segment, false) : null;
  const selectedSet = context?.imageSets.find(set => set.id === String(setId || ''));
  if (!segment || !selectedSet) return;
  segment.imageSetId = selectedSet.id;
  segment.emoteIndex = null;
  renderCommentSegmentList();
  updateCommentFormPreview();
  persistCommentDraft();
}

function addCommentSegment(kind = 'speech') {
  commentSectionEditor.append(kind);
}

function removeCommentSegment(id) {
  commentSectionEditor.remove(id);
}

function getBaseCommentActorState() {
  if (_commentMode === 'narrator') {
    return { narrator: true, name: 'Erzähler', title: '', portrait: null, characterId: '', avatarKind: 'narrator' };
  }
  if (_selectedCharId) {
    const char = getAvailableCommentCharacterById(_selectedCharId);
    if (char) {
      return {
        narrator: false,
        name: char.name || 'Unbekannt',
        title: char.title || '',
        portrait: char.portrait || null,
        characterId: char.id,
        avatarKind: 'portrait',
        char
      };
    }
  }
  if (_manualMode) {
    return {
      narrator: false,
      name: document.getElementById('cf-name')?.value.trim() || 'Eigene Figur',
      title: document.getElementById('cf-title')?.value.trim() || '',
      portrait: _portraitUrl || null,
      characterId: '',
      avatarKind: _portraitUrl ? 'manual' : 'none'
    };
  }
  return { narrator: false, name: 'Noch keine Figur gewählt', title: 'Wähle eine Figur oder trage sie manuell ein', portrait: null, characterId: '', avatarKind: 'none' };
}

function getCommentSegmentActorState(segment, fallback) {
  const char = getCommentSegmentActor(segment, false);
  if (!char) return fallback;
  const sceneActor = window.AleriaCommentSceneCast?.getActor?.(segment.actorId, false);
  return {
    narrator: false,
    name: char.name || 'Unbekannt',
    title: char.title || '',
    portrait: char.portrait || null,
    characterId: char.id || '',
    avatarKind: 'portrait',
    char,
    sceneActorId: sceneActor?.id || '',
    sceneActorSourceId: sceneActor?.sourceCreatureId || '',
    sceneActorCombatTeam: sceneActor?.combatTeam || ''
  };
}

function buildCommentSegmentsForSave() {
  const base = getBaseCommentActorState();
  return _commentSegments
    .map(segment => ({ ...segment, text: String(segment.text || '').trim() }))
    .filter(commentSegmentHasContent)
    .map(segment => {
      if (segment.kind === 'twins') return AleriaTwinDialogue.serialize(segment);
      if (_commentMode === 'narrator' && segment.kind === 'sceneitem') return window.AleriaSceneItems.serializeSegment(segment);
      if (segment.kind === 'foreignvoice') return buildCommentForeignVoiceSegment(segment);
      if (_commentMode === 'narrator' && segment.kind === 'secretaction') return buildCommentNarratorSecretActionSegment(segment);
      if (_commentMode === 'narrator' || segment.kind === 'action') {
        return {
          clientSegmentId: segment.id,
          kind: segment.kind === 'action' ? 'action' : 'narrator',
          commentKind: segment.kind === 'action' ? 'action' : 'narrator',
          text: segment.text,
          narrator: true,
          charName: 'Erzähler',
          charTitle: '',
          portrait: null,
          characterId: '',
          emoteIndex: null,
          imageSetId: '',
          avatarKind: 'narrator',
          side: ''
          ,durationSeconds: getSceneTimeSegmentDuration(segment)
        };
      }
      const actor = getCommentSegmentActorState(segment, base);
      const emote = actor.char?.emotes?.[segment.emoteIndex] || null;
      return {
        clientSegmentId: segment.id,
        kind: segment.kind,
        actionIconId: String(segment.actionIconId || '').slice(0, 40),
        challengeReplyToCommentId: String(segment.challengeReplyToCommentId || '').slice(0, 200),
        commentKind: segment.kind,
        text: segment.text,
        narrator: false,
        charName: actor.name,
        charTitle: actor.title,
        portrait: emote?.img || actor.portrait || null,
        characterId: actor.characterId || '',
        ...(segment.battlefieldOrder ? { battlefieldOrder: structuredClone(segment.battlefieldOrder) } : {}),
        imageSetId: actor.char?.selectedImageSetId || '',
        ...(actor.sceneActorId ? {
          actorType: 'creature',
          creatureId: actor.sceneActorSourceId,
          sceneActorId: actor.sceneActorId,
          sceneActorSourceId: actor.sceneActorSourceId,
          combatTeam: actor.sceneActorCombatTeam
        } : {}),
        emoteIndex: emote ? segment.emoteIndex : null,
        avatarKind: emote ? 'emote' : actor.avatarKind,
        side: normalizeCommentSegmentSide(segment.side),
        mechanicMode: normalizeCommentSegmentMechanicMode(segment.mechanicMode, segment.kind, segment),
        skillId: String(segment.skillId || ''),
        skillCustomModifier: Number(segment.skillCustomModifier || 0),
        skillDifficulty: Number(segment.skillDifficulty || 10),
        ...(segment?.skillSaveContext ? { skillSaveContext: normalizeCommentSkillSaveContext(segment.skillSaveContext) } : {}),
        ...(segment?.skillRequiredSense ? { skillRequiredSense: String(segment.skillRequiredSense).slice(0, 20) } : {}),
        skillRollMode: ['advantage', 'disadvantage'].includes(segment.skillRollMode) ? segment.skillRollMode : 'normal',
        skillTargetActorKey: String(segment.skillTargetActorKey || ''),
        skillTargetChallengeId: String(segment.skillTargetChallengeId || ''),
        skillChallengeId: String(segment.skillChallengeId || ''),
        skillChallengeEnabled: !!segment.skillChallengeEnabled,
        skillChallengeTitle: String(segment.skillChallengeTitle || ''),
        skillChallengeRevealedText: String(segment.skillChallengeRevealedText || ''),
        skillChallengeDifficulty: Number(segment.skillChallengeDifficulty || 10),
        skillChallengePreferredSkills: Array.isArray(segment.skillChallengePreferredSkills) ? [...segment.skillChallengePreferredSkills] : [],
        skillChallengePreferredModifier: Number(segment.skillChallengePreferredModifier ?? 0),
        skillChallengeAlternativeModifier: Number(segment.skillChallengeAlternativeModifier ?? 0),
        skillChallengeDefenseMode: segment.skillChallengeDefenseMode === 'fixed' ? 'fixed' : 'passive',
        skillChallengeDefenseSkillId: String(segment.skillChallengeDefenseSkillId || 'deception'),
        skillRuleSelections: Array.isArray(segment.skillRuleSelections) ? segment.skillRuleSelections.map(selection => ({ ...selection })) : [],
        ...(window.AleriaInventoryUse?.serializeSelection?.(segment) || {}),
        inventoryItemId: ['consume', 'interact'].includes(segment.kind) ? String(segment.inventoryItemId || '') : '',
        inventoryUseMode: ['consume', 'interact'].includes(segment.kind) && ['consume', 'use'].includes(segment.inventoryUseMode) ? segment.inventoryUseMode : 'auto',
        ...(commentSegmentUsesCombatResolution(segment) ? getCommentCombatSelection(segment) : {}),
        ...(commentKindUsesLanguage(segment.kind) ? {
          language: getCommentLanguage(segment),
          languageColor: getCommentLanguageColor(segment, segment.kind)
        } : {}),
        durationSeconds: getSceneTimeSegmentDuration(segment)
      };
    });
}
