import { buildShipRegistrations, shipEdition, shipIds } from '../modules/bordorte/bordorte-module.mjs';
import { buildShipCatalog } from './ship-catalog.mjs';

const docsPath = 'AleriaAlmanach/docs/art/bordorte-20261230';
await buildShipCatalog({
  feature: 'bordorte', registrationName: 'registerBordorte', docsPath,
  directory: 'Bordorte',
  ships: shipIds.map(id => ({
    registrations: buildShipRegistrations(id), storePath: `${docsPath}/${id}/module-import.json`,
    editionInfo: shipEdition(id)
  }))
});
