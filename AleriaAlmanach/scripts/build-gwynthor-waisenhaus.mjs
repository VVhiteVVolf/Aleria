import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { createWaisenhausModule, WAISENHAUS_SECTION } from '../modules/gwynthor-waisenhaus/waisenhaus-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) {
  throw new Error('Use build-gwynthor-waisenhaus.mjs [--check].');
}

const check = args.includes('--check');
const date = '2026-12-06';
const entry = createWaisenhausModule();
const registration = renderArchiveSectionRegistration(
  'registerGwynthorWaisenhaus',
  [{ ...WAISENHAUS_SECTION, entry }],
  'scripts/build-gwynthor-waisenhaus.mjs'
);
const packageData = {
  type: 'aleria-module-package',
  version: 1,
  exportedAt: `${date}T00:00:00+01:00`,
  module: { type: 'aleria-module', version: 1, section: WAISENHAUS_SECTION, entry }
};

const outputs = new Map([
  ['../modules/gwynthor-waisenhaus/waisenhaus-data.js', registration],
  [`../../Charakter Archiv Exporte/Module/Rhoslyn-Draig-Haus/${entry.id}-${date}.json`,
    JSON.stringify(packageData, null, 2) + '\n']
]);

for (const [file, content] of outputs) {
  const url = new URL(file, import.meta.url);
  if (check) {
    if (await readFile(url, 'utf8') !== content) throw new Error(`Veraltetes Waisenhaus-Modul: ${file}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, content);
  }
}

console.log(`${entry.title}: ${entry.pages.length} Seiten, ${entry.pages.filter(page => page.sessionPage).length} Szenen.`);
