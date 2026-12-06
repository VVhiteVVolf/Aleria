import { getRegistryAdditionDate } from '../data/family-registry-additions.js';
import { isUntouchedBlankFamily } from './family-registry-upgrade.js?v=20261104-content-lore-v1';

const RECENT_FAMILY_COUNT = 4;

export function selectRecentFamilies(records, { isLocalOnly = () => false } = {}) {
  return records.flatMap(record => {
    const personCount = Number(record.personCount ?? record.family?.persons?.length ?? 0);
    if (record.listing === 'linked-only' || personCount <= 0 || isUntouchedBlankFamily(record)) {
      return [];
    }

    const registeredOn = getRegistryAdditionDate(record.id);
    const kind = !registeredOn && isLocalOnly(record) ? 'local' : 'registry';
    const date = kind === 'local' ? record.updatedAt : registeredOn;
    const timestamp = Date.parse(date);
    return Number.isFinite(timestamp) ? [{ record, kind, date, timestamp }] : [];
  })
    .sort((first, second) => second.timestamp - first.timestamp
      || first.record.title.localeCompare(second.record.title, 'de')
      || first.record.id.localeCompare(second.record.id))
    .slice(0, RECENT_FAMILY_COUNT)
    .map(({ record, kind, date }) => ({ record, kind, date }));
}
