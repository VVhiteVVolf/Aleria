import { boundSpellBooks } from '../modules/domains/bound-spell-books.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { listSpellCatalogEntries } from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { renderSpellListPage } from '../modules/spell-list/spell-list-template.mjs';
import { listSpellCatalogSchools } from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog-schools.js';

const books = listSpellCatalogSchools().map(school => ({
  directory: school.id, entries: listSpellCatalogEntries({ catalog: school.id }), archived: false
}));

// Keep the editorial school descriptions intact. Only the counts are projections.
const index = new URL('../index.html', import.meta.url);
const original = await readFile(index, 'utf8');
const total = books.reduce((sum, book) => sum + book.entries.length, 0);
const counts = new Map(books.map(book => [book.directory, book.entries.length]));
const summary = /\d+ Schulen · \d+ Zauber/;
if (!summary.test(original)) throw new Error('Zahlen der gelehrten Schulen im Magiecodex fehlen.');
const bound = boundSpellBooks();
const baseCounts = new Map(bound.filter(b => !b.directory.startsWith('domaene-')).map(b => [b.directory, b.entries.length]));
const overview = original.replace(/(<span data-bound-count="([^"]+)">)\d+/g, (_, prefix, id) => {
    const count = baseCounts.get(id);
    if (!baseCounts.delete(id)) throw new Error('Doppelte oder unbekannte Basis ' + id);
    return prefix + count;
  })
  .replace(summary, `${books.length} Schulen · ${total} Zauber`)
  .replace(/(<details class="magic-entry" id="([^"]+)"[^\n]*?Gelehrte Schule · )\d+ Zauber/g, (_, prefix, id) => {
    const count = counts.get(id);
    if (!counts.delete(id)) throw new Error('Unbekannte oder doppelte Schule: ' + id);
    return prefix + count + ' Zauber';
  });
if (baseCounts.size) throw new Error('Fehlende Basis im Magiecodex.');
if (counts.size) throw new Error('Fehlende Schule im Magiecodex: ' + [...counts].join(', '));
if (overview !== original) {
  if (process.argv.includes('--check')) throw new Error('Zauberzahlen im Magiecodex veraltet.');
  await writeFile(index, overview, 'utf8');
}

for (const edition of [
  ...books,
  ...bound,
  { directory: 'elementarismus', entries: listSpellCatalogEntries({ revision: 1 }), archived: true }
]) {
  const directory = new URL(`../${edition.directory}/`, import.meta.url);
  const target = new URL('index.html', directory);
  const generated = renderSpellListPage(edition.entries, { archived: edition.archived, volume: edition.volume, catalog: edition.volume ? edition.directory : undefined });
  const current = await readFile(target, 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error; });
  if (process.argv.includes('--check')) {
    if (generated !== current) throw new Error(`Zauberverzeichnis ${edition.directory} veraltet: build:magic ausführen.`);
  } else if (generated !== current) {
    await mkdir(directory, { recursive: true });
    await writeFile(target, generated, 'utf8');
  }
  console.log(`${edition.entries.length} ${edition.directory}-Zauber${edition.archived ? ' (Archivfassung)' : ''} ${process.argv.includes('--check') ? 'geprüft' : 'abgeglichen'}.`);
}
