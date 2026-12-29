import { PREVIOUS_OFFERS } from './previous-offers.mjs';
import { STANDARD_PRICE_REFERENCE } from './price-reference.generated.mjs';
import { findVenuePriceChange } from './cenyr-venue-prices.mjs';

const changed = new Map(STANDARD_PRICE_REFERENCE.filter(row => row.previousRange).map(row => [row.id, row.range]));

// A module offer's historical ID includes its old price and unit. Only use
// verified IDs here. A new or unrelated offer may use the same template.
export function revisedResaleCeiling(item) {
  const purchase = item?.purchase;
  const sourceId = item?.offerId || purchase?.sourceId || '';
  if (sourceId.startsWith('module:') || item?.offerId || purchase?.moduleId) {
    const reference = PREVIOUS_OFFERS.get(sourceId);
    if (Array.isArray(reference)) return findVenuePriceChange(...reference)?.after[0] ?? null;
    return changed.get(reference)?.[0] ?? null;
  }

  const range = changed.get(sourceId || item?.templateId || item?.originItemDbKey || item?.itemDbKey);
  if (!range) return null;
  // Standard IDs are stable. Keep today's valid negotiated prices intact.
  const paid = purchase?.unitCopper ?? (purchase?.quantity > 0 && purchase?.totalMinor != null
    ? purchase.totalMinor / purchase.quantity / 100 : item?.valuation?.minCopper);
  return paid > range[1] ? range[0] : null;
}