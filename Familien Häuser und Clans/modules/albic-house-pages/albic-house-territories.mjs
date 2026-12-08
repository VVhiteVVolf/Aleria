import aislearneach from '../../../Kontinente/modules/aislearneach/pages.source.json' with { type: 'json' };
import blaithneach from '../../../Kontinente/modules/blaithneach/pages.source.json' with { type: 'json' };
import ceitheach from '../../../Kontinente/modules/ceitheach/pages.source.json' with { type: 'json' };
import dunfal from '../../../Kontinente/modules/dunfal/pages.source.json' with { type: 'json' };
import aislearneachMap from '../../../Karten/Aislearneach/territories.import.json' with { type: 'json' };
import blaithneachMap from '../../../Karten/Blaithneach/territories.import.json' with { type: 'json' };
import ceitheachMap from '../../../Karten/Ceitheach/territories.import.json' with { type: 'json' };
import dunfalMap from '../../../Karten/Dunfal/territories.import.json' with { type: 'json' };

const realms = {
  Aislearneach: [aislearneach, aislearneachMap],
  Blaithneach: [blaithneach, blaithneachMap],
  Ceitheach: [ceitheach, ceitheachMap],
  Dunfal: [dunfal, dunfalMap],
};

export function getAlbicHouseTerritory(familyId, profile) {
  const [catalog, map] = realms[profile.kingdom];
  // The deepest owning page leads to the particular lordship, including urban ones.
  const pages = catalog.pages.filter(page => page.families.some(group =>
    group.houses.some(house => house.familyId === familyId)));
  const page = pages.reduce((best, candidate) =>
    !best || candidate.hierarchy.length > best.hierarchy.length ? candidate : best,
  null);
  const territory = map.territories.find(entry => entry.id === page?.id);
  if (!territory?.href) throw new Error(`Albische Hauszuordnung fehlt: ${familyId}`);
  const expelled = page.families.some(group => group.title === 'Ausgestoßene Clans'
    && group.houses.some(house => house.familyId === familyId));
  return { id: territory.id, name: territory.name, href: territory.href, hierarchy: page.hierarchy, expelled };
}
