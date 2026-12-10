import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildRoterDracheEntries, DRACHE_PREVIOUS_PATH, DRACHE_SECTION } from '../modules/roter-drache/roter-drache-module.mjs';

const feature = new URL('../modules/roter-drache/', import.meta.url);
const outputDirectory = new URL('../../Charakter Archiv Exporte/Module/Zum Roten Drachen/', import.meta.url);
const json = async name => JSON.parse(await readFile(new URL(`source/${name}.json`, feature), 'utf8'));
const [tavern, evening, lateEvening] = await Promise.all(['tavern-before', 'evening-before', 'late-evening'].map(json));
const entries = buildRoterDracheEntries(tavern.entry, evening.entry, lateEvening);
const { tab, path, desc: description, iconUrl: icon, previewImage } = DRACHE_SECTION;
const registrations = entries.map(entry => ({ tab, path, description, icon, previewImage, previousPath: DRACHE_PREVIOUS_PATH, entry }));

const outputs = new Map([
  [new URL('roter-drache-data.js', feature), renderArchiveSectionRegistration('registerRoterDrache', registrations, 'scripts/build-roter-drache.mjs')],
  ...entries.map(entry => {
    const module = { type: 'aleria-module', version: 1, section: DRACHE_SECTION, entry };
    const pkg = { type: 'aleria-module-package', version: 1, exportedAt: '2026-12-05T00:00:00Z', module };
    return [new URL(`${entry.id}-2026-12-05.json`, outputDirectory), JSON.stringify(pkg, null, 2) + '\n'];
  })
]);

const check = process.argv.includes('--check');
for (const [url, content] of outputs) {
  if (check) {
    if (await readFile(url, 'utf8') !== content) throw new Error(`Veraltetes Modul von Zum Roten Drachen: ${url}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, content);
  }
}
console.log(JSON.stringify({ modules: entries.map(entry => ({ id: entry.id, pages: entry.pages.length,
  scenes: entry.pages.filter(page => page.sessionPage).length })),
goods: entries[0].pages.find(page => page.tradeCatalogPage).tradeCatalog.items.length }));
