import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
import { commitQuestOperation } from '../src/quests/commit-quest.js';

const auth = { uid: 'mod', token: { aleriaRole: 'moderator' } };
const stamp = { date: { year: 1740, month: 3, day: 9 }, time: '10:00' };
const plan = [{ recordId: 'p', rewards: [{ kind: 'money', currency: 'copper', amount: 1 }] }];
const action = (db, action, expectedRevision, values = {}) => commitQuestOperation(db, auth, {
  action, expectedRevision, id: 'run', operationId: action + '-' + expectedRevision, ...values
});

async function completed(balance = { copper: '0,90' }) {
  const db = database({ 'characters/p': { name: 'Lea', inventory: { items: [], moneyState: balance } } });
  await action(db, 'start', 0, { stamp, party: [{ kind: 'character', recordId: 'p' }],
    quest: { id: 'q', title: 'Reise', rewards: [{ kind: 'money', amount: 3, currency: 'gold' }] } });
  await action(db, 'finish', 1, { stamp, rewardPlan: [] });
  return db;
}

test('an empty distribution closes without a claim and remains correctable', async () => {
  for (const [balance, after] of [[{ copper: '0,90' }, 1.90], [{ totalCopper: '1.234,56' }, 1235.56]]) {
    const db = await completed(balance);
    assert.equal(db.data.get('quest_runs/run').rewardStatus, 'none');
    await assert.rejects(action(db, 'claim', 2), /Zuteilung/);
    assert.equal(db.data.has('quest_reward_claims/run'), false);
    await action(db, 'rewards', 2, { rewardPlan: plan });
    const first = await action(db, 'claim', 3);
    assert.deepEqual(await action(db, 'claim', 3), first);
    assert.equal(db.data.get('characters/p').inventory.moneyState.totalCopper, after);
    await assert.rejects(action(db, 'rewards', 4, { rewardPlan: plan }), /bereits vergeben/);
  }
});

test('only two matching empty historical receipts permit a corrected, once-only payout', async () => {
  const db = await completed();
  const previous = { runId: 'run', actorUid: 'mod', at: '2026-01-01', allocations: [] };
  Object.assign(db.data.get('quest_runs/run'), { rewardStatus: 'claimed', rewardReceipt: previous });
  const correct = () => action(db, 'rewards', 2, { rewardPlan: plan });
  await assert.rejects(correct(), /bereits vergeben/);
  db.data.set('quest_reward_claims/run', { ...previous, allocations: [{ recordId: 'p', copper: 2 }] });
  await assert.rejects(correct(), /bereits vergeben/);
  db.data.set('quest_reward_claims/run', previous);
  await correct();
  await action(db, 'claim', 3);
  assert.deepEqual(db.data.get('quest_reward_claims/run').previousEmptyReceipt, previous);
  assert.equal(db.data.get('characters/p').inventory.moneyState.totalCopper, 1.9);
  await assert.rejects(action(db, 'claim', 4), /bereits ausgezahlt/);
});

test('invalid saved balances reject the entire payment without touching the old inventory', async () => {
  const db = await completed({ copper: '0,001' });
  await action(db, 'rewards', 2, { rewardPlan: plan });
  await assert.rejects(action(db, 'claim', 3), /Eisenpfennig/);
  assert.deepEqual(db.data.get('characters/p').inventory.moneyState, { copper: '0,001' });
  assert.equal(db.data.get('quest_runs/run').rewardStatus, 'ready');
  assert.equal(db.data.has('quest_reward_claims/run'), false);
});
