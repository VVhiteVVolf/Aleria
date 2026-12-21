import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { listSpellCatalogEntries } from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { renderSpellListPage } from '../modules/spell-list/spell-list-template.mjs';

test('Restitution page is generated, linked from the learned schools and has no executable revival placeholders', async () => {
  const pageUrl = new URL('../restitution/index.html', import.meta.url);
  const page = await readFile(pageUrl, 'utf8');
  assert.equal(page, renderSpellListPage(listSpellCatalogEntries({ catalog: 'restitution' })));
  assert.equal((page.match(/data-spell data-section=/g) || []).length, 59);
  assert.equal((page.match(/data-spell-section aria-labelledby=/g) || []).length, 3);
  assert.equal((page.match(/\?zauberkatalog=restitution-/g) || []).length, 59);
  assert.match(page, /<h1>Restitution<\/h1>/);
  assert.match(page, /Magie \/ Die gelehrten Schulen/);
  assert.doesNotMatch(page, /Aktuelle Vorlage im Archiv öffnen|\bon(?:click|input|change)=/);
  assert.doesNotMatch(page, /spell-pending|Rückruf des letzten Funkens/);
  assert.match(page, /name="grade"/);
  assert.match(page, /<option value="4">Grad 4<\/option>/);
  assert.match(page, /<option value="10">Grad 10<\/option>/);
  for (const [, path] of page.matchAll(/(?:src|href)="([^"#?]+)"/g)) await access(new URL(path, pageUrl));
  const parent = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(parent.match(/<details[^>]+id="restitution"[\s\S]*?<\/details>/)[0], /href="restitution\/index.html"/);
});
