// Modal state and page navigation controller.
let currentEntry = null;
let currentPage = 0;
let _autoScrollCommentsOnNextRender = false;
let _modalRenderToken = 0;

function openModal(entry, options = {}) {
  preloadEntryImages(entry, 3);
  currentEntry = entry;
  const pages = getPages(getRenderableEntry(entry));
  const requestedPage = Math.trunc(Number(options.pageIndex) || 0);
  currentPage = Math.max(0, Math.min(requestedPage, Math.max(0, pages.length - 1)));
  _autoScrollCommentsOnNextRender = true;
  renderPage(currentPage, 0);
  document.body.style.overflow = 'hidden';
  activateDialog('modal-overlay', { initialFocus: '.modal-close' });
  globalThis.dispatchEvent?.(new CustomEvent('almanach:reader-changed', { detail: { name: 'book', open: true } }));
}

function consumeCommentAutoScrollRequest(thread) {
  if (!_autoScrollCommentsOnNextRender) return;
  _autoScrollCommentsOnNextRender = false;
  if (!thread?.threadId) return;
  if (typeof requestCommentAutoScroll === 'function') {
    requestCommentAutoScroll(thread.threadId);
  }
}

function getPages(entry) {
  const base = entry.multipage ? entry.pages : [{
    image: entry.image, pageTitle: '',
    description: entry.description, stats: entry.stats,
    commentator: entry.commentator, commentatorMood: entry.commentatorMood,
    commentText: entry.commentText, quote: entry.quote, quoteBy: entry.quoteBy,
  }];
  // The former automatic entry-comments appendix is retired. Keep existing
  // scene pages and their thread keys at their original positions.
  return (Array.isArray(base) ? base : []).filter(page => page && !page._commentsPage);
}

function syncCurlForRenderedPage(entry) {
  if (entry && entry._useCurl) {
    setTimeout(() => { initCurlCanvas(); showCurlCorners(true); sizeCurlCanvas(); }, 40);
    return;
  }
  showCurlCorners(false);
  clearCurlCanvas();
}

function afterModalPageRender(entry, page, pageIndex, scope) {
  applyModalTheme(entry);
  syncSessionFocusShell(isSessionFocusModeEnabled());
  applyCommentReaderSettings();
  hydrateModuleRichEditors(scope);
  globalThis.AleriaFamily?.workbench?.mount?.({ root: scope });
  initResizer();
  initInlineModuleSplitter(scope);
  initModalNavigation(scope);
  resetScroll();
  const thread = getInlineCommentThreadForPage(page, entry, pageIndex);
  consumeCommentAutoScrollRequest(thread);
  if (thread) {
    if (typeof loadSceneActorData === 'function') loadSceneActorData().catch(error => {
      if (typeof showAppStatus === 'function') showAppStatus(error?.message || 'Szenenfiguren konnten nicht geladen werden.', 'error');
    });
    loadCommentsIntoPage(thread.threadId);
  }
  else if (typeof stopCommentLiveUpdates === 'function') stopCommentLiveUpdates();
  syncCurlForRenderedPage(entry);
  if (typeof mountRegisteredModuleTemplatePage === 'function') {
    mountRegisteredModuleTemplatePage(page, entry, pageIndex, scope);
  }
}

function renderPage(idx, dir) {
  const renderToken = ++_modalRenderToken;
  const entry = getRenderableEntry(currentEntry);
  const pages = getPages(entry);
  const page = pages[idx];
  if (typeof recordAlmanachDashboardVisit === 'function') {
    recordAlmanachDashboardVisit(entry, idx);
  }
  const body = document.getElementById('modal-body');
  const html = buildPage(page, entry, idx, pages.length);
  const inlineViewportState = dir === 0 && typeof captureInlineModuleViewportState === 'function'
    ? captureInlineModuleViewportState()
    : null;

  if (dir === 0) {
    if (typeof unmountRegisteredModuleTemplatePages === 'function') unmountRegisteredModuleTemplatePages(body);
    globalThis.AleriaFamily?.workbench?.unmount?.({ root: body });
    body.innerHTML = `<div class="flip-scene"><div class="flip-page">${html}</div></div>`;
    afterModalPageRender(entry, page, idx, body);
    if (typeof restoreInlineModuleViewportState === 'function') restoreInlineModuleViewportState(inlineViewportState);
    return;
  }

  const scene = body.querySelector('.flip-scene');
  const oldPage = scene ? scene.querySelector('.flip-page') : null;

  if (!oldPage) {
    if (typeof unmountRegisteredModuleTemplatePages === 'function') unmountRegisteredModuleTemplatePages(body);
    globalThis.AleriaFamily?.workbench?.unmount?.({ root: body });
    body.innerHTML = `<div class="flip-scene"><div class="flip-page">${html}</div></div>`;
    afterModalPageRender(entry, page, idx, body);
    if (typeof restoreInlineModuleViewportState === 'function') restoreInlineModuleViewportState(inlineViewportState);
    return;
  }

  const outClass = dir > 0 ? 'flip-out-left' : 'flip-out-right';
  const inClass = dir > 0 ? 'flip-in-right' : 'flip-in-left';

  oldPage.classList.add(outClass);

  setTimeout(() => {
    if (renderToken !== _modalRenderToken) return;
    if (typeof unmountRegisteredModuleTemplatePages === 'function') unmountRegisteredModuleTemplatePages(scene);
    globalThis.AleriaFamily?.workbench?.unmount?.({ root: scene });
    scene.innerHTML = `<div class="flip-page ${inClass}">${html}</div>`;
    afterModalPageRender(entry, page, idx, scene);
  }, 200);
}

function flipPage(dir) {
  jumpToPage(currentPage + dir);
}

function jumpToPage(targetPage) {
  if (!currentEntry || targetPage === currentPage) return;
  const total = getPages(getRenderableEntry(currentEntry)).length;
  if (targetPage < 0 || targetPage >= total) return;
  const dir = targetPage > currentPage ? 1 : -1;
  currentPage = targetPage;
  renderPage(currentPage, dir);
  globalThis.dispatchEvent?.(new CustomEvent('almanach:reader-changed', { detail: { name: 'book', open: true } }));
}

function closeModal() {
  if (!confirmDiscardInlineModuleEditChanges('schließen')) return;
  if (typeof cancelCurlInteraction === 'function') cancelCurlInteraction();
  const body = document.getElementById('modal-body');
  if (body && typeof unmountRegisteredModuleTemplatePages === 'function') unmountRegisteredModuleTemplatePages(body);
  if (body) globalThis.AleriaFamily?.workbench?.unmount?.({ root: body });
  deactivateDialog('modal-overlay');
  document.body.style.overflow = '';
  syncSessionFocusShell(false);
  if (typeof stopCommentLiveUpdates === 'function') stopCommentLiveUpdates();
  const wasInlineEditing = !!_inlineModuleEdit?.active;
  _inlineModuleEdit = null;
  if (wasInlineEditing) window.dispatchEvent(new CustomEvent('almanach:inline-module-edit-ended'));
  currentEntry = null;
  currentPage = 0;
  globalThis.dispatchEvent?.(new CustomEvent('almanach:reader-changed', { detail: { name: 'book', open: false } }));
}
