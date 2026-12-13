// Comment cache, live thread rendering, navigation tools, and preview splitter.
// Comment cache to avoid slow reloads
const _commentCache = {};
let _commentLiveThreadId = null;
let _commentLiveUnsubscribe = null;
let _commentLoadGeneration = 0;
let _commentLiveGeneration = 0;
const _commentAutoScrollThreads = new Set();
function getCommentTimestampMs(comment) {
  const seconds = Number(comment?.ts?.seconds ?? comment?.ts?._seconds);
  if (!Number.isFinite(seconds)) return null;
  const nanos = Number(comment?.ts?.nanoseconds ?? comment?.ts?._nanoseconds ?? 0);
  return (seconds * 1000) + (Number.isFinite(nanos) ? nanos / 1000000 : 0);
}

function getCommentValueTimestampMs(value) {
  if (!value) return null;
  if (typeof value.toMillis === 'function') {
    const ms = Number(value.toMillis());
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value.toDate === 'function') {
    const ms = Number(value.toDate()?.getTime());
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const seconds = Number(value?.seconds ?? value?._seconds);
  if (!Number.isFinite(seconds)) return null;
  const nanos = Number(value?.nanoseconds ?? value?._nanoseconds ?? 0);
  return (seconds * 1000) + (Number.isFinite(nanos) ? nanos / 1000000 : 0);
}

function getCommentSortValue(comment, fallbackIndex = 0) {
  const orderKey = Number(comment?.orderKey);
  if (Number.isFinite(orderKey)) return orderKey;
  const timestamp = getCommentTimestampMs(comment);
  return Number.isFinite(timestamp) ? timestamp : fallbackIndex * 1000;
}

function getCommentActivityMs(comment, fallbackIndex = 0) {
  const candidates = [
    Number(comment?.activityAtClient),
    getCommentValueTimestampMs(comment?.activityAt),
    Number(comment?.updatedAtClient),
    getCommentValueTimestampMs(comment?.updatedAt),
    getCommentValueTimestampMs(comment?.editedAt),
    Number(comment?.createdAtClient),
    Number(comment?.createdAtMs),
    getCommentValueTimestampMs(comment?.createdAt),
    getCommentTimestampMs(comment),
    getCommentSortValue(comment, fallbackIndex)
  ].filter(Number.isFinite);
  return candidates.length ? Math.max(...candidates) : fallbackIndex;
}

function sortCommentsByTimeline(comments) {
  return (Array.isArray(comments) ? comments : []).slice().sort((a, b) => {
    const av = getCommentSortValue(a, 0);
    const bv = getCommentSortValue(b, 0);
    if (av !== bv) return av - bv;
    const at = getCommentTimestampMs(a) || 0;
    const bt = getCommentTimestampMs(b) || 0;
    return at - bt;
  });
}

function sortCommentsByRecentActivity(comments) {
  const visibleComments = globalThis.AleriaSceneRegenerationPolicy?.filterVisible(comments) || comments;
  return (Array.isArray(visibleComments) ? visibleComments : [])
    .map((comment, index) => ({ comment, index }))
    .sort((a, b) => {
      const av = getCommentActivityMs(a.comment, a.index);
      const bv = getCommentActivityMs(b.comment, b.index);
      if (av !== bv) return bv - av;
      return String(b.comment?.id || '').localeCompare(String(a.comment?.id || ''));
    })
    .map(item => item.comment);
}

function getCachedCommentsForThread(threadId) {
  return sortCommentsByTimeline(_commentCache[String(threadId || '')] || []);
}

function announceCommentThreadUpdate(threadId, comments = []) {
  document.dispatchEvent(new CustomEvent('aleria:comments-updated', {
    detail: {
      threadId: String(threadId || ''),
      comments: Array.isArray(comments) ? comments : []
    }
  }));
}

function getNextCommentOrderKey(threadId, insertAfterId = null) {
  const comments = sortCommentsByTimeline(_commentCache[String(threadId || '')] || []);
  if (!comments.length) return Date.now();
  if (!insertAfterId) {
    return getCommentSortValue(comments[comments.length - 1], comments.length - 1) + 1000;
  }
  const index = comments.findIndex(comment => String(comment.id) === String(insertAfterId));
  if (index < 0) return getCommentSortValue(comments[comments.length - 1], comments.length - 1) + 1000;
  const prev = getCommentSortValue(comments[index], index);
  const nextComment = comments[index + 1];
  if (!nextComment) return prev + 1000;
  const next = getCommentSortValue(nextComment, index + 1);
  if (!Number.isFinite(next) || next <= prev) return prev + 0.001;
  return prev + ((next - prev) / 2);
}

// Comment backend and local fallback live in modules/comments/comments-backend.js.

function stopCommentLiveUpdates(options = {}) {
  _commentLoadGeneration++;
  _commentLiveGeneration++;
  if (_commentLiveUnsubscribe) {
    _commentLiveUnsubscribe();
    _commentLiveUnsubscribe = null;
  }
  _commentLiveThreadId = null;
  if (!options.preserveTurn) {
    stopCommentTurnUpdates();
    window.AleriaCommentPageBundles?.unbind();
  }
}

function isCurrentCommentScroll(scroll, threadId) {
  if (!scroll || scroll.isConnected === false || scroll.dataset.commentThreadId !== threadId) return false;
  if (typeof getCurrentCommentThread === 'function' && getCurrentCommentThread()?.threadId !== threadId) return false;
  const modal = scroll.closest?.('#modal-overlay');
  return !modal || modal.classList.contains('active');
}

function requestCommentAutoScroll(threadId) {
  const safeId = String(threadId || '').trim();
  if (safeId) _commentAutoScrollThreads.add(safeId);
}

function scrollCommentsToLatest(scroll) {
  if (!scroll) return;
  const run = () => {
    scroll.scrollTop = scroll.scrollHeight;
  };
  run();
  requestAnimationFrame(run);
  window.setTimeout(run, 80);
  window.setTimeout(run, 220);
}

function maybeAutoScrollComments(scroll, comments) {
  const threadId = String(scroll?.dataset?.commentThreadId || '').trim();
  if (!threadId || !_commentAutoScrollThreads.has(threadId)) return;
  if (!Array.isArray(comments) || !comments.length) return;
  _commentAutoScrollThreads.delete(threadId);
  scrollCommentsToLatest(scroll);
}

function getCommentThreadSelectorValue(threadId) {
  const value = String(threadId || '').trim();
  if (!value) return '';
  return window.CSS?.escape
    ? CSS.escape(value)
    : value.replace(/["\\]/g, '\\$&');
}

function getCommentsScrollForThread(threadId, options = {}) {
  const safeThreadId = String(threadId || '').trim();
  if (!safeThreadId) return null;
  const escaped = getCommentThreadSelectorValue(safeThreadId);
  const existing = document.querySelector(`.comments-scroll[data-comment-thread-id="${escaped}"]`);
  if (existing) return existing;
  if (options.allowUnbound === false) return null;

  const modal = document.getElementById('modal-overlay');
  const modalScroll = modal?.classList.contains('active')
    ? modal.querySelector('.comments-scroll')
    : null;
  return modalScroll || getActiveCommentsScroll() || document.querySelector('.comments-scroll');
}

async function loadCommentsIntoPage(entryId, forceRefresh = false, options = {}) {
  if (typeof getCurrentCommentThread === 'function' && getCurrentCommentThread()?.threadId !== entryId) return;
  const scroll = getCommentsScrollForThread(entryId, { allowUnbound: options.allowUnbound !== false });
  if (!scroll) return;
  const loadGeneration = ++_commentLoadGeneration;
  scroll.dataset.commentThreadId = entryId;
  void window.AleriaCommentPageBundles?.bindThread(entryId);
  let pageTarget = options.page;
  const mergeThreadComments = (comments, includeLocal = false) => {
    const incoming = Array.isArray(comments) ? comments : [];
    const builtins = window.AleriaCombatTestScene?.getComments?.(entryId) || [];
    // The local store is authoritative for local-only posts. The previous
    // rendering may still contain deleted posts or an older edited version.
    const stored = includeLocal && typeof readLocalCommentStore === 'function'
      ? readLocalCommentStore()[entryId] : null;
    const localComments = Array.isArray(stored) ? stored.filter(comment => comment.localOnly === true) : [];
    if (!builtins.length && !localComments.length) return incoming;
    const ids = new Set(incoming.map(comment => String(comment?.id || '')));
    return sortCommentsByTimeline([
      ...[...builtins, ...localComments].filter(comment => {
        const id = String(comment.id || '');
        if (ids.has(id)) return false;
        ids.add(id);
        return true;
      }),
      ...incoming
    ]);
  };
  const applyPageTarget = comments => {
    if (pageTarget == null) return;
    setCommentPageTarget(entryId, pageTarget, globalThis.AleriaSceneRegenerationPolicy?.filterVisible(comments) || comments);
    pageTarget = null;
  };
  const refreshLocalContributions = () => {
    const history = _commentCache[entryId].filter(comment => !comment.localOnly);
    _commentCache[entryId] = mergeThreadComments(history, true);
  };

  // Show cached immediately if available
  if (_commentCache[entryId] && !forceRefresh) {
    refreshLocalContributions();
    applyPageTarget(_commentCache[entryId]);
    renderCommentsToScroll(scroll, _commentCache[entryId]);
    maybeAutoScrollComments(scroll, _commentCache[entryId]);
  }

  const backend = await getCommentBackend({ source: 'comments' });
  if (loadGeneration !== _commentLoadGeneration || !isCurrentCommentScroll(scroll, entryId)) return;

  if (_commentLiveThreadId === entryId && _commentLiveUnsubscribe && options.restartLive !== true) {
    // The existing subscription already receives acknowledged writes. Reusing
    // it avoids reading the entire scene again after each save/edit/delete.
    if (forceRefresh && _commentCache[entryId]) {
      refreshLocalContributions();
      applyPageTarget(_commentCache[entryId]);
      renderCommentsToScroll(scroll, _commentCache[entryId]);
      maybeAutoScrollComments(scroll, _commentCache[entryId]);
    }
    if (options.refreshTurn !== false) loadCommentTurnIntoPage(entryId, forceRefresh);
    return;
  }
  stopCommentLiveUpdates({ preserveTurn: true });
  const readGeneration = _commentLoadGeneration;
  if (options.refreshTurn !== false) loadCommentTurnIntoPage(entryId, forceRefresh);

  if (typeof backend.subscribeComments === 'function') {
    _commentLiveThreadId = entryId;
    const liveGeneration = _commentLiveGeneration;
    const isCurrent = () => liveGeneration === _commentLiveGeneration && _commentLiveThreadId === entryId
      && isCurrentCommentScroll(getCommentsScrollForThread(entryId, { allowUnbound: false }), entryId);
    const unsubscribe = backend.subscribeComments(entryId, comments => {
      if (!isCurrent()) return;
      const currentScroll = getCommentsScrollForThread(entryId, { allowUnbound: false });
      if (!isCurrentCommentScroll(currentScroll, entryId)) return;
      const mergedComments = mergeThreadComments(comments, true);
      _commentCache[entryId] = mergedComments;
      announceCommentThreadUpdate(entryId, mergedComments);
      applyPageTarget(mergedComments);
      if (currentScroll?.dataset.commentThreadId === entryId) {
        renderCommentsToScroll(currentScroll, mergedComments);
        maybeAutoScrollComments(currentScroll, mergedComments);
      }
      if (typeof loadSidebarFeed === 'function') loadSidebarFeed();
      document.dispatchEvent(new CustomEvent('aleria:comment-backend-connected', { detail: { source: 'comments' } }));
    }, async error => {
      if (!isCurrent()) return;
      // A failed listener is permanently closed; retry with a fresh subscription.
      stopCommentLiveUpdates({ preserveTurn: true });
      const fallbackGeneration = _commentLoadGeneration;
      if (typeof showFriendlyAppError === 'function') {
        showFriendlyAppError(error, 'Live-Kommentare konnten nicht geladen werden.');
      }
      const fallbackBackend = getLocalCommentBackend();
      showCommentFallbackNotice(error, 'comments');
      const localComments = await fallbackBackend.loadComments(entryId);
      const currentScroll = getCommentsScrollForThread(entryId, { allowUnbound: false });
      if (fallbackGeneration !== _commentLoadGeneration || !isCurrentCommentScroll(currentScroll, entryId)) return;
      // Keep acknowledged history visible, along with unsent local contributions.
      const retained = (_commentCache[entryId] || []).filter(comment => !comment.localOnly);
      const comments = mergeThreadComments([...new Map([...localComments, ...retained].map(comment => [comment.id, comment])).values()]);
      _commentCache[entryId] = comments;
      announceCommentThreadUpdate(entryId, comments);
      applyPageTarget(comments);
      if (currentScroll?.dataset.commentThreadId === entryId) {
        renderCommentsToScroll(currentScroll, comments);
        maybeAutoScrollComments(currentScroll, comments);
      }
    });
    if (isCurrent()) _commentLiveUnsubscribe = unsubscribe;
    else unsubscribe?.();
    return;
  }

  const comments = mergeThreadComments(await backend.loadComments(entryId), !backend._localFallback);
  if (readGeneration !== _commentLoadGeneration || !isCurrentCommentScroll(scroll, entryId)) return;
  _commentCache[entryId] = comments;
  announceCommentThreadUpdate(entryId, comments);
  applyPageTarget(comments);
  renderCommentsToScroll(scroll, comments);
  maybeAutoScrollComments(scroll, comments);
}

document.addEventListener('aleria:comment-backend-reconnect', event => {
  const threadId = typeof getCurrentCommentThread === 'function' ? getCurrentCommentThread()?.threadId : null;
  const scroll = threadId && getCommentsScrollForThread(threadId, { allowUnbound: false });
  if (!isCurrentCommentScroll(scroll, threadId)) return;
  const sources = event.detail?.sources || ['backend'];
  const refresh = sources.includes('comments') || sources.includes('backend')
    ? loadCommentsIntoPage(threadId, false, {
      allowUnbound: false, refreshTurn: sources.includes('turn') || sources.includes('backend')
    })
    : sources.includes('turn') ? loadCommentTurnIntoPage(threadId) : Promise.resolve();
  refresh.catch(error => {
    if (typeof showFriendlyAppError === 'function') showFriendlyAppError(error, 'Kommentarverbindung konnte nicht erneuert werden.');
  });
});

function renderCommentsToScroll(scroll, comments) {
  const sortedHistory = typeof dedupeSceneTransitionComments === 'function'
    ? dedupeSceneTransitionComments(sortCommentsByTimeline(comments))
    : sortCommentsByTimeline(comments);
  const publicHistory = globalThis.AleriaSceneElements?.filterTimeline?.(sortedHistory) || sortedHistory.filter(comment => !comment.sceneElementSignal);
  const phaseCounter = globalThis.AleriaCombatPhaseCounter;
  const sceneHistory = phaseCounter?.filterTimeline(publicHistory) || publicHistory;
  const sortedComments = globalThis.AleriaSceneRegenerationPolicy?.filterVisible(sceneHistory) || sceneHistory;
  window.AleriaSkillChecks?.setRenderContext?.(sortedHistory);
  window.AleriaHerausforderung?.setRenderContext?.(sortedHistory);
  const threadId = getCommentPaginationThreadId(scroll);
  const host = scroll.parentElement;
  const railAccessory = phaseCounter?.sync(sortedHistory, { threadId, host });
  globalThis.AleriaSceneElements?.sync?.(sortedHistory, { threadId, host, scroll, railAccessory });
  const pageInfo = getCommentPaginationWindow(sortedComments, threadId);
  const visibleComments = pageInfo.comments;
  const sceneTimeline = typeof buildSceneTimeline === 'function' ? buildSceneTimeline(sortedComments) : [];
  const clockRoot = document.querySelector(`[data-scene-clock][data-scene-thread-id="${getCommentThreadSelectorValue(threadId)}"]`);
  const clockStartDate = clockRoot?.dataset.sceneAleriaYear ? sanitizeAleriaDate({
    year: clockRoot.dataset.sceneAleriaYear,
    month: clockRoot.dataset.sceneAleriaMonth,
    day: clockRoot.dataset.sceneAleriaDay
  }) : null;
  const currentThread = typeof getCurrentCommentThread === 'function' ? getCurrentCommentThread() : null;
  const resolvedStartDate = globalThis.AleriaSceneDateDefaults?.resolve?.(currentThread, sortedComments);
  const sceneStartDate = resolvedStartDate || clockStartDate;
  if (clockRoot && sceneStartDate && typeof syncSceneClockStartDate === 'function') {
    syncSceneClockStartDate(clockRoot, sceneStartDate);
  }
  // Jeder Beitrag mit eigener Uhrzeit bekommt sein Aleria-Datum + eine Seitenzahl, die pro
  // Uhrentag bei 1 beginnt. Das Welt-Datum folgt dagegen nur den in der Zeitlinie
  // ausdruecklich gesetzten Tageswechseln (siehe buildSceneTimeline).
  if (sceneStartDate && hasAleriaDate(sceneStartDate)) {
    let dayCursor = null;
    let pageCounter = 0;
    sceneTimeline.forEach(entry => {
      if (!Number.isFinite(entry.startSeconds)) return;
      // A new trade receipt records the transaction without becoming another
      // roleplay page or renumbering the following contribution.
      if (entry.comment?.sceneTrade || entry.comment?.sceneInventoryTransfer?.presentation === 'compact') return;
      const dayIndex = getSceneDayFromSeconds(entry.startSeconds);
      pageCounter = dayIndex === dayCursor ? pageCounter + 1 : 1;
      dayCursor = dayIndex;
      entry.aleriaPageInDay = pageCounter;
      entry.aleriaDate = getSceneTimelineAleriaDate(sceneStartDate, entry.aleriaDayIndex);
    });
  }
  const sceneTimelineById = new Map(sceneTimeline.map(entry => [String(entry.comment?.id || ''), entry]));
  const lastTimedEntry = window.AleriaCommentPageBundles?.trailingTime?.(sortedComments)
    || sceneTimeline.slice().reverse().find(entry => Number.isFinite(entry.endSeconds));
  updateSceneClockTimeline(clockRoot, sceneStartDate, lastTimedEntry);
  const paginationTop = renderCommentPaginationControls(threadId, pageInfo);
  const paginationBottom = renderCommentPaginationControls(threadId, pageInfo);
  if (visibleComments.length === 0) {
    detachCommentAnimObserver(scroll);
    const emptyTitle = escapeHtml(sortedComments.length ? 'Neue Seite' : scroll.dataset.emptyTitle || 'Noch keine Stimmen');
    const emptyText = escapeHtml(sortedComments.length ? 'Hier geht die Szene mit dem nächsten Kommentar weiter.' : scroll.dataset.emptyText || 'Sei der Erste.');
    scroll.innerHTML = `${paginationTop}
      <div class="comment-empty">
        <div>${emptyTitle}</div>
        <div class="comment-empty-sub">${emptyText}</div>
      </div>${paginationBottom}`;
  } else {
    const unread = typeof getSceneUnreadSummary === 'function' ? getSceneUnreadSummary(threadId, sortedComments) : null;
    const units = visibleComments.map((c, i) => {
      const absoluteIndex = pageInfo.commentItems?.[i]?.index ?? pageInfo.startIndex + i;
      const key = String(c?.id ?? `idx-${absoluteIndex}`);
      const unreadDivider = typeof renderSceneUnreadDivider === 'function' ? renderSceneUnreadDivider(threadId, c, sortedComments, unread) : '';
      const timeEntry = sceneTimelineById.get(String(c?.id || ''));
      const quietTrade = !!c?.sceneTrade || c?.inventoryTransaction?.trade === true || c?.sceneInventoryTransfer?.presentation === 'compact';
      const timeMarkup = !quietTrade && typeof renderSceneCommentTime === 'function' ? renderSceneCommentTime(timeEntry) : '';
      const insertControl = quietTrade ? '' : renderCommentInsertControl(c, absoluteIndex, sortedComments);
      const html = `${unreadDivider}${timeMarkup}${renderCommentBubble(c, absoluteIndex)}${insertControl}`;
      return { key, html };
    });
    patchCommentScroll(scroll, paginationTop, units, paginationBottom);
  }
  globalThis.AleriaCommentCombatMiniProfile?.refreshStatusStrips?.(scroll, sortedHistory);
  syncCommentJumpTools(scroll, sortedComments);
  globalThis.AleriaCombatEncounter?.renderActivePanel?.(scroll, threadId, sortedHistory);
  if (typeof refreshSessionStatusFromComments === 'function') {
    refreshSessionStatusFromComments(threadId, sortedComments);
  }
  applyCommentToolsVisibility();
  observeCommentEntriesForAnimation(scroll);
  if (typeof scheduleSceneReadStateUpdate === 'function' && pageInfo.currentPage === pageInfo.pageCount) {
    scheduleSceneReadStateUpdate(threadId, sortedComments);
  }
}

// Keyed reconciliation: only comments whose rendered HTML actually changed get their
// DOM touched. Untouched comments keep their live animations, loaded images and any
// in-progress interaction instead of being torn down and rebuilt on every snapshot.
function patchCommentScroll(scroll, paginationTopHtml, units, paginationBottomHtml) {
  let topEl = scroll.querySelector(':scope > [data-comment-pagination="top"]');
  let bottomEl = scroll.querySelector(':scope > [data-comment-pagination="bottom"]');
  if (!topEl || !bottomEl) {
    scroll.innerHTML = '';
    topEl = document.createElement('div');
    topEl.dataset.commentPagination = 'top';
    bottomEl = document.createElement('div');
    bottomEl.dataset.commentPagination = 'bottom';
    scroll.appendChild(topEl);
    scroll.appendChild(bottomEl);
  }
  if (topEl.__commentHtml !== paginationTopHtml) {
    topEl.innerHTML = paginationTopHtml;
    topEl.__commentHtml = paginationTopHtml;
  }
  if (bottomEl.__commentHtml !== paginationBottomHtml) {
    bottomEl.innerHTML = paginationBottomHtml;
    bottomEl.__commentHtml = paginationBottomHtml;
  }

  const existingUnits = Array.from(scroll.querySelectorAll(':scope > .comment-unit'));
  const existingByKey = new Map(existingUnits.map(el => [el.dataset.commentKey, el]));
  const seen = new Set();
  // `cursor` is the node the next correctly-placed unit must precede. As long as units
  // already sit in the right order we only ever advance the cursor — no DOM writes at all.
  let cursor = topEl.nextSibling;

  units.forEach(({ key, html }) => {
    seen.add(key);
    let el = existingByKey.get(key);
    if (el) {
      if (el.__commentHtml !== html) {
        el.innerHTML = html;
        el.__commentHtml = html;
      }
    } else {
      el = document.createElement('div');
      el.className = 'comment-unit';
      el.dataset.commentKey = key;
      el.innerHTML = html;
      el.__commentHtml = html;
    }
    if (el === cursor) {
      cursor = cursor.nextSibling;
    } else {
      scroll.insertBefore(el, cursor);
    }
  });

  existingUnits.forEach(el => {
    if (!seen.has(el.dataset.commentKey)) el.remove();
  });
}

// Off-screen comments have their CSS animations paused (see .comment-in-view in
// comments.css) so long threads don't keep dozens of invisible bubbles animating.
function observeCommentEntriesForAnimation(scroll) {
  if (typeof IntersectionObserver === 'undefined') return;
  detachCommentAnimObserver(scroll);
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('comment-in-view', entry.isIntersecting);
    });
  }, { rootMargin: '200px 0px', threshold: 0 });
  scroll.querySelectorAll('.comment-entry').forEach(el => observer.observe(el));
  scroll._commentAnimObserver = observer;
}

function detachCommentAnimObserver(scroll) {
  if (scroll._commentAnimObserver) {
    scroll._commentAnimObserver.disconnect();
    scroll._commentAnimObserver = null;
  }
}

function renderCommentInsertControl(comment, idx, comments) {
  const id = String(comment?.id || '');
  if (!id || (comment?.serverValidatedMechanics && comment.combatPhase)) return '';
  const label = idx < comments.length - 1 ? 'Hier nachträglich antworten' : 'Danach antworten';
  const safeId = escapeHtml(id);
  const currentThreadKind = typeof parseCommentThreadLocation === 'function'
    ? parseCommentThreadLocation(getCurrentCommentThreadId()).kind
    : '';
  const moduleInsertButton = currentThreadKind === 'session'
    ? `<button type="button" data-action="open-module-insert-form-after" data-comment-id="${safeId}">Modul danach</button>`
    : '';
  const sceneTimeInsertButton = currentThreadKind === 'session'
    ? `<button type="button" data-action="open-scene-time-insert-after" data-comment-id="${safeId}" title="Alle folgenden Beitraege bis zum naechsten Tag-Marker zu einem benannten Tag zusammenfassen">Tag danach benennen</button>`
    : '';
  const bundle = window.AleriaCommentPageBundles?.getBundle(getCurrentCommentThreadId(), id);
  const bundleButton = currentThreadKind === 'session'
    ? `<button type="button" data-comment-page-action="before" data-comment-thread-id="${escapeHtml(getCurrentCommentThreadId())}" data-comment-id="${safeId}">${bundle ? 'Gebündelte Seite bearbeiten' : 'Kommentare davor bündeln'}</button>`
    : '';
  return `
    <div class="comment-insert-control">
      <button type="button" data-action="open-comment-form-after" data-comment-id="${safeId}">${label}</button>
      <button type="button" data-action="open-showcase-form-after" data-comment-id="${safeId}">Objekt danach</button>
      ${moduleInsertButton}
      <button type="button" data-action="open-attachment-form-after" data-comment-id="${safeId}">Anhang danach</button>
      ${sceneTimeInsertButton}
      ${bundleButton}
    </div>`;
}

// Comment form logic lives in modules/comments/comments-form.js.

function findCachedCommentById(commentId) {
  const target = String(commentId || '');
  if (!target) return null;
  for (const comments of Object.values(_commentCache)) {
    const found = (comments || []).find(comment => String(comment?.id || '') === target);
    if (found) return found;
  }
  return null;
}

// Showcase form and profile logic lives in modules/comments/comments-showcase.js.

// Attachment form logic lives in modules/comments/comments-attachments.js.


// Comment markup and formatting helpers live in modules/comments/comments-markup.js.

// Comment edit logic lives in modules/comments/comments-edit.js.

// Comment delete logic lives in modules/comments/comments-delete.js.
