import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildCaerthwynRegistrations } from '../modules/gestuet-caerthwyn/caerthwyn-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) throw new Error('Use [--check].');
const check = args.includes('--check');
const registrations = buildCaerthwynRegistrations();
const { entry, ...section } = registrations.find(registration => registration.entry);
const packageData = {
  type: 'aleria-module-package',
  version: 1,
  exportedAt: '2026-12-05T00:00:00Z',
  module: { type: 'aleria-module', version: 1, section, entry }
};
const outputs = new Map([
  ['../modules/gestuet-caerthwyn/caerthwyn-data.js', renderArchiveSectionRegistration(
    'registerGestuetCaerthwyn', registrations, 'scripts/build-gestuet-caerthwyn.mjs'
  )],
  ['../../Charakter Archiv Exporte/Module/Gestüt Caerthwyn/gestuet-caerthwyn-2026-12-05.json',
    JSON.stringify(packageData, null, 2) + '\n']
]);

for (const [file, text] of outputs) {
  const url = new URL(file, import.meta.url);
  if (check) {
    if (await readFile(url, 'utf8') !== text) throw new Error(`Stale Gestüt Caerthwyn projection: ${file}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, text);
  }
}

console.log(JSON.stringify({ id: entry.id, pages: entry.pages.length,
  scenes: entry.pages.filter(page => page.sessionPage).length, check }));
