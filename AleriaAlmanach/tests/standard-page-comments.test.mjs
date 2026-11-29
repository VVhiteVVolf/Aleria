import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function createRenderer({ editing = false } = {}) {
  const context = vm.createContext({
    document: { addEventListener() {} },
    getRenderableEntry: entry => entry,
    isInlineEditingEntry: () => editing,
    escapeHtml: value => String(value || ''),
    sanitizeContentHtml: value => value,
    sanitizeImageSrc: value => value,
    renderStaticCommentSequence: sequence => sequence.map(item => `<aside>${item.text}</aside>`).join(''),
    buildCommentQuickTools: () => '',
    buildCommentViewControls: () => '',
    buildCommentTurnBar: () => '',
    buildCommentQuickToolsToggle: () => '',
    buildCommentToolsToggle: () => '',
    buildInlineImagePanel: () => '',
    buildInlineStandardEditor: () => '<div>Editor</div>'
  });
  for (const relative of [
    '../modules/module-editor/module-editor-templates.js',
    '../modules/comments/comments-routing.js',
    '../modules/comments/comments-page.js',
    '../modules/story/story-description.js',
    '../modules/rendering/module-renderer.js'
  ]) {
    vm.runInContext(readFileSync(new URL(relative, import.meta.url), 'utf8'), context, { filename: relative });
  }
  // Navigation is independent of the standard page's content and comment composition.
  context.buildNav = () => '';
  context.buildInlineModuleWorkspace = html => html;
  return context;
}

function render(context, page = {}, entry = {}) {
  return context.buildPage({ description: 'Page text', ...page }, {
    id: 'test-module', title: 'Test module', appendCommentsPage: false, ...entry
  }, 0, 1);
}

test('enabled module comments appear after text even without authored commentary', () => {
  const html = render(createRenderer(), {}, { enablePageComments: true });
  assert.match(html, /module-embedded-comments/);
  assert.equal((html.match(/data-action="open-comment-form"/g) || []).length, 1);
  assert(html.indexOf('Page text') < html.indexOf('module-embedded-comments'));
  assert.doesNotMatch(html, /class="entry-quote"|commentator-block|module-organic-comments/);
});

test('comments can be enabled for an individual standard page', () => {
  const html = render(createRenderer(), { enableComments: true });
  assert.match(html, /data-action="open-comment-form"/);
  assert.match(html, /Kommentare beziehen sich nur auf diese Seite/);
});

test('a page without commentary or comment permissions stays without a comment form', () => {
  const html = render(createRenderer());
  assert.doesNotMatch(html, /data-action="open-comment-form"|module-embedded-comments|module-organic-comments/);
});

test('authored commentary keeps its existing organic continuation without a duplicate form', () => {
  const html = render(createRenderer(), { commentSequence: [{ text: 'Existing commentary' }] }, { enablePageComments: true });
  assert.match(html, /module-organic-comments/);
  assert.doesNotMatch(html, /module-embedded-comments/);
  assert.equal((html.match(/data-action="open-comment-form"/g) || []).length, 1);
  assert(html.indexOf('Existing commentary') < html.indexOf('module-organic-comments'));
});

test('inline editing keeps comment submission controls out of the editing workspace', () => {
  const html = render(createRenderer({ editing: true }), {}, { enablePageComments: true });
  assert.match(html, /Editor/);
  assert.doesNotMatch(html, /data-action="open-comment-form"/);
});

test('an explicit page opt-out overrides module comments and authored commentary', () => {
  const context = createRenderer();
  const page = { enableComments: false, quote: 'A preserved quotation', commentSequence: [{ text: 'Authored commentary' }] };
  const html = render(context, page, { enablePageComments: true });
  assert.doesNotMatch(html, /data-action="open-comment-form"|module-embedded-comments|module-organic-comments/);
  assert.match(html, /Authored commentary/);
  assert.equal(context.getCommentThreadForPage(page, { id: 'module', enablePageComments: true }, 0), null);
  assert.equal(context.getInlineCommentThreadForPage(page, { id: 'module', enablePageComments: true }, 0), null);
});

test('reference page types stay comment-free despite module settings, quotes or page opt-ins', () => {
  const context = createRenderer();
  for (const flag of ['languagePage', 'nameListPage', 'scriptTablePage', 'castePage', 'courtPage', 'goodsTablePage']) {
    const page = { [flag]: true, quote: 'An archive quotation', enableComments: true };
    const entry = { id: 'reference', enablePageComments: true };
    assert.equal(context.getCommentThreadForPage(page, entry, 0), null, flag);
    assert.equal(context.getInlineCommentThreadForPage(page, entry, 0), null, flag);
  }
});

test('structured templates do not inherit inline comments and keep their historical thread identifiers', () => {
  const context = createRenderer();
  context.getPages = entry => entry.pages;
  for (const flag of ['familyDirectoryPage', 'rankDirectoryPage', 'hierarchyPage', 'organizationNetworkPage', 'mapTemplatePage', 'guildServicesPage']) {
    const page = { [flag]: true, commentThreadKey: 'old-reference', quote: 'A preserved quotation' };
    const entry = { id: 'module', enablePageComments: true, pages: [page] };
    const legacyId = 'module::page:old-reference';
    assert.equal(context.getInlineCommentThreadForPage(page, entry, 0), null, flag);
    assert.equal(context.getCommentThreadForPage(page, entry, 0)?.threadId, legacyId, flag);
    assert.equal(context.findCommentThreadDestination(legacyId, [{ entries: [entry] }])?.pageIndex, 0, flag);
    assert.equal(context.getInlineCommentThreadForPage(page, { ...entry, enablePageComments: false }, 0), null, flag);
    assert.equal(context.getInlineCommentThreadForPage({ ...page, enableComments: true }, entry, 0)?.threadId, legacyId, flag);
  }
});

test('the dedicated session still opens its original comment thread independently of module inheritance', () => {
  const context = createRenderer();
  const page = { sessionPage: true, commentThreadKey: 'scene' };
  const entry = { id: 'module', enablePageComments: false };
  assert.equal(context.getInlineCommentThreadForPage(page, entry, 0)?.threadId, 'module::session:scene');
  assert.equal(context.getInlineCommentThreadForPage({ ...page, enableComments: false }, entry, 0), null);
});

test('page comment settings retain explicit enable, disable and inherited behavior', () => {
  const context = createRenderer();
  const page = {};
  for (const [mode, expected] of [['false', false], ['true', true], ['inherit', undefined]]) {
    context.applyModulePageCommentMode(page, mode);
    assert.equal(page.enableComments, expected);
    assert.equal(context.getModulePageCommentMode(page), mode);
    assert.match(context.buildModulePageCommentModeOptions(page), new RegExp(`value="${mode}" selected`));
  }
});
