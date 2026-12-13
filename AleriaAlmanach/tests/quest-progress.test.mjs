import test from 'node:test';
import assert from 'node:assert/strict';
import { editQuestObjectives, normalizeQuest } from '../modules/quests/quest-model.js';
import { questCard, renderQuestDetail } from '../modules/quests/quest-view.js';
import { createQuestClaimSubmission } from '../modules/quests/quest-claim-submission.js';

const start = normalizeQuest({ id: 'q', title: 'Reise', objectives: [{ title: 'A' }, { title: 'B' }],
  rewards: [{ kind: 'money', amount: 3, currency: 'gold' }] });
const options = { run: true, catalog: { boards: [], modules: [], maps: [] }, access: { role: 'moderator' } };
const run = { ...start, id: 'run', status: 'completed', party: [{ kind: 'character', recordId: 'p', name: 'Lea' }] };

test('new objectives reserve all existing IDs, including repeated titles and reordered goals', () => {
  const rows = editQuestObjectives('Neu\nA\nB\nA', start.objectives);
  assert.deepEqual(rows.map(row => row.id), ['goal-3', 'goal-1', 'goal-2', 'goal-4']);
  const edited = editQuestObjectives('B\nA\nAnders\nA', rows);
  assert.deepEqual(edited.map(row => row.id), ['goal-2', 'goal-1', 'goal-3', 'goal-4']);
  const after = { ...run, objectives: edited, completedObjectives: ['goal-1'] };
  assert.match(questCard(after, options), /1 \/ 4 Ziele/);
  assert.equal(renderQuestDetail(after, options).match(/✓ A/g)?.length, 1);
  assert.throws(() => normalizeQuest({ ...start, objectives: [rows[0], rows[0]] }), /Kennung/);
});

test('the journal distinguishes a promise, a waived payout, a missing receipt and actual allocations', () => {
  const show = data => renderQuestDetail({ ...run, rewardPlan: [], ...data }, options);
  const empty = show({ rewardStatus: 'none' });
  assert.match(empty, /Ohne Auszahlung/);
  assert.match(empty, /data-action="rewards"/);
  assert.doesNotMatch(empty, /3 Goldtaler|data-action="claim"/);
  assert.doesNotMatch(show({ rewardStatus: 'claimed' }), /3 Goldtaler|Einmalig übergeben/);
  const legacy = show({ rewardStatus: 'claimed', rewardReceipt: { runId: run.id, allocations: [] } });
  assert.match(legacy, /keine Auszahlung/);
  assert.match(legacy, /data-action="rewards"/);
  const paid = show({ rewardStatus: 'claimed', rewardPlan: [{ recordId: 'p', rewards: start.rewards }],
    rewardReceipt: { runId: run.id, allocations: [{ recordId: 'p', copper: 1.9, items: [{ name: '<Test>', quantity: 2 }], honors: [{ title: 'Lob' }] }] } });
  assert.match(paid, /Lea.*1,9 KT.*2 × &lt;Test&gt;.*Lob/);
  assert.doesNotMatch(paid, /3 Goldtaler|data-action="rewards"/);
});

test('a definitive rejection releases the old revision, a lost response keeps the original request', async () => {
  const requests = [];
  const submit = createQuestClaimSubmission(async input => {
    requests.push(input);
    if (requests.length === 1) throw Object.assign(Error('rejected'), { code: 'functions/failed-precondition' });
    if (requests.length === 2) throw Object.assign(Error('offline'), { code: 'functions/unavailable' });
    return { ok: true };
  });
  await assert.rejects(submit({ id: 'run', revision: 3 }, 'u'), /rejected/);
  await assert.rejects(submit({ id: 'run', revision: 4 }, 'u'), /offline/);
  await submit({ id: 'run', revision: 5 }, 'u');
  assert.deepEqual(requests.map(request => request.expectedRevision), [3, 4, 4]);
  assert.notEqual(requests[0].operationId, requests[1].operationId);
  assert.deepEqual(requests[1], requests[2]);
});
