import assert from 'node:assert/strict';
import test from 'node:test';
import { createQuestRepository } from '../modules/quests/quest-firebase.js';
import { createQuestStore } from '../modules/quests/quest-store.js';

function deferred() {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

test('Fehlender anonymer Zugang meldet den lokalen Weg und verwirft den Anmeldeversuch', async () => {
  const { repository, authSdk, calls } = client();
  const login = authSdk.signInAnonymously;
  authSdk.signInAnonymously = async () => { throw Object.assign(Error(), { code: 'auth/operation-not-allowed' }); };
  await assert.rejects(repository.guestAccess(), /in diesem Browser/);
  assert.deepEqual(calls.requests, []);
  authSdk.signInAnonymously = login;
  assert.equal((await repository.guestAccess()).anonymous, true);
});

function user(uid, role, isAnonymous = false) {
  return { uid, isAnonymous, getIdTokenResult: async () => ({ claims: { aleriaRole: role } }) };
}

function client(initial = null) {
  const auth = { currentUser: initial };
  const calls = { logins: 0, requests: [], stops: 0 };
  let notify;
  const authSdk = {
    onIdTokenChanged(_auth, next) { notify = next; return () => { calls.stops++; }; },
    async signInAnonymously() {
      calls.logins++;
      auth.currentUser = user('browser', undefined, true);
      return { user: auth.currentUser };
    }
  };
  const repository = createQuestRepository({
    auth, authSdk,
    requireUser: async () => {
      if (!auth.currentUser) throw Error('missing user');
      return auth.currentUser;
    },
    httpsCallable: (_functions, method) => async input => {
      calls.requests.push({ method, input });
      return { data: { ok: true } };
    }
  });
  return { repository, auth, authSdk, calls, emit(value) { auth.currentUser = value; return notify(value); } };
}

test('reading and watching do not sign in, explicit concurrent guest requests share one UID', async () => {
  const { repository, calls, emit } = client();
  const received = [];
  const stop = repository.watchAccess(value => received.push(value));
  await emit(null);
  assert.deepEqual(received, [null]);
  await assert.rejects(repository.access(), /missing user/);
  assert.equal(calls.logins, 0);
  const access = { uid: 'browser', anonymous: true, role: 'player' };
  assert.deepEqual(await Promise.all([repository.guestAccess(), repository.guestAccess()]), [access, access]);
  assert.deepEqual(await repository.access(), access);
  assert.equal(calls.logins, 1);
  assert.deepEqual(calls.requests, []);
  stop();
});

test('a guest choice never replaces an existing or just-restored UID and preserves real role claims', async () => {
  const { repository, auth, calls } = client();
  const pending = repository.guestAccess();
  auth.currentUser = user('friend');
  assert.deepEqual(await pending, { uid: 'friend', role: 'player', anonymous: false });
  auth.currentUser = user('existing', 'editor', true);
  assert.deepEqual(await repository.guestAccess(), { uid: 'existing', role: 'editor', anonymous: true });
  assert.equal(calls.logins, 0);
});

test('failed anonymous sign-in releases the pending request for a later explicit retry', async () => {
  const { repository, authSdk, calls } = client();
  const signIn = authSdk.signInAnonymously;
  authSdk.signInAnonymously = async () => { throw Error('network'); };
  await assert.rejects(repository.guestAccess(), /network/);
  authSdk.signInAnonymously = signIn;
  assert.equal((await repository.guestAccess()).anonymous, true);
  assert.equal(calls.logins, 1);
});

test('late token claims cannot resurrect a previous account or change the view after unsubscription', async () => {
  const { repository, emit, calls } = client();
  const old = deferred(), late = deferred();
  const observed = [];
  const stop = repository.watchAccess(value => observed.push(value), assert.fail);
  const first = emit({ uid: 'old', getIdTokenResult: () => old.promise });
  await emit(user('new', undefined, true));
  old.resolve({ claims: { aleriaRole: 'moderator' } });
  await first;
  const last = emit({ uid: 'new', getIdTokenResult: () => late.promise });
  stop();
  late.resolve({ claims: { aleriaRole: 'admin' } });
  await last;
  assert.deepEqual(observed, [{ uid: 'new', role: 'player', anonymous: true }]);
  assert.equal(calls.stops, 1);
});

test('old privileges disappear immediately during a switch and token errors can recover', async () => {
  const { repository, emit } = client();
  const pending = deferred(), observed = [], errors = [];
  const stop = repository.watchAccess(value => observed.push(value), error => errors.push(error.message));
  await emit(user('owner', 'admin'));
  const change = emit({ uid: 'friend', getIdTokenResult: () => pending.promise });
  assert.equal(observed.at(-1), null);
  pending.reject(Error('offline'));
  await change;
  assert.deepEqual(errors, ['offline']);
  await emit(user('friend'));
  assert.deepEqual(observed.at(-1), { uid: 'friend', role: 'player', anonymous: false });
  stop();
});

test('a switch during access or before dispatch cancels the pending operation without sending it', async () => {
  const token = deferred();
  const { repository, auth, calls } = client({ uid: 'old', getIdTokenResult: () => token.promise });
  const reading = repository.access();
  const input = { action: 'start' };
  const writing = repository.commit(input, 'old');
  auth.currentUser = user('current');
  token.resolve({ claims: { aleriaRole: 'moderator' } });
  for (const request of [reading, writing, repository.commit(input, 'old')]) {
    await assert.rejects(request, { code: 'quest-access-changed' });
  }
  assert.deepEqual(calls.requests, []);
  assert.deepEqual(await repository.commit(input, 'current'), { ok: true });
  assert.deepEqual(calls.requests, [{ method: 'commitQuest', input }]);
});

const catalog = { quests: [], boards: [{ id: 'public' }], modules: [], maps: [] };
function adapter() {
  return {
    subscribe(next, error) { this.next = next; this.error = error; return () => {}; },
    watchAccess(next, fail) { this.auth = next; this.fail = fail; return () => {}; },
    async run(id) { return { id }; }
  };
}

test('an empty quest list resolves direct links independently of other sources, and resets on reconnect', async () => {
  const store = createQuestStore(catalog);
  const first = adapter(), second = adapter();
  store.connect(first);
  assert.equal(store.snapshot().readyQuests, false);
  await first.next({ source: 'active', activeRuns: [], activeCursor: 'first' });
  assert.equal(store.snapshot().readyQuests, false);
  await first.next({ source: 'quests', quests: [] });
  assert.equal(store.snapshot().readyQuests, true);
  assert.equal(store.snapshot().online, false);
  await first.next({ source: 'quests', quests: [{ id: 'remote' }] });
  await first.next({ source: 'archive', archivedRuns: [{ id: 'old' }] });
  first.auth({ uid: 'first', role: 'admin' });
  await store.loadRun('extra');
  store.connect(second);
  first.auth({ uid: 'stale' });
  first.error(Error('obsolete error'));
  first.fail(Error('obsolete token'));
  assert.equal(store.snapshot().access, null);
  assert.equal(store.snapshot().error, '');
  assert.equal(store.snapshot().activeCursor, null);
  assert.equal(store.snapshot().readyQuests, false);
  assert.deepEqual(store.snapshot().quests, []);
  await second.next({ source: 'active', activeRuns: [{ id: 'new' }] });
  assert.deepEqual(store.snapshot().runs, [{ id: 'new' }]);
  store.destroy();
});

test('obsolete pages, reads, board failures and commits cannot repopulate the new journal', async () => {
  const board = deferred(), page = deferred(), run = deferred(), write = deferred(), users = [];
  const store = createQuestStore(catalog, { mergeBoard: () => board.promise });
  const first = Object.assign(adapter(), { more: () => page.promise, run: () => run.promise,
    commit(_input, uid) { users.push(uid); return write.promise; } });
  store.connect(first);
  first.auth({ uid: 'first' });
  await first.next({ source: 'active', activeRuns: [], activeCursor: 'page' });
  await assert.rejects(store.commit({}, 'another'), /Browserzugang/);
  const reading = store.loadRun('old'), more = store.more(), writing = store.commit({}, 'first');
  const merging = first.next({ source: 'boards', boards: [{ id: 'public' }] });
  const second = adapter();
  store.connect(second);
  second.auth({ uid: 'second' });
  const result = { run: { id: 'written' }, quest: { id: 'old' } };
  write.resolve(result);
  run.resolve({ id: 'old' });
  page.resolve({ records: [{ id: 'paged' }], cursor: 'old' });
  board.reject(Error('obsolete board'));
  assert.deepEqual(await writing, result);
  assert.deepEqual(users, ['first']);
  assert.equal(await reading, null);
  await Promise.all([more, merging]);
  assert.equal(store.snapshot().error, '');
  assert.deepEqual(store.snapshot().runs, []);
  assert.deepEqual(store.snapshot().quests, []);
  assert.equal(store.snapshot().activeCursor, null);
  store.destroy();
});

test('a confirmed write keeps its receipt without applying stale results after an account switch', async () => {
  const store = createQuestStore(catalog);
  const write = deferred();
  const connection = Object.assign(adapter(), { commit: () => write.promise });
  store.connect(connection);
  connection.auth({ uid: 'old', role: 'player' });
  const pending = store.commit({ action: 'start' }, 'old');
  connection.auth(null);
  connection.auth({ uid: 'new', role: 'player' });
  const receipt = { run: { id: 'old-run' } };
  write.resolve(receipt);
  assert.equal(await pending, receipt);
  assert.deepEqual(store.snapshot().runs, []);
  store.destroy();
  store.connect({ subscribe() { assert.fail('Destroyed stores must stay disconnected'); } });
});

const journey = (revision, status = 'active') => ({ id: 'journey', revision, status });

test('a newer commit beats a stale live result and a later live revision beats older direct reads', async () => {
  const store = createQuestStore(catalog);
  const direct = deferred();
  const connection = Object.assign(adapter(), { commit: async () => ({ run: journey(3) }), run: () => direct.promise });
  store.connect(connection);
  await connection.next({ source: 'active', activeRuns: [journey(1)] });
  const loading = store.loadRun('journey');
  await store.commit({ action: 'start' });
  assert.deepEqual(store.snapshot().runs, [journey(3)]);
  await connection.next({ source: 'active', activeRuns: [journey(2)] });
  assert.deepEqual(store.snapshot().runs, [journey(3)]);
  await connection.next({ source: 'active', activeRuns: [journey(5)] });
  direct.resolve(journey(4));
  assert.deepEqual(await loading, journey(5));
  await connection.next({ source: 'active', activeRuns: [journey(2)] });
  assert.deepEqual(store.snapshot().runs, [journey(5)]);
  store.destroy();
});

test('a late commit receipt or older page cannot replace the newest direct load', async () => {
  const store = createQuestStore(catalog);
  const write = deferred(), page = deferred();
  const connection = Object.assign(adapter(), { commit: () => write.promise, more: () => page.promise,
    run: async () => journey(6, 'abandoned') });
  store.connect(connection);
  await connection.next({ source: 'active', activeRuns: [journey(1)], activeCursor: 'page' });
  const saving = store.commit({ action: 'start' }), more = store.more();
  await store.loadRun('journey');
  assert.deepEqual(store.snapshot().runs, [journey(6, 'abandoned')]);
  write.resolve({ run: journey(2) });
  page.resolve({ records: [journey(3)], cursor: null });
  assert.deepEqual(await saving, { run: journey(2) });
  await more;
  assert.deepEqual(store.snapshot().runs, [journey(6, 'abandoned')]);
  store.destroy();
});

test('overlapping live windows display one archived run and drop it once both windows move on', async () => {
  const store = createQuestStore(catalog), connection = adapter();
  store.connect(connection);
  await connection.next({ source: 'active', activeRuns: [journey(4)] });
  await connection.next({ source: 'archive', archivedRuns: [journey(3, 'completed')] });
  assert.deepEqual(store.snapshot().runs, [journey(4)]);
  await connection.next({ source: 'archive', archivedRuns: [journey(5, 'completed')] });
  await connection.next({ source: 'active', activeRuns: [journey(4)] });
  assert.deepEqual(store.snapshot().runs, [journey(5, 'completed')]);
  await connection.next({ source: 'active', activeRuns: [] });
  assert.deepEqual(store.snapshot().runs, [journey(5, 'completed')]);
  await connection.next({ source: 'archive', archivedRuns: [] });
  assert.deepEqual(store.snapshot().runs, []);
  store.destroy();
});

test('late individual responses cannot downgrade an archived run after its live window moves on', async () => {
  const store = createQuestStore(catalog), connection = adapter(), slow = deferred();
  store.connect(connection);
  connection.run = () => slow.promise;
  const pending = store.loadRun('journey');
  connection.run = async () => journey(5, 'completed');
  await store.loadRun('journey');
  slow.resolve(journey(3));
  assert.deepEqual(await pending, journey(5, 'completed'));
  await connection.next({ source: 'archive', archivedRuns: [journey(6, 'completed')] });
  await connection.next({ source: 'archive', archivedRuns: [] });
  assert.deepEqual(store.snapshot().runs, [journey(6, 'completed')]);
  store.destroy();
});

test('a removed notice cannot be revived by stale board data, its editorial override or the static catalog', async () => {
  const offer = { id: 'notice:public:sheet', title: 'Source', links: { boards: ['public'] } };
  const manual = { id: 'manual', title: 'Unrelated', links: { boards: [] } };
  const board = { id: 'public', firebase: { docId: 'legacy' } };
  const stale = deferred();
  const store = createQuestStore({ ...catalog, quests: [offer, manual], boards: [board] }, {
    mergeBoard: (_board, value) => value.slow ? stale.promise : value.offers
  });
  const connection = adapter();
  store.connect(connection);
  const published = { source: 'boards', boards: [{ id: 'public', state: { offers: [offer] } }] };
  await connection.next(published);
  await connection.next({ source: 'quests', quests: [{ ...offer, title: 'Edited' }] });
  await connection.next({ source: 'active', activeRuns: [journey(1)] });
  assert.equal(store.snapshot().quests.find(row => row.id === offer.id).title, 'Edited');
  const loading = connection.next({ source: 'boards', boards: [{ id: 'legacy', state: { slow: true } }] });
  await connection.next({ source: 'boards', boards: [] });
  stale.resolve([offer]);
  await loading;
  assert.deepEqual(store.snapshot().availableQuests, [manual]);
  assert.deepEqual(store.snapshot().runs, [journey(1)]);
  await connection.next(published);
  assert.equal(store.snapshot().quests.find(row => row.id === offer.id).title, 'Edited');
  await connection.next({ source: 'boards', boards: [{ id: 'public', state: { offers: [] } }] });
  assert.deepEqual(store.snapshot().quests, [manual]);
  store.destroy();
});
