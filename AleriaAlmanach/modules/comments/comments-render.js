// Rendering and normalization helpers for the Aleria comment system.
// Loaded before the other comment modules as a classic script.
const COMMENT_KIND_LABELS = {
  speech: 'Rede',
  action: 'Handlung',
  sceneitem: 'Gegenstand Einfügen',
  interact: 'Interagieren',
  consume: 'Konsumieren',
  thought: 'Gedanke',
  whisper: 'Zu Flüstern',
  shout: 'Rufen',
  performance: 'Schauspiel',
  animal: 'Tiersprache',
  foreign: 'Fremdsprache',
  song: 'Gesang',
  spell: 'Zauberformel',
  madness: 'Wahnsinn',
  telepathy: 'Telepathie',
  prayer: 'Gebet',
  flirt: 'Flirt',
  secretaction: 'Geheimaktion',
  foreignvoice: 'Fremde Stimme',
  twins: 'Zwillingsdialog',
  combataction: 'Kampfbeschreibung',
  narrator: 'Erzähler',
  'scene-time-event': 'Szenenzeit',
  'scene-rest-event': 'Rast',
  'combat-encounter-event': 'Kampfankündigung',
  'scene-transition-event': 'Szenenwechsel',
  'scene-poll-event': 'Abstimmung'
};

const COMMENT_KIND_ICONS = {
  speech: '../IconOrdner/Buttom Icons/Rede.PNG',
  thought: '../IconOrdner/Buttom Icons/Gedanke.PNG',
  whisper: '../IconOrdner/Buttom Icons/Flüstern.PNG',
  shout: '../IconOrdner/Buttom Icons/Rufen.PNG',
  performance: './public/assets/comment-icons/performance.png?v=20260803-auftreten-v1',
  interact: './public/assets/comment-icons/interact.png',
  consume: './public/assets/comment-icons/consume.png',
  animal: '../IconOrdner/Buttom Icons/Tiersprache.PNG',
  foreign: '../IconOrdner/Buttom Icons/Rede.PNG',
  song: '../IconOrdner/Buttom Icons/Singen.PNG',
  spell: '../IconOrdner/Buttom Icons/Zaubern.PNG',
  madness: '../IconOrdner/Buttom Icons/Wahn.PNG',
  telepathy: '../IconOrdner/Buttom Icons/Telepatie.PNG',
  prayer: '../IconOrdner/Buttom Icons/Beten.PNG',
  flirt: '../IconOrdner/Buttom Icons/Flirt.PNG',
  secretaction: '../IconOrdner/Buttom Icons/Geheimaktion.PNG',
  foreignvoice: './public/assets/comment-icons/foreign-voice.png',
  combataction: '../IconOrdner/Buttom Icons/Kampfhandlung.PNG'
};

// The editor uses handbook artwork independently of the published bubbles.
const COMMENT_KIND_BUTTON_ICONS = {
  speech: 'rede-v1.svg',
  action: 'handlung-v1.svg',
  sceneitem: 'bag-v1.webp',
  interact: 'interagieren-v1.svg',
  consume: 'konsumieren-v1.svg',
  thought: 'gedanke-v1.svg',
  whisper: 'fluestern-v1.svg',
  shout: 'rufen-v1.svg',
  performance: 'schauspiel-v1.svg',
  combataction: 'szenenkampf-v1.svg',
  foreign: 'fremdsprache-v1.svg',
  song: 'gesang-v1.svg',
  telepathy: 'telepathie-v1.svg',
  animal: 'tiersprache-v1.svg',
  spell: 'zauber-v1.svg',
  prayer: 'gebet-v1.svg',
  flirt: 'heart-v1.svg',
  madness: 'wahnsinn-v1.svg',
  secretaction: 'geheim-v1.svg',
  foreignvoice: 'fremde-stimme-v1.svg',
  twins: 'people-v1.webp'
};

const COMMENT_KIND_ALIASES = {
  ooc: 'whisper',
  fluestern: 'whisper',
  flüstern: 'whisper',
  rufen: 'shout',
  schauspiel: 'performance',
  auftreten: 'performance',
  performance: 'performance',
  interagieren: 'interact',
  interaktion: 'interact',
  interact: 'interact',
  konsumieren: 'consume',
  verbrauchen: 'consume',
  benutzen: 'consume',
  consume: 'consume',
  tiersprache: 'animal',
  tier: 'animal',
  animal: 'animal',
  fremdsprache: 'foreign',
  fremd: 'foreign',
  foreign: 'foreign',
  gesang: 'song',
  singen: 'song',
  zauber: 'spell',
  zauberformel: 'spell',
  wahn: 'madness',
  wahnsinn: 'madness',
  telepathie: 'telepathy',
  gebet: 'prayer',
  beten: 'prayer',
  flirty: 'flirt',
  geheimaktion: 'secretaction',
  geheimhandlung: 'secretaction',
  secret: 'secretaction',
  'fremde stimme': 'foreignvoice',
  fremdestimme: 'foreignvoice',
  kampfhandlung: 'combataction',
  kampf: 'combataction',
  combat: 'combataction'
};

function normalizeCommentKind(kind, narrator = false) {
  if (narrator) return 'narrator';
  const value = String(kind || 'speech').toLowerCase();
  const normalized = COMMENT_KIND_ALIASES[value] || value;
  return Object.prototype.hasOwnProperty.call(COMMENT_KIND_LABELS, normalized)
    ? normalized
    : 'speech';
}

function getCommentKindLabel(kind) {
  return COMMENT_KIND_LABELS[normalizeCommentKind(kind)] || COMMENT_KIND_LABELS.speech;
}

function getCommentKindIconSrc(kind) {
  return COMMENT_KIND_ICONS[normalizeCommentKind(kind)] || '';
}

function getCommentKindIconMarkup(kind, className = 'comment-kind-icon') {
  const src = getCommentKindIconSrc(kind);
  return src
    ? `<img class="${escapeHtml(className)}" src="${sanitizeImageSrc(src)}" alt="" loading="lazy" decoding="async">`
    : '';
}

function getCommentKindButtonIconMarkup(kind, className = 'comment-kind-icon') {
  const file = COMMENT_KIND_BUTTON_ICONS[normalizeCommentKind(kind)];
  return file
    ? `<img class="${escapeHtml(className)}" src="./public/assets/archive-handbook/werkzeuge/${file}" alt="" loading="lazy" decoding="async">`
    : '';
}

function commentKindUsesQuoteMark(kind) {
  return ['speech', 'foreignvoice', 'foreign', 'shout', 'performance', 'song', 'telepathy', 'spell', 'madness', 'prayer', 'flirt'].includes(normalizeCommentKind(kind));
}

// Display punctuation belongs to the renderer, never to stored combat prose.
function buildCommentKindTextMarkup(text, kind) {
  if (normalizeCommentKind(kind) !== 'combataction') return parseCommentMarkup(text);
  const raw = String(text || '').trim();
  const enclosed = raw.match(/^([-–—])\s+([\s\S]*?)\s+\1$/);
  const content = enclosed ? enclosed[2] : raw;
  return `<span class="comment-combat-action-description">- ${parseCommentMarkup(content)} -</span>`;
}

function buildAnimalCommentTextMarkup(text, commentId, partIdx) {
  const safeId = escapeHtml(`${commentId}-animal-${partIdx}`);
  const animalText = parseCommentMarkup(text);
  return `
    <button type="button" class="comment-animal-toggle" data-action="toggle-animal-comment" aria-expanded="false" aria-controls="${safeId}" title="Zum Übersetzen mit der Maus darüberfahren, antippen oder fokussieren">
      <span class="comment-animal-cipher" aria-hidden="true">${animalText}</span>
      <span id="${safeId}" class="comment-animal-plain">${animalText}</span>
    </button>`;
}

function getCommentCharacterForStoredComment(c) {
  if ((c?.commentKind || c?.kind) === 'foreignvoice') return null;
  if ((c?.commentKind || c?.kind) === 'secretaction' && c.commentMode === 'narrator') return null;
  if (typeof getAvailableCommentCharacterById === 'function' && c?.characterId) {
    const byId = getAvailableCommentCharacterById(c.characterId);
    if (byId) return byId;
  }
  if (typeof getAvailableCommentCharacterByName === 'function' && c?.charName) {
    return getAvailableCommentCharacterByName(c.charName);
  }
  return null;
}

function getCommentNarratorSecretActionPresentation() {
  return {
    commentMode: 'narrator', narrator: false,
    charName: 'Unbekannte Gestalt', charTitle: '', portrait: null,
    characterId: '', imageSetId: '', emoteIndex: null, avatarKind: 'silhouette',
    actorType: '', creatureId: '', sceneActorId: '', sceneActorSourceId: ''
  };
}

function getCommentEmotePortrait(c, idx) {
  const char = getCommentCharacterForStoredComment(c);
  const emote = char?.emotes?.[idx];
  return emote?.img ? sanitizeImageSrc(emote.img) : '';
}

function safeRenderCombatEvaluation(source) {
  try {
    return window.AleriaCombat?.renderEvaluation?.(source) || '';
  } catch (error) {
    console.error('renderCombatEvaluation failed:', error);
    return '';
  }
}

function renderMechanicalUndoButton(commentId) {
  return `<button type="button" class="comment-delete-btn" data-action="undo-mechanical-comment" data-comment-id="${escapeHtml(commentId)}">Löschen</button>`;
}

function renderCommentTransactionLock(comment = {}) {
  const policy = window.AleriaCommentTransactions;
  if (!policy?.isImmutable?.(comment)) return '';
  const label = policy.getLabel?.(comment, { exclude: ['combat'] }) || '';
  if (!label) return '';
  return `<span class="comment-transaction-lock" title="Diese Spielauswertung ist Teil des Szenenverlaufs.">${escapeHtml(label)} geschützt</span>`;
}

function renderCommentDivider(index) {
  return index > 0 ? '<div class="comment-divider"><span class="comment-divider-icon">*</span></div>' : '';
}

function renderCommentEntryActions(comment, narrator = false) {
  const id = escapeHtml(comment.id);
  const buttonClass = narrator ? 'comment-narrator-del' : 'comment-delete-btn';
  const spacing = narrator ? '' : ' style="margin-right:0.3rem;"';
  const edit = `<button type="button" class="${buttonClass}" data-action="open-edit-comment" data-comment-id="${id}"${spacing}>Bearbeiten</button>`;
  if (!narrator && comment._mechanicalUndoEligible) return edit + renderMechanicalUndoButton(comment.id);
  if (comment._mechanicalLocked || window.AleriaCommentTransactions?.isImmutable?.(comment)) {
    return edit + renderCommentTransactionLock(comment);
  }
  return edit + `<button type="button" class="${buttonClass}" data-action="open-delete-confirm" data-comment-id="${id}">Löschen</button>`;
}

function splitCommentByEmoteMarkers(c) {
  const source = String(c?.text || '');
  const parts = [];
  const marker = /\{emote:(\d+)\}/g;
  let currentPortrait = sanitizeImageSrc(c?.portrait || '');
  let cursor = 0;
  let match;

  while ((match = marker.exec(source)) !== null) {
    const text = source.slice(cursor, match.index).trim();
    if (text) parts.push({ text, portrait: currentPortrait });
    const nextPortrait = getCommentEmotePortrait(c, Number(match[1]));
    if (nextPortrait) currentPortrait = nextPortrait;
    cursor = marker.lastIndex;
  }

  const tail = source.slice(cursor).trim();
  if (tail || !parts.length) parts.push({ text: tail, portrait: currentPortrait });
  return parts;
}

function renderCommentBubble(c, idx) {
  if (c.combatPhase && c.commentKind === 'combat-phase-event') return globalThis.AleriaCombatPhaseCounter?.renderComment(c) || '';
  if (c.sceneElementSignal) return globalThis.AleriaSceneElements?.renderSignal?.(c) || '';
  if (c.sceneElementInteraction) return `<aside class="scene-element-interaction-receipt" role="note">${escapeHtml(c.text || '')}</aside>`;
  if (globalThis.AleriaSceneRegenerationPolicy?.isComment(c)) return '';
  if (Array.isArray(c.criticalLifecycle) && c.criticalLifecycle.length) {
    const rows = c.criticalLifecycle.map(event => {
      const change = event.conditionDamage ? [event.loss > 0 && `−${Number(event.loss)} TP`,
        event.absorbedByTemporary > 0 && `−${Number(event.absorbedByTemporary)} temporäre TP`, event.damageType].filter(Boolean).join(' · ')
        : event.loss != null ? `−${Number(event.loss) || 0} TP`
        : event.grantedTemporary != null ? `+${Number(event.grantedTemporary) || 0} temporäre TP`
        : `${Number(event.expiredTemporary) || 0} temporäre TP verfallen`;
      return `<p><strong>${escapeHtml(event.actorName || event.actorId)} · ${escapeHtml((event.names || []).join(', '))}</strong>: ${change} (${event.phase === 'start' ? 'Beitragsbeginn' : 'Beitragsende'}).</p>`;
    }).join('');
    return `${renderCommentBubble({ ...c, criticalLifecycle: null, _mechanicalUndoEligible: c.serverValidatedMechanics === true,
      _criticalLifecycleMechanical: true }, idx)}<div class="combat-critical-consequence" role="note">${rows}</div>`;
  }
  if (c.sceneItemDraft && window.AleriaSceneItems) return window.AleriaSceneItems.renderDraft(c.sceneItemDraft);
  if (c.sceneItemEvent && window.AleriaSceneItems) {
    const actions = c._hideActions ? '' : c.serverValidatedMechanics ? renderMechanicalUndoButton(c.id) : renderCommentTransactionLock(c);
    return `<div data-comment-id="${escapeHtml(c.id)}">${window.AleriaSceneItems.renderEvent(c.sceneItemEvent)}${actions}</div>`;
  }
  if (c.combatStatus && window.AleriaCommentCombatMiniProfile?.renderStatusComment) {
    return window.AleriaCommentCombatMiniProfile.renderStatusComment(c);
  }
  if (window.AleriaCombatEncounter?.isComment?.(c)) {
    return window.AleriaCombatEncounter.renderComment(c, idx);
  }
  try {
    if (window.AleriaHerausforderung?.isComment?.(c)) {
      return window.AleriaHerausforderung.renderComment(c, idx) || '';
    }
  } catch (error) {
    console.error('herausforderung render failed:', error);
  }
  if (window.AleriaSceneRest?.isComment?.(c)) {
    return window.AleriaSceneRest.renderComment(c, idx);
  }
  if (window.AleriaSceneTrade?.isComment?.(c)) {
    return window.AleriaSceneTrade.renderComment(c);
  }
  if (c.sceneTrade || c.sceneInventoryTransfer?.presentation === 'compact') {
    // Keep saved narration correct while ES-module dependencies are loading.
    return `<article class="scene-trade-notice" data-scene-trade-pending data-comment-id="${escapeHtml(c.id || '')}">${escapeHtml(c.text || 'Inventarvorgang abgeschlossen.')}</article>`;
  }
  if (typeof isSceneInventoryTransferComment === 'function' && isSceneInventoryTransferComment(c)) {
    return renderSceneInventoryTransferComment(c, idx);
  }
  if (typeof isSceneDiceEventComment === 'function' && isSceneDiceEventComment(c)) {
    return renderSceneDiceEventComment(c, idx);
  }
  if (typeof isScenePollComment === 'function' && isScenePollComment(c)) {
    return renderScenePollComment(c, idx);
  }
  if (typeof isSceneTransitionComment === 'function' && isSceneTransitionComment(c)) {
    return renderSceneTransitionComment(c, idx);
  }
  const showcaseItem = getCommentShowcaseItem(c);
  if (showcaseItem) return renderCommentShowcase(c, idx, showcaseItem);
  const fazitItem = getCommentFazitItem(c);
  if (fazitItem) return renderCommentFazit(c, idx, fazitItem);
  const moduleInsert = getCommentModuleInsertItem(c);
  if (moduleInsert) return renderCommentModuleInsert(c, idx, moduleInsert);
  const attachmentItem = getCommentAttachmentItem(c);
  if (attachmentItem) return renderCommentAttachment(c, idx, attachmentItem);
  if (typeof isSceneTimeEventComment === 'function' && isSceneTimeEventComment(c)) {
    return renderSceneTimeEventComment(c, idx);
  }

  if (Array.isArray(c.commentSegments) && c.commentSegments.some(segment => String(segment?.text || '').trim())) {
    const cleanSegments = c.commentSegments.filter(segment => String(segment?.text || '').trim());
    const mechanicalLock = c._criticalLifecycleMechanical || window.AleriaCommentTransactions?.isImmutable?.(c) === true;
    const mechanicalKinds = c._criticalLifecycleMechanical ? ['combat', ...(window.AleriaCommentTransactions?.getKinds?.(c) || [])]
      : window.AleriaCommentTransactions?.getKinds?.(c) || [];
    // Inventory changes are captured alongside hitPoints/resources in the server's undo snapshot, so a
    // combat+inventory-use comment is safely deletable too. Skill checks are not (separate claim record).
    const hasUnsupportedMechanics = c.commentSegments.some(segment => segment?.skillResolution || segment?.skillChallenge);
    const mechanicalUndoEligible = c.serverValidatedMechanics === true && mechanicalKinds.some(kind => kind === 'combat' || kind === 'inventory')
      && mechanicalKinds.every(kind => kind === 'combat' || kind === 'inventory')
      && !hasUnsupportedMechanics;
    return cleanSegments.map((segment, segmentIdx) => {
      const displayText = window.AleriaSkillChecks?.getDisplayText?.(segment) ?? segment.text ?? '';
      const displayKind = window.AleriaSkillChecks?.getDisplayKind?.(segment)
        || segment.commentKind || segment.kind || (segment.narrator ? 'narrator' : 'speech');
      const segmentComment = {
        ...c,
        ...segment,
        id: c.id,
        text: displayText,
        narrator: !!segment.narrator,
        commentKind: displayKind,
        kind: displayKind,
        charName: segment.charName || (segment.narrator ? 'Erzähler' : c.charName),
        charTitle: segment.charTitle || (segment.narrator ? '' : c.charTitle),
        portrait: segment.narrator ? null : (segment.portrait || c.portrait),
        commentSegments: null,
        combatAction: null,
        combatResolution: null,
        _combatTimelineCommentId: c.id,
        _combatTimelineSegmentIndex: segmentIdx,
        _mechanicalLocked: mechanicalLock,
        _mechanicalUndoEligible: mechanicalUndoEligible,
        _hideActions: !!c._hideActions || segmentIdx < cleanSegments.length - 1
      };
      const bubble = renderCommentBubble(segmentComment, idx + segmentIdx);
      const receipts = Array.isArray(segment.combatResolutions)
        ? segment.combatResolutions
        : (segment.combatResolution ? [segment.combatResolution] : []);
      const combatResolutions = window.AleriaCombat?.visibleFieldResults?.(c.battlefield, receipts) ?? receipts;
      const circumstance = String(segment.combatAction?.circumstance || '').trim().slice(0,320);
      const label = [
        segment.combatAction?.intent === 'incapacitate' && 'Absicht · Kampfunfähig machen',
        segment.combatAction?.clarify === true ? 'Zusatzwirkung offen' : circumstance && 'Absprache'
      ].filter(Boolean).join(' · ');
      const note = label ? '<div class="bf-movement-note"><b>' + label + '</b>' + (circumstance ? ' · ' + escapeHtml(circumstance) : '') + '</div>' : '';
      const combatEvaluation = combatResolutions.map(combatResolution => (
        safeRenderCombatEvaluation({ ...segment, combatResolution })
      )).join('');
      const skillEvaluation = segment.skillResolution
        ? (window.AleriaSkillChecks?.renderEvaluation?.(segment) || '')
        : '';
      const challengeStatus = segment.skillChallenge
        ? (window.AleriaSkillChecks?.renderChallengeStatus?.(segment) || '')
        : '';
      const inventoryUse = segment.inventoryUse
        ? (window.AleriaInventoryUse?.renderUsage?.(segment) || '')
        : '';
      const droppedItems = combatResolutions.flatMap(result => window.AleriaSceneItems?.getResolutionEvents?.(result)
        || [result.criticalConsequence?.sceneItemEvent, ...(result.sceneItemEvents || [])]).filter(Boolean)
        .map(event => window.AleriaSceneItems?.renderEvent?.(event) || '').join('');
      const movement = window.AleriaCombat?.renderFieldMove?.(c, c.commentSegments.indexOf(segment)) || '';
      return `${bubble}${note}${movement}${inventoryUse}${combatEvaluation}${droppedItems}${skillEvaluation}${challengeStatus}`;
    }).join('');
  }

  if (c.twinDialogue) {
    const twinDialogue = window.AleriaTwinDialogue?.render(c, idx);
    if (twinDialogue) return twinDialogue;
  }

  const isForeignVoice = (c.commentKind || c.kind) === 'foreignvoice';
  const isNarratorSecretAction = (c.commentKind || c.kind) === 'secretaction' && c.commentMode === 'narrator';
  const hasAnonymousPresentation = isForeignVoice || isNarratorSecretAction;
  if (isForeignVoice) {
    c = { ...c, ...AleriaCommentForeignVoice.getPresentation(c), narrator: false,
      actorType: '', creatureId: '', sceneActorId: '', sceneActorSourceId: '' };
  } else if (isNarratorSecretAction) {
    c = { ...c, ...getCommentNarratorSecretActionPresentation() };
  }
  const commentId = escapeHtml(c.id);
  const charName = c.charName || 'Unbekannt';
  const safeCharName = escapeHtml(charName);
  const safeCharTitle = escapeHtml(c.charTitle || '');
  const commentKind = normalizeCommentKind(c.commentKind, c.narrator);
  const isSecretAction = commentKind === 'secretaction';
  const combatProfileCharacterId = String(c.sceneActorSourceId || c.creatureId || c.characterId || '').trim();
  const combatActorId = String(c.sceneActorId || c.characterId || combatProfileCharacterId).trim();
  const speakerProfileAttrs = hasAnonymousPresentation || isSecretAction ? '' : [
    'data-action="open-speaker-profile"',
    'aria-haspopup="dialog"',
    `data-speaker-name="${safeCharName}"`,
    `data-speaker-title="${safeCharTitle}"`,
    `data-speaker-portrait="${escapeHtml(c.portrait || '')}"`,
    `data-speaker-character-id="${escapeHtml(combatProfileCharacterId)}"`,
    `data-speaker-actor-id="${escapeHtml(combatActorId)}"`
  ].join(' ');
  const kindLabel = getCommentKindLabel(commentKind);
  const divider = c._twinLane ? '' : renderCommentDivider(idx);

  if (c.narrator) {
    const narratorActions = c._hideActions ? '' : `<div class="comment-narrator-actions">${renderCommentEntryActions(c, true)}</div>`;
    return `
      ${divider}
      <div class="comment-narrator comment-kind-${commentKind}" data-comment-id="${commentId}">
        <div class="comment-kind-badge">${getCommentKindIconMarkup(commentKind)}<span>${kindLabel}</span></div>
        <div class="comment-narrator-text">${parseCommentMarkup(c.text)}</div>
        ${narratorActions}
      </div>`;
  }

  const side = ['left', 'right'].includes(String(c.side || '')) ? String(c.side) : (idx % 2 === 0 ? 'left' : 'right');
  const isFusedAction = isSecretAction || commentKind === 'combataction';
  const isCompactUsage = commentKind === 'interact' || commentKind === 'consume'
    || String(c.skillResolution?.targetChallengeId || '').startsWith('herausforderung:');
  const displayCharName = isSecretAction ? 'Unbekannte Gestalt' : charName;
  const safeDisplayCharName = escapeHtml(displayCharName);
  const parts = c._twinLane
    ? [{ text: c.text, portrait: sanitizeImageSrc(c.portrait) }]
    : splitCommentByEmoteMarkers(c);
  const entries = parts.map((part, partIdx) => {
    const portraitMarkup = part.portrait
      ? `<img class="comment-portrait${isSecretAction ? ' comment-portrait-silhouette' : ''}" src="${part.portrait}" alt="${safeDisplayCharName}" loading="lazy" decoding="async" ${speakerProfileAttrs}>`
      : isSecretAction
        ? '<span class="comment-portrait-placeholder comment-portrait-silhouette" aria-label="Unbekannte Gestalt">?</span>'
        : `<button type="button" class="comment-portrait-placeholder" ${speakerProfileAttrs}>${getInitialChar(charName)}</button>`;
    const portrait = isCompactUsage || hasAnonymousPresentation || c._twinLane ? portraitMarkup : (window.AleriaCommentCombatMiniProfile?.renderPortrait?.({
      portraitMarkup,
      characterId: combatProfileCharacterId,
      actorId: combatActorId,
      threadId: c.entryId || '',
      timelineCommentId: c._combatTimelineCommentId || c.id,
      timelineSegmentIndex: Number.isInteger(c._combatTimelineSegmentIndex) ? c._combatTimelineSegmentIndex : null,
      commentId: c.id,
      renderIndex: idx,
      partIndex: partIdx,
      displayName: displayCharName,
      portrait: part.portrait,
      secret: isSecretAction
    }) || portraitMarkup);
    const actions = !c._hideActions && partIdx === parts.length - 1 ? renderCommentEntryActions(c) : '';
    const statusStrip = !isSecretAction && !hasAnonymousPresentation && c.id && partIdx === parts.length - 1
      ? window.AleriaCommentCombatMiniProfile?.renderStatusStrip?.(combatActorId, combatProfileCharacterId) || '' : '';
    const translationId = c._twinLane ? `${commentId}-${idx}-${c._twinLane}` : commentId;
    const textMarkup = commentKind === 'animal'
      ? buildAnimalCommentTextMarkup(part.text, translationId, partIdx)
      : commentKindUsesLanguage(commentKind)
        ? buildCommentLanguageTextMarkup(part.text, c, commentKind, translationId, partIdx)
        : `<span class="comment-text">${buildCommentKindTextMarkup(part.text, commentKind)}</span>`;

    if (isCompactUsage) {
      return `
        <div class="comment-entry comment-entry-compact ${partIdx ? 'comment-subentry' : ''}" data-comment-id="${commentId}">
          <div class="comment-compact-portrait comment-action-portrait">${portrait}${window.AleriaInventoryUse?.renderActionIconBadge?.(c) || getCommentKindIconMarkup(commentKind, 'comment-action-badge')}</div>
          <div class="comment-compact-bubble comment-body comment-kind-${commentKind}">
            <div class="comment-compact-head">
              <span class="comment-kind-badge"><span>${kindLabel}</span></span>
              <button type="button" class="comment-compact-name" ${speakerProfileAttrs}>${safeDisplayCharName}</button>
            </div>
            ${textMarkup}
            ${actions}
            ${statusStrip}
          </div>
        </div>`;
    }

    return `
      <div class="comment-entry ${side} ${partIdx ? 'comment-subentry' : ''}${isFusedAction ? ' comment-entry-fused' : ''}${isNarratorSecretAction ? ' comment-entry-narrator-secret' : ''}" data-comment-id="${commentId}">
        ${portrait}
        <div class="comment-content">
          <div class="comment-char-header">
            ${!speakerProfileAttrs ? `<span class="comment-char-name${isForeignVoice ? ' comment-foreign-voice-speaker' : ''}">${safeDisplayCharName}</span>` : `<button type="button" class="comment-char-name" ${speakerProfileAttrs}>${safeDisplayCharName}</button>`}
            ${(c.charTitle && !isSecretAction) ? `<div class="comment-char-title">${safeCharTitle}</div>` : ''}
          </div>
          <div class="comment-body comment-kind-${commentKind}"${getCommentLanguageBubbleAttributes(c, commentKind)}>
            <span class="comment-kind-badge">${getCommentKindIconMarkup(commentKind)}<span>${kindLabel}</span></span>
            ${commentKindUsesQuoteMark(commentKind) ? '<span class="comment-quote-mark">"</span>' : ''}${textMarkup}
            ${actions}
          </div>
        </div>
        ${statusStrip}
      </div>`;
  }).join('');

  const legacyEvaluation = commentKind === 'combataction' && c.combatResolution
    ? safeRenderCombatEvaluation(c)
    : '';
  return `${divider}${entries}${legacyEvaluation}`;
}
