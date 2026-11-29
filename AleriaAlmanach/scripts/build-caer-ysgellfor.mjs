import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildYsgellforRegistrations } from '../modules/caer-ysgellfor/ysgellfor-modules.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(argument => argument !== '--check')) {
  throw new Error('Verwendung: build-caer-ysgellfor.mjs [--check]');
}

const check = args.includes('--check');
const registrations = buildYsgellforRegistrations();
const sourceName = 'scripts/build-caer-ysgellfor.mjs';
const outputs = new Map([[new URL('../modules/caer-ysgellfor/ysgellfor-data.js', import.meta.url),
  renderArchiveSectionRegistration('registerCaerYsgellfor', registrations, sourceName)]]);

for (const { path, tab, description: desc, icon: iconUrl, entry } of registrations) {
  const packageData = { type: 'aleria-module-package', version: 1, exportedAt: '2026-11-29T00:00:00.000Z',
    module: { type: 'aleria-module', version: 1, section: { key: path.at(-1), path, tab, desc, iconUrl }, entry } };
  outputs.set(new URL(`../../Charakter Archiv Exporte/Module/Caer Ysgellfor/${entry.id}.json`, import.meta.url), JSON.stringify(packageData, null, 2) + '\n');
}

for (const [url, content] of outputs) {
  if (check) {
    if (await readFile(url, 'utf8') !== content) throw new Error(`Caer-Ysgellfor-Paket veraltet: ${url}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, content);
  }
}

const pages = registrations.flatMap(({ entry }) => entry.pages);
console.log(`${registrations.length} Module, ${pages.length} Seiten, ${pages.filter(page => page.sessionPage).length} Szenen.`);
