import { getSpellCatalogEntry, listSpellCatalogEntries } from '../spell-catalog.js';
import { boundSchools } from './schools.js';
import { patrons } from './patrons.js';
import { domains } from './domains.js';
import { shared } from './shared.js';

export const foundations = boundSchools.map(({ id, name }) => ({
  id, name, path: id,
  anchor: id === 'celestial' ? 'sakrale-magie' : 'infernale-magie',
  icon: '../Magie/assets/bound/' + (id === 'celestial' ? 'sakrale-magie' : 'infernale-magie') + '.png'
}));

export const domainBooks = patrons.map(({ id, name, path, domain }) => ({
  id: 'domaene-' + id, patron: id, path, domain,
  name: id === 'sylvana' ? 'Sylvana (Sylvanaeth)' : name
}));

const books = new Map([...foundations, ...domainBooks].map(book => [book.id, book]));
export function getBoundBook(id) { return books.get(id); }

function gradedIds(rows) {
  return rows.flatMap((ids, level) => ids.map(id => {
    if (getSpellCatalogEntry(id)?.level !== level) throw new Error('Unbekannter Zauber oder falscher Grad für ' + id);
    return id;
  }));
}

// A single canonical ID can have multiple paths to mastery, never several costs.
const indexes = new Map();
export function boundBookIds(book) {
  if (!indexes.has(book.id)) {
    const ids = book.patron ? gradedIds(domains[book.patron]) : [
      ...listSpellCatalogEntries({ catalog: book.path }).filter(e => e.section === 'basis').map(e => e.id),
      ...gradedIds(shared[book.path])
    ];
    if (ids.length !== new Set(ids).size) throw new Error('Doppelte Zauber in ' + book.id);
    const extra = book.patron === 'nimue' ? listSpellCatalogEntries({ catalog: 'elemente' })
      .filter(e => e.section === 'W' && !ids.includes(e.id)).map(e => e.id) : [];
    indexes.set(book.id, { core: ids, extra, all: [...ids, ...extra] });
  }
  return indexes.get(book.id);
}

export function listBoundBookEntries(book) {
  return boundBookIds(book).all.map(id => getSpellCatalogEntry(id));
}
