import { readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildDraigWingGuideRegistrations } from '../modules/castell-draig-rooms/wing-guides.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
  throw Error('Use build-draig-wing-guides.mjs [--check].');
}

const registrations = buildDraigWingGuideRegistrations();
const output = new URL('../modules/castell-draig-rooms/wing-guides-data.js', import.meta.url);
const content = renderArchiveSectionRegistration(
  'registerDraigWingGuides', registrations, 'scripts/build-draig-wing-guides.mjs'
);
if (args.includes('--check')) {
  if (await readFile(output, 'utf8') !== content) throw Error('Veraltete Übersichten der Draig-Wohnflügel.');
} else {
  await writeFile(output, content);
}
console.log(`Castell Draig: ${registrations.length} Wohnflügel-Übersichten.`);
