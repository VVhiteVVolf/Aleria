import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBusiness } from '../modules/economy-calculator/economy-engine.mjs';
import { calendarFactors, sanitizePageData } from '../modules/economy-calculator/economy-model.mjs';
import { readEconomyCalendar, readEconomyModuleSources } from '../modules/economy-calculator/economy-source-venues.mjs';
import { readVenueOffers, readVenueServices } from '../modules/economy-calculator/economy-venue-offers.mjs';
import { applyPriceReview } from '../modules/economy-calculator/economy-venue-prices.mjs';
import { buildVenueScenario } from '../modules/economy-calculator/economy-venue-scenario.mjs';
import { findStandardPrice } from '../modules/economy-pricing/price-review-model.mjs';

const calendar = await readEconomyCalendar();
const sections = await readEconomyModuleSources();
const venue = id => sections.flatMap(section => section.entries).find(entry => entry.id === id);
const authoredPage = entry => entry.pages.find(page => page.economyCalculationPage);
const scenarioFor = entry => authoredPage(entry)?.economyCalculation.scenario ||
  buildVenueScenario(entry, sections.find(section => section.entries.includes(entry)), calendar);
const channelFor = (scenario, offer) => scenario.channels.find(row => row.source === offer.source);

test('goods use the purchase floor, services keep both limits and their own estimate', () => {
  const entry = { pages: [
    { tradeCatalogPage: true, tradeCatalog: { items: [{ id: 'item', title: 'Ware', priceMin: '2', priceMax: '5', currencyCode: 'ST' }] } },
    { goodsTablePage: true, goodsTable: { tables: [{ rows: [{ name: 'Glas', price: '15–20 Eisenpfennig' }] }] } },
    { guildServicesPage: true, guildServices: { services: [
      { terms: '1,50–4 Kupfertaler je Klinge' }, { terms: '115–125 Kupfertaler für den Hausmonat · im Voraus' },
      { terms: 'Mindestens 14 Tage Vorlauf, ab 8 Kupfertalern' }, { terms: 'Preis auf Anfrage' }
    ] } }
  ] };
  assert.deepEqual(readVenueOffers(entry).map(row => row.unitCopper), [200, .15]);
  assert.deepEqual(readVenueServices(entry).map(row => [row.range.minCopper, row.range.maxCopper, row.unitCopper]),
    [[1.5, 4, 2.45], [115, 125, 119.9], [8, 8, 8]]);
});

test('bread, pastry orders and tack use independent weekly quantities, with no second sale for optional services', () => {
  const bakery = venue('zum-honigtoertchen'), scenario = scenarioFor(bakery);
  const sales = id => channelFor(scenario, readVenueOffers(bakery).find(row => row.itemId === id));
  assert.equal(sales('landbrot').quantity + sales('roggenlaib').quantity + sales('haferbrot').quantity, 720);
  assert.equal(sales('hochzeitstorte').quantity * calendarFactors(calendar).weeksPerYear, 6);
  assert.ok(scenario.channels.filter(row => row.id.startsWith('service-')).every(row => row.quantity === 0));
  const expanded = structuredClone(bakery);
  expanded.pages.find(page => page.tradeCatalogPage).tradeCatalog.items.unshift({ id: 'extra', title: 'Neue Torte', priceMin: '800' });
  const revised = scenarioFor(expanded);
  assert.equal(revised.channels.find(row => row.label === 'Neue Torte').quantity, 0);
  assert.equal(calculateBusiness(revised, calendar).totals.gross, calculateBusiness(scenario, calendar).totals.gross);
  for (const id of ['zum-honigtoertchen', 'caer-ysgellfor-baeckerei', 'caer-ysgellfor-sattlerei']) {
    const entry = venue(id), scenario = scenarioFor(entry);
    for (const offer of readVenueOffers(entry)) {
      const channel = channelFor(scenario, offer);
      assert.equal(channel.unitCopper, offer.unitCopper, offer.source);
      assert.equal(channel.basis, 'fixed');
      assert.ok(channel.quantity > 0, offer.source);
    }
  }
  const saddlery = scenarioFor(venue('caer-ysgellfor-sattlerei'));
  assert.equal(calculateBusiness(saddlery, calendar).totals.gross, (2 * 60 + 4 * 18 + 8 * 7) * 100);
});

test('authored stud and jeweller ledgers agree with the shop and retain the standard procurement cost for stones', () => {
  for (const id of ['zum-silberhalm-halenrhyd', 'rhosmeres-roesser-gwynthor', 'der-sternenfang-aurdden']) {
    const entry = venue(id), scenario = scenarioFor(entry);
    for (const offer of readVenueOffers(entry)) {
      const channel = channelFor(scenario, offer);
      assert.equal(channel.unitCopper, offer.range.minCopper, offer.source);
      if (offer.category === 'rohstoffe') {
        const standard = findStandardPrice({ title: offer.title });
        assert.ok(Math.abs(channel.unitCopper * channel.materialRatio - .8 * standard.range[0]) < 1e-8);
      }
    }
  }
});

test('a stale calculation follows an already reviewed catalogue once, leaving custom rows, budgets and source records alone', () => {
  const original = structuredClone(venue('zum-silberhalm-halenrhyd')), page = authoredPage(original);
  delete page.economyCalculation.priceReview;
  const channel = entry => scenarioFor(entry).channels.find(row => row.id === 'absatz-halenrhyd-zubehoer-reitsattel');
  Object.assign(channel(original), { unitCopper: 480, quantity: 3, materialRatio: .42 });
  const custom = scenarioFor(original).channels.find(row => row.id === 'absatz-halenrhyd-zubehoer-hufkratzer');
  custom.unitCopper = 17;
  scenarioFor(original).householdWeekly = 999;
  const reviewed = applyPriceReview(original);
  assert.equal(channel(original).unitCopper, 480);
  assert.deepEqual(channel(reviewed), { ...channel(original), unitCopper: 60 });
  assert.equal(scenarioFor(reviewed).channels.find(row => row.id === custom.id).unitCopper, 17);
  assert.equal(scenarioFor(reviewed).householdWeekly, 999);
  const saved = authoredPage(reviewed);
  saved.economyCalculation = sanitizePageData(saved.economyCalculation);
  channel(reviewed).unitCopper = 480;
  assert.equal(applyPriceReview(reviewed), reviewed);
  assert.equal(channel(reviewed).unitCopper, 480);
});

test('wholesale contracts use the serving tariff once, independently of barrel discounts', () => {
  for (const id of ['gwynthor-zur-klingenden-krone', 'zum-roten-drachen-taverne']) {
    const scenario = scenarioFor(venue(id));
    const beer = scenario.channels.find(channel => channel.id === 'wholesale-beer');
    assert.equal(beer.unitCopper, 2.4);
    if (id === 'gwynthor-zur-klingenden-krone') assert.equal(scenario.channels.find(channel => channel.id === 'wholesale-whisky').unitCopper, 120);
  }
});
