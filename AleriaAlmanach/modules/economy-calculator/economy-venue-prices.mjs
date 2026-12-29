import { findVenuePriceChange } from '../economy-pricing/cenyr-venue-prices.mjs';
import { PRICE_REVIEW_VERSION } from '../economy-pricing/price-review-rules.mjs';
import { applyVenuePriceReview, findStandardPrice } from '../economy-pricing/price-review-model.mjs';
import { midpointCopper, readVenueOffers, readVenueServices } from './economy-venue-offers.mjs';

// Some built-in catalogues already carry the new price while their authored
// calculation still contains the original unit cost. Match both endpoints.
function oldDefaultPrices(moduleId, offer, previous) {
  const prices = new Set();
  if (previous && previous.unit === offer.unit) prices.add(midpointCopper(previous.range));
  const change = findVenuePriceChange(moduleId, offer.itemId);
  if (change && change.after[0] === offer.range.minCopper && change.after[1] === offer.range.maxCopper) {
    prices.add(change.before[0]);
  }
  return prices;
}

function adjustedChannel(moduleId, channel, offer) {
  if (!offer || channel.label !== offer.title || channel.unit !== offer.unit ||
      channel.unitCopper === offer.unitCopper || !offer.oldPrices.has(channel.unitCopper)) return channel;
  const updated = { ...channel, unitCopper: offer.unitCopper };
  // The jeweller buys loose stones at 80% of the standard price. Only change
  // the original ratio, never a manually configured cost of materials.
  if (moduleId === 'der-sternenfang-aurdden' && offer.category === 'rohstoffe') {
    const stone = findStandardPrice({ id: offer.itemId.replace(/^sternenfang-rohstoff-/, 'standard:arkanist:') });
    if (stone && Math.abs(channel.unitCopper * channel.materialRatio - .8 * stone.range[0]) < 1e-8) {
      updated.materialRatio = .8 * stone.range[0] / offer.unitCopper;
    }
  }
  return updated;
}

const offersBySource = entry => new Map([...readVenueOffers(entry), ...readVenueServices(entry)].map(offer => [offer.source, offer]));

export function applyPriceReview(original) {
  const entry = applyVenuePriceReview(original);
  const pending = page => page.economyCalculationPage && page.economyCalculation?.priceReview !== PRICE_REVIEW_VERSION &&
    page.economyCalculation?.scenario?.id === entry.id && Array.isArray(page.economyCalculation?.scenario?.channels);
  if (entry?.economyPriceReview !== PRICE_REVIEW_VERSION || !entry.pages?.some(pending)) return entry;
  const previous = original === entry ? new Map() : offersBySource(original);
  const offers = offersBySource(entry);
  for (const offer of offers.values()) offer.oldPrices = oldDefaultPrices(entry.id, offer, previous.get(offer.source));
  const pages = entry.pages.map(page => {
    if (!pending(page)) return page;
    const { scenario } = page.economyCalculation;
    const channels = scenario.channels.map(channel => adjustedChannel(entry.id, channel, offers.get(channel?.source)));
    return { ...page, economyCalculation: { ...page.economyCalculation, priceReview: PRICE_REVIEW_VERSION, scenario: { ...scenario, channels } } };
  });
  return { ...entry, pages };
}
