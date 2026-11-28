import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { indexCharacterDirectory } from '../lib/character-directory-index.mjs';

const [mode, ...rest] = process.argv.slice(2);
assert(!rest.length && ['--write', '--check'].includes(mode), 'Erwartet wird --write oder --check.');
const registryFile = new URL('../registry.json', import.meta.url);
const snapshotFile = new URL('../generated/characters.snapshot.json', import.meta.url);
const [registryJson, snapshotJson] = await Promise.all([registryFile, snapshotFile].map(file => readFile(file, 'utf8')));
const directory = indexCharacterDirectory(JSON.parse(registryJson), JSON.parse(snapshotJson));
const next = JSON.stringify(directory, null, 2) + '\n';
if (mode === '--check') {
  assert.equal(next, registryJson, 'Lokaler Suchbestand ist veraltet.');
} else if (next !== registryJson) {
  assert.equal(await readFile(registryFile, 'utf8'), registryJson, 'Figurenregister wurde während der Projektion bearbeitet.');
  assert.equal(await readFile(snapshotFile, 'utf8'), snapshotJson, 'Figurenbestand wurde während der Projektion bearbeitet.');
  const temp = new URL('registry.json.directory-' + process.pid + '.tmp', registryFile);
  await writeFile(temp, next, { flag: 'wx' });
  await rename(temp, registryFile);
}
const indexed = directory.records.filter(entry => entry.directory?.sourceHash === entry.contentHash).length;
console.log(JSON.stringify({ records: directory.records.length, indexed, bytes: Buffer.byteLength(next), mode }));
