import { speakerRequest } from '../modules/speaker-profile/speaker-profile-actor.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

test('saving into a live thread reuses the subscription and errors allow a new subscription', async () => {
  let subscriptions = 0, listener, errorListener;
  const scroll = { dataset: {} };
  const backend = { subscribeComments(_thread, next, error) { subscriptions++; listener = next; errorListener = error; return () => {}; } };
  const context = vm.createContext({ window: {}, document: { dispatchEvent() {}, addEventListener() {} }, console, CustomEvent: class {}, getCommentBackend: async () => backend,
    loadCommentTurnIntoPage() {}, stopCommentTurnUpdates() {}, renderCommentsToScroll() {}, setCommentPageTarget() {}, showCommentFallbackNotice() {}, getLocalCommentBackend: () => ({ loadComments: async () => [] }) });
  vm.runInContext(await readFile(new URL('../modules/comments/comments-thread.js', import.meta.url), 'utf8'), context);
  context.getCommentsScrollForThread = () => scroll;
  context.renderCommentsToScroll = () => {};
  context.announceCommentThreadUpdate = () => {};
  await context.loadCommentsIntoPage('thread');
  listener([{ id: 'one', text: 'original' }]);
  await context.loadCommentsIntoPage('thread', true);
  assert.equal(subscriptions, 1);
  listener([{ id: 'one', text: 'updated' }]);
  assert.equal(vm.runInContext('_commentCache.thread[0].text', context), 'updated');
  await errorListener(new Error('listener stopped'));
  await context.loadCommentsIntoPage('thread', true);
  assert.equal(subscriptions, 2);
});

test('a scene speaker needs only its source record and the local thread, never the full comment archive', async () => {
  const trigger = {
    dataset: { speakerCharacterId: 'wolf', speakerActorId: 'wolf-2' },
    closest: () => ({ dataset: { commentThreadId: 'scene' } })
  };
  const actor = { id: 'wolf', name: 'Wolf', entityType: 'creature' };
  const speaker = await speakerRequest(trigger, {
    getCurrentCommentThreadId: () => 'scene',
    getCommentBackend: () => assert.fail('Unexpected comment archive read'),
    getAvailableCommentCharacterById: id => id === actor.id && actor,
    AleriaCreatures: { getById: id => id === actor.id && actor }
  }).resolve();
  assert.equal(speaker.profileKind, 'creature');
  assert.deepEqual(speaker.context, { characterId: 'wolf', actorId: 'wolf-2', threadId: 'scene' });
});

test('unlinked speakers resolve only by an unambiguous name, explicit missing IDs never select a namesake', async () => {
  const actor = { name: 'Edric', id: 'guard' };
  const trigger = { dataset: { speakerName: actor.name }, closest: () => null };
  const api = { normalizeSearchText: v => v, getCharacterNameKeys: c => new Set([c.name]),
    getAvailableCommentCharacters: () => [actor], getCharacterById: id => id === actor.id ? actor : null };
  assert.equal((await speakerRequest(trigger, api).resolve()).context.characterId, actor.id);
  trigger.dataset.speakerCharacterId = 'removed';
  assert.equal(await speakerRequest(trigger, api).resolve(), null);
  delete trigger.dataset.speakerCharacterId;
  api.getAvailableCommentCharacters = () => [actor, { ...actor, id: 'another' }];
  assert.equal(await speakerRequest(trigger, api).resolve(), null);
});
