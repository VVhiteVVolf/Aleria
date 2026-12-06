import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';
import { createHyfrydKanzleiModule, HYFRYD_KANZLEI_SECTION as section } from '../modules/gwynthor-kanzlei-hyfryd/kanzlei-module.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => arg !== '--check')) {
  throw new Error('Use build-gwynthor-kanzlei-hyfryd.mjs [--check].');
}

const entry = createHyfrydKanzleiModule();
const date = '2026-12-06';
const packageData = {
  type: 'aleria-module-package',
  version: 1,
  exportedAt: `${date}T00:00:00+01:00`,
  module: { type: 'aleria-module', version: 1, section, entry }
};
const outputs = [
  ['../modules/gwynthor-kanzlei-hyfryd/kanzlei-data.js', renderArchiveSectionRegistration(
    'registerGwynthorKanzleiHyfryd', [{ ...section, entry }], 'scripts/build-gwynthor-kanzlei-hyfryd.mjs'
  )],
  [`../../Charakter Archiv Exporte/Module/Kanzlei Hyfryd/${entry.id}-${date}.json`,
    JSON.stringify(packageData, null, 2) + '\n']
];

for (const [file, content] of outputs) {
  const output = new URL(file, import.meta.url);
  if (args.includes('--check')) {
    if (await readFile(output, 'utf8') !== content) throw new Error(`Veraltete Kanzleidaten: ${file}`);
  } else {
    await mkdir(new URL('.', output), { recursive: true });
    await writeFile(output, content);
  }
}

console.log(`${entry.title}: ${entry.pages.length} Seiten.`);
