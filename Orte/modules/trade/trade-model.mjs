import { resources, goodsOf, trades, freight } from './resources.mjs';

export const categories = { karte: 'Handelsorte', waren: 'Waren & Versorgung', personen: 'Häuser & Gilden', wege: 'Handelswege', fernwaren: 'Fernwaren' };

export function buildLedger({ sites = [], actors = [], routes = [], supply = {}, foreignGoods = [] }) {
  const fernwaren = foreignGoods.map(({ id, key, actor, route, ...item }) => ({
    ...item, id: key || id, name: resources[id], resource: id,
    supplier: actors.find(row => row.id === actor),
    connection: routes.find(row => row.id === route)
  }));
  const sources = [...sites, ...actors];
  const goods = new Set([...Object.keys(supply), ...[...sources, ...routes].flatMap(goodsOf), ...fernwaren.map(row => row.resource)]);
  const waren = [...goods].map(id => {
    const links = {};
    for (const key of Object.keys(trades)) links[key] = sources.filter(item => item[key]?.includes(id));
    for (const key of Object.keys(freight)) links[key] = routes.filter(item => item[key]?.includes(id));
    const foreign = fernwaren.filter(row => row.resource === id);
    const level = links.produces.length ? 'Vor Ort' : links.imports.length ? 'Zufuhr' :
      links.sells.length || links.exports.length || links.transports.length ? 'Im Handel' :
      links.buys.length ? 'Bedarf' : foreign[0]?.kind || 'Nach Ortstyp';
    return { id, name: resources[id], ...links, foreign, level, ...supply[id] };
  });
  return { karte: sites, waren, personen: actors, wege: routes, fernwaren };
}

export function textKey(value) {
  return value.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss');
}

export function filterLedger(ledger, { tab, query = '', good = '', group = '' }) {
  const needle = textKey(query.trim());
  return ledger[tab].filter(row => {
    const role = Object.hasOwn(trades, group) || Object.hasOwn(freight, group);
    if (group === 'logistics') {
      if (!row.logistics && !row.transports?.length) return false;
      if (good && !row.transports?.includes(good)) return false;
    } else if (role) {
      if (!row[group]?.length || (good && tab !== 'waren' && !row[group].includes(good))) return false;
    } else if (group && ![row.kind, row.mode, row.level].includes(group)) return false;
    const goods = tab === 'waren' ? [row.id] : row.resource ? [row.resource] : goodsOf(row);
    if (good && !goods.includes(good)) return false;
    if (!needle) return true;
    const labels = tab === 'waren'
      ? [...Object.keys(trades), ...Object.keys(freight)].flatMap(key => row[key].map(item => item.name))
      : goods.map(id => resources[id]);
    return textKey([row.name, row.kind, row.level, row.detail, row.role, row.partner, row.mode, row.open,
      row.waypoints, row.actors, row.sites, row.origin, row.supplier?.name, row.connection?.name,
      row.foreign?.map(record => record.origin), ...labels].join(' ')).includes(needle);
  });
}

export function districtData(place, district) {
  const actors = (place.merchants || []).filter(item => item.name).map((item, index) => ({
    id: 'betrieb-' + index, name: item.name, role: item.trade, kind: 'Betrieb',
    detail: [item.owner, item.description].filter(Boolean).join(' · '), source: 'Ortsakte · Händler und Etablissements'
  }));
  const sites = district ? [{ id: 'umland', name: place.name, kind: 'Bannkreis', ...district }] : [];
  return { sites, actors };
}