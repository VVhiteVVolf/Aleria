function sanitizeNoticeBoardEmbedId(value) {
  const id = typeof value === 'string' ? value.trim() : '';
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && id.length <= 160 ? id : '';
}

function createDefaultNoticeBoardEmbedPage() {
  return { noticeBoardEmbedPage: true, pageTitle: 'Anzeigetafel', noticeBoardId: '', enableComments: false };
}

function buildNoticeBoardEmbedEditorField(page, inline = false) {
  const binding = inline ? ' data-inline-action="sync-page-field" data-page-field="noticeBoardId"' : '';
  return `<label class="${inline ? 'inline-edit-field' : 'module-editor-field wide'}">
    <span>${inline ? 'Tafelkennung' : 'Tafelkennung aus dem Anzeigetafelregister'}</span>
    <input type="text" class="${inline ? 'inline-edit-input' : 'me-notice-board-id'}"${binding} maxlength="160"
      value="${escapeHtml(sanitizeNoticeBoardEmbedId(page.noticeBoardId))}" spellcheck="false">
  </label>`;
}

function buildNoticeBoardEmbedModuleEditorFields(page) {
  return `<div class="module-page-type-block${page.noticeBoardEmbedPage ? ' visible' : ''}" data-page-type="notice-board-embed">
    ${buildNoticeBoardEmbedEditorField(page)}
  </div>`;
}

function collectNoticeBoardEmbedModuleEditorPage(card, page) {
  return {
    ...page,
    noticeBoardEmbedPage: true,
    noticeBoardId: sanitizeNoticeBoardEmbedId(getTrimmedFormValue(card, '.me-notice-board-id'))
  };
}

function buildNoticeBoardEmbedPage(page, entry, pageIndex, total) {
  const id = sanitizeNoticeBoardEmbedId(page.noticeBoardId);
  const title = escapeHtml(page.pageTitle || 'Anzeigetafel');
  const href = id ? `/Anzeigetafeln/tafel.html?tafel=${encodeURIComponent(id)}` : '';
  return `${buildNav(page, pageIndex, total)}
    <article class="notice-board-embed-page">
      <header class="notice-board-embed-header">
        <h2>${title}</h2>
        ${href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">In eigener Ansicht öffnen</a>` : ''}
      </header>
      ${href ? `<iframe class="notice-board-embed-frame" src="${href}" title="${title}" loading="eager"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="same-origin"></iframe>` : '<p role="status">Für diese Seite ist noch keine Tafel ausgewählt.</p>'}
    </article>`;
}
