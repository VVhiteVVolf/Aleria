// Renders the dedicated hierarchy / organisation chart module template.

// A connected tree is wider than its root. Start at the first root card,
// not at the empty left margin; saved editor positions always take precedence.
function mountHierarchyPage({ root = document } = {}) {
  root.querySelectorAll('.hierarchy-page').forEach(page => {
    const detailDialog = page.querySelector('.hierarchy-node-dialog');
    detailDialog?.addEventListener('keydown', handleHierarchyNodeDialogKeydown);
    if (page.dataset?.hierarchyNodeDisplay) {
      page.addEventListener('error', handleHierarchyNodePortraitError, true);
      page.querySelectorAll('[data-hierarchy-node-portrait]').forEach(image => {
        if (image.complete && !image.naturalWidth) markHierarchyNodePortraitMissing(image);
      });
    }
    const viewport = page.querySelector('.hierarchy-chart-viewport');
    const firstCard = viewport?.querySelector('.hierarchy-tree-mode-groups .hierarchy-node-card');
    if (!firstCard) return;
    const centerRoot = () => {
      if (!page.isConnected || viewport.dataset.hierarchyViewportRestored === 'true') return;
      const bounds = viewport.getBoundingClientRect();
      const card = firstCard.getBoundingClientRect();
      viewport.scrollLeft += card.left + card.width / 2 - bounds.left - viewport.clientLeft - viewport.clientWidth / 2;
    };
    if (viewport.clientWidth) centerRoot();
    else requestAnimationFrame(centerRoot);
  });
}

function buildHierarchyNodeInfo(rows) {
  if (!rows?.length) return '';
  return `
    <table class="hierarchy-node-info" aria-label="Informationen">
      <tbody>
        ${rows.map(row => `
          <tr>
            <th scope="row">${row.icon ? `<span class="hierarchy-node-info-icon" aria-hidden="true">${escapeHtml(row.icon)}</span> ` : ''}${escapeHtml(row.label)}</th>
            <td>${escapeHtml(row.value)}</td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function buildHierarchyNodeDetail(node, title, subtitle, portrait, description) {
  const infoTable = buildHierarchyNodeInfo(node.details);
  return `
    <template data-hierarchy-node-detail-template>
      <header class="hierarchy-node-dialog-header">
        <h3 class="hierarchy-node-dialog-title">${title}</h3>
        ${subtitle}
      </header>
      <div class="hierarchy-node-dialog-body${portrait ? ' has-portrait' : ''}">
        ${portrait || infoTable ? `
          <div class="hierarchy-node-dialog-profile">
            ${portrait ? `<div class="hierarchy-node-dialog-portrait"><img src="${portrait}" alt="" decoding="async" data-hierarchy-node-portrait></div>` : ''}
            ${infoTable}
          </div>` : ''}
        ${description ? `<div class="hierarchy-node-dialog-copy" role="region" aria-label="Beschreibung" tabindex="0">${description}</div>` : ''}
      </div>
    </template>`;
}

function buildHierarchyNodeCard(node, nodeDisplayMode = 'cards') {
  const portrait = sanitizeImageSrc(node.portrait || '');
  const title = escapeHtml(node.title || 'Unbenannter Rang');
  const subtitle = node.subtitle ? escapeHtml(node.subtitle) : '';
  const subtitleBlock = subtitle ? `<div class="hierarchy-node-subtitle">${subtitle}</div>` : '';
  const description = node.text ? `<div class="hierarchy-node-description">${sanitizeContentHtml(node.text)}</div>` : '';
  const portraitImage = portrait ? `<img src="${portrait}" alt="" loading="lazy" decoding="async" data-hierarchy-node-portrait>` : '';
  const hasDetails = !!node.details?.length;
  const isAvatar = nodeDisplayMode === 'avatars';
  const detailTemplate = isAvatar || hasDetails
    ? buildHierarchyNodeDetail(node, title, subtitleBlock, portrait, description)
    : '';
  if (isAvatar) {
    return `
      <article class="hierarchy-node-card hierarchy-avatar-card">
        <button class="hierarchy-node-trigger" type="button" aria-haspopup="dialog" aria-label="Details zu ${title}" data-hierarchy-node-open>
          <span class="hierarchy-node-portrait">
            <span class="hierarchy-node-placeholder" aria-hidden="true"></span>
            ${portraitImage}
          </span>
          <span class="hierarchy-node-copy">
            <span class="hierarchy-node-title">${title}</span>
            ${subtitle ? `<span class="hierarchy-node-subtitle">${subtitle}</span>` : ''}
          </span>
        </button>
        ${detailTemplate}
      </article>`;
  }
  return `
    <article class="hierarchy-node-card${portrait ? ' has-portrait' : ''}">
      ${portrait ? `<div class="hierarchy-node-portrait">${portraitImage}</div>` : ''}
      <div class="hierarchy-node-copy">
        <h4 class="hierarchy-node-title">${title}</h4>
        ${subtitleBlock}
        ${description}
        ${hasDetails ? `<button class="hierarchy-node-detail-button" type="button" aria-haspopup="dialog" aria-label="Details zu ${title}" data-hierarchy-node-open>Details</button>` : ''}
      </div>
      ${detailTemplate}
    </article>`;
}

function buildHierarchyLevel(level, index, nodeDisplayMode) {
  const nodes = Array.isArray(level.nodes) ? level.nodes.slice(0, HIERARCHY_MAX_LEVEL_NODES) : [];
  if (!nodes.length) return '';
  const columns = sanitizeHierarchyLevelColumns(level.columns) || Math.max(1, Math.min(6, nodes.length));
  const emblem = sanitizeImageSrc(level.emblem || '');
  return `
    <section class="hierarchy-chart-level cols-${columns}${level.startsGroup === true ? ' hierarchy-group-start' : ''}" data-hierarchy-level="${index}"${sanitizeHierarchyLevelColumns(level.columns) ? ` data-hierarchy-columns="${columns}"` : ''}>
      ${emblem ? `<div class="hierarchy-level-heading"><img class="hierarchy-level-emblem" src="${emblem}" alt="Wappen · ${escapeHtml(level.label || 'Gruppe')}" loading="lazy" decoding="async">${level.label ? `<div class="hierarchy-level-label">${escapeHtml(level.label)}</div>` : ''}</div>`
        : level.label ? `<div class="hierarchy-level-label">${escapeHtml(level.label)}</div>` : ''}
      <div class="hierarchy-level-nodes">
        ${nodes.map(node => buildHierarchyNodeCard(node, nodeDisplayMode)).join('')}
      </div>
    </section>`;
}

function buildHierarchyTreeTabs(trees = []) {
  const safeTrees = Array.isArray(trees) ? trees : [];
  if (!safeTrees.length) return '';
  return `
    <div class="hierarchy-tree-tabs" role="tablist" aria-label="Hierarchie-Baeume">
      ${safeTrees.map((tree, index) => `
        <button
          class="hierarchy-tree-tab${index === 0 ? ' active' : ''}"
          type="button"
          role="tab"
          aria-selected="${index === 0 ? 'true' : 'false'}"
          data-hierarchy-tree-tab="${index}">
          ${escapeHtml(tree.label || `Baum ${index + 1}`)}
        </button>`).join('')}
    </div>`;
}

function getHierarchyTreeId(tree, index) {
  return String(tree?.id || `baum-${index + 1}`).trim();
}

function buildHierarchyTreePanel(tree, index, layoutMode, displayMode = 'tabs', trees = [], nodeDisplayMode = 'cards') {
  const levels = Array.isArray(tree?.levels) ? tree.levels : [];
  const active = displayMode === 'parallel' || displayMode === 'groups' || index === 0;
  const parent = displayMode === 'tabs' && tree?.parentTreeId
    ? trees.find((candidate, candidateIndex) => getHierarchyTreeId(candidate, candidateIndex) === tree.parentTreeId && candidateIndex !== index)
    : null;
  return `
    <div class="hierarchy-chart-panel hierarchy-tree-panel${active ? ' active' : ''}" data-hierarchy-tree-panel="${index}" data-hierarchy-tree-id="${escapeHtml(getHierarchyTreeId(tree, index))}">
      ${displayMode === 'parallel' || displayMode === 'groups' ? `<div class="hierarchy-tree-heading">${escapeHtml(tree?.label || `Baum ${index + 1}`)}</div>` : ''}
      ${parent ? `<div class="hierarchy-tree-context">Übergeordneter Bereich: <strong>${escapeHtml(parent.label || 'Führung')}</strong></div>` : ''}
      <div class="hierarchy-chart mode-${escapeHtml(layoutMode)}">
        ${levels.length
          ? levels.map((level, levelIndex) => buildHierarchyLevel(level, levelIndex, nodeDisplayMode)).join('')
          : '<div class="hierarchy-empty-tree">Noch keine Ebenen in diesem Hierarchie-Baum.</div>'}
      </div>
    </div>`;
}

function buildHierarchyTreeRelations(trees = []) {
  const lookup = new Map();
  const childrenByParent = new Map();
  const roots = [];
  trees.forEach((tree, index) => {
    lookup.set(getHierarchyTreeId(tree, index), { tree, index });
  });
  trees.forEach((tree, index) => {
    const id = getHierarchyTreeId(tree, index);
    const parentId = String(tree?.parentTreeId || '').trim();
    if (parentId && lookup.has(parentId) && parentId !== id) {
      if (!childrenByParent.has(parentId)) childrenByParent.set(parentId, []);
      childrenByParent.get(parentId).push({ tree, index });
    } else {
      roots.push({ tree, index });
    }
  });
  return { childrenByParent, roots };
}

function buildHierarchyTreeGroupNode(item, relations, layoutMode, buildPanel, path = new Set()) {
  const id = getHierarchyTreeId(item.tree, item.index);
  if (path.has(id)) return '';
  const nextPath = new Set(path);
  nextPath.add(id);
  const children = relations.childrenByParent.get(id) || [];
  return `
    <section class="hierarchy-tree-group-node" data-hierarchy-group-node="${escapeHtml(id)}">
      <div class="hierarchy-tree-group-current">
        ${buildPanel(item.tree, item.index, layoutMode, 'groups')}
      </div>
      ${children.length ? `
        <div class="hierarchy-tree-group-children group-cols-${Math.min(4, Math.max(1, children.length))}">
          ${children.map(child => buildHierarchyTreeGroupNode(child, relations, layoutMode, buildPanel, nextPath)).join('')}
        </div>` : ''}
    </section>`;
}

function buildHierarchyTreeGroups(trees = [], layoutMode = 'vertical', buildPanel = buildHierarchyTreePanel) {
  const relations = buildHierarchyTreeRelations(trees);
  return `
    <div class="hierarchy-tree-groups">
      ${(relations.roots.length ? relations.roots : trees.map((tree, index) => ({ tree, index })))
        .map(item => buildHierarchyTreeGroupNode(item, relations, layoutMode, buildPanel))
        .join('')}
    </div>`;
}

function buildHierarchyDetailRow(row) {
  const icon = String(row.icon || '').trim();
  return `
    <div class="hierarchy-detail-row">
      <div class="hierarchy-detail-icon">${icon ? escapeHtml(icon) : '&bull;'}</div>
      <div>
        <span>${escapeHtml(row.label || 'Eintrag')}</span>
        <strong>${escapeHtml(row.value || '')}</strong>
      </div>
    </div>`;
}

function markHierarchyNodePortraitMissing(image) {
  image.hidden = true;
  image.closest('.hierarchy-node-card, .hierarchy-node-dialog-body')?.classList.add('is-portrait-missing');
}

function handleHierarchyNodePortraitError(event) {
  if (event.target.matches?.('[data-hierarchy-node-portrait]')) markHierarchyNodePortraitMissing(event.target);
}

function handleHierarchyNodeDialogKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.close();
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.stopPropagation();
  }
}

function handleHierarchyNodeDialogClick(event) {
  const trigger = event.target?.closest?.('[data-hierarchy-node-open]');
  if (trigger) {
    const dialog = trigger.closest('.hierarchy-page')?.querySelector('.hierarchy-node-dialog');
    const content = trigger.closest('.hierarchy-node-card')?.querySelector('[data-hierarchy-node-detail-template]')?.content;
    if (!dialog || dialog.open || !content) return;
    const inner = dialog.querySelector('.hierarchy-node-dialog-inner');
    inner.replaceChildren(content.cloneNode(true));
    inner.scrollTop = 0;
    dialog.setAttribute('aria-label', inner.querySelector('.hierarchy-node-dialog-title').textContent);
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    return;
  }
  const closeButton = event.target?.closest?.('[data-hierarchy-node-close]');
  closeButton?.closest('.hierarchy-node-dialog')?.close();
}

document.addEventListener('click', handleHierarchyNodeDialogClick);

document.addEventListener('click', event => {
  const treeTrigger = event.target?.closest?.('[data-hierarchy-tree-tab]');
  if (!treeTrigger) return;
  const page = treeTrigger.closest('.hierarchy-page');
  if (!page) return;
  if (treeTrigger.getAttribute('aria-selected') === 'true') return;
  const index = treeTrigger.dataset.hierarchyTreeTab || '0';
  page.querySelectorAll('[data-hierarchy-tree-tab]').forEach(button => {
    const active = button.dataset.hierarchyTreeTab === index;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  page.querySelectorAll('[data-hierarchy-tree-panel]').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.hierarchyTreePanel === index);
  });
  const viewport = page.querySelector('.hierarchy-chart-viewport');
  if (viewport) {
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
  }
});

document.addEventListener('click', event => {
  const trigger = event.target?.closest?.('[data-hierarchy-sidebar-toggle]');
  if (!trigger) return;
  const page = trigger.closest('.hierarchy-page');
  if (!page) return;
  const collapsed = !page.classList.contains('sidebar-collapsed');
  page.classList.toggle('sidebar-collapsed', collapsed);
  trigger.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  trigger.textContent = collapsed ? 'Sidebar anzeigen' : 'Sidebar einklappen';
});

function setHierarchyRuntimeScale(page, value) {
  const number = Number(value);
  const scalePercent = Number.isFinite(number) ? Math.max(55, Math.min(170, Math.round(number))) : 100;
  const chartScale = scalePercent / 100;
  const cardScale = Number(page.dataset.hierarchyCardScale || 0.92);
  const portraitScale = Number(page.dataset.hierarchyPortraitScale || 1);
  page.style.setProperty('--hierarchy-chart-scale', chartScale);
  page.style.setProperty('--hierarchy-effective-card-font-scale', cardScale * chartScale);
  page.style.setProperty('--hierarchy-effective-portrait-scale', portraitScale * chartScale);
  page.querySelectorAll('[data-hierarchy-scale-value]').forEach(label => {
    label.textContent = `${scalePercent}%`;
  });
}

let hierarchyScaleAnimationFrame = 0;
const pendingHierarchyScaleInputs = new Map();

function scheduleHierarchyRuntimeScale(page, value) {
  if (!page) return;
  pendingHierarchyScaleInputs.set(page, value);
  if (hierarchyScaleAnimationFrame) return;
  hierarchyScaleAnimationFrame = requestAnimationFrame(() => {
    hierarchyScaleAnimationFrame = 0;
    pendingHierarchyScaleInputs.forEach((nextValue, nextPage) => setHierarchyRuntimeScale(nextPage, nextValue));
    pendingHierarchyScaleInputs.clear();
  });
}

document.addEventListener('input', event => {
  const input = event.target?.closest?.('[data-hierarchy-scale-input]');
  if (!input) return;
  const page = input.closest('.hierarchy-page');
  if (!page) return;
  scheduleHierarchyRuntimeScale(page, input.value);
});

document.addEventListener('click', event => {
  const trigger = event.target?.closest?.('[data-hierarchy-fullscreen-toggle]');
  if (!trigger) return;
  const page = trigger.closest('.hierarchy-page');
  if (!page) return;
  const active = !page.classList.contains('fullscreen-active');
  if (active) {
    page.dataset.hierarchySidebarWasCollapsed = page.classList.contains('sidebar-collapsed') ? 'true' : 'false';
  }
  page.classList.toggle('fullscreen-active', active);
  if (active) {
    page.classList.add('sidebar-collapsed');
  } else if (page.dataset.hierarchySidebarWasCollapsed === 'true') {
    page.classList.add('sidebar-collapsed');
  } else {
    page.classList.remove('sidebar-collapsed');
  }
  trigger.setAttribute('aria-pressed', active ? 'true' : 'false');
  trigger.textContent = active ? 'Vollbild verlassen' : 'Aufbau Vollbild';
  const sidebarToggle = page.querySelector('[data-hierarchy-sidebar-toggle]');
  if (sidebarToggle) {
    const collapsed = page.classList.contains('sidebar-collapsed');
    sidebarToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    sidebarToggle.textContent = collapsed ? 'Sidebar anzeigen' : 'Sidebar einklappen';
  }
});

document.addEventListener('click', event => {
  const trigger = event.target?.closest?.('[data-hierarchy-intro-toggle]');
  if (!trigger) return;
  const page = trigger.closest('.hierarchy-page');
  if (!page) return;
  const collapsed = !page.classList.contains('intro-collapsed');
  page.classList.toggle('intro-collapsed', collapsed);
  trigger.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  trigger.textContent = collapsed ? 'Aufbau-Text anzeigen' : 'Aufbau-Text einklappen';
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const page = document.querySelector('.hierarchy-page.fullscreen-active');
  if (!page) return;
  page.classList.remove('fullscreen-active');
  if (page.dataset.hierarchySidebarWasCollapsed === 'true') {
    page.classList.add('sidebar-collapsed');
  } else {
    page.classList.remove('sidebar-collapsed');
  }
  const fullscreenToggle = page.querySelector('[data-hierarchy-fullscreen-toggle]');
  if (fullscreenToggle) {
    fullscreenToggle.setAttribute('aria-pressed', 'false');
    fullscreenToggle.textContent = 'Aufbau Vollbild';
  }
  const sidebarToggle = page.querySelector('[data-hierarchy-sidebar-toggle]');
  if (sidebarToggle) {
    const collapsed = page.classList.contains('sidebar-collapsed');
    sidebarToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    sidebarToggle.textContent = collapsed ? 'Sidebar anzeigen' : 'Sidebar einklappen';
  }
});

function buildHierarchyPage(page, entry, pageIndex, total) {
  const nav = buildNav(page, pageIndex, total);
  const commentThread = getInlineCommentThreadForPage(page, entry, pageIndex);
  const data = sanitizeHierarchyData(page.hierarchy || {});
  const emblem = sanitizeImageSrc(data.emblem || entry.symbol || '');
  const sideImage = sanitizeImageSrc(data.sideImage || page.image || '');
  const trees = data.trees.length
    ? data.trees
    : [{ label: data.chartTitle || 'Aufbau', levels: data.levels }];
  const displayMode = ['parallel', 'groups'].includes(data.treeDisplayMode) ? data.treeDisplayMode : 'tabs';
  const nodeDisplayMode = data.nodeDisplayMode === 'avatars' ? 'avatars' : 'cards';
  const renderTree = (tree, index, layout, mode) => buildHierarchyTreePanel(tree, index, layout, mode, trees, nodeDisplayMode);
  const chartScale = data.chartScale / 100;
  const style = [
    `--hierarchy-card-font-scale:${data.cardFontScale / 100}`,
    `--hierarchy-portrait-scale:${data.portraitScale / 100}`,
    `--hierarchy-chart-scale:${chartScale}`,
    `--hierarchy-effective-card-font-scale:${(data.cardFontScale / 100) * chartScale}`,
    `--hierarchy-effective-portrait-scale:${(data.portraitScale / 100) * chartScale}`
  ].join(';');
  return `
    ${nav}
    <div class="hierarchy-page" style="${style}" data-hierarchy-node-display="${nodeDisplayMode}" data-hierarchy-card-scale="${data.cardFontScale / 100}" data-hierarchy-portrait-scale="${data.portraitScale / 100}">
      <header class="hierarchy-topbar">
        <div class="hierarchy-titlemark">
          ${emblem ? `<img src="${emblem}" alt="" loading="lazy" decoding="async">` : '<div class="hierarchy-emblem-placeholder"></div>'}
          <div>
            <h2>${escapeHtml(data.eyebrow)}</h2>
            <p>${escapeHtml(data.subtitle)}</p>
          </div>
        </div>
        <div class="hierarchy-center-label"><span>${escapeHtml(data.centerLabel)}</span></div>
        <div class="hierarchy-top-actions">
          <button class="hierarchy-view-button" type="button" data-hierarchy-fullscreen-toggle aria-pressed="false">Aufbau Vollbild</button>
          <button class="hierarchy-view-button hierarchy-sidebar-toggle" type="button" data-hierarchy-sidebar-toggle aria-expanded="true">Sidebar einklappen</button>
        </div>
      </header>

      <div class="hierarchy-document">
        <aside class="hierarchy-sidebar">
          <div class="hierarchy-side-head">
            <div class="hierarchy-side-image">
              ${sideImage ? `<img src="${sideImage}" alt="" loading="lazy" decoding="async">` : '<div class="hierarchy-watermark"></div>'}
            </div>
            <div class="hierarchy-side-copy">
              <h3>${escapeHtml(data.organizationTitle)}</h3>
              ${data.motto ? `<p class="hierarchy-motto">${escapeHtml(data.motto)}</p>` : ''}
            </div>
            ${data.description ? `<div class="hierarchy-description">${sanitizeContentHtml(data.description)}</div>` : ''}
          </div>

          <div class="hierarchy-sidebar-divider"></div>
          <section>
            <h4>${escapeHtml(data.detailsTitle)}</h4>
            <div class="hierarchy-details">${data.details.map(buildHierarchyDetailRow).join('')}</div>
          </section>
          ${data.quote ? `
            <blockquote class="hierarchy-quote">
              <span>${escapeHtml(data.quoteLabel)}</span>
              <p>${sanitizeContentHtml(data.quote)}</p>
            </blockquote>` : ''}
          ${commentThread ? buildEmbeddedCommentsSection(commentThread) : ''}
        </aside>

        <main class="hierarchy-main">
          <div class="hierarchy-section-head">
            <h3>${escapeHtml(data.chartTitle)}</h3>
            ${data.chartIntro ? `<p>${sanitizeContentHtml(data.chartIntro)}</p>` : ''}
          </div>
          <div class="hierarchy-view-controls">
            ${displayMode === 'tabs' ? buildHierarchyTreeTabs(trees) : ''}
            <button class="hierarchy-view-button" type="button" data-hierarchy-intro-toggle aria-expanded="true">Aufbau-Text einklappen</button>
            <label>
              <span>Ansicht</span>
              <input type="range" min="55" max="170" step="1" value="${escapeHtml(data.chartScale)}" data-hierarchy-scale-input>
              <strong data-hierarchy-scale-value>${escapeHtml(data.chartScale)}%</strong>
            </label>
          </div>
          <div class="hierarchy-ornament-line"></div>
          <div class="hierarchy-chart-viewport">
            <div class="hierarchy-chart-panels hierarchy-tree-mode-${escapeHtml(displayMode)}">
              ${displayMode === 'groups'
                ? buildHierarchyTreeGroups(trees, data.layoutMode, renderTree)
                : trees.map((tree, treeIndex) => renderTree(tree, treeIndex, data.layoutMode, displayMode)).join('')}
            </div>
          </div>
        </main>
      </div>

      ${data.footerNote ? `
        <footer class="hierarchy-footer">
          <div class="hierarchy-note">${sanitizeContentHtml(data.footerNote)}</div>
        </footer>` : ''}
      <dialog class="hierarchy-node-dialog">
        <button class="hierarchy-node-dialog-close" type="button" data-hierarchy-node-close autofocus>Schließen</button>
        <div class="hierarchy-node-dialog-inner"></div>
      </dialog>
    </div>`;
}
