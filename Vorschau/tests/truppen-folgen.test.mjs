import test from 'node:test';
import assert from 'node:assert/strict';
import { createFormation, templates } from '../Truppenwerkstatt/formation-templates.mjs';
import { addPosts, align, attach, compactView, createDraft, refreshBranches, removePost } from '../Truppenwerkstatt/formation.mjs';
import { CARD, branches, descendants, foldAll, reveal, setFolded, subtreeIds } from '../Truppenwerkstatt/formation-layout.mjs';
import { cardDropPlanner, commitCardDrop } from '../Truppenwerkstatt/card-drop.mjs';
import { arrangeRows, visiblePosts } from '../Truppenwerkstatt/row-layout.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';

function assertLayout(draft) {
  const tree = branches(draft.posts);
  assert.equal(tree.size, draft.posts.length + 1);
  assert.equal(descendants(tree, '').length, draft.posts.length, 'Unerreichbarer Zweig');
  const visible = visiblePosts(draft);
  for (const [i, p] of visible.entries()) {
    assert.ok(p.placed && Number.isFinite(p.x) && Number.isFinite(p.y), p.id);
    for (let j = 0; j < i; j++) {
      const q = visible[j];
      assert.ok(Math.abs(p.x - q.x) >= CARD.width || Math.abs(p.y - q.y) >= CARD.height,
        'Überlappende Karten ' + p.id + ' und ' + q.id);
    }
  }
}

function openAll(draft) {
  foldAll(draft.posts, false);
  refreshBranches(draft);
  assert.equal(visiblePosts(draft).length, draft.posts.length);
  assertLayout(draft);
}

function drag(draft, source, dx, dy, branch, snap) {
  const start = { x: source.x + CARD.width / 2, y: source.y + CARD.height / 2 };
  const before = visiblePosts(draft);
  const plan = cardDropPlanner(draft, before, source.id, { start, branch, snap });
  const drop = plan(dx, dy);
  assert.notEqual(drop.kind, 'blocked');
  commitCardDrop(draft, source.id, drop);
  assert.deepEqual(new Set(visiblePosts(draft)), new Set(before));
}

test('Mitbewegte verborgene Karten weichen beim Öffnen einer bestehenden Karte aus', async () => {
  const draft = createDraft(await createFormation('stadtwache'));
  arrangeRows(draft, '1 4', true);
  const [, source, , , other] = visiblePosts(draft);
  const children = branches(draft.posts).get(source.id);
  const [hidden] = children;
  setFolded(source, children, true);
  const fixed = structuredClone(other);
  drag(draft, source, other.x - hidden.x, other.y - hidden.y, true, false);
  assertLayout(draft);
  openAll(draft);
  assert.deepEqual(other, fixed);
});

test('Das gezielte Anzeigen eines Unterpostens reserviert seinen Platz für das spätere Aufklappen', async () => {
  const draft = createDraft(await createFormation('stadtwache'));
  const [, head] = visiblePosts(draft);
  const children = branches(draft.posts).get(head.id);
  draft.manual = true;
  for (const child of children.slice(0, 2)) {
    setFolded(head, children, true);
    reveal(draft.posts, child.id);
    refreshBranches(draft);
  }
  const { x, y } = children[1];
  openAll(draft);
  assert.deepEqual([children[1].x, children[1].y], [x, y]);
});

test('Nach dem Löschen eines eigenen Zweigs bleibt eine sichtbare Führung ausgewählt', async () => {
  const draft = createDraft(await createFormation('stadtwache'));
  const [original, replacement] = visiblePosts(draft);
  const independent = addPosts(draft, { roleId: original.roleId, count: 1 });
  attach(draft, replacement.id, '');
  attach(draft, original.id, replacement.id);
  foldAll(draft.posts, true);
  refreshBranches(draft);
  const selected = removePost(draft, independent);
  assert.equal(selected, replacement.id);
  assert.deepEqual(visiblePosts(draft), [replacement]);
});

test('Abgelehnte Rollen und ungültige Reihen verändern weder Struktur noch Sichtbarkeit', async () => {
  const draft = createDraft(await createFormation('stadtwache'));
  const before = structuredClone(draft);
  assert.throws(() => addPosts(draft, { role: { title: 'Patrouille' }, parentId: 'fehlt', count: 1 }), /Führung/);
  assert.deepEqual(draft, before);
  assert.throws(() => arrangeRows(draft, '2 0 1', true), /Zahlen/);
  assert.deepEqual(draft, before);
});

// Each run depends only on the seed and array order, never on generated post IDs.
function picker(seed) {
  return values => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return values[Math.floor(seed / 2 ** 32 * values.length)];
  };
}

function edit(draft, pick, step) {
  const visible = visiblePosts(draft);
  const source = pick(visible);
  const tree = branches(draft.posts);
  const family = subtreeIds(draft.posts, source.id);
  const others = draft.posts.filter(p => !family.has(p.id));
  const destination = pick(visible.filter(p => !family.has(p.id)));
  const hidden = draft.posts.filter(p => !visible.includes(p));
  const head = pick(visible.filter(p => tree.get(p.id).length));
  const actions = [
    () => compactView(draft, source.id),
    () => align(draft, pick(['vertical', 'horizontal'])),
    () => arrangeRows(draft, pick(['2 1 4 8', '3', '1 5 2']), pick([false, true])),
    () => addPosts(draft, { roleId: source.roleId, parentId: pick(draft.posts).id, count: 2 }),
    () => addPosts(draft, { role: { ...draft.roles[0], title: 'Wache ' + step }, parentId: source.id, count: 1 }),
    () => {
      const ys = visible.map(p => p.y);
      drag(draft, source, -65, Math.max(...ys) - Math.min(...ys) + 300, pick([true, false]), true);
    },
    () => {
      draft.manual = true;
      attach(draft, source.id, pick(others)?.id ?? '');
    },
    () => openAll(draft),
  ];
  if (destination) actions.push(() => {
    drag(draft, source, destination.x - source.x, destination.y - source.y, pick([true, false]), true);
    assert.equal(source.parentId, destination.id);
  });
  if (draft.posts.length > 3) actions.push(() => {
    const selected = removePost(draft, source.id);
    assert.ok(visiblePosts(draft).some(p => p.id === selected));
  });
  if (head) actions.push(() => {
    setFolded(head, tree.get(head.id), !head.collapsed);
    refreshBranches(draft);
  });
  if (hidden.length) actions.push(() => {
    const target = pick(hidden);
    reveal(draft.posts, target.id);
    refreshBranches(draft);
    assert.ok(visiblePosts(draft).includes(target));
  });
  pick(actions)();
}

for (const { id, name } of templates.filter(t => t.id !== 'leer')) {
  for (const seed of [31, 177, 902]) {
    test(name + ' · 180 aufeinanderfolgende Änderungen · Startwert ' + seed, async () => {
      let draft = createDraft(await createFormation(id));
      const pick = picker(seed);
      for (let step = 1; step <= 180; step++) {
        try {
          edit(draft, pick, step);
          assertLayout(draft);
          if (step % 15 === 0) {
            const loaded = importDraft(JSON.parse(JSON.stringify(draftFile(draft))));
            assert.deepEqual(loaded, draft);
            draft = loaded;
            openAll(structuredClone(draft));
          }
        } catch (error) {
          error.message = 'Schritt ' + step + ' · ' + error.message;
          throw error;
        }
      }
    });
  }
}
