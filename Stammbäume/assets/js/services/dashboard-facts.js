import { FAMILY_TRIVIA } from '../data/family-trivia.js';

const entriesByHouse = Map.groupBy(FAMILY_TRIVIA, entry => entry.houseId);

export function collectHouseFacts(record) {
  if (!record || record.listing === 'linked-only') return [];
  const entries = entriesByHouse.get(record.id) || [];
  return entries.map(({ id, text }) => ({ id, text, houseId: record.id, houseTitle: record.title }));
}
