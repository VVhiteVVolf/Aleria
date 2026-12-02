import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { STILLE_EINKEHR_SECTION } from '../modules/stille-einkehr/kloster-location.mjs';
import { buildStilleEinkehrModules } from '../modules/stille-einkehr/kloster-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== '--check')) {
  throw new Error('Use build-stille-einkehr.mjs [--check].');
}
const check = args.includes('--check');
const entries = buildStilleEinkehrModules();
const { tab, path, desc: description, iconUrl: icon, previewImage } = STILLE_EINKEHR_SECTION;
const registrations = [
  { sectionOnly: true, tab, path, description, icon, previewImage },
  ...entries.map(entry => ({ tab, path, entry }))
];
const generated = renderArchiveSectionRegistration('registerStilleEinkehr', registrations, 'scripts/build-stille-einkehr.mjs');
const outputDirectory = new URL('../../Charakter Archiv Exporte/Module/Asketenkloster der Stillen Einkehr/', import.meta.url);
const exportedAt = '2026-12-02T00:00:00+01:00';
const outputs = new Map([[new URL('../modules/stille-einkehr/kloster-data.js', import.meta.url), generated]]);

for (const entry of entries) {
  const modulePackage = {
    type: 'aleria-module-package', version: 1, exportedAt,
    module: { type: 'aleria-module', version: 1, section: STILLE_EINKEHR_SECTION, entry }
  };
  outputs.set(new URL(`${entry.id}-2026-12-02.json`, outputDirectory), `${JSON.stringify(modulePackage, null, 2)}\n`);
}

for (const [file, content] of outputs) {
  if (check) {
    if (await readFile(file, 'utf8') !== content) throw new Error(`Veraltete Daten für die Stille Einkehr: ${file.pathname}`);
  } else {
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, content);
  }
}

const pages = entries.flatMap(entry => entry.pages);
console.log(`Stille Einkehr: ${entries.length} Module, ${pages.length} Seiten, ${pages.filter(page => page.sessionPage).length} Szenen.`);
