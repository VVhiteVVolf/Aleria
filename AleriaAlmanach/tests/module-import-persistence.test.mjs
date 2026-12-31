import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const section = { key: 'Tab', tab: 'Tab' };
const entry = (id, title = id) => ({
  id, title, multipage: true, pages: [{ pageTitle: 'Seite', description: 'Text', commentThreadKey: 'kept' }]
});
const modulePackage = id => ({
  type: 'aleria-module-package', module: { section, entry: entry(id) },
  commentsExport: {
    source: { moduleId: id },
    comments: [{ id: 'existing', entryId: id + '::session:kept', text: 'Old' },
      { id: 'new', entryId: id + '::page:0', text: 'Addition' }],
    commentTurns: [{ threadId: id + '::session:kept', current: 'first' }]
  }
});

function fixture() {
  const elements = {
    'me-section-select': { value: '__new__' }, 'me-new-section-key': { value: 'A' },
    'me-new-section-tab': { value: 'Tab' }, 'me-title': { value: 'Modul' },
    'me-entry-id': { value: 'edited', dataset: {} }, 'module-editor-overlay': { dataset: {} }
  };
  const notices = [], calls = [], storage = new Map(), dialogs = [];
  const backend = {
    async saveModuleStore() { calls.push('upload'); },
    async importMissingCommentRecords(kind, records) {
      calls.push(kind);
      return { imported: records.length, skipped: 0 };
    }
  };
  const context = vm.createContext({
    console: { warn() {}, error() {} }, window: { addEventListener() {}, dispatchEvent() {}, _fb: backend },
    document: { getElementById: key => elements[key], querySelectorAll: () => [{}] },
    CustomEvent: class {}, TextEncoder, crypto, clearTimeout, cloneForBackup: structuredClone,
    normalizeSearchText: value => String(value).toLowerCase(), sanitizeImageSrc: value => value,
    sanitizeModulePageImagePosition: value => value, sanitizeModuleCastDetails: () => [],
    getModuleCastIdsFromSource: () => [], getModuleCastDetailsFromSource: () => [],
    parseModuleCastIds: () => [], collectModuleCastDetailsFromField: () => [],
    collectModulePageFromCard: () => entry('edited').pages[0],
    SECTIONS: [{ ...section, entries: [] }],
    localStorage: { setItem: (key, value) => storage.set(key, value), getItem: key => storage.get(key), removeItem: key => storage.delete(key) },
    currentEntry: null, currentPage: 0, renderPage() {}, renderAll() {}, loadSidebarFeed() {},
    getPages: value => value.pages, alert: message => assert.fail(message),
    confirm: text => { dialogs.push(text); return true; }, confirmBackupBeforeDestructiveImport: () => true,
    invalidateArchiveSearchCache() {}, showFriendlyAppError() {}, getCommentBackend: async () => backend,
    updateFirebaseSyncStatus(type) { notices.push(type); }, showAppStatus(message, type) { notices.push(type); },
    moduleStoreLocalPersistence: {
      async write(key, value) { calls.push(key); storage.set(key, value); },
      read: key => storage.get(key) || null, async flush() {}, hasPendingWrites: () => false
    }
  });
  const run = script => vm.runInContext(script, context);
  for (const name of ['core/app-core', 'module-store/module-store-tree', 'module-store/module-store-sections',
    'module-store/module-store-sync', 'module-editor/module-editor-auth', 'module-editor/module-editor-workflow',
    'module-editor/module-editor-drafts', 'module-editor/module-editor-controller',
    'inline-editor/inline-editor-state', 'comments/comments-routing', 'comments/comments-session-io', '../module-import-export']) {
    const filename = fileURLToPath(new URL('../modules/' + name + '.js', import.meta.url));
    vm.runInContext(readFileSync(filename, 'utf8'), context, {
      filename, importModuleDynamically: vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER
    });
  }
  context.scheduleRemoteModuleStoreSave = () => calls.push('scheduled');
  context.refreshAfterModuleChange = () => {};
  context.warnIfModuleStoreSizeIsHigh = () => {};
  context.getValidSections();
  return { context, elements, calls, notices, backend, run, dialogs,
    direct: (data, options) => context.applySingleModuleImportToSection(data, 'node::root:tab', options) };
}

test('group editorial revisions survive repeated store and editor normalization', () => {
  const { context } = fixture();
  const original = entry('modul-1782120382311');
  const current = context.sanitizeModuleEntry({ ...original, groupAdventureContentVersion: 1 });
  assert.equal(context.normalizeEntryForEditor(current).groupAdventureContentVersion, 1);
  assert.equal(context.sanitizeModuleEntry(current).groupAdventureContentVersion, 1);
  for (const invalid of [undefined, '1', 0, -1, 1.2]) {
    assert.ok(!('groupAdventureContentVersion' in context.sanitizeModuleEntry({ ...original, groupAdventureContentVersion: invalid })));
  }
});

test('direct imports default to independent file IDs, reject invalid overrides and disclose replacements', async () => {
  const { direct, context, dialogs, calls } = fixture();
  for (const id of ['one', 'two']) {
    const result = await direct({ section, entry: entry(id) }, { idOverride: '  ' });
    assert.equal(result.entry.id, id);
  }
  assert.equal(context.findCurrentSectionByEntryId('one').entry.title, 'one');
  await assert.rejects(direct({ section, entry: entry('one') }, { idOverride: '!!!' }), /Ungültige neue Modul-ID/);
  assert.equal(calls.filter(x => x === 'aleria-module-store-v1').length, 2);
  context.confirm = text => { dialogs.push(text); return false; };
  assert.equal((await direct({ section, entry: entry('two') }, { idOverride: 'one' })).cancelled, true);
  assert.match(dialogs.at(-1), /Original-ID: two.*Ziel-ID: one.*vorhandene Modul „one“/s);
  assert.equal(context.findCurrentSectionByEntryId('one').entry.title, 'one');
});

test('direct replacement maps original threads and never overwrites existing comments or turns', async () => {
  const { direct, backend } = fixture();
  const comments = new Map([['existing__target', { text: 'Edited' }]]);
  const turns = new Map([['target::session:kept', { current: 'second' }]]);
  backend.importMissingCommentRecords = async (kind, records) => {
    const data = kind === 'comments' ? comments : turns;
    const before = data.size;
    for (const record of records) if (!data.has(record.id)) data.set(record.id, record);
    return { imported: data.size - before, skipped: records.length - data.size + before };
  };
  await direct({ section, entry: entry('target') });
  const result = await direct(modulePackage('source'), { idOverride: 'target' });
  assert.equal(result.skipped, 2);
  assert.equal(result.commentCount, 1);
  assert.equal(comments.get('existing__target').text, 'Edited');
  assert.equal(comments.get('new__target').entryId, 'target::page:0');
  assert.equal(turns.get('target::session:kept').current, 'second');
  assert.equal((await direct(modulePackage('source'), { idOverride: 'target' })).skipped, 3);
});

for (const stage of ['immediate', 'commit', 'flush']) {
  test('local rejection during ' + stage + ' stops dependent imports and restores the archive', async () => {
    const { direct, context, calls } = fixture();
    if (stage === 'immediate') context.saveModuleStore = () => false;
    else context.moduleStoreLocalPersistence[stage === 'commit' ? 'write' : 'flush'] = async () => { throw Error('local failure'); };
    await assert.rejects(direct(modulePackage('source')), /lokal|local failure/);
    assert.equal(context.findCurrentSectionByEntryId('source'), null);
    assert.equal(calls.some(step => ['comments', 'commentTurns', 'upload'].includes(step)), false);
  });
}

test('master reports interruption and retries the pending phase without repeating a confirmed upload', async () => {
  const { context, backend, notices, calls } = fixture();
  const master = { type: 'aleria-module-master-package', modules: [modulePackage('source')] };
  const upload = backend.saveModuleStore, append = backend.importMissingCommentRecords;
  backend.saveModuleStore = async () => { throw Error('offline'); };
  await assert.rejects(context.applyAllModulePackagesPayload(master), /Online-Abgleich unvollständig/);
  assert.equal(notices.at(-1), 'error');
  assert.ok(!notices.includes('synced') && !notices.includes('success'));
  assert.ok(!calls.includes('comments'));
  backend.saveModuleStore = upload;
  backend.importMissingCommentRecords = async () => { throw Error('interrupted'); };
  await assert.rejects(context.applyAllModulePackagesPayload(master), /Kommentarimport unvollständig/);
  assert.equal(notices.at(-1), 'error');
  backend.importMissingCommentRecords = append;
  await context.applyAllModulePackagesPayload(master);
  assert.deepEqual(calls, ['aleria-module-store-v1', 'upload', 'aleria-module-store-sync-v1', 'comments', 'commentTurns']);
  assert.equal(notices.at(-1), 'success');
});

test('explicit offline fallback preserves the local import and never advertises an online receipt', async () => {
  const { context, backend, calls, notices } = fixture();
  backend._localFallback = true;
  const result = await context.applyAllModulePackagesPayload({
    type: 'aleria-module-master-package', modules: [modulePackage('offline')]
  });
  assert.equal(result.localOnly, true);
  assert.deepEqual(calls, ['aleria-module-store-v1', 'scheduled', 'comments', 'commentTurns']);
  assert.ok(!notices.includes('synced'));
});

test('a rejected local sync receipt retries only the receipt before importing comments', async () => {
  const { direct, context, calls } = fixture();
  const local = context.moduleStoreLocalPersistence;
  const write = local.write;
  let pending = false;
  local.hasPendingWrites = () => pending;
  local.write = async (key, value) => {
    if (key === 'aleria-module-store-sync-v1') {
      pending = true;
      throw new Error('receipt unavailable');
    }
    return write(key, value);
  };
  await assert.rejects(direct(modulePackage('source')), /receipt unavailable/);
  assert.deepEqual(calls, ['aleria-module-store-v1', 'upload']);
  local.write = (key, value) => { pending = false; return write(key, value); };
  await direct(modulePackage('source'));
  assert.deepEqual(calls, ['aleria-module-store-v1', 'upload', 'aleria-module-store-sync-v1', 'comments', 'commentTurns']);
});

for (const override of [false, true]) {
  test('inline edits affect the displayed built-in and preserve the older saved copy, override=' + override, async () => {
    const { context, run } = fixture();
    context.SECTIONS[0].entries.push(entry('shared', 'Builtin'));
    context.SECTIONS[0].extra = { text: 'original' };
    run("_customSections = [{ key: 'Alt', tab: 'Alt', entries: [{ id: 'shared', title: 'Old custom' }] }]");
    if (override) run("_entryOverrides.shared = { ...SECTIONS[0].entries[0], title: 'Override' }");
    const visible = context.findCurrentSectionByEntryId('shared');
    visible.section.extra.text = 'mutated';
    visible.entry.pages[0].pageTitle = 'mutated';
    assert.equal(context.SECTIONS[0].extra.text, 'original');
    await context.openModuleEditorForEntry('shared');
    assert.equal(run('_inlineModuleEdit.draft.pages[0].pageTitle'), 'Seite');
    assert.equal(run('_inlineModuleEdit.draft.title'), override ? 'Override' : 'Builtin');
    run("_inlineModuleEdit.draft.title = 'Edited'");
    await context.saveInlineModuleEdit();
    assert.equal(run('_inlineModuleEdit'), null);
    await context.openModuleEditorForEntry('shared');
    assert.equal(run('_inlineModuleEdit.draft.title'), 'Edited');
    assert.equal(context.findCustomSectionByEntryId('shared').entry.title, 'Old custom');
    assert.equal(context.findCurrentSectionByEntryId('shared').entry.pages[0].commentThreadKey, 'kept');
  });
}

test('preview signatures leave no partial nodes and saving creates the full path', async () => {
  const { elements, context, run } = fixture();
  const signature = () => context.getModuleStoreContentSignature(context.getModuleStorePayload());
  const before = signature();
  for (const name of ['A', 'Ab', 'Abc > Child']) {
    elements['me-new-section-key'].value = name;
    assert.ok(context.getModuleEditorDraftSignature());
    assert.equal(signature(), before);
  }
  context.populateModuleEditor = () => {};
  run('_moduleEditorContext = null');
  await context.saveModuleFromEditor();
  assert.deepEqual([...context.getModuleNodePathParts('node:tab:abc/child')], ['Abc', 'Child']);
  assert.ok(!context.findModuleSectionNodeById('node:tab:a'));
});

test('editor import restores the pending comment step after a reload and keeps its alias and detached draft key', async () => {
  const { context, elements, backend, calls, run } = fixture();
  const aliases = [{ from: 'old::session:old', to: 'edited::session:kept' }];
  const newContext = { mode: 'new', sourceKind: 'new', payload: { section, entry: entry('generated-id') } };
  context.inputContext = { ...newContext, commentThreadAliases: aliases };
  context.bundle = modulePackage('edited').commentsExport;
  run('_moduleEditorContext = inputContext; _moduleEditorPendingCommentImport = bundle');
  context.setModuleEditorDirtyState(true);
  const append = backend.importMissingCommentRecords;
  backend.importMissingCommentRecords = async () => { throw Error('interrupted'); };
  await context.saveModuleFromEditor();
  const recovered = context.resolveModuleEditorRecoveryDraft({ section, entry: entry('fresh-id') }, newContext);
  assert.equal(recovered.context.mode, 'edit');
  assert.equal(recovered.context.sourceEntryId, 'edited');
  assert.equal(recovered.pendingComments.comments.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(recovered.payload.entry.commentThreadAliases)), aliases);
  backend.importMissingCommentRecords = append;
  context.recovered = recovered;
  context.populateModuleEditor = () => {};
  run('_moduleEditorContext = recovered.context; _moduleEditorContext.commentThreadAliases = recovered.payload.entry.commentThreadAliases; _moduleEditorPendingCommentImport = recovered.pendingComments');
  await context.saveModuleFromEditor();
  assert.equal(context.readModuleEditorRecoveryDraft(newContext), null);
  assert.equal(calls.filter(step => step === 'upload').length, 1);
  assert.equal(calls.filter(step => step === 'comments').length, 1);
  assert.equal(elements['me-entry-id'].disabled, true);
});

test('newer edits survive an in-flight upload and keep a recoverable draft', async () => {
  const { context, elements, backend, run } = fixture();
  context.bundle = modulePackage('edited').commentsExport;
  run("_moduleEditorContext = { mode: 'new', sourceKind: 'new' }; _moduleEditorPendingCommentImport = bundle");
  context.setModuleEditorDirtyState(true);
  backend.saveModuleStore = async () => { elements['me-title'].value = 'Newer draft'; };
  await context.saveModuleFromEditor();
  const recovery = context.readModuleEditorRecoveryDraft({ mode: 'new' });
  assert.equal(recovery.payload.entry.title, 'Newer draft');
  assert.equal(recovery.pendingComments, undefined);
  assert.equal(context.findCurrentSectionByEntryId('edited').entry.title, 'Modul');
  assert.equal(context.hasUnsavedModuleEditorChanges(), true);
});
