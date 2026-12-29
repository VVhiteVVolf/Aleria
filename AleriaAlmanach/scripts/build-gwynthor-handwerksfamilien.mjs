import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { GWYNTHOR_BANNKREIS_PATH, GWYNTHOR_CITY_PATH } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';
import { buildGlynnaerPlaces } from '../modules/gwynthor-handwerksfamilien/glynnaer-places.mjs';
import { buildGlynnaerShop } from '../modules/gwynthor-handwerksfamilien/glynnaer-shop.mjs';
import { buildLlethwynInstrumentShop, buildLlethwynToyShop } from '../modules/gwynthor-handwerksfamilien/llethwyn-shops.mjs';
import {
  buildHandwerksfamilienCharacters, handwerksfamilienCharacterCandidates
} from '../modules/gwynthor-handwerksfamilien/handwerksfamilien-character-content.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artDirectory = 'AleriaAlmanach/assets/gwynthor-handwerksfamilien';
const authoredAt = '2026-12-08T12:00:00.000Z';
const source = 'AleriaAlmanach/scripts/build-gwynthor-handwerksfamilien.mjs';
const tabs = { tab: 'Völker & Kulturen', path: [...GWYNTHOR_CITY_PATH], key: GWYNTHOR_CITY_PATH.at(-1) };
const argumentsFound = process.argv.slice(2);
assert.ok(argumentsFound.every(argument => ['--check', '--modules-only'].includes(argument)), 'Use build-gwynthor-handwerksfamilien.mjs [--check] [--modules-only].');
const modulesOnly = argumentsFound.includes('--modules-only');
const check = argumentsFound.includes('--check');

function asset(key, fallback = '') {
  assert.match(key, /^[a-z0-9-]+(?:\/[a-z0-9-]+)+$/);
  const file = ['webp', 'png'].map(extension => `${artDirectory}/${key}.${extension}`)
    .find(path => existsSync(resolve(root, path)));
  return file ? '/' + file : fallback;
}

const shops = [buildGlynnaerShop(asset), buildLlethwynToyShop(asset), buildLlethwynInstrumentShop(asset)];
const places = buildGlynnaerPlaces(asset);
const registrations = [
  ...shops.map(entry => ({ ...tabs, entry })),
  ...places.map(entry => ({
    tab: tabs.tab,
    key: entry.title,
    path: [...GWYNTHOR_BANNKREIS_PATH, entry.title],
    ...(entry.symbol ? { icon: entry.symbol } : {}),
    entry
  }))
];

const entryIds = new Set(registrations.map(({ entry }) => entry.id));
assert.equal(entryIds.size, registrations.length, 'Duplicate archive entry');
for (const { entry } of registrations) {
  const keys = entry.pages.map(page => page.commentThreadKey);
  assert.ok(keys.every(key => typeof key === 'string' && key.length), `Missing thread key in ${entry.id}`);
  assert.equal(new Set(keys).size, entry.pages.length, `Duplicate thread key in ${entry.id}`);
}

const outputs = new Map([
  ['AleriaAlmanach/modules/gwynthor-handwerksfamilien/handwerksfamilien-data.js',
    renderArchiveSectionRegistration('registerGwynthorHandwerksfamilien', registrations, source)]
]);
for (const { entry, ...section } of registrations) {
  const id = entry.id;
  assert.match(id, /^[a-z0-9-]+$/);
  outputs.set(`Charakter Archiv Exporte/Module/Gwynthorer Handwerksfamilien/${id}.json`, JSON.stringify({
    type: 'aleria-module-package',
    version: 1,
    exportedAt: authoredAt,
    module: { type: 'aleria-module', version: 1, entry, section }
  }, null, 2) + '\n');
}

const characterSources = modulesOnly ? [] : buildHandwerksfamilienCharacters([...shops, ...places]);
for (const character of characterSources) {
  outputs.set(character.sourcePath, JSON.stringify(character, null, 2) + '\n');
}

for (const [path, content] of outputs) {
  const target = resolve(root, path);
  if (check) {
    assert.equal(await readFile(target, 'utf8'), content, `Veraltete Moduldatei: ${path}`);
  } else {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
}
if (!modulesOnly) await importAuthoredCharacters({
  sources: characterSources.map(character => character.sourcePath),
  feature: 'gwynthor-handwerksfamilien',
  familyCandidates: handwerksfamilienCharacterCandidates,
  check
});
console.log(`${registrations.length} Gwynthorer Handwerksmodule und ${characterSources.length} Szenenfiguren ${check ? 'geprüft' : 'erzeugt'}.`);
