import { getBoundBook, listBoundBookEntries } from '../spell-catalog/gebundene-magie/books.js';
import { getCharacterArchiveEntrySearchText, getCharacterArchiveKind, normalizeArchiveSearchText } from './character-archive-model.js?v=20260928-equipment-art-v4';
import { matchesCharacterArchiveKind } from './character-archive-attack-groups.js?v=20260928-equipment-art-v4';
import { isExplicitCharacterArchiveVariant } from './character-archive-entry-equivalence.js';
import { getSpellCatalogEntry, listSpellCatalogEntries } from '../spell-catalog/spell-catalog.js';
import { getSpellCatalogSchool } from '../spell-catalog/spell-catalog-schools.js';

const collator = new Intl.Collator('de', { sensitivity: 'base', numeric: true });

export function matchesArchiveSource(entry, source = 'all') {
  if (source === 'all') return true;
  if (source === 'system') return entry.builtin === true;
  if (source === 'custom') return !entry.builtin && isExplicitCharacterArchiveVariant(entry);
  const kind = source === 'register' ? 'item-register' : source;
  return (entry.sources || []).some(item => item.kind === kind);
}

// Rebuild only when the archive changes, never on every keystroke.
export function createCharacterArchiveIndex(entries = []) {
  return entries.map(entry => ({ entry, search: getCharacterArchiveEntrySearchText(entry) }));
}

// Only a link from the printed catalogue requests an entire edition. A free-text
// search for "Illusion" may also find personal spells or rules of other schools.
export function resolveArchiveCatalogLink(value) {
  const token = String(value ?? '').trim();
  if (!token) return null;
  const book = getBoundBook(token);
  const school = book ?? getSpellCatalogSchool(token === 'elementarismus' ? 'elemente' : token);
  if (!school) return getSpellCatalogEntry(token) ? { kind: 'spell', search: token } : null;
  const entries = book ? listBoundBookEntries(book) : listSpellCatalogEntries({ catalog: school.id });
  return {
    kind: 'spell', search: school.name,
    catalogEditions: new Map(entries.map(({ id, revision }) => [id, revision]))
  };
}

export function queryCharacterArchive(index, { search = '', kind = 'all', source = 'all', sort = 'name', picker = null, catalogEditions = null } = {}) {
  const catalogId = String(search).trim();
  const revision = !catalogEditions && catalogId ? getSpellCatalogEntry(catalogId)?.revision : null;
  const exactId = revision != null || (!catalogEditions && catalogId && index.some(({ entry }) => entry.data?.catalogReference?.id === catalogId));
  const terms = normalizeArchiveSearchText(search).split(' ').filter(Boolean);
  return index.filter(({ entry, search: text }) => {
    if (picker ? entry.kind !== picker.kind && !entry.alternateKinds?.includes(picker.kind) : !matchesCharacterArchiveKind(entry, kind)) return false;
    if (!matchesArchiveSource(entry, source)) return false;
    const ref = entry.data?.catalogReference;
    if (catalogEditions) return ref && catalogEditions.has(ref.id) && catalogEditions.get(ref.id) === ref.revision;
    if (exactId) return ref?.id === catalogId && (revision == null || ref.revision === revision);
    return terms.every(term => text.includes(term));
  }).map(item => item.entry).sort((a, b) => {
    if (sort === 'newest') {
      const order = (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
      if (order) return order;
    }
    if (sort === 'kind') {
      const order = collator.compare(getCharacterArchiveKind(a.kind).label, getCharacterArchiveKind(b.kind).label);
      if (order) return order;
    }
    return collator.compare(a.name, b.name) || collator.compare(a.id, b.id);
  });
}
