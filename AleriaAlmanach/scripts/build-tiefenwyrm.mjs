import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';
import { admitAuthoredRasterArt } from './artwork/admit-authored-raster-art.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) throw Error('Use build-tiefenwyrm.mjs [--check].');
const check = args.includes('--check');
const root = new URL('../../', import.meta.url);
const docsPath = 'AleriaAlmanach/docs/art/tiefenwyrm-20261228';
const assetsPath = 'AleriaAlmanach/assets/tiefenwyrm';
const art = await admitAuthoredRasterArt({ root: fileURLToPath(root), docsPath, assetsPath, write: false });
const registrations = buildTiefenwyrmRegistrations();
const entries = registrations.filter(row => row.entry).map(row => row.entry);
const sections = registrations.filter(row => row.sectionOnly).map(({ tab, path, icon, description }) => ({
  key: path.at(-1), path, tab, iconUrl: icon, desc: description, entries: []
}));
const destination = sections.at(-1);
const outputs = new Map([
  ['AleriaAlmanach/modules/tiefenwyrm/tiefenwyrm-data.js', renderArchiveSectionRegistration(
    'registerTiefenwyrm', registrations, 'scripts/build-tiefenwyrm.mjs')]
]);
const json = value => JSON.stringify(value, null, 2) + '\n';
for (const entry of entries) {
  outputs.set(`Charakter Archiv Exporte/Module/Tiefenwyrm/${entry.id}-2026-12-28.json`, json({
    type: 'aleria-module-package', version: 1, exportedAt: '2026-12-28T09:00:00Z',
    module: { type: 'aleria-module', version: 1, section: destination, entry }
  }));
}
const customSections = sections.map(section => section === destination ? { ...section, entries } : section);
outputs.set(`${docsPath}/module-import.json`, json({ type: 'aleria-module-store', version: 1, customSections }));

for (const [file, text] of outputs) {
  const url = new URL(file, root);
  if (check) {
    if ((await readFile(url, 'utf8')).replaceAll('\r\n', '\n') !== text) throw Error(`Veraltete Projektion: ${file}`);
  } else {
    await mkdir(new URL('.', url), { recursive: true });
    await writeFile(url, text);
  }
}
const pages = entries.flatMap(entry => entry.pages);
console.log(JSON.stringify({ check, modules: entries.length, pages: pages.length,
  scenes: pages.filter(page => page.sessionPage).length, images: art.active }));
