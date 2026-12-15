import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildBranwyddRegistrations } from '../modules/barbierstube-branwydd/barbierstube-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) {
  throw new Error('Aufruf: node scripts/build-barbierstube-branwydd.mjs [--check]');
}

const registrations = buildBranwyddRegistrations();
if (registrations.length !== 1 || registrations[0].entry?.id !== 'branwydd-barbierstube') {
  throw new Error('Genau ein Archiveintrag für die Barbierstube der Brânwydd erwartet.');
}
const [{ key, tab, path, icon, description, entry }] = registrations;
const section = { key, tab, path, iconUrl: icon, desc: description };
const date = '2026-12-15';
const packageData = {
  type: 'aleria-module-package', version: 1, exportedAt: `${date}T00:00:00+01:00`,
  module: { type: 'aleria-module', version: 1, section, entry }
};
const outputs = [
  ['../modules/barbierstube-branwydd/barbierstube-data.js', renderArchiveSectionRegistration(
    'registerGwynthorBarbierstubeBranwydd', registrations, 'scripts/build-barbierstube-branwydd.mjs'
  )],
  [`../../Charakter Archiv Exporte/Module/Barbierstube Branwydd/${entry.id}-${date}.json`,
    JSON.stringify(packageData, null, 2) + '\n']
];

for (const [file, content] of outputs) {
  const target = new URL(file, import.meta.url);
  if (args.includes('--check')) {
    if (await readFile(target, 'utf8') !== content) throw new Error(`Veraltete Barbierstuben-Datei: ${file}`);
  } else {
    await mkdir(new URL('.', target), { recursive: true });
    await writeFile(target, content);
  }
}
console.log(`${entry.title}: ${entry.pages.length} Seiten, ${entry.pages.filter(page => page.sessionPage).length} Szenen.`);
