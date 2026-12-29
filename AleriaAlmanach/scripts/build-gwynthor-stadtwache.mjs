import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildWatchRegistration } from '../modules/gwynthor-stadtwache/watch-entry.mjs';

const check = process.argv.includes('--check');
const registration = buildWatchRegistration();
const { tab, path, icon: iconUrl, description: desc, entry } = registration;
const section = { key: path.at(-1), tab, path, iconUrl, desc };
const archive = renderArchiveSectionRegistration('registerGwynthorStadtwache', [registration], 'scripts/build-gwynthor-stadtwache.mjs');
const packageData = { type: 'aleria-module-package', version: 1, exportedAt: '2026-12-28T00:00:00Z',
  module: { type: 'aleria-module', version: 1, section, entry } };
for (const [file, contents] of [
  ['../modules/gwynthor-stadtwache/watch-data.js', archive],
  ['../../Charakter Archiv Exporte/Module/Gwynthor Stadtwache/gwynthor-stadtwache-2026-12-28.json', JSON.stringify(packageData, null, 2) + '\n']
]) {
  const url = new URL(file, import.meta.url);
  if (check) assert.equal(await readFile(url, 'utf8'), contents, 'Veraltete Moduldatei ' + file);
  else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, contents);
  }
}
console.log(entry.title, entry.pages.length, 'Seiten,', entry.sessionCast.length, 'aktive Mitglieder');
