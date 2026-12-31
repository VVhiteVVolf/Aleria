import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';
import { checkShipBrowser } from './support/ship-browser-preview.mjs';

await checkShipBrowser(buildTiefenwyrmRegistrations(), {
  portraits: process.env.TIEFENWYRM_PORTRAITS,
  berthCount: 5,
  passages: ['tiefenwyrm-achterkastell::session:idwals-kajuete', 'tiefenwyrm-achterkastell::session:kartenstube'],
  packageUrl: id => new URL(`../../Charakter Archiv Exporte/Module/Tiefenwyrm/2026-12-30/${id}-2026-12-30.json`, import.meta.url),
  storeUrl: new URL('../docs/art/tiefenwyrm-20261228/module-import.json', import.meta.url)
});
