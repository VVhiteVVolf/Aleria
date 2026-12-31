import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = name => fs.readFileSync(new URL(`../modules/comments/${name}.js`, import.meta.url), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function createContext(initial = {}, extra = {}) {
  const storage = new Map(Object.entries(initial));
  const context = vm.createContext({
    console, escapeHtml, sanitizeImageSrc: value => value, sanitizeContentHtml: value => value,
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    document: { querySelectorAll: () => [], querySelector: () => null, getElementById: () => null, dispatchEvent() {}, addEventListener() {} },
    CustomEvent: class { constructor(type, options) { Object.assign(this, { type }, options); } },
    ...extra,
  });
  context.window = context;
  vm.runInContext(source('comments-toolbar'), context);
  return { context, storage };
}

test('visibility controls sit below scene clock actions and remain outside both hidden footer toolbars', () => {
  const { context } = createContext({ 'aleria-comment-quick-tools-visible-v1': '0' }, {
    buildNav: () => '', isSessionFocusModeEnabled: () => false,
    getSessionThreadId: () => 'scene::session:0', getPageCommentThreadKey: () => '0',
    buildSceneClockControl: () => '<span data-test-clock>Uhr</span>',
    buildSceneInventoryControl: () => '', buildSceneDiceControl: () => '', buildSessionStatusControl: () => '',
  });
  vm.runInContext(source('comments-page'), context);
  const markup = context.buildSessionPage({ sessionIntro: 'Einleitung' }, { id: 'scene', title: 'Szene' }, 0, 1);
  const view = markup.indexOf('class="comment-view-controls"');
  assert(view > markup.indexOf('data-test-clock'));
  assert(view < markup.indexOf('class="session-intro"'));
  assert(view < markup.indexOf('class="comments-scroll"'));
  const footer = markup.slice(markup.indexOf('class="session-footer"'));
  assert(!footer.includes('data-comment-quick-tools-toggle'));
  assert(!footer.includes('data-comment-tools-toggle'));
  assert.match(footer, /data-comment-quick-tools hidden/);
  assert.match(markup, /data-comment-quick-tools-toggle aria-pressed="false">Leiste anzeigen/);
  assert.equal((markup.match(/data-comment-tools-toggle/g) || []).length, 1);
});

function sceneArtworkContext() {
  const { context } = createContext({}, {
    location: { pathname: '/local/AleriaAlmanach/index.html' },
    buildNav: () => '', isSessionFocusModeEnabled: () => false,
    getSessionThreadId: () => 'scene::session:0', getPageCommentThreadKey: () => '0',
    buildSceneClockControl: () => '', buildSceneInventoryControl: () => '',
    buildSceneDiceControl: () => '', buildSessionStatusControl: () => '',
  });
  for (const path of ['core/content-safety', 'rendering/module-renderer', 'comments/comments-page']) {
    vm.runInContext(fs.readFileSync(new URL(`../modules/${path}.js`, import.meta.url), 'utf8'), context);
  }
  return context;
}

test('scene artwork uses validated page positioning while unconfigured scenes retain stylesheet defaults', () => {
  const context = sceneArtworkContext();
  const entry = { id: 'scene', title: 'Szene' };
  const render = page => context.buildSessionPage(page, entry, 0, 1);
  const artwork = settings => render({ image: './assets/scene.webp', ...settings })
    .match(/<img[^>]*fetchpriority="high"[^>]*>/)[0];
  for (const image of [undefined, '', '  ', 'javascript:invalid']) {
    assert.doesNotMatch(render({ image }), /session-art-col|modal-resizer|i\.imgur\.com|archivfenster/);
  }
  assert.match(artwork({}), /src="\.\/assets\/scene\.webp"/);
  assert.match(artwork({ imagePosition: 'center 75%', imageFit: 'cover' }), /object-position:center 75%/);
  assert.match(artwork({ imagePosition: 'bottom', imageFit: 'contain' }), /object-fit:contain;object-position:center bottom/);
  assert.doesNotMatch(artwork({}), /style=/);
  for (const invalid of ['center 101%', 'center -1%', 'center 50%;color:red', 'url(https://example.test)']) {
    assert.equal(context.sanitizeModulePageImagePosition(invalid), '');
    assert.doesNotMatch(artwork({ imagePosition: invalid }), /101%|-1%|color:red|example\.test/);
  }
  assert.equal(context.sanitizeModulePageImagePosition('center 75%'), 'center 75%');
});

test('scene image tabs use the shared gallery and retain the single image for invalid alternatives', () => {
  const context = sceneArtworkContext();
  const page = { image: '/AleriaAlmanach/a.png', imagePosition: 'center', imageTabLabel: 'A & B' };
  const render = imageTabs => context.buildSessionArtColumn({ ...page, imageTabs }, { title: 'Szene' });
  const invalid = { label: 'Ungültig', image: 'javascript:invalid' };
  assert.equal(render([invalid]), render([]));
  assert.doesNotMatch(render([]), /data-portrait-tabs/);
  const html = render([invalid, { label: '<B>', image: '/AleriaAlmanach/b.png?x=1&y=2' }]);
  assert.match(html, /data-portrait-tabs/);
  assert.equal(html.match(/data-portrait-tab="/g).length, 2);
  assert.equal(html.match(/data-portrait-pane="/g).length, 2);
  assert.equal(html.match(/object-position:center center/g).length, 2);
  assert.match(html, /data-portrait-pane="0" src="\.\/a.png" alt="A &amp; B" loading="eager"/);
  assert.match(html, /data-portrait-pane="1" src="\.\/b.png\?x=1&amp;y=2" alt="&lt;B&gt;" loading="lazy"/);
  assert.doesNotMatch(html, /javascript:|Ungültig|<B>/);
});

test('persisted visibility states render accurately and toggles remain usable with both rows hidden', () => {
  const buttons = { quick: {}, editing: {} };
  const makeButton = key => ({
    classList: { toggle: (_name, value) => { buttons[key].active = value; } },
    setAttribute: (name, value) => { buttons[key][name] = value; },
    set textContent(value) { buttons[key].label = value; },
  });
  const bar = { hidden: false, style: {}, classList: { toggle() {} } };
  const { context, storage } = createContext({
    'aleria-comment-quick-tools-visible-v1': '0',
    'aleria-comment-tools-visible-v1': '0',
  }, { document: {
    querySelectorAll(selector) {
      if (selector === '[data-comment-quick-tools]') return [bar];
      if (selector === '[data-comment-quick-tools-toggle]') return [makeButton('quick')];
      if (selector === '[data-comment-tools-toggle]') return [makeButton('editing')];
      return [];
    }, dispatchEvent() {},
  } });
  context.applyCommentToolsVisibility();
  assert.equal(bar.hidden, true);
  assert.equal(buttons.quick.label, 'Leiste anzeigen');
  assert.equal(buttons.editing.label, 'Bearbeitung anzeigen');
  context.toggleCommentQuickToolsVisibility();
  context.toggleCommentToolsVisibility();
  assert.equal(bar.hidden, false);
  assert.equal(buttons.quick['aria-pressed'], 'true');
  assert.equal(buttons.editing['aria-pressed'], 'true');
  assert.equal(storage.get('aleria-comment-tools-visible-v1'), '1');
  assert.match(context.buildCommentViewControls(), /Bearbeitung ausblenden/);
  assert.match(context.buildCommentQuickTools('scene::session:0'), /list="comment-author-jump-list-scene--session-0"/);
  assert.notEqual(context.buildCommentQuickTools('first'), context.buildCommentQuickTools('second'));
});

function createSearchContext() {
  const status = { textContent: '' };
  const attributes = new Map();
  const input = { value: '', focus() {}, removeAttribute: key => attributes.delete(key), setAttribute: (key, value) => attributes.set(key, value) };
  const options = { innerHTML: '' };
  const tools = { dataset: {}, querySelector: selector => ({
    '[data-comment-jump-input]': input,
    '[data-comment-jump-status]': status,
    '[data-comment-author-options]': options,
  })[selector] || null };
  const scroll = { dataset: { commentThreadId: 'current' }, parentElement: { querySelector: () => tools }, querySelectorAll: () => [] };
  const scope = { querySelector: () => scroll };
  input.closest = selector => selector === '[data-comment-quick-tools]' ? tools : scope;
  const comments = [
    { id: 'one', charName: 'Éowyn Weiß', orderKey: 1 },
    { id: 'partial', charName: 'Éowyn Weißberg', orderKey: 2 },
    { id: 'two', charName: 'Éowyn Weiß', orderKey: 3 },
    { id: 'hidden', charName: 'Éowyn Weiß', orderKey: 4, hidden: true },
  ];
  const { context } = createContext({}, {
    _commentCache: { current: comments, other: [{ id: 'foreign', charName: 'Éowyn Weiß', orderKey: 10 }] },
    sortCommentsByTimeline: entries => [...entries].sort((a, b) => a.orderKey - b.orderKey),
    getCommentShowcaseItem: () => null, getCommentModuleInsertItem: () => null, getCommentAttachmentItem: () => null,
    document: { querySelector: () => tools, getElementById: () => scroll, querySelectorAll: () => [] },
    setTimeout() {},
    AleriaSceneRegenerationPolicy: { filterVisible: entries => entries.filter(comment => !comment.hidden) },
  });
  vm.runInContext(source('comments-jump'), context);
  return { context, input, status, tools, scroll, options, comments, attributes };
}

test('author search handles diacritics, ß, reordered name tokens and exact names before similar names', () => {
  const { context, comments } = createSearchContext();
  assert.equal(context.normalizeCommentJumpText(' ÉOWYN WEIẞ '), 'eowyn weiss');
  assert.deepEqual(plain(context.findCommentAuthorMatches(comments, 'weiss eowyn')).map(item => item.id), ['one', 'partial', 'two', 'hidden']);
  assert.deepEqual(plain(context.findCommentAuthorMatches(comments, 'Eowyn Weiss')).map(item => item.id), ['one', 'two', 'hidden']);
  assert.deepEqual(plain(context.findCommentAuthorMatches(comments, 'unbekannt')), []);
});

test('live search reports visible matches and Escape clears errors and restores the author summary', () => {
  const { context, input, status, tools, scroll, options, comments, attributes } = createSearchContext();
  context.syncCommentJumpTools(scroll, comments.filter(comment => !comment.hidden));
  assert.equal(tools.dataset.commentAuthorCount, '2');
  assert.match(options.innerHTML, /Éowyn Weiß/);
  input.value = 'Eowyn Weiss';
  context.updateCommentJumpSearchStatus(input);
  assert.match(status.textContent, /^2 passende Beiträge/);
  assert(!status.textContent.includes('foreign'));
  input.value = 'niemand';
  context.updateCommentJumpSearchStatus(input);
  assert.match(status.textContent, /Kein passender Kommentator/);
  attributes.set('aria-invalid', 'true');
  let prevented = false;
  context.handleCommentJumpSearchKey({ target: input, key: 'Escape', preventDefault() { prevented = true; } });
  assert.equal(input.value, '');
  assert.equal(prevented, true);
  assert.equal(attributes.has('aria-invalid'), false);
  assert.match(status.textContent, /2 Kommentatoren im Verlauf/);
});

test('jump targets the latest exact visible author in the active thread and resolves its actual page', () => {
  const { context, input, status, scroll } = createSearchContext();
  input.value = 'Eowyn Weiss';
  let pagination, scrolled = null;
  const target = { classList: { add() {}, remove() {} }, scrollIntoView: value => { scrolled = value; } };
  context.matchMedia = () => ({ matches: true });
  context.setCommentPageForCommentId = (threadId, commentId) => {
    pagination = { threadId, commentId };
    scroll.querySelectorAll = selector => selector.includes('two') ? [target] : [];
    return true;
  };
  context.jumpToLatestCommentByAuthor(input);
  assert.deepEqual(pagination, { threadId: 'current', commentId: 'two' });
  assert.equal(scrolled.behavior, 'auto');
  assert.equal(scrolled.block, 'center');
  assert.match(status.textContent, /Jüngster Treffer: Éowyn Weiß · 2 Beiträge/);
});

test('turn controls expose selected state without changing their existing action semantics', () => {
  const { context } = createContext();
  const markup = context.buildCommentTurnBar('thread');
  assert.match(markup, /role="group" aria-label="Redestab übergeben"/);
  assert.equal((markup.match(/aria-pressed="false"/g) || []).length, 3);
  vm.runInContext(source('comments-pagination'), context);
  const pagination = context.renderCommentPaginationControls('thread', {
    currentPage: 1, pageCount: 2, startIndex: 0, endIndex: 75, totalCount: 80,
  });
  assert.match(pagination, /disabled>Zurück/);
  assert.match(pagination, /aria-current="page">1/);
  assert.match(pagination, />Weiter<\/button>/);
});

function avatarAppearanceFixture(initial, { storageUnavailable = false } = {}) {
  const key = 'aleria-comment-editor-avatar-sizes-v1', store = new Map(initial == null ? [] : [[key, initial]]);
  const handlers = {}, roots = [0, 1].map(() => {
    const properties = new Map(), listeners = {}, inputs = {}, outputs = {};
    for (const kind of ['preview', 'segments']) {
      inputs[kind] = { dataset: { commentAvatarSize: kind }, value: '', setAttribute() {}, matches: () => true };
      outputs[kind] = { textContent: '' };
    }
    return { properties, listeners, inputs, outputs, style: { setProperty: (name, value) => properties.set(name, value) },
      querySelectorAll(selector) {
        if (selector === '[data-comment-avatar-control]') return [];
        const kind = selector.includes('"preview"') ? 'preview' : 'segments';
        return [selector.includes('data-comment-avatar-value') ? outputs[kind] : inputs[kind]];
      }, addEventListener: (name, listener) => { listeners[name] = listener; } };
  });
  const context = vm.createContext({ document: { querySelectorAll: () => roots },
    localStorage: {
      getItem(name) { if (storageUnavailable) throw Error('Unavailable'); return store.get(name) ?? null; },
      setItem(name, value) { if (storageUnavailable) throw Error('Unavailable'); store.set(name, value); }
    }, window: { addEventListener: (name, listener) => { handlers[name] = listener; } } });
  vm.runInContext(source('comment-editor-appearance'), context);
  const setSize = (kind, value) => { const input = roots[0].inputs[kind]; input.value = String(value); roots[0].listeners.input({ target: input }); };
  return { roots, store, key, handlers, setSize };
}

test('editor avatar sizes start larger and sync independently across compose and edit without modifying content', () => {
  const { roots, setSize, store, key } = avatarAppearanceFixture();
  for (const root of roots) {
    assert.equal(root.inputs.preview.value, '120'); assert.equal(root.inputs.segments.value, '80');
  }
  setSize('preview', 168);
  for (const root of roots) {
    assert.equal(root.properties.get('--comment-editor-preview-avatar-size'), '168px');
    assert.equal(root.inputs.segments.value, '80'); assert.equal(root.outputs.preview.textContent, '168 px');
  }
  setSize('segments', 112);
  assert.deepEqual(JSON.parse(store.get(key)), { preview: 168, segments: 112 });
});

test('editor avatar preferences validate persisted sizes and reset across tabs', () => {
  const { roots, store, key, handlers } = avatarAppearanceFixture('{"preview":999,"segments":-10}');
  assert.equal(roots[0].inputs.preview.value, '184'); assert.equal(roots[0].inputs.segments.value, '48');
  store.set(key, '{"preview":88,"segments":104}'); handlers.storage({ key });
  assert.equal(roots[1].inputs.preview.value, '88'); assert.equal(roots[1].inputs.segments.value, '104');
  store.clear(); handlers.storage({ key: null });
  assert.equal(roots[1].inputs.preview.value, '120'); assert.equal(roots[1].inputs.segments.value, '80');
});

test('editor avatar controls survive invalid or unavailable browser storage', () => {
  for (const initial of ['broken', '{"preview":"176","segments":null}']) {
    const { roots } = avatarAppearanceFixture(initial);
    assert.equal(roots[0].inputs.preview.value, '120'); assert.equal(roots[0].inputs.segments.value, '80');
  }
  const { roots, setSize } = avatarAppearanceFixture(null, { storageUnavailable: true });
  assert.doesNotThrow(() => setSize('preview', 160)); assert.equal(roots[1].inputs.preview.value, '160');
});
