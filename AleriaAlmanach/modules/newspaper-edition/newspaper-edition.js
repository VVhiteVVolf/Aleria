function sanitizeArchiveNewspaperData(value) {
  const ids = Array.isArray(value?.publicationIds) ? value.publicationIds : [];
  const publicationIds = ids.filter(id => typeof id === 'string').map(id => id.trim().toLowerCase())
    .filter(id => id.length <= 96 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id));
  return { publicationIds: [...new Set(publicationIds)].slice(0, 40) };
}

function createDefaultArchiveNewspaperPage() {
  return { newspaperPage: true, pageTitle: 'Zeitung und Ausgaben', newspaper: { publicationIds: [] }, enableComments: false };
}

function parseArchiveNewspaperIds(value) {
  return sanitizeArchiveNewspaperData({ publicationIds: String(value || '').split(/[\s,]+/) });
}

function buildArchiveNewspaperEditorField(page, inline = false) {
  const binding = inline ? ' data-inline-action="sync-page-field" data-page-field="newspaper"' : '';
  const ids = sanitizeArchiveNewspaperData(page.newspaper).publicationIds;
  return `<label class="${inline ? 'inline-edit-field' : 'module-editor-field wide'}">
    <span>Zeitungskennungen in Anzeigereihenfolge</span>
    <textarea class="${inline ? 'inline-edit-textarea' : 'me-archive-newspaper-ids'}"${binding} rows="4" spellcheck="false"
      placeholder="z. B. schwarzbote-gwynthor">${escapeHtml(ids.join('\n'))}</textarea>
  </label>`;
}

function buildArchiveNewspaperModuleEditorFields(page) {
  return `<div class="module-page-type-block${page.newspaperPage ? ' visible' : ''}" data-page-type="newspaper">
    ${buildArchiveNewspaperEditorField(page)}
  </div>`;
}

function collectArchiveNewspaperModuleEditorPage(card, page) {
  return { ...page, newspaperPage: true, enableComments: false,
    newspaper: parseArchiveNewspaperIds(getTrimmedFormValue(card, '.me-archive-newspaper-ids')) };
}

function buildArchiveNewspaperPage(page, entry, pageIndex, total) {
  return `${buildNav(page, pageIndex, total)}
    <section class="archive-newspaper-page" data-archive-newspaper-page>
      <p class="archive-newspaper-status" role="status">Die Ausgaben werden geladen …</p>
    </section>`;
}

const AleriaArchiveNewspaper = (() => {
  const mounted = new WeakSet();
  let catalogRequest;

  function loadCatalog() {
    if (typeof ARCHIVE_NEWSPAPER_DATA !== 'undefined') return Promise.resolve(ARCHIVE_NEWSPAPER_DATA);
    if (catalogRequest) return catalogRequest;
    catalogRequest = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './modules/newspaper-edition/newspaper-catalog.generated.js?v=20261202-newspaper-v2';
      script.addEventListener('load', () => {
        if (typeof ARCHIVE_NEWSPAPER_DATA !== 'undefined') resolve(ARCHIVE_NEWSPAPER_DATA);
        else reject(new Error('Der Zeitungsbestand ist leer.'));
      }, { once: true });
      script.addEventListener('error', () => reject(new Error('Der Zeitungsbestand konnte nicht geladen werden.')), { once: true });
      document.head.append(script);
    }).catch(error => { catalogRequest = undefined; throw error; });
    return catalogRequest;
  }

  function buildOption(value, label) {
    return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
  }

  function buildPicker(publications) {
    const sameName = publications.every(([, publication]) => publication.name === publications[0][1].name);
    const options = publications.map(([id, publication]) => buildOption(id,
      sameName ? publication.edition : `${publication.name} · ${publication.edition}`));
    return `<div class="archive-newspaper-toolbar">
      <label><span>Ortsausgabe</span><select data-newspaper-publication>${options.join('')}</select></label>
      <label data-newspaper-issue-picker hidden><span>Datum</span><select data-newspaper-issue></select></label>
    </div><div class="archive-newspaper-sheet" data-newspaper-sheet></div>`;
  }

  function buildHeadline(paper, issue) {
    const emblem = sanitizeImageSrc(issue.logo);
    const editionStatus = issue.articles.length ? issue.date : 'In Vorbereitung';
    return `<header class="archive-newspaper-masthead">
      ${emblem ? `<img src="${emblem}" alt="" decoding="async">` : ''}
      <div>
        <p class="archive-newspaper-issue-label">${escapeHtml(paper.edition)} · ${escapeHtml(editionStatus)}</p>
        <h2>${escapeHtml(paper.name)}</h2>
        ${issue.subtitle ? `<p>${escapeHtml(issue.subtitle)}</p>` : ''}
      </div>
    </header>`;
  }

  function buildArticleCard(article, index) {
    const meta = [article.type, article.author].filter(Boolean).join(' · ');
    return `<details class="archive-newspaper-article" data-newspaper-article="${index}">
      <summary>
        ${meta ? `<span class="archive-newspaper-article-meta">${escapeHtml(meta)}</span>` : ''}
        <span class="archive-newspaper-article-title">${escapeHtml(article.title)}</span>
        ${article.teaser ? `<span class="archive-newspaper-article-teaser">${escapeHtml(article.teaser)}</span>` : ''}
      </summary>
      <div class="archive-newspaper-article-body" data-newspaper-article-body></div>
      <a class="archive-newspaper-article-link" href="${sanitizeHref(article.href)}" target="_blank" rel="noopener">Artikel in eigener Ansicht öffnen</a>
    </details>`;
  }

  function buildIssueSheet(paper, issue) {
    const articleList = issue.articles.length ? `<div class="archive-newspaper-articles">${issue.articles.map(buildArticleCard).join('')}</div>`
      : '<p class="archive-newspaper-status">Für diese Ortsausgabe sind noch keine Artikel veröffentlicht.</p>';
    const source = issue.articles.length ? `<footer class="archive-newspaper-footer"><a href="${sanitizeHref(issue.href)}" target="_blank" rel="noopener">Ganze Ausgabe in eigener Ansicht öffnen</a></footer>` : '';
    return `${buildHeadline(paper, issue)}
      ${issue.summary ? `<p class="archive-newspaper-summary">${escapeHtml(issue.summary)}</p>` : ''}
      ${articleList}
      ${source}`;
  }

  function mountPicker(host, entries) {
    host.innerHTML = buildPicker(entries);
    const publications = new Map(entries);
    const paperPicker = host.querySelector('[data-newspaper-publication]');
    const issuePicker = host.querySelector('[data-newspaper-issue]');
    const sheet = host.querySelector('[data-newspaper-sheet]');
    const getPaper = () => publications.get(paperPicker.value);
    const getIssue = paper => paper.issues.find(issue => issue.id === issuePicker.value) || paper.issues[0];

    function renderSelectedIssue() {
      const paper = getPaper();
      const issue = getIssue(paper);
      sheet.innerHTML = buildIssueSheet(paper, issue);
    }

    function selectPaper() {
      const paper = getPaper();
      issuePicker.innerHTML = paper.issues.map(issue => buildOption(issue.id, issue.date)).join('');
      issuePicker.closest('[data-newspaper-issue-picker]').hidden = paper.issues.length < 2;
      renderSelectedIssue();
    }

    host.addEventListener('change', event => {
      if (event.target === paperPicker) selectPaper();
      if (event.target === issuePicker) renderSelectedIssue();
    });
    // The native details element fires a non-bubbling toggle event.
    sheet.addEventListener('toggle', event => {
      const details = event.target;
      if (!details.open || !details.matches('[data-newspaper-article]')) return;
      const body = details.querySelector('[data-newspaper-article-body]');
      if (body.hasChildNodes()) return;
      const article = getIssue(getPaper()).articles[Number(details.dataset.newspaperArticle)];
      if (!article) return;
      // Canonical article headings become subheadings inside an article card.
      const bodyMarkup = article.body.replace(/\r?\n/g, ' ').replace(/(<\/?)[hH][23](?=[\s>])/g, '$1h4');
      body.innerHTML = sanitizeContentHtml(bodyMarkup);
    }, true);
    selectPaper();
  }

  async function mount({ root, page }) {
    const host = root?.querySelector('[data-archive-newspaper-page]');
    if (!host || mounted.has(host)) return;
    mounted.add(host);
    const status = host.querySelector('[role="status"]');
    const { publicationIds } = sanitizeArchiveNewspaperData(page.newspaper);
    if (!publicationIds.length) {
      status.textContent = 'Für diese Seite ist noch keine Zeitung ausgewählt.';
      return;
    }
    try {
      const catalog = await loadCatalog();
      if (!host.isConnected || !root.contains(host)) return;
      const entries = publicationIds.filter(id => Object.hasOwn(catalog, id) && catalog[id].issues.length)
        .map(id => [id, catalog[id]]);
      if (entries.length) mountPicker(host, entries);
      else status.textContent = 'Die ausgewählten Zeitungen sind im Archiv nicht verzeichnet.';
    } catch (error) {
      status.textContent = error.message || 'Die Ausgaben konnten nicht geladen werden.';
    }
  }

  return Object.freeze({ mount });
})();
