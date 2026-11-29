// Static module editor fields for the dedicated hierarchy template.

const HIERARCHY_DETAIL_EDITOR_FIELDS = [
  ['icon', 'Symbol', 'optional'],
  ['label', 'Bezeichnung', 'z. B. Herkunft'],
  ['value', 'Wert', 'z. B. Gwynthor']
];

const HIERARCHY_DETAIL_EDITOR_EMPTY = '<div class="inline-placeholder-note">Noch keine Einträge.</div>';

function buildHierarchyNodeDisplayOptions(mode) {
  return `<option value="cards"${mode !== 'avatars' ? ' selected' : ''}>Karten</option>
    <option value="avatars"${mode === 'avatars' ? ' selected' : ''}>Runde Avatare</option>`;
}

function buildHierarchyDetailEditorRow(row = {}, actionAttribute) {
  const fieldAction = actionAttribute === 'data-inline-action' ? ' data-inline-action="update-hierarchy-detail-field"' : '';
  return `
    <div class="hierarchy-editor-detail-row">
      ${HIERARCHY_DETAIL_EDITOR_FIELDS.map(([key, label, placeholder]) => `
        <input class="inline-edit-input me-hierarchy-detail-${key}" type="text"
          data-hierarchy-detail-field="${key}"${fieldAction}
          aria-label="${label}" value="${escapeHtml(row[key] ?? '')}" placeholder="${placeholder}">`).join('')}
      <button class="module-editor-mini-btn module-editor-danger" type="button" ${actionAttribute}="remove-hierarchy-detail" aria-label="Tabellenzeile löschen">Löschen</button>
    </div>`;
}

function buildHierarchyDetailEditor(details = [], mode = 'module', nodeLocation) {
  const actionAttribute = mode === 'inline' ? 'data-inline-action' : 'data-module-editor-action';
  const attributes = nodeLocation
    ? ` data-hierarchy-tree-index="${nodeLocation.treeIndex}" data-hierarchy-level-index="${nodeLocation.levelIndex}" data-hierarchy-node-index="${nodeLocation.nodeIndex}"`
    : '';
  return `
    <div class="hierarchy-editor-detail-control"${attributes}>
      <div class="hierarchy-editor-detail-list">
        ${details.map(row => buildHierarchyDetailEditorRow(row, actionAttribute)).join('') || HIERARCHY_DETAIL_EDITOR_EMPTY}
      </div>
      <button class="module-editor-mini-btn" type="button" ${actionAttribute}="add-hierarchy-detail"${details.length >= HIERARCHY_MAX_DETAIL_ROWS ? ' disabled' : ''}>+ Zeile</button>
    </div>`;
}

function buildHierarchyNodeEditorMarkup(node = {}, levelIndex = 0, nodeIndex = 0) {
  return `
    <div class="hierarchy-editor-node-row">
      <div class="module-card-layout-block-head">
        <div class="inline-edit-kicker">Knoten ${nodeIndex + 1}</div>
        <button class="module-editor-mini-btn module-editor-danger" type="button" data-module-editor-action="remove-hierarchy-node">Loeschen</button>
      </div>
      <div class="module-editor-grid">
        <div class="module-editor-field">
          <label>Porträtpfad oder URL</label>
          <input class="me-hierarchy-node-portrait" type="text" value="${escapeHtml(node.portrait || '')}" placeholder="Bildpfad oder https://…">
        </div>
        <div class="module-editor-field">
          <label>Titel / Rang</label>
          <input class="me-hierarchy-node-title" type="text" value="${escapeHtml(node.title || '')}" placeholder="Gildenmeister">
        </div>
        <div class="module-editor-field">
          <label>Untertitel</label>
          <input class="me-hierarchy-node-subtitle" type="text" value="${escapeHtml(node.subtitle || '')}" placeholder="optional">
        </div>
        <div class="module-editor-field wide">
          <label>Beschreibung</label>
          ${buildTextFormatToolbar()}
          <textarea class="me-hierarchy-node-text small">${escapeHtml(node.text || '')}</textarea>
        </div>
        <details class="hierarchy-editor-node-details module-editor-field wide">
          <summary>Infotabelle</summary>
          ${buildHierarchyDetailEditor(node.details)}
        </details>
      </div>
    </div>`;
}

function buildHierarchyLevelEditorMarkup(level = {}, levelIndex = 0) {
  const nodes = Array.isArray(level.nodes) && level.nodes.length
    ? level.nodes.slice(0, HIERARCHY_MAX_LEVEL_NODES)
    : [{ portrait: '', title: 'Neuer Rang', subtitle: '', text: '' }];
  return `
    <div class="module-card-layout-block hierarchy-editor-level-row">
      <div class="module-card-layout-block-head">
        <div>
          <div class="inline-edit-kicker">Ebene ${levelIndex + 1}</div>
          <div class="module-editor-help">Maximal ${HIERARCHY_MAX_LEVEL_NODES} Knoten pro Ebene. Gleichrangige Plätze bleiben auf derselben Ebene; breite Reihen können umbrechen.</div>
        </div>
        <div class="module-editor-inline">
          <button class="module-editor-mini-btn" type="button" data-module-editor-action="move-hierarchy-level" data-hierarchy-direction="-1">Hoch</button>
          <button class="module-editor-mini-btn" type="button" data-module-editor-action="move-hierarchy-level" data-hierarchy-direction="1">Runter</button>
          <button class="module-editor-mini-btn" type="button" data-module-editor-action="add-hierarchy-node">+ Knoten</button>
          <button class="module-editor-mini-btn" type="button" data-module-editor-action="add-hierarchy-level-after">+ Ebene darunter</button>
          <button class="module-editor-mini-btn module-editor-danger" type="button" data-module-editor-action="remove-hierarchy-level">Loeschen</button>
        </div>
      </div>
      <div class="module-editor-field">
        <label>Ebenenlabel</label>
        <input class="me-hierarchy-level-label" type="text" value="${escapeHtml(level.label || '')}" placeholder="optional">
      </div>
      <div class="module-editor-field">
        <label>Gruppenwappen</label>
        <input class="me-hierarchy-level-emblem" type="text" value="${escapeHtml(level.emblem || '')}" placeholder="Bildpfad oder URL · optional">
      </div>
      <div class="module-editor-inline">
        <label>Spalten pro Reihe
          <select class="me-hierarchy-level-columns">
            <option value="">Automatisch</option>
            ${[1, 2, 3, 4, 5, 6].map(columns => `<option value="${columns}"${Number(level.columns) === columns ? ' selected' : ''}>${columns}</option>`).join('')}
          </select>
        </label>
        <label><input class="me-hierarchy-level-starts-group" type="checkbox"${level.startsGroup ? ' checked' : ''}> Neue eigenständige Gruppe</label>
      </div>
      <div class="hierarchy-editor-node-list">
        ${nodes.map((node, nodeIndex) => buildHierarchyNodeEditorMarkup(node, levelIndex, nodeIndex)).join('')}
      </div>
    </div>`;
}

function collectHierarchyDetailsFromEditor(control) {
  const rows = Array.from(control?.querySelectorAll('.hierarchy-editor-detail-row') || []);
  return rows.map(row => Object.fromEntries(HIERARCHY_DETAIL_EDITOR_FIELDS.map(([key]) => [
    key, getTrimmedFormValue(row, `[data-hierarchy-detail-field="${key}"]`)
  ]))).filter(row => row.icon || row.label || row.value);
}

function collectHierarchyLevelsFromEditor(block) {
  return Array.from(block.querySelectorAll('.hierarchy-editor-level-row')).map(levelRow => ({
    label: getTrimmedFormValue(levelRow, '.me-hierarchy-level-label'),
    ...(getTrimmedFormValue(levelRow, '.me-hierarchy-level-emblem') ? { emblem: getTrimmedFormValue(levelRow, '.me-hierarchy-level-emblem') } : {}),
    ...(sanitizeHierarchyLevelColumns(getTrimmedFormValue(levelRow, '.me-hierarchy-level-columns'))
      ? { columns: sanitizeHierarchyLevelColumns(getTrimmedFormValue(levelRow, '.me-hierarchy-level-columns')) } : {}),
    ...(levelRow.querySelector('.me-hierarchy-level-starts-group')?.checked ? { startsGroup: true } : {}),
    nodes: Array.from(levelRow.querySelectorAll('.hierarchy-editor-node-row')).map(nodeRow => ({
      portrait: getTrimmedFormValue(nodeRow, '.me-hierarchy-node-portrait'),
      title: getTrimmedFormValue(nodeRow, '.me-hierarchy-node-title'),
      subtitle: getTrimmedFormValue(nodeRow, '.me-hierarchy-node-subtitle'),
      text: getTrimmedFormValue(nodeRow, '.me-hierarchy-node-text'),
      details: collectHierarchyDetailsFromEditor(nodeRow.querySelector('.hierarchy-editor-detail-control'))
    })).filter(node => node.portrait || node.title || node.subtitle || node.text || node.details.length).slice(0, HIERARCHY_MAX_LEVEL_NODES)
  })).filter(level => level.label || level.nodes.length);
}

function buildHierarchyTreeEditorMarkup(tree = {}, treeIndex = 0) {
  const levels = Array.isArray(tree.levels) ? tree.levels : [];
  return `
    <div class="module-card-layout-block hierarchy-editor-tree-row">
      <div class="module-card-layout-block-head">
        <div>
          <div class="inline-edit-kicker">Hierarchie-Baum ${treeIndex + 1}</div>
          <div class="module-editor-help">Jeder Baum bekommt im fertigen Modul einen eigenen Reiter.</div>
        </div>
        <div class="module-editor-inline">
          <button class="module-editor-mini-btn" type="button" data-module-editor-action="add-hierarchy-level">+ Ebene</button>
          <button class="module-editor-mini-btn module-editor-danger" type="button" data-module-editor-action="remove-hierarchy-tree">Baum loeschen</button>
        </div>
      </div>
      <div class="module-editor-field">
        <label>Reitername</label>
        <input class="me-hierarchy-tree-label" type="text" value="${escapeHtml(tree.label || `Baum ${treeIndex + 1}`)}" placeholder="z.B. Hauptstruktur">
      </div>
      <div class="module-editor-grid compact">
        <div class="module-editor-field">
          <label>Baum-ID</label>
          <input class="me-hierarchy-tree-id" type="text" value="${escapeHtml(tree.id || `baum-${treeIndex + 1}`)}" placeholder="z.B. hauptlinie">
          <div class="module-editor-help">Wird fuer Gruppenlayout und Elternbaum-Zuordnung benutzt.</div>
        </div>
        <div class="module-editor-field">
          <label>Elternbaum-ID</label>
          <input class="me-hierarchy-tree-parent-id" type="text" value="${escapeHtml(tree.parentTreeId || '')}" placeholder="leer = oberste Ebene">
          <div class="module-editor-help">Optional. Baeume mit gleicher Eltern-ID stehen darunter nebeneinander.</div>
        </div>
      </div>
      <div class="hierarchy-editor-level-list">
        ${levels.length
          ? levels.map((level, levelIndex) => buildHierarchyLevelEditorMarkup(level, levelIndex)).join('')
          : '<div class="inline-placeholder-note">Noch keine Ebenen vorhanden.</div>'}
      </div>
    </div>`;
}

function collectHierarchyTreesFromEditor(block) {
  const trees = Array.from(block.querySelectorAll('.hierarchy-editor-tree-row')).map((treeRow, index) => ({
    id: getTrimmedFormValue(treeRow, '.me-hierarchy-tree-id') || `baum-${index + 1}`,
    parentTreeId: getTrimmedFormValue(treeRow, '.me-hierarchy-tree-parent-id'),
    label: getTrimmedFormValue(treeRow, '.me-hierarchy-tree-label') || `Baum ${index + 1}`,
    levels: collectHierarchyLevelsFromEditor(treeRow)
  })).filter(tree => tree.label || tree.levels.length);
  if (trees.length) return trees;
  return [{
    label: getTrimmedFormValue(block, '.me-hierarchy-chart-title') || 'Aufbau',
    levels: collectHierarchyLevelsFromEditor(block)
  }];
}

function renumberHierarchyEditor(levelList) {
  Array.from(levelList?.querySelectorAll('.hierarchy-editor-level-row') || []).forEach((levelRow, levelIndex) => {
    const levelKicker = levelRow.querySelector('.module-card-layout-block-head .inline-edit-kicker');
    if (levelKicker) levelKicker.textContent = `Ebene ${levelIndex + 1}`;
    Array.from(levelRow.querySelectorAll('.hierarchy-editor-node-row')).forEach((nodeRow, nodeIndex) => {
      const nodeKicker = nodeRow.querySelector('.inline-edit-kicker');
      if (nodeKicker) nodeKicker.textContent = `Knoten ${nodeIndex + 1}`;
    });
  });
}

function renumberHierarchyTreeEditor(treeList) {
  Array.from(treeList?.querySelectorAll('.hierarchy-editor-tree-row') || []).forEach((treeRow, treeIndex) => {
    const kicker = treeRow.querySelector(':scope > .module-card-layout-block-head .inline-edit-kicker');
    if (kicker) kicker.textContent = `Hierarchie-Baum ${treeIndex + 1}`;
    renumberHierarchyEditor(treeRow.querySelector('.hierarchy-editor-level-list'));
  });
}

function addModuleHierarchyTree(button) {
  const pageCard = button.closest('.module-page-card');
  const wrap = pageCard?.querySelector('.hierarchy-editor-tree-list');
  if (!wrap) return;
  wrap.querySelector('.inline-placeholder-note')?.remove();
  wrap.insertAdjacentHTML('beforeend', buildHierarchyTreeEditorMarkup({
    label: `Baum ${wrap.querySelectorAll('.hierarchy-editor-tree-row').length + 1}`,
    levels: [{ label: '', nodes: [{ portrait: '', title: 'Neuer Rang', subtitle: '', text: '' }] }]
  }, wrap.querySelectorAll('.hierarchy-editor-tree-row').length));
  hydrateModuleRichEditors(wrap.lastElementChild || wrap);
  renumberHierarchyTreeEditor(wrap);
  syncModuleJsonPreview();
}

function removeModuleHierarchyTree(button) {
  const row = button.closest('.hierarchy-editor-tree-row');
  const wrap = row?.parentElement;
  if (!row || !wrap) return;
  row.remove();
  if (!wrap.querySelector('.hierarchy-editor-tree-row')) {
    wrap.innerHTML = buildHierarchyTreeEditorMarkup({
      label: 'Aufbau',
      levels: [{ label: '', nodes: [{ portrait: '', title: 'Neuer Rang', subtitle: '', text: '' }] }]
    }, 0);
    hydrateModuleRichEditors(wrap);
  }
  renumberHierarchyTreeEditor(wrap);
  syncModuleJsonPreview();
}

function addHierarchyDetailEditorRow(button, actionAttribute) {
  const control = button.closest('.hierarchy-editor-detail-control');
  const wrap = control?.querySelector('.hierarchy-editor-detail-list');
  if (!wrap || wrap.children.length >= HIERARCHY_MAX_DETAIL_ROWS) return;
  wrap.querySelector('.inline-placeholder-note')?.remove();
  wrap.insertAdjacentHTML('beforeend', buildHierarchyDetailEditorRow({}, actionAttribute));
  button.disabled = wrap.children.length >= HIERARCHY_MAX_DETAIL_ROWS;
  wrap.lastElementChild?.querySelector('.me-hierarchy-detail-label')?.focus();
}

function removeHierarchyDetailEditorRow(button, actionAttribute) {
  const control = button.closest('.hierarchy-editor-detail-control');
  const row = button.closest('.hierarchy-editor-detail-row');
  const addButton = control?.querySelector(`[${actionAttribute}="add-hierarchy-detail"]`);
  if (!row || !addButton) return;
  const wrap = row.parentElement;
  const adjacentRow = row.nextElementSibling || row.previousElementSibling;
  row.remove();
  if (!wrap.children.length) wrap.innerHTML = HIERARCHY_DETAIL_EDITOR_EMPTY;
  addButton.disabled = false;
  (adjacentRow?.querySelector('.me-hierarchy-detail-label') || addButton).focus();
}

function addModuleHierarchyDetail(button) {
  addHierarchyDetailEditorRow(button, 'data-module-editor-action');
  syncModuleJsonPreview();
}

function removeModuleHierarchyDetail(button) {
  removeHierarchyDetailEditorRow(button, 'data-module-editor-action');
  syncModuleJsonPreview();
}

function addModuleHierarchyLevel(button) {
  const pageCard = button.closest('.module-page-card');
  const wrap = button.closest('.hierarchy-editor-tree-row')?.querySelector('.hierarchy-editor-level-list')
    || pageCard?.querySelector('.hierarchy-editor-level-list');
  if (!wrap) return;
  wrap.querySelector('.inline-placeholder-note')?.remove();
  wrap.insertAdjacentHTML('beforeend', buildHierarchyLevelEditorMarkup({
    label: '',
    nodes: [{ portrait: '', title: 'Neuer Rang', subtitle: '', text: '' }]
  }, wrap.querySelectorAll('.hierarchy-editor-level-row').length));
  hydrateModuleRichEditors(wrap.lastElementChild || wrap);
  renumberHierarchyEditor(wrap);
  renumberHierarchyTreeEditor(pageCard?.querySelector('.hierarchy-editor-tree-list'));
  syncModuleJsonPreview();
}

function addModuleHierarchyLevelAfter(button) {
  const currentLevel = button.closest('.hierarchy-editor-level-row');
  const wrap = currentLevel?.parentElement;
  if (!currentLevel || !wrap) return;
  currentLevel.insertAdjacentHTML('afterend', buildHierarchyLevelEditorMarkup({
    label: '',
    nodes: [{ portrait: '', title: 'Neuer Unterrang', subtitle: '', text: '' }]
  }, 0));
  hydrateModuleRichEditors(currentLevel.nextElementSibling || wrap);
  renumberHierarchyEditor(wrap);
  renumberHierarchyTreeEditor(currentLevel.closest('.hierarchy-editor-tree-list'));
  syncModuleJsonPreview();
}

function removeModuleHierarchyLevel(button) {
  const row = button.closest('.hierarchy-editor-level-row');
  const wrap = row?.parentElement;
  if (!row || !wrap) return;
  row.remove();
  if (!wrap.querySelector('.hierarchy-editor-level-row')) {
    wrap.innerHTML = '<div class="inline-placeholder-note">Noch keine Ebenen vorhanden.</div>';
  }
  renumberHierarchyEditor(wrap);
  renumberHierarchyTreeEditor(row.closest('.hierarchy-editor-tree-list'));
  syncModuleJsonPreview();
}

function moveModuleHierarchyLevel(button) {
  const row = button.closest('.hierarchy-editor-level-row');
  const direction = Number(button.dataset.hierarchyDirection) || 0;
  if (!row || !direction) return;
  if (direction < 0 && row.previousElementSibling) {
    row.parentElement.insertBefore(row, row.previousElementSibling);
  } else if (direction > 0 && row.nextElementSibling) {
    row.parentElement.insertBefore(row.nextElementSibling, row);
  }
  renumberHierarchyEditor(row.parentElement);
  renumberHierarchyTreeEditor(row.closest('.hierarchy-editor-tree-list'));
  syncModuleJsonPreview();
}

function addModuleHierarchyNode(button) {
  const levelRow = button.closest('.hierarchy-editor-level-row');
  const wrap = levelRow?.querySelector('.hierarchy-editor-node-list');
  if (!wrap || wrap.querySelectorAll('.hierarchy-editor-node-row').length >= HIERARCHY_MAX_LEVEL_NODES) return;
  wrap.insertAdjacentHTML('beforeend', buildHierarchyNodeEditorMarkup({ title: 'Neuer Rang' }, 0, wrap.querySelectorAll('.hierarchy-editor-node-row').length));
  hydrateModuleRichEditors(wrap.lastElementChild || wrap);
  renumberHierarchyEditor(levelRow.parentElement);
  syncModuleJsonPreview();
}

function removeModuleHierarchyNode(button) {
  const node = button.closest('.hierarchy-editor-node-row');
  const wrap = node?.parentElement;
  const levelList = node?.closest('.hierarchy-editor-level-list');
  if (!node || !wrap) return;
  node.remove();
  if (!wrap.querySelector('.hierarchy-editor-node-row')) {
    wrap.innerHTML = buildHierarchyNodeEditorMarkup({ title: 'Neuer Rang' }, 0, 0);
    hydrateModuleRichEditors(wrap);
  }
  renumberHierarchyEditor(levelList);
  syncModuleJsonPreview();
}

function buildHierarchyModuleEditorFields(page) {
  const hierarchy = sanitizeHierarchyData(page?.hierarchy || {});
  return `
      <div class="module-page-type-block${inferModulePageType(page) === 'hierarchy' ? ' visible' : ''}" data-page-type="hierarchy">
        <div class="module-editor-grid">
          <div class="module-editor-field">
            <label>Layoutmodus</label>
            <select class="me-hierarchy-layout-mode">
              <option value="vertical"${hierarchy.layoutMode !== 'depth' ? ' selected' : ''}>Mockup / Stammbaum</option>
              <option value="depth"${hierarchy.layoutMode === 'depth' ? ' selected' : ''}>Tiefenlayout / Spalten</option>
            </select>
          </div>
          <div class="module-editor-field">
            <label>Baumdarstellung</label>
            <select class="me-hierarchy-tree-display-mode">
              <option value="tabs"${hierarchy.treeDisplayMode !== 'parallel' && hierarchy.treeDisplayMode !== 'groups' ? ' selected' : ''}>Ein Baum pro Reiter</option>
              <option value="parallel"${hierarchy.treeDisplayMode === 'parallel' ? ' selected' : ''}>Baeume nebeneinander</option>
              <option value="groups"${hierarchy.treeDisplayMode === 'groups' ? ' selected' : ''}>Eltern-/Unterbaeume</option>
            </select>
            <div class="module-editor-help">Eltern-/Unterbaeume nutzt Baum-ID und Elternbaum-ID.</div>
          </div>
          <div class="module-editor-field">
            <label>Knotendarstellung
              <select class="me-hierarchy-node-display-mode">
                ${buildHierarchyNodeDisplayOptions(hierarchy.nodeDisplayMode)}
              </select>
            </label>
          </div>
          <div class="module-editor-field">
            <label>Kartenschrift</label>
            <input class="me-hierarchy-card-font-scale" type="number" min="65" max="125" step="1" value="${escapeHtml(hierarchy.cardFontScale)}">
            <div class="module-editor-help">Prozent, Standard 92.</div>
          </div>
          <div class="module-editor-field">
            <label>Kartenbilder</label>
            <input class="me-hierarchy-portrait-scale" type="number" min="50" max="160" step="1" value="${escapeHtml(hierarchy.portraitScale)}">
            <div class="module-editor-help">Prozent, Standard 100.</div>
          </div>
          <div class="module-editor-field">
            <label>Aufbau-Groesse</label>
            <input class="me-hierarchy-chart-scale" type="range" min="65" max="135" step="1" value="${escapeHtml(hierarchy.chartScale)}">
            <div class="module-editor-help">Skaliert den fertigen Stammbaum. Standard 100.</div>
          </div>
          <div class="module-editor-field">
            <label>Kopfzeile</label>
            <input type="text" class="me-hierarchy-eyebrow" value="${escapeHtml(hierarchy.eyebrow)}">
          </div>
          <div class="module-editor-field">
            <label>Unterzeile</label>
            <input type="text" class="me-hierarchy-subtitle" value="${escapeHtml(hierarchy.subtitle)}">
          </div>
          <div class="module-editor-field">
            <label>Mitte oben</label>
            <input type="text" class="me-hierarchy-center-label" value="${escapeHtml(hierarchy.centerLabel)}">
          </div>
          <div class="module-editor-field">
            <label>Emblem-URL</label>
            <input type="url" class="me-hierarchy-emblem" value="${escapeHtml(hierarchy.emblem)}" placeholder="https://i.imgur.com/...">
          </div>
          <div class="module-editor-field">
            <label>Linkes Bild-URL</label>
            <input type="url" class="me-hierarchy-side-image" value="${escapeHtml(hierarchy.sideImage)}" placeholder="https://i.imgur.com/...">
          </div>
          <div class="module-editor-field">
            <label>Organisationstitel</label>
            <input type="text" class="me-hierarchy-organization-title" value="${escapeHtml(hierarchy.organizationTitle)}">
          </div>
          <div class="module-editor-field">
            <label>Motto</label>
            <input type="text" class="me-hierarchy-motto" value="${escapeHtml(hierarchy.motto)}">
          </div>
          <div class="module-editor-field wide">
            <label>Beschreibung links</label>
            ${buildTextFormatToolbar()}
            <textarea class="me-hierarchy-description">${escapeHtml(hierarchy.description)}</textarea>
          </div>
          <div class="module-editor-field">
            <label>Details-Ueberschrift</label>
            <input type="text" class="me-hierarchy-details-title" value="${escapeHtml(hierarchy.detailsTitle)}">
          </div>
          <div class="module-editor-field">
            <label>Zitatlabel</label>
            <input type="text" class="me-hierarchy-quote-label" value="${escapeHtml(hierarchy.quoteLabel)}">
          </div>
          <div class="module-editor-field wide me-hierarchy-organization-details">
            <label>Details zur Organisation</label>
            ${buildHierarchyDetailEditor(hierarchy.details)}
          </div>
          <div class="module-editor-field wide">
            <label>Zitat</label>
            ${buildTextFormatToolbar()}
            <textarea class="me-hierarchy-quote small">${escapeHtml(hierarchy.quote)}</textarea>
          </div>
          <div class="module-editor-field">
            <label>Baum-Ueberschrift</label>
            <input type="text" class="me-hierarchy-chart-title" value="${escapeHtml(hierarchy.chartTitle)}">
          </div>
          <div class="module-editor-field wide">
            <label>Baum-Einleitung</label>
            ${buildTextFormatToolbar()}
            <textarea class="me-hierarchy-chart-intro small">${escapeHtml(hierarchy.chartIntro)}</textarea>
          </div>
          <div class="module-editor-field wide">
            <div class="module-editor-inline" style="justify-content:space-between;">
              <label>Hierarchie-Baeume</label>
              <button class="module-editor-mini-btn" type="button" data-module-editor-action="add-hierarchy-tree">+ Baum</button>
            </div>
            <div class="hierarchy-editor-tree-list">
              ${hierarchy.trees.length
                ? hierarchy.trees.map((tree, treeIndex) => buildHierarchyTreeEditorMarkup(tree, treeIndex)).join('')
                : buildHierarchyTreeEditorMarkup({ label: hierarchy.chartTitle || 'Aufbau', levels: hierarchy.levels }, 0)}
            </div>
          </div>
          <div class="module-editor-field wide">
            <label>Footer-Notiz</label>
            <input type="text" class="me-hierarchy-footer-note" value="${escapeHtml(hierarchy.footerNote)}">
          </div>
        </div>
      </div>`;
}

function collectHierarchyModuleEditorPage(card, page) {
  const block = card.querySelector('[data-page-type="hierarchy"]') || card;
  const trees = collectHierarchyTreesFromEditor(block);
  page.hierarchyPage = true;
  page.hierarchy = sanitizeHierarchyData({
    layoutMode: getFormValue(block, '.me-hierarchy-layout-mode'),
    treeDisplayMode: getFormValue(block, '.me-hierarchy-tree-display-mode'),
    nodeDisplayMode: getFormValue(block, '.me-hierarchy-node-display-mode'),
    cardFontScale: getFormValue(block, '.me-hierarchy-card-font-scale'),
    portraitScale: getFormValue(block, '.me-hierarchy-portrait-scale'),
    chartScale: getFormValue(block, '.me-hierarchy-chart-scale'),
    eyebrow: getTrimmedFormValue(block, '.me-hierarchy-eyebrow'),
    subtitle: getTrimmedFormValue(block, '.me-hierarchy-subtitle'),
    centerLabel: getTrimmedFormValue(block, '.me-hierarchy-center-label'),
    emblem: getTrimmedFormValue(block, '.me-hierarchy-emblem'),
    sideImage: getTrimmedFormValue(block, '.me-hierarchy-side-image'),
    organizationTitle: getTrimmedFormValue(block, '.me-hierarchy-organization-title'),
    motto: getTrimmedFormValue(block, '.me-hierarchy-motto'),
    description: getTrimmedFormValue(block, '.me-hierarchy-description'),
    detailsTitle: getTrimmedFormValue(block, '.me-hierarchy-details-title'),
    details: collectHierarchyDetailsFromEditor(block.querySelector('.me-hierarchy-organization-details')),
    quoteLabel: getTrimmedFormValue(block, '.me-hierarchy-quote-label'),
    quote: getTrimmedFormValue(block, '.me-hierarchy-quote'),
    chartTitle: getTrimmedFormValue(block, '.me-hierarchy-chart-title'),
    chartIntro: getTrimmedFormValue(block, '.me-hierarchy-chart-intro'),
    trees,
    levels: trees[0]?.levels || [],
    footerNote: getTrimmedFormValue(block, '.me-hierarchy-footer-note')
  });
  return page;
}
