import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { buildCandidates, readCandidates } from '../candidates.mjs';
import { shipOnlyPeople } from '../formation-templates.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) throw Error('build-candidates.mjs [--check]');
const sources = await Promise.all(['roster', 'kingdom'].map(async name => {
  const url = new URL(`../../Herrschaftsverwaltung/${name}.generated.json`, import.meta.url);
  return JSON.parse(await readFile(url, 'utf8'));
}));

// Project only fields used by the search and role editor. No source records or draft data.
const { all } = buildCandidates(...sources, shipOnlyPeople);
const rows = all.map(({ id, name, portrait, sex, age, approximate, relationship, family, kinds, searchText, searchName }) =>
  ({ id, name, portrait, sex, age, approximate, relationship, family, kinds: [...kinds], searchText, searchName }));
rows.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const json = '[\n' + rows.map(row => JSON.stringify(row)).join(',\n') + '\n]\n';
assert.equal(readCandidates(JSON.parse(json)).all.length, all.length);
const target = new URL('../candidates.generated.json', import.meta.url);
if (args.includes('--check')) {
  const actual = (await readFile(target, 'utf8')).replaceAll('\r\n', '\n');
  if (actual !== json) throw Error('Figurenverzeichnis der Truppenwerkstatt bitte neu erzeugen.');
} else await writeFile(target, json);
console.log(all.length + ' Figuren in der Truppenwerkstatt');
