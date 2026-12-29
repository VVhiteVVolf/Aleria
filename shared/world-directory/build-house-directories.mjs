import { readFile, writeFile } from 'node:fs/promises';
import { readWorldDirectorySources } from './source-reader.mjs';
import { reconcileHouseGroups } from './house-placement.mjs';
import { createPlaceResidents } from './place-residents.mjs';
import { createTerritoryResidents } from './territory-residents.mjs';
import { pathToFileURL } from 'node:url';

function signature(groups) {
  return JSON.stringify(groups.map(group => ({ title: group.title, variant: group.variant || '',
    entries: (group.cards || group.items || []).map(card => ({ id: card.id || card.familyId || '',
      name: card.name, seat: card.seat, rank: card.rank, featured: card.featured,
      href: decodeURI(card.href || ''), liege: card.liege || '', image: card.imageSrc || card.emblem || '' })) })));
}

export async function createHouseDirectoryCatalog() {
  const sources = await readWorldDirectorySources();
  const { families, places, territories } = sources;
  const catalog = { version: 1, places: {}, territories: {} };
  const selectPlace = createPlaceResidents(sources);
  const selectTerritory = createTerritoryResidents({ ...sources, selectPlace });
  for (const place of places) {
    if (place.status === 'template' || /einrichtung|standort/i.test(place.hierarchy?.at(-1)?.type || '')) continue;
    const original = place.content?.houses || [];
    const { residents, misplacedIds, groups = original } = selectPlace(place);
    const projection = reconcileHouseGroups(groups, residents, { knownFamilies: families, misplacedIds });
    if (signature(projection) !== signature(original)) catalog.places[place.id] = projection;
  }
  for (const territory of territories) {
    if (!territory.content?.view) continue;
    const original = territory.content.view.familySections || [];
    const { groups, residents, misplacedIds } = selectTerritory(territory);
    const projection = reconcileHouseGroups(groups, residents, { kind: 'territories', knownFamilies: families, misplacedIds });
    if (signature(projection) !== signature(original)) catalog.territories[territory.id] = projection;
  }
  return catalog;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const target = new URL('./house-directories.generated.json', import.meta.url);
  const output = JSON.stringify(await createHouseDirectoryCatalog(), null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (await readFile(target, 'utf8') !== output) throw new Error('Hauszuordnungen sind veraltet; build-house-directories.mjs ausführen.');
  } else await writeFile(target, output);
  console.log('Gemeinsame Hausregister für Orte und Herrschaften ' + (process.argv.includes('--check') ? 'geprüft.' : 'erzeugt.'));
}
