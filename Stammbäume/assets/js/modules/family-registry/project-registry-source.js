import { loadPreparedFamilyRegistry } from './prepared-family-registry.js';

export { RETIRED_FAMILY_IDS } from './family-id-aliases.js';

const prepared = typeof document === 'undefined' ? null : await loadPreparedFamilyRegistry();
const source = prepared || (await import('../../data/families.registry.js?v=20261202-gwynthor-v1')).FAMILY_REGISTRY;

export const FAMILY_REGISTRY = source;
const byId = new Map(source.map(record => [record.id, record]));

export function getRegisteredFamily(id) {
  return byId.get(id) || null;
}
