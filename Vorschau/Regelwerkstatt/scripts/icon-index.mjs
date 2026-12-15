// Run from the project root with node Vorschau/Regelwerkstatt/scripts/icon-index.mjs [--check].
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join, posix } from 'node:path';
import { gameIconTitles, iconCategory, iconSources } from './icon-sources.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const target = new URL('../icon-index.generated.mjs', import.meta.url);
const titles = gameIconTitles();
const groups = new Map();
const ids = new Set();

async function* images(directory) {
  const entries = await readdir(join(root, directory), { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name < b.name ? -1 : a.name === b.name ? 0 : 1)) {
    if (entry.name.startsWith('.') || ['generated', 'production', 'Portrait Hintergründe', 'poweredby_mediawiki.svg'].includes(entry.name)) continue;
    const path = posix.join(directory, entry.name);
    if (entry.isDirectory()) yield* images(path);
    else if (entry.isFile() && /\.(?:webp|png|gif|svg|jpe?g)$/i.test(entry.name)) yield path;
  }
}

// The key references the original address, never its position in a list or the current image bytes.
for (const [directory, category] of iconSources) {
  for await (const source of images(directory)) {
    const id = createHash('sha256').update(source).digest('hex').slice(0, 16);
    if (ids.has(id)) throw new Error('Doppelte Icon-Kennung in ' + source);
    ids.add(id);
    const folder = posix.dirname(source);
    if (!groups.has(folder)) groups.set(folder, [iconCategory(source, category), folder, []]);
    const entry = [id, posix.basename(source), ...(titles.get(source) || [])];
    groups.get(folder)[2].push(entry);
    titles.delete(source);
  }
}
if (titles.size) throw new Error('Fehlende Spielzeichen: ' + [...titles.keys()].join(', '));
const rows = [...groups.values()].map(([group, directory, entries]) =>
  '  [' + JSON.stringify(group) + ',' + JSON.stringify(directory) + ',[\n' +
  entries.map(entry => '    ' + JSON.stringify(entry)).join(',\n') + '\n  ]]');
const result = '// Generated with scripts/icon-index.mjs\nexport const iconGroups = [\n' + rows.join(',\n') + '\n];\n';
if (process.argv.includes('--check')) {
  if ((await readFile(target, 'utf8')).replaceAll('\r\n', '\n') !== result) throw new Error('Icon-Verzeichnis ist veraltet.');
} else await writeFile(target, result);
console.log(`Regelwerkstatt · ${ids.size} Zeichen aus ${groups.size} Verzeichnissen`);
