import assert from 'node:assert/strict';
import test from 'node:test';
import { createModuleStoreRepository } from '../modules/module-store/module-store-firebase.js';
import { buildSplitModuleStore, moduleEntryDocId } from '../modules/module-store/module-store-split.js';

const config = 'char_tabs/config';
const entry = id => 'module_store_entries/' + moduleEntryDocId(id);
const payload = (revision, ...ids) => ({
  updatedAtClient: revision,
  customSections: [{ key: 'room', entries: ids.map(id => ({
    id, title: id === 'unchanged' ? 'Same' : 'v' + revision,
    pages: [{ threadId: 'original-' + id }]
  })) }]
});

function fixture() {
  const records = new Map([[config, { tabs: ['Fremder Reiter'], map: { foreign: 'keep' } }]]);
  const state = { failAt: 0, writes: [], beforeCommit: null };
  const snapshot = path => {
    const data = structuredClone(records.get(path));
    return { id: path.slice(path.lastIndexOf('/') + 1), data: () => data, exists: () => data !== undefined };
  };
  const sdk = {
    doc: (parent, ...segments) => [parent, ...segments].filter(Boolean).join('/'),
    collection: (_, name) => name,
    getDocFromServer: async path => snapshot(path),
    getDocsFromServer: async path => ({ docs: [...records.keys()].filter(key => key.startsWith(path + '/')).map(snapshot) }),
    serverTimestamp: () => 10,
    async runTransaction(_db, run) {
      state.writes = [];
      const stage = (path, data) => {
        state.writes.push({ path, data: structuredClone(data) });
        if (state.writes.length === state.failAt) throw new Error('injected failure');
      };
      const result = await run({
        async get(path) { assert.equal(state.writes.length, 0); return snapshot(path); },
        set(path, data, options) {
          if (path === config) {
            assert.deepEqual(options.mergeFields.sort(), Object.keys(data).sort());
            stage(path, { ...records.get(path), ...data });
          } else stage(path, data);
        },
        delete(path) { stage(path, undefined); }
      });
      state.beforeCommit?.();
      for (const { path, data } of state.writes) {
        if (data === undefined) records.delete(path);
        else records.set(path, data);
      }
      return result;
    }
  };
  const open = () => createModuleStoreRepository({ sdk });
  return { open, state, sdk, records };
}

async function adopt(repo) {
  const value = await repo.load();
  repo.acknowledge(value);
  return value;
}

test('every interrupted update keeps the prior manifest and all referenced documents intact', async () => {
  const { open, records, state } = fixture();
  const repo = open();
  await adopt(repo);
  await repo.save(payload(3, 'a', 'b'));
  const before = structuredClone(records);
  for (const failure of [1, 2, 3, 4, 'commit']) {
    state.failAt = failure;
    state.beforeCommit = failure === 'commit' ? () => { throw new Error('injected failure'); } : null;
    await assert.rejects(repo.save(payload(4, 'a', 'c')), /injected failure/);
    assert.deepEqual(records, before);
    const restored = await adopt(open());
    assert.equal(restored.updatedAtClient, 3);
    assert.deepEqual(restored.customSections[0].entries, payload(3, 'a', 'b').customSections[0].entries);
  }
  state.beforeCommit = null;
  await repo.save(payload(4, 'a', 'c'));
  assert.equal((await adopt(open())).updatedAtClient, 4);
});

test('only changed modules and owned config fields are written, including removal of map keys', async () => {
  const { open, records, state } = fixture();
  const user = open();
  await adopt(user);
  records.set(entry('unlisted'), { entryId: 'unlisted' });
  const maps = ids => ({
    hiddenModuleIds: Object.fromEntries(ids.map(id => [id, true])),
    moduleNodeAssignments: Object.fromEntries(ids.map(id => [id, 'node'])),
    moduleSectionMoves: Object.fromEntries(ids.map(id => [id, { key: 'room' }]))
  });
  await user.save({ ...payload(3, 'unchanged', 'b'), ...maps(['one', 'two']) });
  records.get(config).moduleStoreManifest.futureFlag = 'keep';
  const next = open();
  await adopt(next);
  await next.save({ ...payload(4, 'unchanged', 'a'), ...maps(['two']) });
  assert.deepEqual(state.writes.map(write => write.path).sort(), [config, entry('a'), entry('b')].sort());
  assert.equal(records.get(entry('unchanged')).updatedAtClient, 3);
  assert.equal(records.has(entry('b')), false);
  assert.equal(records.has(entry('unlisted')), true);
  const restored = await adopt(open());
  for (const [field, expected] of Object.entries(maps(['two']))) {
    assert.deepEqual(records.get(config)[field], expected);
    assert.deepEqual(records.get(config).moduleStoreManifest[field], expected);
    assert.deepEqual(restored[field], expected);
  }
  assert.equal(records.get(config).moduleStoreManifest.futureFlag, 'keep');
  assert.deepEqual(records.get(config).tabs, ['Fremder Reiter']);
  assert.deepEqual(records.get(config).map, { foreign: 'keep' });
  const before = structuredClone(records);
  await assert.rejects(next.save(payload(5, 'unlisted')), { code: 'module-store-conflict' });
  assert.deepEqual(records, before);
});

test('a later snapshot must be adopted before it becomes the base for a new edit', async () => {
  const { open, records } = fixture();
  const left = open(), right = open();
  await adopt(left);
  await left.save(payload(3, 'a'));
  await adopt(right);
  await left.save(payload(4, 'b'));
  const newer = await right.load();
  await assert.rejects(right.save(payload(9, 'a')), { code: 'module-store-conflict' });
  assert.equal(records.has(entry('a')), false);
  right.acknowledge(newer);
  await right.save(payload(2, 'b'));
  assert.equal((await open().load()).updatedAtClient, 5);
});

test('editor defaults alone never rewrite a record and future fields survive a real change', async () => {
  const { open, records, state } = fixture();
  const writer = open();
  await adopt(writer);
  await writer.save(payload(3, 'a'));
  records.get(entry('a')).futureFlag = 'keep';
  const reader = open();
  const raw = await reader.load();
  const projected = structuredClone(raw);
  projected.customSections[0].entries[0].localDefault = true;
  reader.acknowledge(raw, projected);
  await reader.save({ ...projected, hiddenModuleIds: { another: true } });
  assert.deepEqual(state.writes.map(write => write.path), [config]);
  assert.equal(JSON.parse(records.get(entry('a')).entryJson).localDefault, undefined);
  await reader.save(payload(5, 'a'));
  assert.equal(records.get(entry('a')).futureFlag, 'keep');
});

test('a manifest change during the entry query discards the obsolete read', async () => {
  const { open, sdk } = fixture();
  const writer = open();
  await adopt(writer);
  await writer.save(payload(3, 'a'));
  const get = sdk.getDocsFromServer;
  sdk.getDocsFromServer = async path => {
    sdk.getDocsFromServer = get;
    await writer.save(payload(4, 'a'));
    return get(path);
  };
  const reader = open();
  await assert.rejects(reader.load(), { code: 'module-store-awaiting-server' });
  assert.equal((await reader.load()).updatedAtClient, 4);
});

test('missing, corrupt or future records reject the entire read and cannot become a save base', async () => {
  const { open, records } = fixture();
  const writer = open();
  await adopt(writer);
  await writer.save({ ...payload(3, 'a'), entryOverrides: { b: { id: 'b' } } });
  const original = records.get(entry('a'));
  const reader = open();
  for (const patch of [null, { entryJson: '!invalid' }, { updatedAtClient: 4 }, { entryId: 'foreign' }]) {
    if (patch) records.set(entry('a'), { ...original, ...patch });
    else records.delete(entry('a'));
    await assert.rejects(reader.load(), { code: 'module-store-incomplete' });
    await assert.rejects(reader.save(payload(5)), { code: 'module-store-conflict' });
  }
  records.set(entry('a'), original);
  records.delete(entry('b'));
  await assert.rejects(reader.load(), { code: 'module-store-incomplete' });
});

test('a custom copy and an active override sharing a public ID retain both independent threads', async () => {
  const { open, records } = fixture();
  const store = open();
  await adopt(store);
  const id = 'a.b/1';
  const original = payload(2, id);
  const active = { id, title: 'Active', pages: [{ threadId: 'active' }] };
  await store.save({ ...original, entryOverrides: { [id]: active } });
  assert.deepEqual(JSON.parse(records.get('module_store_entries/a%2Eb%2F1').entryJson), active);
  const again = await adopt(store);
  assert.deepEqual(again.customSections[0].entries, original.customSections[0].entries);
  assert.deepEqual(again.entryOverrides[id], active);
  await store.save(original);
  assert.deepEqual((await adopt(open())).customSections[0].entries, original.customSections[0].entries);
  assert.throws(() => buildSplitModuleStore(payload(3, 'dup', 'dup')), /doppelte/);
});

test('legacy payloads remain readable and invalid JSON never becomes an empty online store', async () => {
  const { open, records } = fixture();
  const old = payload(1, 'a');
  records.get(config).moduleStoreData = JSON.stringify(old);
  const store = open();
  assert.deepEqual(JSON.parse((await adopt(store)).data), old);
  await store.save(old);
  assert.equal((await adopt(open())).customSections[0].entries[0].id, 'a');
  records.set(config, { moduleStoreData: '{' });
  await assert.rejects(open().load(), SyntaxError);
});
