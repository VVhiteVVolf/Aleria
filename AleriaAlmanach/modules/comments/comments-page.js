// Comment page and embedded comment shell builders.
const COMMENT_ACTION_ICONS = Object.freeze({
  comment: './public/assets/archive-handbook/werkzeuge/quill-v1.webp',
  object: './public/assets/archive-handbook/werkzeuge/bag-v1.webp',
  module: './public/assets/archive-handbook/werkzeuge/book-v1.webp',
  attachment: './public/assets/archive-handbook/werkzeuge/bildtafel-v1.svg',
  transition: './public/assets/archive-handbook/werkzeuge/path-v1.svg',
  time: './public/assets/archive-handbook/werkzeuge/clock-v1.webp',
  rest: './public/assets/archive-handbook/werkzeuge/leaf-v1.webp',
  encounter: './public/assets/archive-handbook/werkzeuge/szenenkampf-v1.svg',
  poll: './public/assets/archive-handbook/werkzeuge/check-v1.svg',
  herausforderung: './public/assets/archive-handbook/werkzeuge/forderung-v1.svg',
  phase: './public/assets/archive-handbook/werkzeuge/spielphase-v1.svg',
  fazit: './public/assets/archive-handbook/werkzeuge/scroll-v1.webp'
});

function buildCommentActionIcon(iconKey) {
  const src = COMMENT_ACTION_ICONS[iconKey] || '';
  return `<img class="comments-action-icon" src="${sanitizeImageSrc(src)}" alt="" decoding="async">`;
}

function buildCommentActionBar(hintText, options = {}) {
  const sceneTimeButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-time-event-btn" type="button" data-scene-time-action="open-event-dialog" title="Zeitsprung anlegen" aria-label="Zeitsprung anlegen">${buildCommentActionIcon('time')}</button>`
    : '';
  const sceneRestButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-rest-event-btn" type="button" data-scene-rest-action="open" title="Rast oder stille Regeneration" aria-label="Rast oder stille Regeneration">${buildCommentActionIcon('rest')}</button>`
    : '';
  const combatEncounterButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-combat-encounter-btn" type="button" data-combat-encounter-action="open" title="Kampfliste verwalten" aria-label="Kampfliste verwalten">${buildCommentActionIcon('encounter')}</button>`
    : '';
  const sceneTransitionButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-transition-event-btn" type="button" data-scene-transition-action="open-dialog" title="Szenenwechsel anlegen" aria-label="Szenenwechsel anlegen">${buildCommentActionIcon('transition')}</button>`
    : '';
  const scenePollButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-poll-event-btn" type="button" data-scene-poll-action="open-dialog" title="Abstimmung anlegen" aria-label="Abstimmung anlegen">${buildCommentActionIcon('poll')}</button>`
    : '';
  const herausforderungButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-herausforderung-btn" type="button" data-herausforderung-action="open" title="Herausforderung, Rätsel, Gefahr oder Erzählelement gestalten" aria-label="Herausforderung gestalten">${buildCommentActionIcon('herausforderung')}</button>`
    : '';
  const phaseCounterButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn" type="button" data-combat-phase-action="open" aria-haspopup="dialog" title="Phasenzähler" aria-label="Phasenzähler">${buildCommentActionIcon('phase')}</button>`
    : '';
  const moduleInsertButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-module-insert-add-btn" type="button" data-action="open-module-insert-form" title="Modul einfuegen" aria-label="Modul einfuegen">${buildCommentActionIcon('module')}</button>`
    : '';
  const fazitButton = options.allowSceneTime
    ? `<button class="comments-add-btn comments-action-icon-btn comments-fazit-btn" type="button" data-action="open-fazit-form" title="Fazit eintragen" aria-label="Fazit eintragen">${buildCommentActionIcon('fazit')}</button>`
    : '';
  return `
    <div class="comments-form-bar">
      <button class="comments-add-btn comments-action-icon-btn" type="button" data-action="open-comment-form" title="Kommentieren" aria-label="Kommentieren">${buildCommentActionIcon('comment')}</button>
      ${sceneTimeButton}
      ${sceneRestButton}
      ${combatEncounterButton}
      ${sceneTransitionButton}
      ${scenePollButton}
      ${herausforderungButton}
      ${phaseCounterButton}
      <button class="comments-add-btn comments-action-icon-btn comments-showcase-add-btn" type="button" data-action="open-showcase-form" title="Objekt vorstellen" aria-label="Objekt vorstellen">${buildCommentActionIcon('object')}</button>
      ${moduleInsertButton}
      <button class="comments-add-btn comments-action-icon-btn comments-attachment-add-btn" type="button" data-action="open-attachment-form" title="Anhang präsentieren" aria-label="Anhang präsentieren">${buildCommentActionIcon('attachment')}</button>
      ${fazitButton}
      <span class="comments-form-hint">${escapeHtml(hintText || '')}</span>
    </div>`;
}

function buildCommentsPage(entry, pageIndex, total) {
  const nav = buildNav({ pageTitle: '\u2726 \u2014 Stimmen der Leser' }, pageIndex, total);
  return `
    ${nav}
    <div class="comments-page" style="flex-direction:row;">
      <div style="
        width:220px; min-width:180px; flex-shrink:0;
        background: linear-gradient(to bottom, rgba(120,80,20,0.25), rgba(120,80,20,0.1));
        border-right: 1px solid rgba(212,180,100,0.2);
        overflow: hidden; position: relative;
      ">
        <img src="https://i.imgur.com/1ytTJap.jpeg" alt="" loading="lazy" decoding="async" style="
          width:100%; height:100%; object-fit:cover; object-position:center top;
          opacity:0.75; display:block;
        ">
        <div style="
          position:absolute; bottom:0; left:0; right:0;
          background: linear-gradient(to top, rgba(100,65,15,0.5) 0%, transparent 100%);
          height: 80px;
        "></div>
      </div>
      <div style="flex:1; display:flex; flex-direction:column; min-height:0; overflow:hidden;">
        ${buildCommentViewControls()}
        <div class="comments-scroll" id="comments-scroll">
          <div class="comment-empty" id="comments-loading">Lade Kommentare\u2026</div>
        </div>
        ${buildCommentQuickTools(entry.id)}
        ${buildCommentTurnBar(entry.id)}
        ${buildCommentActionBar('Hinterlasse eine Stimme aus Charakterperspektive')}
      </div>
    </div>`;
}

function buildSessionArtColumn(page, entry) {
  // Keep site-root paths usable in a locally mounted Almanach.
  const mounted = globalThis.location?.pathname?.includes('/AleriaAlmanach/');
  const localPath = path => mounted ? path.replace(/^\/AleriaAlmanach\//, './') : path;
  const src = sanitizeImageSrc(localPath(String(page.image || '').trim()));
  if (!src) return '';

  const width = page.imageWidth != null && page.imageWidth !== ''
    ? `${Math.max(20, Math.min(70, Number(page.imageWidth) || 38))}%`
    : 'clamp(380px, 36vw, 560px)';
  const overlay = `<div class="session-art-overlay"></div>
    <div class="session-art-stamp">${escapeHtml(entry.stamp)}</div>`;
  const tabs = page.imageTabs?.length ? getModulePortraitTabs(page) : [];
  let artwork;
  if (tabs.length > 1) {
    const panes = tabs.map((tab, index) =>
      buildModulePortraitPaneImage(page, { ...tab, image: localPath(tab.image) }, index));
    artwork = `<div class="module-portrait-tabs session-art-gallery" data-portrait-tabs>
      <div class="session-art-view">${panes.join('')}${overlay}</div>
      ${buildModulePortraitTabBar(tabs)}
    </div>`;
  } else {
    const settings = page.imageFit || page.imagePosition
      ? buildModuleImageElementAttrs(page, 'cover', 'center center') : '';
    artwork = `<img src="${src}" alt="${escapeHtml(entry.title)}" loading="eager" decoding="async" fetchpriority="high"${settings}>
      ${overlay}`;
  }
  return `
    <div class="session-art-col" id="modal-img-col-el" style="width:${width};">
      ${artwork}
    </div>
    <div class="modal-resizer" id="modal-resizer"></div>`;
}

function buildSessionPage(page, entry, pageIndex, total) {
  const nav = buildNav(page, pageIndex, total);
  const focusMode = isSessionFocusModeEnabled();
  const intro = page.sessionIntro
    ? `<details class="session-intro">
        <summary class="session-intro-toggle">
          <span class="session-intro-label-open">Einleitung einklappen</span>
          <span class="session-intro-label-closed">Einleitung anzeigen</span>
        </summary>
        <div class="session-stage-copy">${sanitizeContentHtml(page.sessionIntro)}</div>
      </details>`
    : '';
  const threadId = getSessionThreadId(entry.id, getPageCommentThreadKey(page, pageIndex));
  const bubblePreference = window.AleriaCommentBubbles;
  return `
    ${nav}
    <div class="session-page${focusMode ? ' session-focus-mode' : ''}" data-animated-bubbles="${bubblePreference?.isEnabled() === true}">
      <div class="session-map-access" data-session-map></div>
      ${buildSessionArtColumn(page, entry)}
      <div class="session-content">
        <div class="session-panel-switches" role="group" aria-label="Szenenleisten">
          <button type="button" data-action="toggle-session-panel" aria-expanded="false" aria-controls="session-stage">Szene &amp; Zeit</button>
          <button type="button" data-action="toggle-session-panel" aria-expanded="false" aria-controls="session-tools">Beiträge &amp; Werkzeuge</button>
        </div>
        <div class="session-stage-bar" id="session-stage">
          <div class="session-stage-head">
            <div class="session-stage-heading">
              <div class="session-stage-kicker">Interaktive Szene</div>
              <div class="session-stage-title">${escapeHtml(page.pageTitle || 'Anhörung')}</div>
            </div>
            <div class="session-stage-actions">
              ${buildSceneClockControl(threadId, page)}
              ${buildSceneInventoryControl(threadId)}
              ${buildSceneDiceControl(threadId)}
              ${bubblePreference?.renderControl() || ''}
              ${buildSessionStatusControl(page, entry, threadId)}
            <button
              class="session-focus-toggle"
              type="button"
              data-action="toggle-session-focus-mode"
              title="${focusMode ? 'Lesemodus verlassen' : 'Lesebereich maximieren'}"
              aria-label="${focusMode ? 'Lesemodus verlassen' : 'Lesebereich maximieren'}"
              aria-pressed="${focusMode ? 'true' : 'false'}">${focusMode ? '↙' : '⛶'}</button>
            </div>
          </div>
          ${buildCommentViewControls()}
          <div class="scene-element-stage-access">
            ${intro}
            <div data-scene-elements-dock></div>
          </div>
        </div>
        <div
          class="comments-scroll"
          id="comments-scroll"
          data-empty-title="${escapeHtml(page.sessionEmptyTitle || 'Die Sitzung wartet')}"
          data-empty-text="${escapeHtml(page.sessionEmptyText || 'Noch ist kein Beitrag eingetragen.')}">
          <div class="comment-empty" id="comments-loading">Lade Sitzung…</div>
        </div>
        <div class="session-footer" id="session-tools" role="region" aria-label="Szenenwerkzeuge" tabindex="0">
          ${buildCommentQuickTools(threadId)}
          ${buildCommentTurnBar(threadId)}
          ${buildCommentActionBar(page.sessionHint || 'Lass die Anhörung als Szene weiterlaufen.', { allowSceneTime: true })}
        </div>
      </div>
    </div>`;
}

function buildEmbeddedCommentsSection(thread, hintText = '') {
  if (!thread) return '';
  const safeTitle = escapeHtml(thread.emptyTitle || 'Noch keine Stimmen');
  const safeText = escapeHtml(thread.emptyText || 'Sei der Erste.');
  const safeHint = escapeHtml(hintText || thread.inlineHint || 'Beiträge hier beziehen sich auf diese Seite.');
  const kicker = thread.kind === 'entry-comments' ? 'Kommentare' : 'Seitenkommentare';
  const formHint = thread.kind === 'entry-comments'
    ? 'Mit dem vorhandenen Kommentiermodus direkt unter diesem Modul kommentieren'
    : 'Mit ausgewählten Figuren direkt zu dieser Seite kommentieren';
  return `
    <div class="module-embedded-comments">
      <div class="module-embedded-comments-head">
        <div class="module-embedded-comments-kicker">${kicker}</div>
        <div class="module-embedded-comments-hint">${safeHint}</div>
      </div>
      ${buildCommentViewControls()}
      <div
        class="comments-scroll"
        id="comments-scroll"
        data-empty-title="${safeTitle}"
        data-empty-text="${safeText}">
        <div class="comment-empty" id="comments-loading">Lade Kommentare…</div>
      </div>
      ${buildCommentQuickTools(thread.threadId)}
      ${buildCommentTurnBar(thread.threadId)}
      ${buildCommentActionBar(formHint)}
    </div>`;
}

function buildOrganicCommentsContinuation(thread, hintText = '') {
  if (!thread) return '';
  const safeTitle = escapeHtml(thread.emptyTitle || 'Noch keine Stimmen');
  const safeText = escapeHtml(thread.emptyText || 'Sei der Erste.');
  const formHint = hintText || 'Direkt an den bestehenden Kommentar anknüpfen';
  return `
    <div class="module-organic-comments">
      ${buildCommentViewControls()}
      <div
        class="comments-scroll"
        id="comments-scroll"
        data-empty-title="${safeTitle}"
        data-empty-text="${safeText}">
        <div class="comment-empty" id="comments-loading">Lade Kommentare…</div>
      </div>
      ${buildCommentQuickTools(thread.threadId)}
      ${buildCommentTurnBar(thread.threadId)}
      ${buildCommentActionBar(formHint)}
    </div>`;
}
