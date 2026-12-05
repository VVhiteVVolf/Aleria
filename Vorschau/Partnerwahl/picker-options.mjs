import { normalizePersonName } from '../../js/world-identity/person-identity.js';
import { optionList } from './partnerwahl-view.mjs';

export function searchTerms(value) {
  const text = normalizePersonName(value);
  return text ? text.split(' ') : [];
}

// Keep native selects and selected values while avoiding reparsing the same option list.
export function createSelectUpdater() {
  const previous = new WeakMap();
  return (select, placeholder, entries, value = select.value) => {
    let view = previous.get(select);
    const sameEntries = view?.entries === entries || (view?.entries.length === entries.length
      && entries.every(([id, label], position) => id === view.entries[position][0] && label === view.entries[position][1]));
    if (view?.placeholder !== placeholder || !sameEntries) {
      select.innerHTML = optionList(placeholder, entries);
      view = { placeholder, entries, ids: new Set(entries.map(([id]) => id)) };
      previous.set(select, view);
    }
    const selected = view.ids.has(value) ? value : placeholder ? '' : entries[0]?.[0] || '';
    if (select.value !== selected) select.value = selected;
  };
}
