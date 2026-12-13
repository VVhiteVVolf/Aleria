import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { createModuleStoreRepository } from '../modules/module-store/module-store-firebase.js';

const source = readFileSync(new URL('../firebase.js', import.meta.url), 'utf8');
function repositoryMethod(name, nextName, overrides = {}) {
  const start = source.indexOf(`      async ${name}(`);
  const end = source.indexOf(`      ${nextName}`, start);
  const context = vm.createContext({
    console: { error() {} }, db: {}, doc: (_db, ...parts) => parts.join('/'),
    requireFirebaseUser: async () => ({ uid: 'player' }), collection: (_db, path) => path,
    notifyAppStatus() {}, getFirebaseErrorMessage: (_error, fallback) => fallback,
    MODULE_STORE_COLLECTION: 'char_tabs', MODULE_STORE_DOC: 'config',
    ...overrides
  });
  context.moduleStore = createModuleStoreRepository({ db: context.db, sdk: context });
  return vm.runInContext(`({${source.slice(start, end)}})`, context)[name];
}

test('character-tab writes preserve module settings and replace maps including deletions', async () => {
  const document = { moduleStoreManifest: { format: 'split-v1', entryOverrideIds: ['kept'] },
    moduleStoreUpdatedAtClient: 100, map: { removed: 'Old' }, tabs: ['Alle', 'Old'] };
  const save = repositoryMethod('saveCharTabs', 'async setCommentAdminCode(', {
    setDoc: async (ref, payload, options) => {
      assert.equal(ref, 'char_tabs/config');
      assert.deepEqual(Array.from(options.mergeFields).sort(), ['hiddenBuiltins', 'map', 'subtabMap', 'subtabs', 'tabs']);
      for (const key of options.mergeFields) document[key] = payload[key];
    }
  });
  await save({ tabs: ['Alle'], map: {}, subtabs: {}, subtabMap: {}, hiddenBuiltins: [] });
  assert.deepEqual(document.moduleStoreManifest, { format: 'split-v1', entryOverrideIds: ['kept'] });
  assert.equal(document.moduleStoreUpdatedAtClient, 100);
  assert.equal(Object.hasOwn(document.map, 'removed'), false);
});

test('failed character-tab writes reject instead of reporting success', async () => {
  const save = repositoryMethod('saveCharTabs', 'async setCommentAdminCode(', {
    setDoc: async () => { throw new Error('permission-denied'); }
  });
  await assert.rejects(save({}), /permission-denied/);
});

test('failed split reads cannot be mistaken for an empty or legacy module store', async () => {
  const load = repositoryMethod('loadModuleStore', 'async saveModuleStore(', {
    getDocFromServer: async () => ({ exists: () => true, data: () => ({ moduleStoreManifest: { format: 'split-v1' } }) }),
    getDocsFromServer: async () => { throw new Error('unavailable'); }
  });
  await assert.rejects(load(), /unavailable/);
});

test('a genuinely missing online module store still returns null', async () => {
  const load = repositoryMethod('loadModuleStore', 'async saveModuleStore(', {
    getDocFromServer: async () => ({ exists: () => false, data: () => undefined })
  });
  assert.equal(await load(), null);
});

test('withdrawing one of two votes replaces the votes map and keeps its count consistent', async () => {
  const stored = { title: 'Fixture', votes: { player: true, other: true }, voteCount: 2 };
  const toggle = repositoryMethod('toggleTopicProposalVote', 'async loadCreatures(', {
    TOPIC_PROPOSAL_COLLECTION: 'topic_proposals', serverTimestamp: () => 1,
    runTransaction: (_db, update) => update({
      get: async () => ({ exists: () => true, data: () => structuredClone(stored) }),
      update: (ref, fields) => { assert.equal(ref, 'topic_proposals/example'); Object.assign(stored, structuredClone(fields)); }
    })
  });
  assert.equal((await toggle('example')).voted, false);
  assert.deepEqual(stored.votes, { other: true });
  assert.equal(stored.voteCount, 1);
  assert.equal((await toggle('example')).voted, true);
  assert.deepEqual(stored.votes, { player: true, other: true });
  assert.equal(stored.voteCount, 2);
  assert.equal(stored.title, 'Fixture');
});

test('importing missing comments requires moderator access and a complete receipt from the updated endpoint', async () => {
  let moderator = false, response = { imported: 0 };
  const calls = [];
  const request = repositoryMethod('importMissingCommentRecords', 'async saveCreature(', {
    requireModerator: async () => { if (!moderator) throw new Error('denied'); },
    cloneSerializableValue: structuredClone,
    importBackupRecordsCallable: async payload => { calls.push(structuredClone(payload)); return { data: response }; }
  });
  const records = [{ id: 'comment' }];
  await assert.rejects(request('comments', records), /denied/);
  moderator = true;
  await assert.rejects(request('characters', records), /Ungültiges/);
  await assert.rejects(request('comments', new Array(201)), /Ungültiges/);
  assert.equal(calls.length, 0);
  await assert.rejects(request('comments', records), /nicht vollständig/);
  assert.deepEqual(calls[0], { kind: 'comments', preserveExisting: true, missingRecords: records });
  response = { imported: 0, skipped: 1 };
  assert.deepEqual(structuredClone(await request('commentTurns', records)), response);
});
