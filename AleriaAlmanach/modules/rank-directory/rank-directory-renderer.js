function buildRankDirectoryCard(rank, heading = 'h3') {
  const icon = sanitizeImageSrc(rank.icon);
  const glyph = !icon && rank.icon.length <= 16 && /^\p{S}[\p{S}\p{M}\u200D]*$/u.test(rank.icon) ? escapeHtml(rank.icon) : '';
  const badge = icon ? `<img src="${icon}" alt="" loading="lazy" decoding="async" data-rank-icon>`
    : glyph ? `<span class="rank-directory-icon-glyph">${glyph}</span>` : '';
  return `
    <article class="rank-directory-card" data-rank-id="${escapeHtml(rank.id)}">
      <span class="rank-directory-icon" aria-hidden="true">${badge}</span>
      <div class="rank-directory-card-copy">
        ${rank.title ? `<${heading} class="rank-directory-card-title">${escapeHtml(rank.title)}</${heading}>` : ''}
        ${rank.description ? `<div class="rank-directory-description">${sanitizeContentHtml(rank.description)}</div>` : ''}
      </div>
    </article>`;
}

function buildRankDirectoryRows(ranks, heading = 'h3') {
  return `
    <ol class="rank-directory-list" role="list">
      ${ranks.map((rank, index) => {
        const followsParent = rank.parentId && rank.parentId === ranks[index - 1]?.id;
        return `<li${followsParent ? ' class="rank-directory-list-continuation"' : ''}>${buildRankDirectoryCard(rank, heading)}</li>`;
      }).join('')}
    </ol>`;
}

function getRankDirectoryLevels(ranks) {
  const childrenByParent = getRankDirectoryChildren(ranks);
  const depthByRankId = new Map();
  let pending = childrenByParent.get('') || [];
  let depth = 0;
  while (pending.length) {
    for (const rank of pending) depthByRankId.set(rank.id, depth);
    pending = pending.flatMap(rank => childrenByParent.get(rank.id) || []);
    depth += 1;
  }
  const levels = Array.from({ length: depth }, () => []);
  for (const rank of ranks) levels[depthByRankId.get(rank.id)]?.push(rank);
  return levels;
}

function buildRankDirectoryPyramid(ranks) {
  const levels = getRankDirectoryLevels(ranks);
  return `
    <ol class="rank-directory-pyramid" role="list">
      ${levels.map((level, depth) => {
        const width = levels.length === 1 ? 100 : 40 + 60 * depth / (levels.length - 1);
        return `
          <li class="rank-directory-band" data-rank-depth="${depth}" style="--rank-band-width:${width}%">
            <ul class="rank-directory-band-ranks" role="list">
              ${level.map(rank => `<li>${buildRankDirectoryCard(rank)}</li>`).join('')}
            </ul>
          </li>`;
      }).join('')}
    </ol>`;
}

function buildRankDirectoryBranches(ranks, childrenByParent, nested = false) {
  return `
    <ul class="rank-directory-branches${nested ? ' rank-directory-branches-nested' : ''}" role="list">
      ${ranks.map(rank => {
        const children = childrenByParent.get(rank.id);
        return `
          <li class="rank-directory-branch">
            ${buildRankDirectoryCard(rank)}
            ${children?.length ? buildRankDirectoryBranches(children, childrenByParent, true) : ''}
          </li>`;
      }).join('')}
    </ul>`;
}

function buildRankDirectoryHierarchy(ranks) {
  const childrenByParent = getRankDirectoryChildren(ranks);
  return buildRankDirectoryBranches(childrenByParent.get('') || [], childrenByParent);
}

function buildRankDirectoryGroups(ranks, groups, className) {
  const columns = new Map(groups.map(group => [group.id, { ...group, ranks: [] }]));
  const unassigned = { id: '', title: groups.length ? 'Weitere Einträge' : '', ranks: [] };
  for (const rank of ranks) (columns.get(rank.groupId) || unassigned).ranks.push(rank);
  if (unassigned.ranks.length) columns.set(unassigned.id, unassigned);
  return `
    <div class="${className}">
      ${Array.from(columns.values()).filter(group => group.ranks.length || group.description).map(group => `
        <section class="rank-directory-group" data-rank-group="${escapeHtml(group.id)}">
          ${group.title ? `<h3 class="rank-directory-group-title">${escapeHtml(group.title)}</h3>` : ''}
          ${group.description ? `<div class="rank-directory-group-description rank-directory-description">${sanitizeContentHtml(group.description)}</div>` : ''}
          ${group.ranks.length ? buildRankDirectoryRows(group.ranks, group.title ? 'h4' : 'h3') : ''}
        </section>`).join('')}
    </div>`;
}

function buildRankDirectoryList(ranks, groups) {
  return groups.length
    ? buildRankDirectoryGroups(ranks, groups, 'rank-directory-stacked-groups')
    : buildRankDirectoryRows(ranks);
}

function buildRankDirectoryParallel(ranks, groups) {
  return buildRankDirectoryGroups(ranks, groups, 'rank-directory-columns');
}

const RANK_DIRECTORY_LAYOUT_BUILDERS = {
  list: buildRankDirectoryList,
  pyramid: buildRankDirectoryPyramid,
  hierarchy: buildRankDirectoryHierarchy,
  parallel: buildRankDirectoryParallel
};

function handleRankDirectoryIconError(event) {
  if (event.target.matches?.('[data-rank-icon]')) event.target.hidden = true;
}

function mountRankDirectoryPage({ root = document } = {}) {
  root.querySelectorAll('.rank-directory-page').forEach(page => {
    page.addEventListener('error', handleRankDirectoryIconError, true);
    page.querySelectorAll('[data-rank-icon]').forEach(image => {
      if (image.complete && !image.naturalWidth) image.hidden = true;
    });
  });
}

function buildRankDirectoryPage(page, entry, pageIndex, total) {
  const data = sanitizeRankDirectoryData(page.rankDirectory);
  const emblem = sanitizeImageSrc(page.image || entry.symbol);
  const thread = getInlineCommentThreadForPage(page, entry, pageIndex);
  const layout = RANK_DIRECTORY_LAYOUT_BUILDERS[data.layout] || buildRankDirectoryList;
  const rendersGroups = data.layout === 'list' || data.layout === 'parallel';
  const diagram = data.ranks.length || (rendersGroups && data.groups.some(group => group.description))
    ? layout(data.ranks, data.groups)
    : '<p class="rank-directory-empty">Noch keine Dienstgrade eingetragen.</p>';
  return `
    ${buildNav(page, pageIndex, total)}
    <article class="rank-directory-page" data-rank-layout="${escapeHtml(data.layout)}">
      <header class="rank-directory-header${emblem ? ' rank-directory-header-illustrated' : ''}">
        ${emblem ? `<span class="rank-directory-icon rank-directory-emblem" aria-hidden="true"><img src="${emblem}" alt="" decoding="async" data-rank-icon></span>` : ''}
        <div>
          <h2>${escapeHtml(data.title || page.pageTitle || 'Dienstgrade')}</h2>
          ${data.introduction ? `<div class="rank-directory-intro rank-directory-description">${sanitizeContentHtml(data.introduction)}</div>` : ''}
        </div>
      </header>
      <div class="rank-directory-diagram">${diagram}</div>
      ${data.footer ? `<footer class="rank-directory-footer rank-directory-description">${sanitizeContentHtml(data.footer)}</footer>` : ''}
      ${thread ? buildEmbeddedCommentsSection(thread) : ''}
    </article>`;
}
