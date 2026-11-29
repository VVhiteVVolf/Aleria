function buildFamilyDirectoryCard(item, type) {
  const family = type === 'family';
  const name = escapeHtml(item.name);
  const copy = escapeHtml(family ? item.description : item.role);
  const source = sanitizeImageSrc(item.image);
  const href = sanitizeHref(item.href);
  const visual = source
    ? `<img class="family-directory-${type}-image" src="${source}" alt="" width="112" height="112" loading="lazy" decoding="async">`
    : `<span class="family-directory-${type}-image family-directory-initial" aria-hidden="true">${escapeHtml(Array.from(item.name)[0])}</span>`;
  const contents = `${visual}<div class="family-directory-card-copy"><h4>${name}</h4>${copy ? `<p>${copy}</p>` : ''}</div>`;
  const className = `family-directory-${type}`;
  return href
    ? `<li><a class="${className}" href="${href}">${contents}</a></li>`
    : `<li><div class="${className}">${contents}</div></li>`;
}

function buildFamilyDirectoryPage(page, entry, pageIndex, total) {
  const data = sanitizeFamilyDirectoryData(page.familyDirectory);
  const introduction = sanitizeContentHtml(page.description || '');
  const thread = getInlineCommentThreadForPage(page, entry, pageIndex);
  return `${buildNav(page, pageIndex, total)}
    <article class="family-directory-page">
      <div class="family-directory-content">
        <h2>${escapeHtml(page.pageTitle || 'Familienübersicht')}</h2>
        ${introduction ? `<div class="family-directory-intro">${introduction}</div>` : ''}
        <section aria-labelledby="family-directory-residents">
          <h3 id="family-directory-residents">Ansässige Familien</h3>
          ${data.families.length ? `<ul class="family-directory-board">${data.families.map(item => buildFamilyDirectoryCard(item, 'family')).join('')}</ul>` : '<p>Noch keine Familien eingetragen.</p>'}
        </section>
        ${data.postings.length ? `<section class="family-directory-postings" aria-labelledby="family-directory-postings">
          <h3 id="family-directory-postings">Von außerhalb stationiert</h3>
          <ul class="family-directory-portraits">${data.postings.map(item => buildFamilyDirectoryCard(item, 'person')).join('')}</ul>
        </section>` : ''}
        ${thread ? buildEmbeddedCommentsSection(thread) : ''}
      </div>
    </article>`;
}
