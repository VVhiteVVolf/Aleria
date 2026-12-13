import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
import { commitQuestOperation } from '../src/quests/commit-quest.js';
import { restoreQuestBackup } from '../src/quests/quest-backup.js';
import { createGuestRun } from '../src/generated/quests/quest-guest-model.js';

const guest = { uid: 'visitor', token: { firebase: { sign_in_provider: 'anonymous' } } };
const other = { uid: 'other' };
const gm = { uid: 'guide', token: { aleriaRole: 'moderator' } };
const stamp = (time = '08:00') => ({ date: { year: 1740, month: 3, day: 9 }, time });
const quest = { id: 'notice:board:one', title: 'Die Suche', revision: 3,
  objectives: [{ id: 'find', title: 'Fund melden' }], links: { maps: ['map'], scenes: ['room'] },
  rewards: [{ kind: 'money', currency: 'gold', amount: 1 }] };
const start = { action: 'start', id: 'visit', operationId: 'start', guestName: '  Reisender  ', quest, stamp: stamp() };
const log = { action: 'log', kind: 'note', id: start.id, operationId: 'log', text: 'Am Weg', expectedRevision: 1, stamp: stamp('09:00') };
const finish = { action: 'finish', id: start.id, operationId: 'finish', expectedRevision: 1, stamp: stamp('10:00') };
const party = [{ kind: 'character', recordId: 'one' }];
const rewardPlan = [{ recordId: 'one', rewards: quest.rewards }];
const runKey = 'quest_runs/visit';

test('anonymous start is shared and idempotent, with the same virtual party as a local run', async () => {
  const db = database({ ['quests/' + quest.id]: quest, 'comments/before': { entryId: 'room', orderKey: 10 } });
  const input = { ...start, questId: quest.id, quest: { ...quest, title: 'Veraltet' }, party: [], groupModuleId: '' };
  const [{ run }, retry] = await Promise.all([commitQuestOperation(db, guest, input), commitQuestOperation(db, guest, input)]);
  assert.deepEqual(retry.run, run);
  assert.deepEqual(db.data.get(runKey), run);
  assert.deepEqual(run, { ...createGuestRun({ ...start, uid: guest.uid, now: run.createdAt }),
    sceneWindows: { room: { after: 10, through: null } } });
  assert.equal(run.guest, true);
  assert.equal(run.title, quest.title);
  assert.equal(run.questRevision, quest.revision);
  assert.deepEqual(run.party, [{ kind: 'guest', recordId: 'visit', name: 'Reisender' }]);
  assert.deepEqual(run.partyKeys, ['guest:visit']);
  assert.deepEqual(run.partyClocks, { 'guest:visit': stamp() });
  assert.equal(run.createdBy, guest.uid);
  assert.deepEqual(run.memberUids, [guest.uid]);
  assert.equal(run.groupName, 'Reisender');
  assert.equal(run.groupModuleId, '');
  assert.deepEqual(run.rewards, []);
  assert.deepEqual(run.rewardPlan, []);
  assert.equal(run.rewardStatus, 'none');
  await assert.rejects(commitQuestOperation(db, other, input), { code: 'already-exists' });
  await assert.rejects(commitQuestOperation(db, guest, { ...input, guestName: 'Andere' }), { code: 'already-exists' });
});

test('any Firebase UID can start by questId alone, without a profile or party record', async () => {
  const db = database({ ['quests/' + quest.id]: quest });
  const { run } = await commitQuestOperation(db, other, { ...start, quest: undefined, questId: quest.id, groupName: 'Reisende' });
  assert.equal(run.createdBy, other.uid);
  assert.equal(run.groupName, 'Reisende');
  assert.equal(run.questId, quest.id);
  assert.equal(run.guest, true);
});

test('the explicit guest path cannot attach real members, another account, or an allocation', async () => {
  const db = database({ 'characters/one': { ownerUid: guest.uid } });
  for (const auth of [null, {}]) await assert.rejects(commitQuestOperation(db, auth, start), { code: 'unauthenticated' });
  for (const name of ['', '  ', 45, null, {}, 'x'.repeat(181)]) {
    await assert.rejects(commitQuestOperation(db, guest, { ...start, guestName: name }), /Gastnamen/);
  }
  for (const fields of [{ party }, { party: [{ kind: 'guest', recordId: 'fake' }] }, { party: null },
    { groupModuleId: 'guild' }, { rewardPlan }, { rewards: quest.rewards }]) {
    await assert.rejects(commitQuestOperation(db, gm, { ...start, ...fields }), { code: 'invalid-argument' });
  }
  await assert.rejects(commitQuestOperation(db, guest, { ...start, stamp: stamp('25:00') }), /Uhrzeit/);
  await assert.rejects(commitQuestOperation(db, guest, { action: 'start', id: start.id, operationId: 'normal', quest, stamp: stamp(), party: [] }), /Gruppenmitglieder/);
  assert.deepEqual([...db.data.keys()], ['characters/one']);
});

test('the creator and moderators share event clocks, progress, places and immutable completion', async () => {
  const db = database({});
  await commitQuestOperation(db, guest, start);
  const place = { name: 'Markt', mapId: 'map', pinId: 'market' };
  const input = { ...log, actors: ['guest:visit'], kind: 'objective', objectiveId: 'find', place };
  const first = await commitQuestOperation(db, guest, input);
  assert.deepEqual(await commitQuestOperation(db, guest, input), first);
  assert.deepEqual(db.data.get(runKey).completedObjectives, ['find']);
  assert.deepEqual(db.data.get(runKey).locations, { 'guest:visit': place });
  await assert.rejects(commitQuestOperation(db, guest, { ...log, operationId: 'stale' }), { code: 'aborted' });
  await assert.rejects(commitQuestOperation(db, guest, { ...finish, expectedRevision: 2, stamp: stamp() }), /zurücklaufen/);
  await commitQuestOperation(db, gm, { ...log, expectedRevision: 2, operationId: 'guide-note' });
  const end = { ...finish, expectedRevision: 3, rewardPlan: [] };
  const completion = await commitQuestOperation(db, guest, end);
  assert.deepEqual(await commitQuestOperation(db, guest, end), completion);
  const run = db.data.get(runKey);
  assert.equal(run.status, 'completed');
  assert.equal(run.rewardStatus, 'none');
  assert.deepEqual(run.rewardPlan, []);
  assert.equal(run.eventCount, 3);
  assert.deepEqual(run.ended, end.stamp);
  assert.deepEqual(run.partyClocks['guest:visit'], end.stamp);
  assert.deepEqual(completion.event.actors, ['guest:visit']);
  await assert.rejects(commitQuestOperation(db, gm, { ...log, operationId: 'late', expectedRevision: 4 }), /Abgeschlossene/);
  assert.ok([...db.data.keys()].every(key => /^quest_(runs|transactions|events)\//.test(key)));
});

test('other visitors cannot act, and a guest cannot represent characters or attach scene evidence', async () => {
  const db = database({ 'comments/existing': { entryId: 'room', serverValidatedMechanics: true, orderKey: 1 } });
  await commitQuestOperation(db, guest, start);
  const snapshot = structuredClone(db.data);
  for (const action of [log, finish]) {
    await assert.rejects(commitQuestOperation(db, other, { ...action, guestName: start.guestName, createdBy: other.uid }), { code: 'permission-denied' });
  }
  for (const fields of [{ actors: ['character:one'] }, { actors: ['guest:other'] }, { actors: [] }, { actors: 'character:one' },
    { actors: ['guest:visit', 'guest:visit'] }, { party }, { groupModuleId: 'guild' },
    { kind: 'evidence', commentId: 'existing' }, { kind: 'evidence', commentId: 'fake' }]) {
    await assert.rejects(commitQuestOperation(db, guest, { ...log, ...fields }), { code: 'invalid-argument' });
  }
  assert.deepEqual(db.data, snapshot);
});

test('neither a guest nor a moderator can ever allocate, claim or consume a notice reward', async () => {
  for (const status of ['completed', 'abandoned']) {
    const db = database({ 'characters/one': { inventory: { items: [] } } });
    await commitQuestOperation(db, guest, start);
    for (const auth of [guest, gm]) {
      await assert.rejects(commitQuestOperation(db, auth, { ...finish, status, rewardPlan }), /keine Belohnungen/);
    }
    await commitQuestOperation(db, status === 'completed' ? gm : guest, { ...finish, status });
    assert.equal(db.data.get(runKey).status, status);
    const snapshot = structuredClone(db.data);
    for (const auth of [guest, gm]) for (const action of ['claim', 'rewards']) {
      await assert.rejects(commitQuestOperation(db, auth, { action, operationId: action, expectedRevision: 2, id: start.id, rewardPlan }), /keine Belohnungen/);
    }
    assert.deepEqual(db.data, snapshot);
    assert.ok([...db.data.keys()].every(key => key === 'characters/one' || /^quest_(runs|transactions|events)\//.test(key)));
  }
});

test('restoring guest runs keeps creator ownership and cannot turn an imported plan into a payment', async () => {
  const source = database({}), target = database({});
  const { run } = await commitQuestOperation(source, guest, start);
  const records = [{ id: run.id, data: run }];
  await restoreQuestBackup(target, 'quest_runs', records);
  await assert.rejects(commitQuestOperation(target, other, finish), { code: 'permission-denied' });
  await commitQuestOperation(target, guest, finish);
  assert.deepEqual(await restoreQuestBackup(target, 'quest_runs', records), { restored: 0, retained: 1 });
  assert.equal(target.data.get(runKey).status, 'completed');
  for (const guestFlag of [true, false]) {
    const db = database({ 'characters/one': { inventory: { items: [] } } });
    await restoreQuestBackup(db, 'quest_runs', [{ id: run.id, data: { ...run, guest: guestFlag, status: 'completed', rewardPlan, rewardStatus: 'ready' } }]);
    const snapshot = structuredClone(db.data);
    await assert.rejects(commitQuestOperation(db, gm, { id: run.id, operationId: 'claim', action: 'claim', expectedRevision: 1 }), { code: 'failed-precondition' });
    assert.deepEqual(db.data, snapshot);
  }
});

test('a guest flag in a follow-up cannot bypass normal ownership or completion checks', async () => {
  const db = database({ 'characters/one': { ownerUid: other.uid, name: 'Person' } });
  const { run } = await commitQuestOperation(db, other, { action: 'start', id: start.id, operationId: 'regular', quest, stamp: stamp(), party });
  assert.equal(run.guest, undefined);
  assert.deepEqual(run.rewards, quest.rewards);
  assert.equal(run.rewardStatus, 'pending');
  await assert.rejects(commitQuestOperation(db, guest, { ...log, guest: true }), { code: 'permission-denied' });
  await assert.rejects(commitQuestOperation(db, other, { ...finish, guest: true, guestName: 'Gast' }), { code: 'permission-denied' });
});
