import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { admitAuthoredRasterArt } from './artwork/admit-authored-raster-art.mjs';

const root = new URL('../../', import.meta.url);
const json = value => JSON.stringify(value, null, 2) + '\n';

function appendPackages(outputs, { registrations, storePath }, { edition, exportedAt, directory }) {
  const entries = registrations.filter(row => row.entry).map(row => row.entry);
  const sections = registrations.filter(row => row.sectionOnly).map(({ tab, path, icon, description }) => ({
    key: path.at(-1), path, tab, iconUrl: icon, desc: description, entries: []
  }));
  const destination = sections.at(-1);
  for (const entry of entries) {
    const file = `Charakter Archiv Exporte/Module/${directory}/${edition}/${entry.id}-${edition}.json`;
    if (outputs.has(file)) throw Error(`Doppelte Schiffskennung: ${entry.id}`);
    outputs.set(file, json({
      type: 'aleria-module-package', version: 1, exportedAt,
      module: { type: 'aleria-module', version: 1, section: destination, entry }
    }));
  }
  const customSections = sections.map(section => section === destination ? { ...section, entries } : section);
  outputs.set(storePath, json({ type: 'aleria-module-store', version: 1, customSections }));
}

// Each standalone package needs its entire path. Shared folders appear only once in the built-in catalog.
function catalogRows(ships) {
  const paths = new Set();
  return ships.flatMap(ship => ship.registrations).filter(row => {
    if (!row.sectionOnly) return true;
    const key = JSON.stringify([row.tab, ...row.path]);
    if (paths.has(key)) return false;
    paths.add(key);
    return true;
  });
}

export async function buildShipCatalog({ feature, registrationName, docsPath, ships, ...packageOptions }) {
  const source = `scripts/build-${feature}.mjs`;
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => arg !== '--check')) throw Error(`Use ${source} [--check].`);
  const check = args.includes('--check');
  const assetsPath = `AleriaAlmanach/assets/${feature}`;
  const art = await admitAuthoredRasterArt({ root: fileURLToPath(root), docsPath, assetsPath, write: false });
  const rows = catalogRows(ships);
  const outputs = new Map([[`AleriaAlmanach/modules/${feature}/${feature}-data.js`,
    renderArchiveSectionRegistration(registrationName, rows, source)]]);
  for (const ship of ships) appendPackages(outputs, ship, { ...packageOptions, ...ship.editionInfo });
  for (const [file, text] of outputs) {
    const url = new URL(file, root);
    if (check) {
      if ((await readFile(url, 'utf8')).replaceAll('\r\n', '\n') !== text) throw Error(`Veraltete Projektion: ${file}`);
    } else {
      await mkdir(new URL('.', url), { recursive: true });
      await writeFile(url, text);
    }
  }
  const entries = rows.filter(row => row.entry).map(row => row.entry);
  const pages = entries.flatMap(entry => entry.pages);
  console.log(JSON.stringify({ check, modules: entries.length, pages: pages.length,
    scenes: pages.filter(page => page.sessionPage).length, images: art.active }));
}
