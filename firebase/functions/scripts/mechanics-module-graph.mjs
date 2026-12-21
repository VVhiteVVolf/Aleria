import { readFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

// Follow the same local imports as the browser so newly extracted rule modules
// cannot silently go missing from the server copy.
export async function collectMechanicsGraph(sourceRoot, entryPoints) {
  const pending = [...entryPoints];
  const collected = new Map();
  while (pending.length) {
    const relativePath = pending.pop();
    if (collected.has(relativePath)) continue;
    const source = resolve(sourceRoot, relativePath);
    const withinSource = relative(sourceRoot, source);
    if (withinSource.startsWith('..') || isAbsolute(withinSource)) throw new Error(`Mechanics import outside source root: ${relativePath}`);
    const code = await readFile(source, 'utf8');
    const dependencies = new Set();
    collected.set(relativePath, dependencies);
    for (const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"]+)['"]/g)) {
      const specifier = match[1].split(/[?#]/)[0];
      if (!specifier.startsWith('.') || !/\.(?:m?js)$/.test(specifier)) continue;
      dependencies.add(relative(sourceRoot, resolve(dirname(source), specifier)).replaceAll('\\', '/'));
    }
    pending.push(...dependencies);
  }
  return collected;
}
