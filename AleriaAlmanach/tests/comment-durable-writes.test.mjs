import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { importCommentRecords } from '../modules/comments/comment-import.mjs';

function fixture() {
  const values = new Map(), elements = new Map(), renders = [], notices = [];
  const scroll = { dataset: { commentThreadId: 'target' } };
  const element = id => {
    if (!elements.has(id)) elements.set(id, { value: '', style: {} });
    return elements.get(id);
  };
  const context = vm.createContext({
    console: { warn() {} }, window: { addEventListener() {} }, navigator: { onLine: false },
    document: { getElementById: element, querySelector: () => scroll, addEventListener() {}, dispatchEvent() {} },
    CustomEvent: class {}, localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
    getCurrentCommentThread: () => ({ threadId: 'target' }), getCurrentCommentThreadId: () => 'target',
    COMMENT_DELETE_CODE: 'test', COMMENT_MAX_LENGTH: 500, normalizeCommentKind: kind => kind || 'speech',
    loadSidebarFeed() {}, activateDialog() {}, deactivateDialog() {}, loadCommentTurnIntoPage() {}, stopCommentTurnUpdates() {},
    getFriendlyErrorMessage: error => error.message, showAppStatus(message) { notices.push(message); },
    collectFazitFormPayload: () => ({ title: 'Example' }), buildFazitPlainText: item => item.title,
    clearCurrentFazitDraft() {}, closeFazitForm() {}, normalizeImageUrlForStorage: value => value
  });
  for (const name of ['transaction-policy', 'backend', 'thread', 'delete', 'submit', 'fazit-submit',
    'showcase', 'showcase-submit', 'attachments', 'showcase-edit-submit', 'fazit-edit-submit']) {
    vm.runInContext(readFileSync(new URL('../modules/comments/comments-' + name + '.js', import.meta.url), 'utf8'), context);
  }
  context.renderCommentsToScroll = (_, comments) => renders.push(Array.from(comments, comment => comment.text));
  context.collectShowcaseFormPayload = () => ({ title: 'Object', description: 'Object' });
  context.collectAttachmentFormPayload = () => ({ title: 'Attachment', text: 'Attachment' });
  return { context, renders, notices, element, local: context.getLocalCommentBackend() };
}

test('deleting offline removes the row from storage, cache, rendering, and subsequent online snapshots', async () => {
  const { context, renders, local, element } = fixture();
  const saved = await local.addComment('target', 'Person', '', null, 'Draft', 'test', false);
  await context.loadCommentsIntoPage('target');
  assert.deepEqual(renders.at(-1), ['Draft']);
  context.openDeleteConfirm(saved.id);
  element('dc-code').value = 'test';
  await context.confirmDelete();
  assert.equal((await local.loadComments('target')).length, 0);
  assert.equal(context.getCachedCommentsForThread('target').length, 0);
  assert.deepEqual(renders.at(-1), []);
  let online;
  context.window._fb = { subscribeComments(_, next) { online = next; return () => {}; } };
  await context.loadCommentsIntoPage('target');
  const second = await local.addComment('target', 'Person', '', null, 'Saved locally', 'test', false);
  online([{ id: 'existing', text: 'Online', orderKey: 0 }]);
  assert.deepEqual(renders.at(-1), ['Online', 'Saved locally']);
  await local.deleteComment(second.id, 'test');
  online([{ id: 'existing', text: 'Online', orderKey: 0 }]);
  assert.deepEqual(renders.at(-1), ['Online']);
});

for (const form of ['Fazit', 'Showcase', 'Attachment']) {
  for (const edit of [false, true]) {
    test(form + (edit ? ' edit' : ' insert') + ' never retries an acknowledged write after a refresh failure', async () => {
      const { context, notices } = fixture();
      const writes = [];
      context.window._fb = { async addComment() { writes.push('add'); }, async updateComment() { writes.push('edit'); } };
      if (edit) vm.runInContext('_editing' + form + "CommentId = 'record'", context);
      context.getLocalCommentBackend = () => { writes.push('fallback'); throw Error('unexpected fallback'); };
      context.loadCommentsIntoPage = async () => { throw Error('test view failure'); };
      await context[edit ? 'submitEdit' + form : 'submit' + form + 'Item']();
      assert.deepEqual(writes, [edit ? 'edit' : 'add']);
      assert.match(notices.at(-1), /Beitrag gespeichert/);
    });
  }
}

test('a failed online insert can still save once locally and keep the original insertion page', async () => {
  const { context, local } = fixture();
  context.window._fb = { async addComment() { throw Error('offline'); } };
  const pages = [];
  vm.runInContext("_showcaseInsertAfterId = 'earlier'", context);
  context.loadCommentsIntoPage = async (_, __, options) => pages.push(options.page);
  await context.submitShowcaseItem();
  assert.equal((await local.loadComments('target')).length, 1);
  assert.deepEqual(pages, [undefined]);
});

test('additive import preserves a local turn and even a colliding ID in a different thread', async () => {
  const { local } = fixture();
  await local.saveBackupComment('exists', { entryId: 'other', text: 'Original' });
  await local.saveBackupCommentTurn('target', { current: 'first' });
  const input = {
    comments: [{ id: 'exists', entryId: 'target', text: 'Replacement' }, { entryId: 'target', text: 'No old ID' }],
    turns: [{ id: 'target', current: 'second' }], mapThread: value => value
  };
  assert.equal((await importCommentRecords(local, input)).skipped, 2);
  assert.equal((await importCommentRecords(local, input)).skipped, 3);
  assert.equal((await local.loadComments('other'))[0].text, 'Original');
  assert.equal((await local.loadComments('target')).length, 1);
  assert.equal((await local.loadCommentTurn('target')).current, 'first');
  await assert.rejects(importCommentRecords({ saveBackupComment() { assert.fail('legacy overwrite'); } }, input), /noch nicht verfügbar/);
});
