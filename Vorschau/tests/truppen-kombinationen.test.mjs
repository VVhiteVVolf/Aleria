import test from 'node:test';
import assert from 'node:assert/strict';
import { createFormation, templates } from '../Truppenwerkstatt/formation-templates.mjs';
import { align, createDraft, postById, refreshBranches } from '../Truppenwerkstatt/formation.mjs';
import { CARD, branches, foldAll, setFolded, subtreeIds } from '../Truppenwerkstatt/formation-layout.mjs';
import { arrangeRows, visiblePosts } from '../Truppenwerkstatt/row-layout.mjs';
import { cardDropPlanner, commitCardDrop } from '../Truppenwerkstatt/card-drop.mjs';
import { openBook } from '../Truppenwerkstatt/draft-book.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';

const layouts = ['vertical', 'horizontal', '2 1 4 8', '4', '1 3'];
const shown = draft => visiblePosts(draft).map(p => p.id).sort();
const links = ({ posts }, source, target) =>
  posts.map(p => [p.id, p.id === source ? target : p.parentId]).sort();

// Sample across the entire list so later branches and lower ranks also occur.
// Neither card may be in the other one's subtree before the first drop.
function combinations(formation) {
  const posts = formation.posts.filter(p => p.parentId);
  const families = new Map(posts.map(p => [p.id, subtreeIds(formation.posts, p.id)]));
  const pairs = [];
  for (const [target, children] of families) {
    if (children.size === 1) continue;
    for (const [source, family] of families) {
      if (!children.has(source) && !family.has(target)) pairs.push({ source, target, family });
    }
  }
  const count = Math.min(20, pairs.length);
  return Array.from({ length: count }, (_, i) => {
    const pair = pairs[Math.floor(i * pairs.length / count)];
    return { ...pair, layout: layouts[i % layouts.length], branch: pair.family.size > 1 && i % 3 !== 2 };
  });
}

function prepare(formation, { target, layout }) {
  const draft = createDraft(formation);
  foldAll(draft.posts, false);
  if (layout === 'horizontal' || layout === 'vertical') align(draft, layout);
  else arrangeRows(draft, layout, true);
  // Manual rows retain the old positions of hidden children until a drop covers them.
  setFolded(postById(draft, target), branches(draft.posts).get(target), true);
  refreshBranches(draft);
  return draft;
}

function checkDrawing(draft, expectedIds) {
  assert.deepEqual(shown(draft), expectedIds);
  for (const post of draft.posts) assert.ok(Number.isFinite(post.x) && Number.isFinite(post.y), post.id);
  const visible = visiblePosts(draft);
  for (const [i, p] of visible.entries()) {
    assert.ok(p.placed, p.id);
    for (let j = 0; j < i; j++) {
      const q = visible[j];
      assert.ok(Math.abs(p.x - q.x) >= CARD.width || Math.abs(p.y - q.y) >= CARD.height,
        'Überlappung zwischen ' + p.id + ' und ' + q.id);
    }
  }
}

function plan(draft, source, destination, branch = false) {
  const post = postById(draft, source);
  const start = { x: post.x + CARD.width / 2, y: post.y + CARD.height / 2 };
  const planner = cardDropPlanner(draft, visiblePosts(draft), source, { start, branch, snap: true });
  return planner(destination.x - post.x, destination.y - post.y);
}

function drop(book, { source, branch, family }, destination, kind, parentId) {
  const before = structuredClone(book.active());
  const preview = plan(book.active(), source, destination, branch);
  assert.equal(preview.kind, kind);
  assert.deepEqual(book.active(), before, 'Die Vorschau verändert den Entwurf');
  book.change(draft => commitCardDrop(draft, source, preview), source);
  const after = book.active();
  assert.deepEqual(links(after), links(before, source, parentId));
  for (const p of before.posts) {
    const moved = branch ? family.has(p.id) : p.id === source;
    const actual = postById(after, p.id);
    assert.equal(actual.x, p.x + (moved ? preview.dx : 0), p.id);
    assert.equal(actual.y, p.y + (moved ? preview.dy : 0), p.id);
  }
  if (kind !== 'dock') {
    const placed = postById(after, source);
    assert.deepEqual([placed.x, placed.y], [destination.x, destination.y]);
  }
  checkDrawing(after, shown(before));
  return after;
}

function verify(formation, scenario) {
  const { source, target } = scenario;
  const draft = prepare(formation, scenario);
  let saved = null;
  const storage = { getItem: () => saved, setItem: (_, value) => { saved = value; } };
  const book = openBook(storage, draft);
  const initial = book.active();
  const leader = postById(initial, target);
  const linked = drop(book, scenario, leader, 'dock', target);
  assert.equal(postById(linked, target).collapsed, true);
  assert.equal(plan(linked, target, postById(linked, source)).kind, 'blocked', 'Kreis im Teilbaum');
  book.travel(true, source);
  assert.deepEqual(book.active(), initial);
  book.travel(false, source);
  assert.deepEqual(book.active(), linked);
  assert.deepEqual(openBook(storage, draft).active(), linked);

  const ys = visiblePosts(linked).map(p => p.y);
  const post = postById(linked, source);
  const free = { x: post.x + 71, y: post.y + Math.max(...ys) - Math.min(...ys) + 3 * CARD.height };
  drop(book, scenario, free, 'detach', '');
  drop(book, scenario, { x: free.x - 19, y: free.y + 13 }, 'move', '');
  const restored = drop(book, scenario, leader, 'dock', target);
  const loaded = importDraft(JSON.parse(JSON.stringify(draftFile(restored))));
  assert.deepEqual(loaded, restored);
  foldAll(loaded.posts, false);
  refreshBranches(loaded);
  checkDrawing(loaded, formation.posts.map(p => p.id).sort());
}

const hierarchies = new Set();
for (const { id, name } of templates.filter(t => t.id !== 'leer')) {
  const formation = await createFormation(id);
  const scenarios = combinations(formation);
  assert.ok(scenarios.length, name);
  for (const scenario of scenarios) {
    const { source, target, branch, layout } = scenario;
    hierarchies.add(JSON.stringify(links(formation, source, target)));
    test([name, layout, branch ? 'Zweig' : 'Posten', source, '→', target].join(' '), () => verify(formation, scenario));
  }
}

test('Mindestens 100 verschiedene Befehlsketten auch ohne Namen, Besetzungen und Koordinaten', t => {
  t.diagnostic('Unterschiedliche Zuordnungen: ' + hierarchies.size);
  assert.ok(hierarchies.size >= 100);
});
