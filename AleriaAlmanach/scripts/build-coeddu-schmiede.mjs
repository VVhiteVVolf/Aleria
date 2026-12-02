import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { buildCoedduForgeRegistration } from '../modules/coeddu-schmiede/coeddu-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) throw new Error('Verwendung: build-coeddu-schmiede.mjs [--check]');
const check = args.includes('--check');
const { entry, ...section } = buildCoedduForgeRegistration();
const localDraftOutput = new URL('../../Charakter Archiv Exporte/Module/Coeddu-Auftragsschmiede/coeddu-schmiede-2026-12-02.json', import.meta.url);
const outputs = new Map([
  [new URL('../modules/coeddu-schmiede/coeddu-data.js', import.meta.url),
    renderArchiveSectionRegistration('registerGwynthorCoedduForge', [{ ...section, entry }], 'scripts/build-coeddu-schmiede.mjs')],
  [localDraftOutput,
    JSON.stringify({ type: 'aleria-module-package', version: 1, exportedAt: '2026-12-02T03:00:00Z', localDraft: true,
      publicationAllowed: false, module: { type: 'aleria-module', version: 1, section, entry } }, null, 2) + '\n']
]);

for (const [url, text] of outputs) {
  const current = await readFile(url, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (current === text) continue;
  // The local draft is absent from the public source checkout.
  if (check && current === null && url === localDraftOutput) continue;
  if (check) throw new Error(`Coeddu-Modulausgabe ist nicht aktuell: ${url}`);
  await mkdir(new URL('.', url), { recursive: true });
  await writeFile(url, text, 'utf8');
}
console.log(JSON.stringify({ module: entry.id, pages: entry.pages.length, scenes: entry.pages.filter(page => page.sessionPage).length, check }));
