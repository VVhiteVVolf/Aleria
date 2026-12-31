import assert from 'node:assert/strict';
import { buildShipRegistrations, shipEdition } from '../modules/bordorte/bordorte-module.mjs';
import { checkShipBrowser } from './support/ship-browser-preview.mjs';

const ships = ['leere-flasche', 'arians-schiff', 'seebaer'];
const selected = process.argv.slice(2);
for (const id of selected) assert.ok(ships.includes(id), `Unbekanntes Schiff: ${id}`);

for (const id of selected.length ? new Set(selected) : ships) {
  const rows = buildShipRegistrations(id);
  const entries = rows.filter(row => row.entry).map(row => row.entry);
  assert.deepEqual(entries.map(entry => entry.id), ['', '-oberdeck', '-kajueten', '-zwischendeck', '-unterraum']
    .map(suffix => id + suffix));
  const [book, upperDeck, cabins] = entries;
  const { edition } = shipEdition(id);
  assert.deepEqual(book.pages.map(p => p.commentThreadKey), ['deckplan', 'kojenplan', 'mannschaft']);
  assert.ok(upperDeck.pages[0].imageTabs?.length, `Weitere Ansicht auf dem Oberdeck fehlt: ${id}`);
  assert.ok(cabins.pages[0].sessionGuests?.length, `Gast für Kajütentest fehlt: ${id}`);
  await checkShipBrowser(rows, {
    portraits: process.env.BORDORTE_PORTRAITS,
    passages: [cabins, upperDeck].map(entry => `${entry.id}::session:${entry.pages[0].commentThreadKey}`),
    packageUrl: key => new URL(`../../Charakter Archiv Exporte/Module/Bordorte/${edition}/${key}-${edition}.json`, import.meta.url),
    storeUrl: new URL(`../docs/art/bordorte-20261230/${id}/module-import.json`, import.meta.url)
  });
}
