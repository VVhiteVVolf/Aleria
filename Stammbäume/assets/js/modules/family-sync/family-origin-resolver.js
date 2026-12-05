import { getRegisteredFamily } from '../family-registry/project-registry-source.js';

export function resolveProjectFamilyOrigin(familyId) {
  return getRegisteredFamily(String(familyId || ''))?.family || null;
}
