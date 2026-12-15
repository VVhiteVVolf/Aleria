import { readFile, realpath } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../../', import.meta.url));
const shared = ['shared/handbook/', 'AleriaAlmanach/public/assets/archive-handbook/'];
const imageTypes = new Map([
  ['.svg', 'image/svg+xml'], ['.webp', 'image/webp'], ['.woff2', 'font/woff2']
]);

// The local server mounts the two handbook asset trees only, never the project root.
export function sharedDirectory(pathname) {
  const match = shared.find(prefix => pathname.startsWith('/' + prefix));
  if (!match) return null;
  const extension = extname(pathname);
  if (!imageTypes.has(extension) && extension !== '.css') return null;
  return { root: resolve(project, match), path: pathname.slice(match.length + 1) };
}

async function resolveAsset(source, specifier) {
  const key = specifier.split(/[?#]/)[0];
  const file = await realpath(key.startsWith('/') ? resolve(project, '.' + key) : resolve(dirname(source), key));
  if (![...shared, 'Ideenwerk/'].some(dir => file.startsWith(resolve(project, dir) + sep))) {
    throw new Error('Unbekannter Ressourcenpfad in ' + source);
  }
  return file;
}

// Flatten local stylesheet imports and embed their fonts and images for file:// use.
export async function embedStyles(file, ancestry = []) {
  if (ancestry.includes(file)) throw new Error('Zyklischer CSS-Import in ' + file);
  const css = await readFile(file, 'utf8');
  const references = /@import\s+url\(["']([^"']+)["']\)\s*;|url\(["']([^"']+)["']\)/g;
  const parts = [];
  let cursor = 0;
  for (const match of css.matchAll(references)) {
    const [, sheet, image] = match;
    const source = await resolveAsset(file, sheet || image);
    parts.push(css.slice(cursor, match.index));
    if (sheet) {
      parts.push(await embedStyles(source, [...ancestry, file]));
    } else {
      const type = imageTypes.get(extname(source));
      if (!type) throw new Error('Unbekanntes Format in ' + source);
      const data = await readFile(source);
      parts.push('url("data:' + type + ';base64,' + data.toString('base64') + '")');
    }
    cursor = match.index + match[0].length;
  }
  return parts.join('') + css.slice(cursor);
}
