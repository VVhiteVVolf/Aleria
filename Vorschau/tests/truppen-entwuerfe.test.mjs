import test from 'node:test';
import assert from 'node:assert/strict';
import { draftActions } from '../Truppenwerkstatt/draft-actions.mjs';
import { openBook } from '../Truppenwerkstatt/draft-book.mjs';
import { draftFile, importDraft } from '../Truppenwerkstatt/draft-format.mjs';
import { createDraft, badgePath } from '../Truppenwerkstatt/formation.mjs';
import { createFormation, templates } from '../Truppenwerkstatt/formation-templates.mjs';

const fresh = async (id = 'arians-schiff') => createDraft(await createFormation(id));
const memory = (raw = null) => ({
  raw,
  getItem() { return this.raw; },
  setItem(key, value) { assert.equal(key, 'aleria.truppenwerkstatt.v1'); this.raw = value; }
});
const transfer = draft => importDraft(JSON.parse(JSON.stringify(draftFile(draft))));

test('Alle Vorlagen überstehen Dateiexport, Import und Wiederöffnung mit lokalem und leerem Rollenzeichen', async () => {
  for (const { id } of templates) {
    const draft = await fresh(id);
    if (draft.posts.length > 1) {
      draft.posts[0].badge = badgePath('role-anchor');
      draft.posts[1].badge = '';
      draft.posts[1].x = -17.5;
      draft.manual = true;
    }
    const storage = memory();
    assert.deepEqual(transfer(draft), draft, id);
    openBook(storage, draft);
    assert.deepEqual(openBook(storage, await fresh('leer')).active(), draft, id);
  }
});

test('Defekte Einträge verbergen weder andere Entwürfe noch die gültige Auswahl und bleiben unverändert', async () => {
  const first = await fresh('stadtwache'), last = await fresh('seebaer');
  const broken = await fresh();
  broken.roles[0].title = '';
  for (const activeId of [last.id, broken.id, 'fehlt']) {
    const raw = JSON.stringify({ activeId, formations: [first, broken, null, last] });
    const storage = memory(raw);
    const book = openBook(storage, await fresh('leer'));
    assert.deepEqual(book.list(), [first, last]);
    assert.deepEqual(book.active(), activeId === last.id ? last : first);
    assert.match(book.status().message, /beschädigt/);
    book.select(last.id);
    book.change(d => { d.name = 'Sicherung'; });
    assert.equal(transfer(book.active()).name, 'Sicherung');
    assert.equal(storage.raw, raw);
  }
});

test('Doppelte lokale Kennungen bleiben getrennt als Dateien sicherbar', async () => {
  const first = await fresh(), second = await fresh('stadtwache');
  second.id = first.id;
  const raw = JSON.stringify({ activeId: first.id, formations: [first, second] });
  const storage = memory(raw);
  const book = openBook(storage, await fresh('leer'));
  assert.deepEqual(book.active(), first);
  const recovered = book.list()[1];
  assert.notEqual(recovered.id, first.id);
  book.select(recovered.id);
  assert.deepEqual(transfer(book.active()), { ...second, id: recovered.id });
  assert.equal(storage.raw, raw);
});

test('Nach vollem Speicher bleibt die Bearbeitung exportierbar und kann beim nächsten Speichern erneut gesichert werden', async () => {
  const storage = memory(), draft = await fresh('stadtwache');
  const book = openBook(storage, draft);
  const save = storage.setItem;
  storage.setItem = () => { throw Error('Speicher voll'); };
  book.change(d => { d.name = 'Hafenwache'; });
  assert.match(book.status().message, /fehlgeschlagen/);
  assert.deepEqual(openBook(storage, draft).active(), draft);
  assert.equal(transfer(book.active()).name, 'Hafenwache');
  storage.setItem = save;
  book.change(d => { d.posts[0].badge = badgePath('role-tower'); });
  assert.equal(book.status().message, 'Lokal gespeichert');
  assert.deepEqual(openBook(storage, draft).active(), book.active());
});

test('Kopieren, Einlesen, Umbenennen und Rückgängig unterscheiden gleichnamige Entwürfe', async () => {
  const storage = memory(), original = await fresh('stadtwache');
  const book = openBook(storage, original);
  book.add(original, true);
  book.add(original, true);
  book.add(transfer(original));
  book.add(await fresh('leer'));
  const selected = book.active().id;
  book.change(d => { d.name = original.name; });
  assert.deepEqual(book.list().map(d => d.name), [
    'Stadtwache', 'Stadtwache · Kopie', 'Stadtwache · Kopie (2)', 'Stadtwache (2)', 'Stadtwache (3)'
  ]);
  assert.equal(new Set(book.list().map(d => d.id)).size, 5);
  book.travel(true);
  assert.equal(book.active().name, 'Neue Einheit');
  book.travel(false);
  assert.equal(book.active().id, selected);
  const reopened = openBook(storage, original);
  assert.deepEqual(reopened.list(), book.list());
  reopened.discard(selected);
  assert.deepEqual(openBook(storage, original).active(), original);
});

test('Beim Umbenennen wird der alte Schiffsname vor der Nummerierung korrigiert', async () => {
  const storage = memory(), original = await fresh();
  const book = openBook(storage, original);
  book.add(await fresh('leer'));
  book.change(d => { d.name = ' Adroddwr straeon '; });
  assert.equal(book.active().name, 'Adroddwr Straeon (2)');
  assert.deepEqual(openBook(storage, original).list(), book.list());
  book.change(d => { d.name = 'Adroddwr straeon – Hafenwache'; });
  assert.equal(book.active().name, 'Adroddwr straeon – Hafenwache');
});

test('Import weist doppelte Figuren auch in verborgenen Zweigen ab und lässt Namensvettern zu', async () => {
  const draft = await fresh();
  const first = draft.posts[0].person;
  const hidden = draft.posts.find(p => !p.placed);
  hidden.person = { ...first, id: ' ' + first.id + ' ' };
  assert.throws(() => transfer(draft), /mehreren Posten/);
  hidden.person.id = 'zweite-person';
  assert.deepEqual(transfer(draft), draft);
  for (const malformed of [null, { roles: [null] }, { roles: [], posts: [null] }]) {
    assert.throws(() => transfer(malformed), /unvollständig oder ungültig/);
  }
});

test('Dateiauswahl mit BOM, Abbruch und fehlerhafte Folgeimporte überschreiben die Auswahl nicht', async () => {
  const storage = memory(), book = openBook(storage, await fresh());
  const errors = [];
  let read;
  const file = { addEventListener(type, listener) { assert.equal(type, 'change'); read = listener; } };
  draftActions({ file, book, dialogs: { close() {} }, reset() {}, error: message => errors.push(message) });
  const next = await fresh('stadtwache');
  file.files = [{ text: async () => '\uFEFF' + JSON.stringify(draftFile(next)) }];
  await read();
  assert.equal(book.active().name, next.name);
  assert.notEqual(book.active().id, next.id);
  assert.equal(file.value, '');
  const saved = storage.raw;
  for (const bad of [[], [{ text: async () => '{' }], [{ text: async () => '{"type":"aleria-module"}' }]]) {
    file.files = bad;
    await read();
    assert.equal(storage.raw, saved);
  }
  assert.equal(errors.length, 2);
  assert.ok(errors.every(text => text.startsWith('Import fehlgeschlagen.')));
});

test('Zwei rasch gewählte Dateien bleiben in Auswahlreihenfolge und die letzte wird aktiv', async () => {
  const book = openBook(memory(), await fresh('leer'));
  let read;
  const file = { addEventListener(type, listener) { read = listener; } };
  draftActions({ file, book, dialogs: { close() {} }, reset() {}, error: assert.fail });
  const first = await fresh(), second = await fresh('stadtwache');
  const slow = Promise.withResolvers();
  file.files = [{ text: () => slow.promise }];
  const older = read();
  file.files = [{ text: async () => JSON.stringify(draftFile(second)) }];
  const later = read();
  slow.resolve(JSON.stringify(draftFile(first)));
  await Promise.all([older, later]);
  assert.deepEqual(book.list().map(d => d.name), ['Neue Einheit', first.name, second.name]);
  assert.equal(book.active().name, second.name);
});

test('Der asynchrone Modul-Export verwendet den beim Klick aktiven Entwurf', async t => {
  const book = openBook(memory(), await fresh('stadtwache'));
  const original = book.active();
  book.add(await fresh('seebaer'));
  const chosen = book.active();
  const actions = draftActions({ book, file: { addEventListener() {} } });
  let blob, filename;
  t.mock.method(URL, 'createObjectURL', data => { blob = data; return 'blob:fixture'; });
  t.mock.method(globalThis, 'setTimeout', run => run());
  const previous = globalThis.document;
  globalThis.document = { createElement: () => ({ click() { filename = this.download; } }) };
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const pending = actions.almanach();
  book.select(original.id);
  await pending;
  const data = JSON.parse(await blob.text());
  assert.equal(filename, 'Der-Seebär-Modul.json');
  assert.equal(data.entry.title, chosen.name);
  assert.equal(data.entry.id, 'truppe-' + chosen.id);
  assert.deepEqual(book.active(), original);
});
