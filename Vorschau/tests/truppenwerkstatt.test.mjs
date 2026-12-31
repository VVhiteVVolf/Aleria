import test from 'node:test';
import assert from 'node:assert/strict';
import { branches, CARD, descendants, movePosts, subtreeIds } from '../Truppenwerkstatt/formation-layout.mjs';
import { addPosts, align, attach, createDraft, postById, refreshBranches, removePost } from '../Truppenwerkstatt/formation.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';
import { openBook } from '../Truppenwerkstatt/draft-book.mjs';
import { templates, createFormation } from '../Truppenwerkstatt/formation-templates.mjs';
import { showInspector, roleDialog } from '../Truppenwerkstatt/role-editor.mjs';
import { shouldPublish } from '../../netlify/build/site-publish.mjs';

const fresh = async () => createDraft(await createFormation('arians-schiff'));
const mockStorage = () => ({
  raw: null,
  setItem(key, value) { assert.equal(key, 'aleria.truppenwerkstatt.v1'); this.raw = value; },
  getItem() { return this.raw; }
});
const visible = draft => descendants(branches(draft.posts), '', true);
const positions = draft => draft.posts.map(({ x, y }) => [x, y]);

test('Frei verschieben erhält alle Unterstellungen, auch in eingeklappten Zweigen', async () => {
  const draft = await fresh();
  assert.equal(visible(draft).length, 5);
  const officer = visible(draft)[1];
  const saved = structuredClone(draft);
  const ids = subtreeIds(draft.posts, officer.id);
  assert.ok(ids.size > 1);
  movePosts(draft, ids, -52, 33);
  for (const [i, p] of draft.posts.entries()) {
    const before = saved.posts[i];
    assert.equal(p.parentId, before.parentId);
    assert.equal(p.x, before.x - (ids.has(p.id) ? 52 : 0));
    assert.equal(p.y, before.y + (ids.has(p.id) ? 33 : 0));
  }
  draft.manual = true;
  const before = visible(draft).map(p => [p.x, p.y]);
  officer.collapsed = false;
  refreshBranches(draft);
  assert.deepEqual(positions(draft).filter((_, i) => saved.posts[i].placed), before);
  const first = positions(draft);
  officer.collapsed = true;
  refreshBranches(draft);
  officer.collapsed = false;
  refreshBranches(draft);
  assert.deepEqual(positions(draft), first);
  assert.deepEqual(importDraft(draftFile(draft)), draft);
});

test('Automatische Ausrichtung ist stabil und lässt zwischen allen Posten Platz', async () => {
  for (const { id } of templates) {
    const draft = createDraft(await createFormation(id));
    for (const post of draft.posts) post.collapsed = false;
    for (const axis of ['vertical', 'horizontal']) {
      align(draft, axis);
      const points = positions(draft);
      align(draft, axis);
      assert.deepEqual(positions(draft), points);
      for (const [i, p] of draft.posts.entries()) {
        const parent = postById(draft, p.parentId);
        if (parent) assert.ok(axis === 'vertical' ? p.y > parent.y : p.x > parent.x);
        for (const other of draft.posts.slice(i + 1)) {
          assert.ok(Math.abs(other.x - p.x) > CARD.width || Math.abs(other.y - p.y) > CARD.height, id);
        }
      }
    }
  }
});

test('Unterstellung per Auswahl zeigt nur mögliche Vorgesetzte. Weitere Matrosen sind gleichrangig.', async () => {
  const draft = await fresh();
  const container = { querySelector: () => null };
  const top = draft.posts.find(p => !p.parentId);
  showInspector(container, draft, top.id);
  const selector = container.innerHTML.split('name="parentId">')[1].split('</select>')[0];
  assert.match(selector, /value="" selected/);
  assert.equal(selector.match(/<option/g).length, 1);
  const sailor = draft.posts.find(p => draft.roles.find(r => r.id === p.roleId).title === 'Matrose');
  const dialog = roleDialog(draft, sailor.id, true);
  assert.ok(dialog.includes('value="' + sailor.parentId + '" selected'));
  const child = addPosts(draft, { roleId: sailor.roleId, parentId: sailor.parentId, count: 8 });
  assert.equal(draft.posts.length, 62);
  assert.ok(visible(draft).includes(postById(draft, child)));
  assert.equal(draft.posts.filter(p => p.roleId === sailor.roleId).length, 14);
  assert.throws(() => attach(draft, top.id, child), /Unterposten/);
  assert.equal(top.parentId, '');
  const person = draft.posts.find(p => p.person && p.parentId);
  const previous = person.parentId;
  attach(draft, child, person.id);
  removePost(draft, person.id);
  assert.equal(postById(draft, child).parentId, previous);
  assert.equal(draft.posts.length, 61);
});

test('Umhängen, Zurück, Wiederholen, neuer Zweig und Import als unabhängige Kopie', async () => {
  const initial = await fresh();
  const storage = mockStorage();
  const book = openBook(storage, initial);
  const seat = initial.posts.at(-1), root = initial.posts[0].id;
  book.change(d => attach(d, seat.id, root), seat.id);
  assert.equal(postById(book.active(), seat.id).parentId, root);
  assert.equal(book.travel(true, root), seat.id);
  assert.deepEqual(book.active(), initial);
  book.travel(false, root);
  assert.equal(postById(book.active(), seat.id).parentId, root);
  book.travel(true, seat.id);
  book.change(d => { d.name = 'Neue Wache'; }, root);
  assert.equal(book.status().canRedo, false);
  book.add(importDraft(draftFile(book.active())));
  assert.notEqual(book.active().id, initial.id);
  book.change(d => { d.roles[0].title = 'Admiralin'; }, root);
  const reopened = openBook(storage, initial);
  assert.equal(reopened.active().roles[0].title, 'Admiralin');
  reopened.select(initial.id);
  assert.equal(reopened.active().name, 'Neue Wache');
  assert.equal(reopened.active().roles[0].title, initial.roles[0].title);
  assert.equal(reopened.status().canUndo, false);
});

test('Import verwirft ungültige Zeiger, Schleifen, Kennungen und fremde Bildadressen', async () => {
  const initial = await fresh();
  for (const damage of [
    d => { d.posts[0].parentId = d.posts.at(-1).id; },
    d => { d.posts[0].roleId = 'missing'; },
    d => { d.posts[0].parentId = 'missing'; },
    d => { d.posts[0].id = d.posts[1].id; },
    d => { d.posts[0].person.portrait = 'https://example.org/a.png'; },
    d => { d.posts[0].x = Infinity; },
    d => { d.roles[0].icon = 'file:///a.webp'; }
  ]) {
    const next = structuredClone(initial);
    damage(next);
    assert.throws(() => importDraft(draftFile(next)));
  }
  assert.throws(() => importDraft({ type: 'aleria-module' }));
});

test('Defekte und parallel geänderte lokale Entwürfe werden beim Speichern nicht überschrieben', async () => {
  const draft = await fresh();
  const storage = mockStorage();
  const first = openBook(storage, draft);
  const second = openBook(storage, draft);
  first.change(d => { d.name = 'Flottille'; });
  const firstSerial = storage.raw;
  second.change(d => { d.name = 'Trupp'; });
  assert.match(second.status().message, /Anderer Tab/);
  assert.equal(storage.raw, firstSerial);
  storage.raw = '{kaputt';
  const fallback = openBook(storage, draft);
  fallback.change(d => { d.name = 'Wache'; });
  assert.equal(storage.raw, '{kaputt');
  assert.equal(fallback.active().name, 'Wache');
});

test('Nur die vorbereiteten Schiffsvorlagen sind für den Browser vorgesehen', () => {
  assert.equal(shouldPublish('Vorschau/Truppenwerkstatt/build-ship-templates.mjs'), false);
  assert.equal(shouldPublish('Vorschau/Truppenwerkstatt/ship-templates.generated.mjs'), true);
});
