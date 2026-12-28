import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { childAvatars } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-avatars.mjs';
import { projectWaisenhausCharacters } from '../lib/gwynthor-waisenhaus-characters.mjs';
import { importAuthoredCharacters } from './import-authored-characters.mjs';

const [mode = '--plan', ...extra] = process.argv.slice(2);
assert(!extra.length && ['--plan', '--check', '--write'].includes(mode), 'Erwartet wird --plan, --check oder --write.');
const root = new URL('../../', import.meta.url);
const paths = ['registry.json', 'generated/characters.snapshot.json', 'generated/sync-report.json']
  .map(path => new URL('CharakterDatenbank/' + path, root));
const readIndexes = () => Promise.all(paths.map(file => readFile(file, 'utf8')));
const originals = await readIndexes();
const [registry, snapshot, report] = originals.map(text => JSON.parse(text));
assert.deepEqual(registry.sourceOverlays, snapshot.sourceOverlays, 'Die registrierten Quellen weichen voneinander ab.');
assert.deepEqual(registry.charTabs, snapshot.charTabs, 'Die registrierten Reiter weichen voneinander ab.');
const result = projectWaisenhausCharacters({ registry, snapshot, report }, childAvatars);

async function readOptional(file, encoding) {
  try { return await readFile(file, encoding); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

const media = result.exports.flatMap(({ character }) => [character.portrait, ...character.emotes.map(emote => emote.img)]);
const missing = [];
for (const image of media) {
  const bytes = await readOptional(new URL(image.slice(1), root));
  if (!bytes) missing.push(image);
  else assert(bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP', image);
}
if (mode !== '--plan') assert(!missing.length, 'Fehlende Bilder: ' + missing.join(', '));

// Inspect the whole batch before writing even the first export. Never replace
// an orphaned file, a local note or a later hand-edited profile.
const newSources = new Map();
for (const [path, data] of [
  ...result.exports.map(entry => [entry.sourcePath, entry]),
  ...result.records.map(item => ['CharakterDatenbank/' + item.path, item.record])
]) {
  const file = new URL(path, root);
  const current = await readOptional(file, 'utf8');
  const expected = JSON.stringify(data, null, 2) + '\n';
  if (current !== null || mode === '--check') assert(current === expected, 'Abweichende oder fehlende Datei: ' + path);
  else if (data.type === 'aleria-character') newSources.set(file, expected);
}

if (mode !== '--plan') {
  for (const [file, text] of newSources) {
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, text, { flag: 'wx' });
  }
  const fresh = await readIndexes();
  assert(fresh.every((text, index) => text === originals[index]), 'Das Archiv wurde während der Prüfung bearbeitet.');
  const sources = result.exports.map(entry => entry.sourcePath);
  await importAuthoredCharacters({ sources, feature: result.feature, check: mode === '--check' });
}

console.log(JSON.stringify({ mode, profiles: result.records.length, avatars: media.length - result.records.length,
  missingImages: missing.length, previousRecords: registry.records.length, projectedRecords: result.registry.records.length,
  firestoreWrites: false }));
