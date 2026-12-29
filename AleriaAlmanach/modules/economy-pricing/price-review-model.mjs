import { parsePrice } from '../item-register/item-register-money.js';
import { STANDARD_PRICE_REFERENCE } from './price-reference.generated.mjs';
import { MARKET_PRICE_REVIEW, VENUE_PRICE_REVIEW, OCTOBER_PRICE_REVIEW, PRICE_REVIEW_VERSION } from './price-review-rules.mjs';
import { findVenuePriceChange, findMenuPriceChange } from './cenyr-venue-prices.mjs';

export const normalizePriceName = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f\u200b]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const names = new Map(STANDARD_PRICE_REFERENCE.map(item => [normalizePriceName(item.title), item]));
const ids = new Map(STANDARD_PRICE_REFERENCE.map(item => [item.id, item]));
const same = (range, pair) => range && pair && range.minCopper === pair[0] && range.maxCopper === pair[1];
const format = value => value.toLocaleString('de-DE', { maximumFractionDigits: 2 });
const fixed = pair => ({ priceMin: format(pair[0]), priceMax: pair[0] === pair[1] ? '' : format(pair[1]), currencyCode: 'KT', currencyLabel: 'Kupfertaler' });
const asText = pair => `${[...new Set(pair)].map(format).join('–')} Kupfertaler`;

export function findStandardPrice(item) {
  return ids.get(item.canonicalKey || item.id) || names.get(normalizePriceName(item.title || item.name));
}

function oldStandardPrices(standard) {
  const original = MARKET_PRICE_REVIEW[standard.market]?.find(rule => standard.id.endsWith(`:${rule.id}`));
  const pairs = [standard.previousRange || standard.range, ...(original ? [original.before] : [])];
  if (standard.id === 'standard:taverne:eintopf-des-tages') pairs.push([.5, .5]);
  if (standard.id === 'standard:taverne:bauernbrot') pairs.push([.15, .15]);
  if (['standard:taverne:kraeuterschnaps', 'standard:taverne:kloster-spiritus'].includes(standard.id)) pairs.push([1, 1]);
  return pairs;
}

function standardTarget(standard, actual, unit, unreviewed) {
  if (!standard || !actual) return;
  if (standard.id === 'standard:taverne:wasser' && /becher/i.test(unit || '')) return;
  // A v1 author may have deliberately chosen an older tariff. Only migrate
  // the actual last published pair, never repeat a completed revision.
  if (same(actual, standard.previousRange) || (unreviewed && oldStandardPrices(standard).some(pair => same(actual, pair)))) return standard.range;
}

export function reviewTradePrice(item, moduleId = '', unreviewed = true) {
  if (['planned', 'unavailable'].includes(item.status) || item.priceOptions?.length) return item;
  if (moduleId === 'zum-schiefen-nagel-ruddgraen' && item.priceNote?.includes('100–600 KT')
      && /Arbeitsgaul(?:“ von)? 100–600 KT/.test(item.priceNote)) {
    return { ...item, priceNote: item.priceNote.replace('100–600 KT', '100–500 KT') };
  }
  const actual = parsePrice(item.priceMax ? `${item.priceMin} - ${item.priceMax}` : item.priceMin, item.currencyCode || item.currencyLabel);
  if (!actual) return item;
  const change = findVenuePriceChange(moduleId, item.id);
  if (change) return same(actual, change.before) ? { ...item, ...fixed(change.after) } : item;
  if (unreviewed) {
    const ownRule = VENUE_PRICE_REVIEW[moduleId]?.find(rule => rule.id === item.id);
    if (ownRule && same(actual, ownRule.before)) return { ...item, ...fixed(ownRule.after) };
  }
  const markedStandard = /^(?:standard[-:]|heller-|krone-standard-)/.test(item.id || '') || !!item.canonicalKey
    || (moduleId === 'selfaen-schmiede' && item.id?.startsWith('selfaen-standard-'))
    || (moduleId === 'zum-roten-drachen-taverne' && item.id === 'drache-bestand-05');
  if (!markedStandard) return item;
  const standard = findStandardPrice(item);
  // Named knight and tournament variants reuse standard IDs but are sold
  // as distinct prestige pieces, not the ordinary versions in the market.
  if (moduleId === 'zum-dritten-funken' && standard && item.title !== standard.title && !item.canonicalKey) return item;
  const pair = standardTarget(standard, actual, item.unit, unreviewed);
  return !pair || (same(actual, pair) && item.currencyCode === 'KT') ? item : { ...item, ...fixed(pair) };
}

const laundryTemplates = new Set(['vorlage-kneipe-schenke-spelunke', 'vorlage-freudenhaus']);
export function reviewGoodsPrice(value, moduleId = '', unreviewed = true) {
  if (laundryTemplates.has(moduleId) && value.name === 'Wäscheservice' && /^0[.,]50\s+Pfennig$/i.test(value.price)) {
    return { ...value, price: '50 Pfennig' };
  }
  const actual = parsePrice(value.price);
  const menu = findMenuPriceChange(moduleId, value);
  if (menu && same(actual, menu.before)) return { ...value, price: asText(menu.after) };
  const legacy = unreviewed && moduleId === 'zum-roten-drachen-taverne' ? { 'Penderyn Whiskey': [8, 12], 'Rhagorol Whiskey': [5, 6.5] }[value.name] : null;
  if (legacy && same(actual, [legacy[0], legacy[0]])) return { ...value, price: `${format(legacy[1])} Kupfertaler`, portion: 'Pro Glas · 4 cl' };
  const pair = standardTarget(findStandardPrice({ title: value.name }), actual, value.portion, unreviewed);
  return !pair || same(actual, pair) ? value : { ...value, price: asText(pair) };
}

function reviewService(service, moduleId) {
  if (moduleId === 'zum-dritten-funken' && service.title === 'Schärfen und Abziehen' && service.terms === 'Ab 8 Kupfertalern je Klinge') {
    return { ...service, terms: '1,50–4 Kupfertaler je Klinge' };
  }
  if (moduleId === 'modul-1781474092957' && service.title === 'Die Drei Eichen für einen Hausmonat' && service.terms === '130 Kupfertaler für den Hausmonat · im Voraus') {
    return { ...service, terms: '115–125 Kupfertaler für den Hausmonat · im Voraus' };
  }
  return service;
}

export function applyVenuePriceReview(entry) {
  if (entry?.economyPriceReview && entry.economyPriceReview !== OCTOBER_PRICE_REVIEW) return entry;
  if (!entry?.pages?.some(page => page.tradeCatalogPage || page.goodsTablePage || page.guildServicesPage)) return entry;
  const unreviewed = !entry.economyPriceReview;
  const goods = value => reviewGoodsPrice(value, entry.id, unreviewed);
  const pages = entry.pages.map(page => {
    if (page.tradeCatalogPage) return { ...page, tradeCatalog: { ...page.tradeCatalog,
      items: (page.tradeCatalog?.items || []).map(item => reviewTradePrice(item, entry.id, unreviewed)) } };
    if (page.goodsTablePage) return { ...page, goodsTable: { ...page.goodsTable,
      ...(page.goodsTable?.offers ? { offers: page.goodsTable.offers.map(goods) } : {}),
      tables: (page.goodsTable?.tables || []).map(table => ({ ...table,
        rows: (table.rows || []).map(row => row.values ? { ...row, values: goods(row.values) } : goods(row)) })) } };
    if (page.guildServicesPage && page.guildServices?.services) return { ...page, guildServices: { ...page.guildServices,
      services: page.guildServices.services.map(service => reviewService(service, entry.id)) } };
    return page;
  });
  return { ...entry, economyPriceReview: PRICE_REVIEW_VERSION, pages };
}