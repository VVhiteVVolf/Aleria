import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildSelfaenModule, SELFAEN_SECTION } from '../modules/selfaen-schmiede/selfaen-module.mjs';

const entry = buildSelfaenModule();
const registration = renderArchiveSectionRegistration('registerSelfaenSchmiede', [{
  tab: SELFAEN_SECTION.tab, path: SELFAEN_SECTION.path, description: SELFAEN_SECTION.desc, icon: SELFAEN_SECTION.iconUrl, entry
}], 'scripts/build-selfaen-schmiede.mjs');
const packageData = {
  type: 'aleria-module-package', version: 1, exportedAt: '2026-12-02T00:00:00+01:00',
  module: { type: 'aleria-module', version: 1, section: SELFAEN_SECTION, entry }
};
const outputs = new Map([
  [new URL('../modules/selfaen-schmiede/selfaen-data.js', import.meta.url), registration],
  [new URL('../../Charakter Archiv Exporte/Module/Kirchenschmiede Sêlfaen/kirchenschmiede-selfaen-2026-12-02.json', import.meta.url), `${JSON.stringify(packageData, null, 2)}\n`]
]);

for (const [file, content] of outputs) {
  if (process.argv.includes('--check')) {
    if (await readFile(file, 'utf8') !== content) throw new Error(`Veraltetes Sêlfaen-Modulpaket: ${file}`);
  } else {
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, content);
  }
}

const goods = entry.pages.find(page => page.tradeCatalogPage).tradeCatalog.items.length;
const services = entry.pages.find(page => page.guildServicesPage).guildServices.services.length;
const rooms = entry.pages.filter(page => page.sessionPage).length;
console.log(`Kirchenschmiede Sêlfaen: ${entry.pages.length} Seiten, ${rooms} Szenen, ${goods} Waren und ${services} Dienste.`);
