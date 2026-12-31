import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';
import { buildShipCatalog } from './ship-catalog.mjs';

const docsPath = 'AleriaAlmanach/docs/art/tiefenwyrm-20261228';
await buildShipCatalog({
  feature: 'tiefenwyrm', registrationName: 'registerTiefenwyrm', docsPath,
  directory: 'Tiefenwyrm', edition: '2026-12-30', exportedAt: '2026-12-30T18:30:00Z',
  ships: [{ registrations: buildTiefenwyrmRegistrations(), storePath: `${docsPath}/module-import.json` }]
});
