import { newId } from './formation.mjs';
import { draftName, readFormation } from './draft-format.mjs';

const storageKey = 'aleria.truppenwerkstatt.v1';

// Recovery stays in memory. Keep the original payload intact for later repair.
function restoreBook(raw) {
  const stored = JSON.parse(raw);
  if (!Array.isArray(stored?.formations)) throw Error('Entwurfsbuch fehlt.');
  const ids = new Set(), formations = [];
  let damaged = false;
  for (const data of stored.formations) {
    let draft;
    try { draft = readFormation(data); }
    catch { damaged = true; continue; }
    if (ids.has(draft.id)) {
      draft.id = newId();
      damaged = true;
    }
    ids.add(draft.id);
    formations.push(draft);
  }
  if (!formations.length) throw Error('Kein Entwurf lesbar.');
  const activeId = ids.has(stored.activeId) ? stored.activeId : formations[0].id;
  return { book: { activeId, formations }, damaged: damaged || activeId !== stored.activeId };
}

export function openBook(storage, initial) {
  let book, previous, blocked = false;
  let message = '';
  try {
    previous = storage.getItem(storageKey);
    if (previous !== null) {
      const loaded = restoreBook(previous);
      book = loaded.book;
      blocked = loaded.damaged;
      if (blocked) message = 'Entwurfsbuch beschädigt. Lesbare Entwürfe bitte als Dateien sichern.';
    }
  } catch {
    blocked = true;
    message = 'Lokale Daten nicht lesbar. Bitte als Datei sichern.';
  }
  if (!book) {
    const formation = readFormation(initial);
    book = { activeId: formation.id, formations: [formation] };
  }
  const undo = [], redo = [];
  const active = () => book.formations.find(f => f.id === book.activeId);
  function availableName(base, exceptId) {
    const names = new Set(book.formations.filter(f => f.id !== exceptId).map(f => f.name));
    let name = base;
    for (let suffix = 2; names.has(name); suffix++) name = base + ' (' + suffix + ')';
    return name;
  }
  function save() {
    if (blocked) return;
    try {
      if (storage.getItem(storageKey) !== previous) {
        blocked = true;
        message = 'Anderer Tab geändert. Als Datei sichern und neu laden.';
        return;
      }
      const next = JSON.stringify(book);
      storage.setItem(storageKey, next);
      previous = next;
      message = 'Lokal gespeichert';
    } catch { message = 'Speichern fehlgeschlagen. Bitte als Datei sichern.'; }
  }
  function select(id) {
    if (!book.formations.some(f => f.id === id)) throw Error('Entwurf fehlt.');
    book.activeId = id;
    undo.length = redo.length = 0;
    save();
  }
  function replace(draft) {
    book.formations[book.formations.indexOf(active())] = draft;
    save();
  }
  function change(edit, selection) {
    const draft = structuredClone(active());
    const next = edit(draft);
    if (draft.name !== active().name) draft.name = availableName(draftName(draft.name), draft.id);
    undo.push({ draft: active(), selection });
    if (undo.length > 50) undo.shift();
    redo.length = 0;
    replace(draft);
    return typeof next === 'string' ? next : selection;
  }
  function travel(back, selection) {
    const from = back ? undo : redo, to = back ? redo : undo;
    if (!from.length) return selection;
    to.push({ draft: active(), selection });
    const state = from.pop();
    replace(state.draft);
    return state.selection;
  }
  function add(data, copy = false) {
    const draft = readFormation(data);
    draft.id = newId();
    draft.name = availableName(draft.name + (copy ? ' · Kopie' : ''));
    book.formations.push(draft);
    select(draft.id);
  }
  function discard(id) {
    if (book.formations.length < 2) throw Error('Lege vor dem Entfernen einen weiteren Entwurf an.');
    book.formations = book.formations.filter(f => f.id !== id);
    if (id === book.activeId) select(book.formations[0].id);
    else save();
  }
  if (previous === null) save();
  else if (!blocked) message = 'Lokal gespeichert';
  return { active, change, travel, add, select, discard, list: () => book.formations,
    status: () => ({ message, canUndo: !!undo.length, canRedo: !!redo.length }) };
}
