import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { refreshFieldScene } from '../modules/battlefield/field-scene-refresh.js';

const thread = 'arena::session:sand';
const eventName = 'aleria:comments-updated';
const receipt = {id:'confirmed', serverValidatedMechanics:true};

function scene(t, load = () => {}) {
  const document = new EventTarget();
  const state = {thread, history:[], calls:[]};
  state.publish = (comments, threadId = thread) => {
    if (threadId === state.thread) state.history = comments;
    document.dispatchEvent(new CustomEvent(eventName, {detail:{threadId, comments}}));
  };
  const api = {
    document, getCurrentCommentThreadId:() => state.thread,
    getCachedCommentsForThread:id => id === state.thread ? state.history : [],
    loadCommentsIntoPage(...args) { state.calls.push(args); return load(state); }
  };
  const previous = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, api);
  t.after(() => {
    for (const key of Object.keys(api)) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key]);
      else delete globalThis[key];
    }
    assert.deepEqual(getEventListeners(document, eventName), []);
  });
  return state;
}

test('A reused subscription waits through stale updates and unrelated scenes for the confirmed result', async t => {
  const state = scene(t);
  const pending = refreshFieldScene(thread, receipt.id);
  await Promise.resolve();
  state.publish([{id:'old'}]);
  state.publish([receipt], 'other');
  state.publish([{...receipt, localOnly:true}]);
  await Promise.resolve();
  const latest = [{id:'old'}, receipt, {id:'reveal'}];
  state.publish(latest);
  assert.deepEqual(await pending, latest);
  assert.deepEqual(state.calls, [[thread, true, {page:'last'}]]);
});

test('The page loader may update only the cache without a live event', async t => {
  scene(t, state => { state.history = [receipt]; });
  assert.deepEqual(await refreshFieldScene(thread, receipt.id), [receipt]);
});

test('The listener is attached before a synchronous event and returns the newest history', async t => {
  const latest = [receipt, {id:'next'}];
  scene(t, state => {
    state.publish([receipt]);
    state.publish(latest);
    return new Promise(() => {});
  });
  assert.deepEqual(await refreshFieldScene(thread, receipt.id), latest);
});

test('A scene change cancels pending work and prevents further loads for the old thread', async t => {
  const state = scene(t);
  const pending = refreshFieldScene(thread, receipt.id);
  await Promise.resolve();
  state.thread = 'other';
  state.publish([receipt], 'other');
  await assert.rejects(pending, /Szene hat gewechselt/);
  await assert.rejects(refreshFieldScene(thread, receipt.id), /Szene hat gewechselt/);
  assert.equal(state.calls.length, 1);
});

test('A delayed or missing confirmation times out without another write or reload attempt', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const state = scene(t);
  const pending = refreshFieldScene(thread, receipt.id);
  await Promise.resolve();
  t.mock.timers.tick(10000);
  await assert.rejects(pending, /Gespeichert.*neu laden/);
  assert.equal(state.calls.length, 1);
});

test('Loading errors are distinguished from rejected writes', async t => {
  scene(t, async () => { throw new Error('offline'); });
  await assert.rejects(refreshFieldScene(thread, receipt.id), /Gespeichert.*neu laden/);
});
