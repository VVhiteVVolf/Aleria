const RANK_DIRECTORY_EDITOR_LISTS = {
  groups: { label: 'Bereiche', addLabel: 'Bereich hinzufügen', prefix: 'bereich', title: 'Neuer Bereich' },
  ranks: { label: 'Einträge', addLabel: 'Eintrag hinzufügen', prefix: 'rang', title: 'Neuer Eintrag' }
};

function buildRankDirectoryField(label, key, value, { rich = false, options } = {}) {
  const field = `data-rank-directory-field="${key}"`;
  const control = options
    ? `<select class="inline-edit-select" ${field}>${buildRankDirectoryOptions(options, value)}</select>`
    : rich
      ? `${buildTextFormatToolbar()}<textarea class="inline-edit-textarea" ${field}>${escapeHtml(value)}</textarea>`
      : `<input class="inline-edit-input" type="text" value="${escapeHtml(value)}" ${field}>`;
  return `<label class="inline-edit-field${rich ? ' wide' : ''}"><span class="inline-edit-label">${label}</span>${control}</label>`;
}

function buildRankDirectoryOptions(options, current) {
  return options.map(([value, label]) =>
    `<option value="${escapeHtml(value)}"${value === current ? ' selected' : ''}>${escapeHtml(label)}</option>`
  ).join('');
}

function rankDirectoryGroupOptions(groups) {
  return [['', 'Ohne Bereich'], ...groups.map(group => [group.id, group.title.trim() || group.id])];
}

function rankDirectoryParentOptions(ranks, children, id) {
  const excluded = new Set([id]);
  const pending = [id];
  for (let index = 0; index < pending.length; index += 1) {
    for (const rank of children.get(pending[index]) || []) {
      if (excluded.has(rank.id)) continue;
      excluded.add(rank.id);
      pending.push(rank.id);
    }
  }
  return [
    ['', 'Kein übergeordneter Eintrag'],
    ...ranks.filter(rank => !excluded.has(rank.id)).map(rank => [rank.id, rank.title.trim() || rank.id])
  ];
}

function buildRankDirectoryIconControl(icon) {
  return `<div class="inline-edit-field">
    <span class="inline-edit-label">Abzeichen</span>
    <span class="biography-ability-icon-field" data-role="schema-icon-field">
      <input class="inline-edit-input schema-icon-field" type="text" aria-label="Abzeichen" placeholder="Symbol oder Bildpfad" data-rank-directory-field="icon" value="${escapeHtml(icon)}">
      <button class="module-editor-mini-btn biography-ability-icon-picker" type="button" data-rank-directory-action="pick-icon" aria-label="Icon-Verzeichnis öffnen">Icon</button>
    </span>
  </div>`;
}

function buildRankDirectoryRow(item, kind, data, children, index, count) {
  const isRank = kind === 'ranks';
  const rowLabel = isRank ? 'Eintrag' : 'Bereich';
  return `<section class="module-card-layout-block" data-rank-directory-row="${escapeHtml(item.id)}">
    <div class="module-card-layout-block-head">
      <span class="inline-edit-label">${rowLabel}</span>
      <div class="module-page-actions">
        <button class="module-editor-mini-btn" type="button" data-rank-directory-action="up" aria-label="${rowLabel} nach oben verschieben"${index === 0 ? ' disabled' : ''}>Hoch</button>
        <button class="module-editor-mini-btn" type="button" data-rank-directory-action="down" aria-label="${rowLabel} nach unten verschieben"${index === count - 1 ? ' disabled' : ''}>Runter</button>
        <button class="module-editor-mini-btn module-editor-danger" type="button" data-rank-directory-action="remove" aria-label="${rowLabel} löschen">Löschen</button>
      </div>
    </div>
    <div class="inline-edit-grid">
      ${buildRankDirectoryField(isRank ? 'Titel oder Rang' : 'Bereichsname', 'title', item.title)}
      ${isRank ? buildRankDirectoryIconControl(item.icon || '') : ''}
      ${isRank ? buildRankDirectoryField('Bereich', 'groupId', item.groupId, { options: rankDirectoryGroupOptions(data.groups) }) : ''}
      ${isRank ? buildRankDirectoryField('Übergeordneter Eintrag', 'parentId', item.parentId, { options: rankDirectoryParentOptions(data.ranks, children, item.id) }) : ''}
      ${buildRankDirectoryField('Beschreibung', 'description', item.description || '', { rich: true })}
    </div>
  </section>`;
}

function buildRankDirectoryEditorList(kind, data, children) {
  const { label, addLabel } = RANK_DIRECTORY_EDITOR_LISTS[kind];
  return `<section class="inline-edit-section" data-rank-directory-list="${kind}">
    <div class="module-card-layout-block-head">
      <strong>${label}</strong>
      <button class="module-editor-mini-btn" type="button" data-rank-directory-action="add">${addLabel}</button>
    </div>
    <div class="module-card-layout-blocks" data-rank-directory-rows>
      ${data[kind].map((item, index, items) => buildRankDirectoryRow(item, kind, data, children, index, items.length)).join('')}
    </div>
  </section>`;
}

function buildRankDirectoryEditor(page, mode) {
  const data = sanitizeRankDirectoryData(page.rankDirectory);
  const children = getRankDirectoryChildren(data.ranks);
  return `<div class="inline-edit-section" data-rank-directory-editor="${mode}">
    <div class="inline-edit-grid" data-rank-directory-settings>
      ${buildRankDirectoryField('Überschrift', 'title', data.title)}
      ${buildRankDirectoryField('Darstellung', 'layout', data.layout, { options: RANK_DIRECTORY_LAYOUTS })}
      ${buildRankDirectoryField('Einleitung', 'introduction', data.introduction, { rich: true })}
      ${buildRankDirectoryField('Fußzeile', 'footer', data.footer, { rich: true })}
    </div>
    <p class="module-editor-help">Für die Parallelansicht lassen sich Einträge Bereichen zuordnen. In Rangpyramide und Führungsbaum bestimmt der übergeordnete Eintrag die Gliederung.</p>
    ${buildRankDirectoryEditorList('groups', data, children)}
    ${buildRankDirectoryEditorList('ranks', data, children)}
  </div>`;
}

function buildRankDirectoryModuleEditorFields(page) {
  return `<div class="module-page-type-block${page.rankDirectoryPage ? ' visible' : ''}" data-page-type="rank-directory">${buildRankDirectoryEditor(page, 'module')}</div>`;
}

function buildInlineRankDirectoryEditor(page) {
  return buildRankDirectoryEditor(page, 'inline');
}

function readRankDirectoryEditorFields(scope) {
  return Object.fromEntries(
    Array.from(scope.querySelectorAll('[data-rank-directory-field]'), field => [field.dataset.rankDirectoryField, field.value])
  );
}

function readRankDirectoryEditorRows(scope, kind) {
  return Array.from(scope.querySelectorAll(`[data-rank-directory-list="${kind}"] [data-rank-directory-row]`), row => ({
    ...readRankDirectoryEditorFields(row),
    id: row.dataset.rankDirectoryRow
  }));
}

function collectRankDirectoryEditor(scope) {
  return sanitizeRankDirectoryData({
    ...readRankDirectoryEditorFields(scope.querySelector('[data-rank-directory-settings]')),
    groups: readRankDirectoryEditorRows(scope, 'groups'),
    ranks: readRankDirectoryEditorRows(scope, 'ranks')
  });
}

function collectRankDirectoryModuleEditorPage(card, page) {
  const editor = card.querySelector('[data-rank-directory-editor="module"]');
  page.rankDirectoryPage = true;
  page.rankDirectory = editor ? collectRankDirectoryEditor(editor) : sanitizeRankDirectoryData(page.rankDirectory);
  return page;
}

function refreshRankDirectoryEditorReferences(editor) {
  const groups = rankDirectoryGroupOptions(readRankDirectoryEditorRows(editor, 'groups'));
  const ranks = readRankDirectoryEditorRows(editor, 'ranks');
  const children = getRankDirectoryChildren(ranks);
  editor.querySelectorAll('[data-rank-directory-list="ranks"] [data-rank-directory-row]').forEach(row => {
    const group = row.querySelector('[data-rank-directory-field="groupId"]');
    const parent = row.querySelector('[data-rank-directory-field="parentId"]');
    group.innerHTML = buildRankDirectoryOptions(groups, group.value);
    parent.innerHTML = buildRankDirectoryOptions(rankDirectoryParentOptions(ranks, children, row.dataset.rankDirectoryRow), parent.value);
  });
}

function refreshRankDirectoryMoveButtons(rows) {
  Array.from(rows.children).forEach((row, index) => {
    row.querySelector('[data-rank-directory-action="up"]').disabled = !index;
    row.querySelector('[data-rank-directory-action="down"]').disabled = index === rows.children.length - 1;
  });
}

function syncInlineRankDirectoryDraft(editor) {
  const page = getInlineDraftPageForSource(editor);
  if (!page?.rankDirectoryPage) return;
  page.rankDirectory = collectRankDirectoryEditor(editor);
  scheduleInlineModuleLivePreviewRefresh();
}

function handleRankDirectoryEditorField(event) {
  const field = event.target;
  if (!field?.dataset?.rankDirectoryField) return;
  const editor = field.closest('[data-rank-directory-editor]');
  if (!editor) return;
  if (event.type === 'change' && field.closest('[data-rank-directory-row]') &&
      ['title', 'parentId'].includes(field.dataset.rankDirectoryField)) {
    refreshRankDirectoryEditorReferences(editor);
  }
  if (editor.dataset.rankDirectoryEditor === 'inline') syncInlineRankDirectoryDraft(editor);
}

function addRankDirectoryEditorRow(editor, rows, kind) {
  const data = {
    groups: readRankDirectoryEditorRows(editor, 'groups'),
    ranks: readRankDirectoryEditorRows(editor, 'ranks')
  };
  const config = RANK_DIRECTORY_EDITOR_LISTS[kind];
  const id = findAvailableRankDirectoryId(new Set(data[kind].map(item => item.id)), config.prefix);
  const item = { id, title: config.title, groupId: '', parentId: '' };
  rows.insertAdjacentHTML('beforeend', buildRankDirectoryRow(item, kind, data, getRankDirectoryChildren(data.ranks), rows.children.length, rows.children.length + 1));
  const row = rows.lastElementChild;
  if (typeof hydrateModuleRichEditors === 'function') hydrateModuleRichEditors(row);
  return row;
}

function handleRankDirectoryEditorClick(event) {
  const button = event.target?.closest?.('[data-rank-directory-action]');
  const editor = button?.closest('[data-rank-directory-editor]');
  if (!editor || button.disabled) return;
  const action = button.dataset.rankDirectoryAction;
  if (action === 'pick-icon') {
    openSchemaIconPicker(button);
    return;
  }
  const list = button.closest('[data-rank-directory-list]');
  const kind = list.dataset.rankDirectoryList;
  const rows = list.querySelector('[data-rank-directory-rows]');
  const row = button.closest('[data-rank-directory-row]');
  const inline = editor.dataset.rankDirectoryEditor === 'inline';
  let focusRow = row;
  if (action === 'add') {
    focusRow = addRankDirectoryEditorRow(editor, rows, kind);
  } else if (action === 'remove') {
    if (!inline) captureModuleEditorUndoSnapshot('Löschen');
    focusRow = row.nextElementSibling || row.previousElementSibling;
    row.remove();
  } else if (action === 'up' && row.previousElementSibling) {
    rows.insertBefore(row, row.previousElementSibling);
  } else if (action === 'down' && row.nextElementSibling) {
    rows.insertBefore(row.nextElementSibling, row);
  }
  refreshRankDirectoryEditorReferences(editor);
  refreshRankDirectoryMoveButtons(rows);
  if (inline) syncInlineRankDirectoryDraft(editor);
  else {
    syncModuleJsonPreview();
    updateModuleEditorDirtyState();
  }
  const focusTarget = (action === 'up' || action === 'down') && !button.disabled
    ? button
    : focusRow?.querySelector('[data-rank-directory-field="title"]') || list.querySelector('[data-rank-directory-action="add"]');
  focusTarget?.focus();
}

document.addEventListener('input', handleRankDirectoryEditorField);
document.addEventListener('change', handleRankDirectoryEditorField);
document.addEventListener('click', handleRankDirectoryEditorClick);
