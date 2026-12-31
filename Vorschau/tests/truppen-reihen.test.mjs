import test from 'node:test';
import assert from 'node:assert/strict';
import { addPosts, createDraft, refreshBranches } from '../Truppenwerkstatt/formation.mjs';
import { createFormation } from '../Truppenwerkstatt/formation-templates.mjs';
import { rowSizes, applyRows, arrangeRows, readRows, rowDropPlanner, visiblePosts } from '../Truppenwerkstatt/row-layout.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';
import { CARD } from '../Truppenwerkstatt/formation-layout.mjs';

const rows = draft => readRows(visiblePosts(draft)).map(r => r.posts.map(p => p.id));
const assignments = draft => draft.posts.map(({ id, parentId, person, roleId }) => ({ id, parentId, person, roleId }));
const ship = async () => createDraft(await createFormation('arians-schiff'));

test('Die Korrektur des Schiffsnamens erfasst alte Standardentwürfe und lässt persönliche Namen unverändert', async () => {
  const draft = await ship();
  assert.equal(draft.name, 'Adroddwr Straeon');
  for (const suffix of ['', ' (2)', ' · Kopie', ' (3) · Kopie (2)']) {
    const old = { ...draft, name: 'Adroddwr straeon' + suffix };
    assert.deepEqual(importDraft(draftFile(old)), { ...draft, name: draft.name + suffix });
  }
  const own = { ...draft, name: 'Adroddwr straeon – Hafenwache' };
  assert.deepEqual(importDraft(draftFile(own)), own);
});

test('15 Posten bilden frei gewählte Reihen mit 2, 1, 4 und 8 Karten', async () => {
  const draft = createDraft(await createFormation('leer'));
  const leader = addPosts(draft, { role: { title: 'Hauptmann' }, count: 2 });
  addPosts(draft, { role: { title: 'Wache' }, count: 13, parentId: leader });
  const original = assignments(draft);
  draft.posts[0].collapsed = true;
  arrangeRows(draft, '2 1 4 8', true);
  assert.deepEqual(rows(draft).map(r => r.length), [2, 1, 4, 8]);
  for (const row of readRows(draft.posts)) {
    assert.equal(row.posts[0].x + row.posts.at(-1).x, 0);
    row.posts.slice(1).forEach((post, index) => assert.ok(post.x - row.posts[index].x > CARD.width));
  }
  assert.deepEqual(assignments(draft), original);
  assert.deepEqual(rowSizes('2 / 1, 4-8', 27), [2, 1, 4, 8, 8, 4]);
  assert.deepEqual(rowSizes('2', 7), [2, 2, 2, 1]);
  for (const invalid of ['', '0', '-1', '1.9', '2 0 1', 'x']) assert.throws(() => rowSizes(invalid, 8));
});

test('Einfügeposition bleibt beim Ziehen stabil, einschließlich Wechsel der Reihen und neuer Zwischenreihe', async () => {
  const draft = await ship();
  arrangeRows(draft, '2 1 2');
  const original = assignments(draft);
  const [[a,b], [c], [d,e]] = rows(draft);
  const before = structuredClone(draft);
  const plan = rowDropPlanner(visiblePosts(draft), a);
  assert.equal(plan(0, 0).places, null);
  const next = plan(234, 0);
  assert.equal(next.index, 2);
  assert.deepEqual(next, plan(234, 0));
  assert.deepEqual(draft, before);
  applyRows(draft, next.places);
  assert.deepEqual(rows(draft), [[b,a],[c],[d,e]]);
  const gap = rowDropPlanner(visiblePosts(draft), e)(-117, -243);
  assert.equal(gap.created, true);
  assert.equal(gap.row, 2);
  applyRows(draft, gap.places);
  assert.deepEqual(rows(draft), [[b,a],[e],[c],[d]]);
  applyRows(draft, rowDropPlanner(visiblePosts(draft), d)(-152, -162).places);
  assert.deepEqual(rows(draft), [[b,a],[e],[d,c]]);
  assert.deepEqual(assignments(draft), original);
  assert.deepEqual(importDraft(draftFile(draft)), draft);
});

test('Neue Reihen über und unter dem Plan sowie wieder geöffnete Zweige bleiben überschneidungsfrei', async () => {
  const draft = await ship();
  const [[head], [a,b,c,d]] = rows(draft);
  applyRows(draft, rowDropPlanner(visiblePosts(draft), a)(0, -315).places);
  assert.deepEqual(rows(draft), [[a],[head],[b,c,d]]);
  applyRows(draft, rowDropPlanner(visiblePosts(draft), b)(0, 140).places);
  assert.deepEqual(rows(draft), [[a],[head],[c,d],[b]]);
  for (const p of draft.posts) p.collapsed = false;
  refreshBranches(draft);
  assert.equal(visiblePosts(draft).length, 54);
  for (const [i, p] of draft.posts.entries()) {
    assert(draft.posts.slice(i+1).every(q => Math.abs(p.x-q.x) >= CARD.width || Math.abs(p.y-q.y) >= CARD.height));
  }
});
