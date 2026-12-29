import { buildLedger, districtData } from './trade-model.mjs';
import { trades } from './resources.mjs';

// A named household may appear at several farms. Keep all sites, including the inn,
// in one family record and never turn a feudal obligation into a sale.
function households(sites, actors) {
  const families = new Map();
  for (const site of sites) {
    const name = site.actors?.[0];
    if (!/^(Familie |Haus )/.test(name) || actors.some(actor => actor.name === name)) continue;
    if (!families.has(name)) families.set(name, []);
    families.get(name).push(site);
  }
  return Array.from(families, ([name, farms]) => ({
    id: 'hof-' + farms[0].id, name, kind: 'Familie', sites: farms.map(site => site.name),
    detail: farms.map(site => site.detail).join(' '),
    source: farms.map(site => site.source).join(' · '), href: farms[0].href,
    ...Object.fromEntries(Object.keys(trades).map(key => [key, [...new Set(farms.flatMap(site => site[key] || []))]]))
  }));
}

async function gwynthor() {
  const [{ sites }, { actors }, { routes }, { supply }, { foreignGoods }] = await Promise.all([
    import('./gwynthor-sites.mjs'), import('./gwynthor-actors.mjs'),
    import('./gwynthor-routes.mjs'), import('./gwynthor-supply.mjs'), import('./gwynthor-imports.mjs')
  ]);
  return { sites, actors: [...actors, ...households(sites, actors)], routes, supply, foreignGoods };
}

export async function tradeProfile(place, entry, registry) {
  const id = entry.id;
  const region = registry?.byId(place.regionMap?.mapId || '');
  const map = region?.images?.normal && {
    name: region.title, url: '/Karten/' + region.link,
    src: '/Karten/' + (id === 'gwynthor'
      ? region.folder + '/Kartenbilder/display/gwynthor-normal-2048-q90.webp' : region.images.normal)
  };
  const data = id === 'gwynthor' ? await gwynthor()
    : districtData(place, (await import('./other-districts.mjs')).districts[id]);
  if (id === 'lysfaen') data.sites.push(...(await import('./lysfaen-outposts.mjs')).outposts);
  const structure = place.structure || {};
  const known = value => value && !/^(?:noch nicht|unbekannt|\.+|…|–)/i.test(value) ? value : '';
  return {
    id, name: place.name || entry.name, map, crest: place.presentation?.heraldry,
    region: place.parentage?.region || known(structure.region), population: /\d/.test(structure.einwohnerzahl) ? known(structure.einwohnerzahl) : '',
    craft: known(structure.gewerbe), materials: known(structure.ressourcen),
    ledger: buildLedger(data), back: '/Orte/grossstadt.html?id=' + encodeURIComponent(id)
  };
}