import { readFile, writeFile } from 'node:fs/promises';
import { STANDARD_ITEMS } from '../modules/item-register/item-register-standard.js';
// The last reviewed catalog is the source of the migration guards, never of today's prices.
const previous = JSON.parse(await readFile(new URL('../docs/economy/price-review-2026-10-19.json', import.meta.url), 'utf8'));
const priorPrices = new Map(previous.records.filter(row => !row.moduleId && row.after).map(row => [row.id, row.after]));
const reference = STANDARD_ITEMS.filter(item => item.section === 'standard' && item.priceRange).map(item => ({
  id: item.id, title: item.title, market: item.sourceRefs[0].market, category: item.category, unit: item.hiddenMeta?.unit || '',
  range: [item.priceRange.minCopper, item.priceRange.maxCopper]
}));
for (const item of reference) {
  const prior = priorPrices.get(item.id);
  if (prior && prior.some((amount, index) => amount !== item.range[index])) item.previousRange = prior;
}
const url = new URL('../modules/economy-pricing/price-reference.generated.mjs', import.meta.url);
const source = '// Generated from item-register-standard.js. Do not author prices here.\nexport const STANDARD_PRICE_REFERENCE = ' + JSON.stringify(reference, null, 2) + ';\n';
if (process.argv.includes('--check')) { if (await readFile(url, 'utf8') !== source) throw Error('Economy price reference is stale.'); }
else await writeFile(url, source);
console.log(`${reference.length} canonical price references.`);
