import { getHouseRank, normalizeHouseProfile } from '../../../Stammbäume/assets/js/domain/house-profile.js';
import { getRegistryRecordMetadata } from '../../../Stammbäume/assets/js/modules/family-registry/registry-record-metadata.js';
import { FAMILY_TRAIT_EVIDENCE } from './family-traits.generated.mjs';
import { MATCHMAKER_TRAIT_EVIDENCE, MATCHMAKER_TRAIT_OPTIONS } from './family-trait-options.mjs';

export { MATCHMAKER_TRAIT_OPTIONS } from './family-trait-options.mjs';

const traitOptions = new Map(MATCHMAKER_TRAIT_OPTIONS.map(trait => [trait.id, trait]));

export function getFamilyTraitProfile(record, { additional = [] } = {}) {
  const metadata = getRegistryRecordMetadata(record);
  const profile = normalizeHouseProfile(record?.houseProfile || metadata.houseProfile);
  const rank = getHouseRank(record?.rankId || profile.rankId);
  const familyId = record?.familyId || record?.id || record?.family?.document?.id || '';
  const facts = {
    rankId: rank.id, rankLabel: rank.label, kingdom: profile.kingdom, county: profile.county, barony: profile.barony,
    seat: profile.seat, liegeHouseId: profile.liegeHouseId, liegeHouseName: profile.liegeHouseName,
  };
  const evidence = new Map(Object.hasOwn(FAMILY_TRAIT_EVIDENCE, familyId) ? FAMILY_TRAIT_EVIDENCE[familyId] : []);
  for (const id of Array.isArray(additional) ? additional : []) {
    if (traitOptions.has(id) && !evidence.has(id)) evidence.set(id, 'local');
  }
  const traits = [...evidence].map(([id, field]) => ({ ...traitOptions.get(id), ...MATCHMAKER_TRAIT_EVIDENCE[field] }));
  return { familyId, facts, traits };
}
