import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

const receipts = new URL('../../Magie/docs/zauberzeichen-20261220/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name + '.json', receipts), 'utf8'));

// Group equivalent addresses for selection only. Stored paths continue to identify the original files.
export function withHandbookIcons(catalog) {
  const aliases = new Set();
  const signs = [];
  for (const { receipt, category, names } of read('verzeichnis')) {
    const { files, reused, dimension } = read(receipt);
    const variants = new Map();
    for (const { id, file } of files || reused.flatMap(item => item.files)) {
      aliases.add('../' + file);
      if (!variants.has(id)) variants.set(id, file);
    }
    for (const { id, original } of reused || []) variants.set(id, original.file);
    for (const [id, file] of variants) {
      if (!names[id]) throw new Error(`Fehlender Name für ${receipt}/${id}`);
      const size = dimension ?? reused.find(item => item.id === id).original.width;
      signs.push({
        name: names[id], fileName: posix.basename(file), folder: 'Handbuch · ' + category,
        path: '../' + file, width: size, height: size, ratio: 'square'
      });
      aliases.add('../' + file);
    }
  }
  return [...signs, ...catalog.filter(item => !aliases.has(item.path))];
}
