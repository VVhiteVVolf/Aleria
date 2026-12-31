import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { CARD, CARD_SPACING, branches, childPosition, foldAll, setFolded, touchesCard } from '../Truppenwerkstatt/formation-layout.mjs';
import { addPosts, align, assignBadge, attach, createDraft, postBadge, postById, badgePath, roleOf, refreshBranches } from '../Truppenwerkstatt/formation.mjs';
import { createFormation } from '../Truppenwerkstatt/formation-templates.mjs';
import { visiblePosts } from '../Truppenwerkstatt/row-layout.mjs';
import { cardDropPlanner, commitCardDrop } from '../Truppenwerkstatt/card-drop.mjs';
import { badgeName, badgePalettes } from '../Truppenwerkstatt/badge-catalog.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';

const ship = async () => createDraft(await createFormation('arians-schiff'));
const shown = d => visiblePosts(d).map(p => p.id).sort();

function planner(draft, source, options = {}) {
  const start = { x: source.x + CARD.width / 2, y: source.y + CARD.height / 2 };
  const plan = cardDropPlanner(draft, visiblePosts(draft), source.id, { start, snap: true, ...options });
  return (target, dx = 0, dy = 0) => plan(target.x - source.x + dx, target.y - source.y + dy);
}

function checkSpacing(draft) {
  const visible = visiblePosts(draft);
  for (const [i, p] of visible.entries()) {
    assert.ok(!visible.slice(i + 1).some(q => touchesCard(p, q)), 'Freier Platz für ' + p.id);
  }
}

test('Auf eine Karte, unter sie oder an den Rand ziehen hat drei eindeutig sichtbare Ziele', async () => {
  const d = await ship();
  const [, from, to] = visiblePosts(d);
  const original = structuredClone(d);
  const plan = planner(d, from);
  const docked = plan(to);
  assert.equal(docked.kind, 'dock');
  assert.deepEqual(plan(childPosition(to, false)), docked);
  assert.equal(plan(to, CARD.width / 4).kind, 'row');
  assert.equal(plan(to, 0, CARD.height / 2 + 5).kind, 'dock');
  assert.equal(plan(from, 33, 180).kind, 'detach');
  assert.deepEqual(d, original);
  commitCardDrop(d, from.id, docked);
  assert.equal(from.parentId, to.id);
  assert.equal(to.collapsed, true);
  assert.deepEqual(shown(d), shown(original));
  assert.equal(d.manual, true);
  assert.equal(from.x, to.x);
  assert.equal(from.y, childPosition(to, false).y);
  checkSpacing(d);
  assert.deepEqual(importDraft(draftFile(d)), d);
});

test('Bereits besuchte und eingeklappte Zweige geben den neuen Andockplatz frei', async () => {
  const d = await ship();
  const [, from, to] = visiblePosts(d);
  d.manual = true;
  to.collapsed = false;
  refreshBranches(d);
  const old = d.posts.find(p => p.parentId === to.id);
  to.collapsed = true;
  const docked = planner(d, from)(to);
  assert.equal(from.x + docked.dx, old.x);
  assert.equal(from.y + docked.dy, old.y);
  commitCardDrop(d, from.id, docked);
  assert.ok(!visiblePosts(d).includes(old));
  assert.ok(visiblePosts(d).includes(from));
  setFolded(to, branches(d.posts).get(to.id), false);
  refreshBranches(d);
  assert.ok(visiblePosts(d).includes(old));
  checkSpacing(d);
});

test('Eine neue Rolle in einem früher geöffneten Zweig überdeckt beim Wiederöffnen keine alte Karte', async () => {
  const d = await ship();
  const [, from, to] = visiblePosts(d);
  const children = branches(d.posts).get(to.id);
  d.manual = true;
  setFolded(to, children, false);
  refreshBranches(d);
  setFolded(to, children, true);
  const before = shown(d);
  const added = addPosts(d, { roleId: from.roleId, parentId: to.id, count: 1 });
  assert.deepEqual(shown(d), [...before, added].sort());
  setFolded(to, branches(d.posts).get(to.id), false);
  refreshBranches(d);
  assert.equal(visiblePosts(d).length, before.length + 1 + children.length);
  checkSpacing(d);
});

test('Nur die angehängten Posten bleiben sichtbar, auch nach Import und Neuausrichtung', async () => {
  const d = await ship();
  const [top, first, second, third] = visiblePosts(d);
  const initial = shown(d);
  attach(d, first.id, second.id);
  attach(d, third.id, second.id);
  assert.deepEqual(shown(d), initial);
  const added = addPosts(d, { roleId: first.roleId, parentId: second.id, count: 1 });
  const expected = [...initial, added].sort();
  assert.deepEqual(shown(d), expected);
  const loaded = importDraft(draftFile(d));
  assert.deepEqual(loaded, d);
  for (const axis of ['horizontal', 'vertical']) {
    align(loaded, axis);
    checkSpacing(loaded);
    assert.deepEqual(shown(loaded), expected);
  }
  attach(loaded, first.id, '');
  assert.equal(postById(loaded, first.id).shownWhileCollapsed, undefined);
  assert.deepEqual(shown(loaded), expected);
  foldAll(loaded.posts, false);
  assert.equal(shown(loaded).length, loaded.posts.length);
  foldAll(loaded.posts, true);
  assert.deepEqual(shown(loaded), [top.id, first.id].sort());
  assert.ok(loaded.posts.every(p => !p.shownWhileCollapsed));
});

test('Bei einer verborgenen Führung erscheint nur der benötigte Pfad', async () => {
  const d = await ship();
  const [, from, to] = visiblePosts(d);
  const target = d.posts.find(p => p.parentId === to.id);
  const initial = shown(d);
  d.manual = true;
  attach(d, from.id, target.id);
  assert.deepEqual(shown(d), [...initial, target.id].sort());
  checkSpacing(d);
});

test('Beim Lösen bleibt der ganze Zweig intakt und der neue Anfang frei verschiebbar', async () => {
  const d = await ship();
  const [captain, officer, other] = visiblePosts(d);
  officer.collapsed = false;
  refreshBranches(d);
  const linked = structuredClone(d);
  const detach = planner(d, officer, { branch: true })(officer, 83, 653);
  assert.equal(detach.kind, 'detach');
  commitCardDrop(d, officer.id, detach);
  assert.equal(officer.parentId, '');
  for (const p of d.posts) {
    const before = postById(linked, p.id);
    assert.equal(p.x - before.x, detach.ids.has(p.id) ? 83 : 0);
    assert.equal(p.y - before.y, detach.ids.has(p.id) ? 653 : 0);
    if (p !== officer) assert.equal(p.parentId, before.parentId);
  }
  const nudge = planner(d, officer)(officer, -23, 12);
  assert.equal(nudge.kind, 'move');
  commitCardDrop(d, officer.id, nudge);
  assert.equal(officer.parentId, '');
  const next = planner(d, other)(officer);
  commitCardDrop(d, other.id, next);
  assert.equal(other.parentId, officer.id);
  assert.equal(officer.parentId, '');
  assert.deepEqual(captain, postById(linked, captain.id));
  checkSpacing(d);
  assert.deepEqual(importDraft(draftFile(d)), d);
});

test('Beim Einrasten kann ein verschobener Zweig keine andere Karte verdecken', async () => {
  const d = await ship();
  const [, from, neighbour] = visiblePosts(d);
  const original = structuredClone(d);
  const plan = planner(d, from, { branch: true });
  const invalid = plan(from, CARD.width / 2);
  assert.equal(invalid.kind, 'blocked');
  assert.equal(invalid.targetId, neighbour.id);
  commitCardDrop(d, from.id, invalid);
  assert.deepEqual(d, original);
  assert.equal(plan(neighbour).kind, 'dock');
  assert.equal(plan(from, -40, 0).kind, 'move');
  const slide = plan(from, 32, -20);
  assert.equal(slide.kind, 'move');
  assert.equal(slide.dy, -20);
  assert.equal(from.x + slide.dx, neighbour.x - CARD_SPACING.x);
  commitCardDrop(d, from.id, slide);
  checkSpacing(d);
  assert.equal(planner(d, from, { branch: true, snap: false })(from, CARD.width / 2).kind, 'move');
});

test('Eigene Unterposten sperren die Verbindung und freie Bewegungen lassen die Führung bestehen', async () => {
  const d = await ship();
  const [top, from, to] = visiblePosts(d);
  assert.equal(planner(d, top)(to).kind, 'blocked');
  const plan = planner(d, from, { snap: false });
  assert.equal(plan(to).kind, 'move');
  const far = plan(from, 12, 550);
  commitCardDrop(d, from.id, far);
  assert.equal(from.parentId, top.id);
  assert.equal(from.y, to.y + 550);
});

test('Alle fünf Bildbögen und alte Amtszeichen sind im Katalog eindeutig und verfügbar', async () => {
  const labels = badgePalettes.flatMap(p => Object.entries(p.badges));
  assert.deepEqual(badgePalettes.slice(0, 5).map(p => Object.keys(p.badges).length), [9, 9, 9, 9, 9]);
  assert.equal(new Set(labels.map(([key]) => key)).size, labels.length);
  for (const [key, name] of labels) {
    assert.equal(badgeName(badgePath(key)), name);
    await access(new URL('../../' + badgePath(key), import.meta.url));
  }
});

test('Einzelnes Zeichen erhält die gemeinsame Rolle und bleibt beim Import erhalten', async () => {
  const d = await ship();
  const group = d.posts.filter(p => roleOf(d, p).title === 'Matrose');
  const first = group[0];
  const old = structuredClone(first);
  const oldRole = roleOf(d, first);
  assignBadge(d, first.id, badgePath('role-knot'), false);
  assert.ok(group.every(p => roleOf(d, p).icon === badgePath('role-knot')));
  assignBadge(d, first.id, badgePath('role-lantern'), true);
  assert.deepEqual(first, { ...old, badge: badgePath('role-lantern') });
  assert.equal(postBadge(first, roleOf(d, first)), badgePath('role-lantern'));
  assert.ok(group.slice(1).every(p => roleOf(d, p) === oldRole && oldRole.icon === badgePath('role-knot')));
  assert.deepEqual(importDraft(draftFile(d)), d);
  assignBadge(d, first.id, '', true);
  assert.equal(postBadge(first, oldRole), '');
  assignBadge(d, first.id, badgePath('role-compass'), false);
  assert.ok(group.every(p => p.badge === undefined && postBadge(p, oldRole) === badgePath('role-compass')));
  first.badge = 'https://example.org/a.png';
  assert.throws(() => importDraft(draftFile(d)));
});
