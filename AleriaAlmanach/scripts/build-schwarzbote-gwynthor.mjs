import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { SCHWARZBOTE_SECTION } from '../modules/schwarzbote-gwynthor/schwarzbote-location.mjs';
import { buildSchwarzboteGwynthor } from '../modules/schwarzbote-gwynthor/schwarzbote-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== '--check')) throw new Error('Use build-schwarzbote-gwynthor.mjs [--check].');

const entry = buildSchwarzboteGwynthor();
const { tab, path, desc: description, iconUrl: icon } = SCHWARZBOTE_SECTION;
const registration = renderArchiveSectionRegistration('registerSchwarzboteGwynthor', [{ tab, path, description, icon, entry }], 'scripts/build-schwarzbote-gwynthor.mjs');
const modulePackage = { type: 'aleria-module-package', version: 1, exportedAt: '2026-12-02T00:00:00+01:00',
  module: { type: 'aleria-module', version: 1, section: SCHWARZBOTE_SECTION, entry } };
const outputs = new Map([
  ['../modules/schwarzbote-gwynthor/schwarzbote-data.js', registration],
  ['../../Charakter Archiv Exporte/Module/Der Schwarzbote - Gwynthor/schwarzbote-gwynthor-2026-12-02.json', `${JSON.stringify(modulePackage, null, 2)}\n`]
]);

for (const [path, content] of outputs) {
  const file = new URL(path, import.meta.url);
  if (args.includes('--check')) {
    if (await readFile(file, 'utf8') !== content) throw new Error(`Veraltete Schwarzbote-Daten: ${path}`);
  } else {
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, content);
  }
}

console.log(`Schwarzbote Gwynthor: ${entry.pages.length} Seiten.`);
