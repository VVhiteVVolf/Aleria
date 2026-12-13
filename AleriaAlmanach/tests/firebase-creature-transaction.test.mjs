import assert from 'node:assert/strict';
import test from 'node:test';
import { saveCreatureRecord } from '../modules/item-register/item-register-companion-firebase.js';

// Model Firestore's optimistic retry if another editor commits after the
// first read. Staged writes take effect only for the successful attempt.
function creatureFixture(initial, concurrent) {
  const state = { current: structuredClone(initial), attempts: 0, lock: [] };
  async function runTransaction(_db, run) {
    let pending;
    const transaction = {
      async get(path) {
        assert.equal(pending, undefined);
        const record = path === 'creatures/sample' ? state.current : { activeEncounterKeys: state.lock };
        return { data: () => structuredClone(record) };
      },
      set(path, data) {
        assert.equal(path, 'creatures/sample');
        pending = data;
      }
    };
    state.attempts++;
    const result = await run(transaction);
    if (state.attempts === 1 && concurrent) {
      concurrent(state);
      return runTransaction(_db, run);
    }
    state.current = { ...state.current, ...pending };
    return result;
  }
  const save = (data, options) => saveCreatureRecord({
    runTransaction, doc: (_db, ...parts) => parts.join('/'), id: 'sample',
    userId: 'player', returnRecord: true, data, ...options
  });
  return { state, save };
}

const initial = {
  name: 'Example', ownerUid: 'creator', createdBy: 'creator',
  biography: { revision: 1, history: 'original' }, loot: { revision: 1, items: [] }
};
const edit = { biography: { revision: 1, history: 'edited' } };

test('a concurrent biography edit rejects the stale transaction without a second overwrite', async () => {
  const { state, save } = creatureFixture(initial, current => {
    current.current.biography = { revision: 2, history: 'newer' };
  });
  await assert.rejects(save(edit), /zwischenzeitlich.*Biographie/);
  assert.equal(state.attempts, 2);
  assert.equal(state.current.biography.history, 'newer');
  const forced = await save(edit, { forceOverwrite: true });
  assert.equal(forced.biography.history, 'edited');
  assert.ok(forced.biography.revision > 2);
});

test('changes to different fields survive retry without replacing the creator', async () => {
  const { state, save } = creatureFixture(initial, current => {
    current.current.loot = { revision: 2, items: ['kept'] };
  });
  const result = await save({ ...edit, ownerUid: 'other', createdBy: 'other' });
  assert.equal(state.attempts, 2);
  assert.equal(result.biography.history, 'edited');
  assert.deepEqual(result.loot, { revision: 2, items: ['kept'] });
  assert.equal(state.current.ownerUid, initial.ownerUid);
  assert.equal(state.current.createdBy, initial.createdBy);
});

test('a newly active encounter still blocks a forced import on retry', async () => {
  const { state, save } = creatureFixture(initial, current => { current.lock = ['active']; });
  await assert.rejects(save(edit, { forceOverwrite: true }), /Kampf/);
  assert.deepEqual(state.current, initial);
});

test('a new fixed-ID creature receives the authenticated creator', async () => {
  const { state, save } = creatureFixture(undefined);
  await save({ name: 'New', ownerUid: 'other' });
  assert.deepEqual(state.current, { name: 'New', ownerUid: 'player', createdBy: 'player' });
});
