import { readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildCenyrPlayRegistrations } from '../modules/cenyr-play-regions/castle-modules.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
  throw new Error('Use build-cenyr-play-regions.mjs [--check].');
}

const output = new URL('../modules/cenyr-play-regions/cenyr-play-data.js', import.meta.url);
const registrations = buildCenyrPlayRegistrations();
const rendered = renderArchiveSectionRegistration('registerCenyrPlayRegions', registrations, 'scripts/build-cenyr-play-regions.mjs');
if (args.includes('--check')) {
  if (await readFile(output, 'utf8') !== rendered) throw new Error('Veraltete Registerdaten für Cenyr.');
} else {
  await writeFile(output, rendered);
}

const modules = registrations.flatMap(section => section.entry ? [section.entry] : []);
console.log(JSON.stringify({ sections: registrations.length - modules.length, modules: modules.length,
  scenes: modules.reduce((count, module) => count + module.pages.length, 0) }));
