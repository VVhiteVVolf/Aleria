import { FLEISCHSAMMLER_FAMILIES_INDEX } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/localities.mjs';
import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_KIN_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/kin-families.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { normalizeHouseBiographyModule } from '../../../Stammbäume/assets/js/modules/house-biography/house-biography-model.js';

const profiles = new Map(FLEISCHSAMMLER_FAMILIES_INDEX.map(locality => [locality.familyId, {
  ...locality, sourcePath: `Stammbäume/assets/js/data/gwynthor-fleischsammler/${locality.slug}-family.js`,
}]));
profiles.set(GWENITHEN_LOCALITY.familyId, {
  ...GWENITHEN_LOCALITY, sourcePath: 'Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js',
});
for (const { locality } of YSGELLFOR_NEW_FAMILIES) {
  profiles.set(locality.familyId, {
    ...locality, sourcePath: 'Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js',
  });
}
const individualSources = new Map([['haus-penllan', 'penllan.js'], ['haus-llynor', 'llynor.js']]);
for (const { document } of YSGELLFOR_KIN_FAMILIES) {
  const source = individualSources.get(document.id) || 'kin-families.js';
  profiles.set(document.id, {
    familyId: document.id, emblem: document.emblem, sourcePath: `Stammbäume/assets/js/data/caer-ysgellfor/${source}`,
  });
}
const hasBiography = value => value && typeof value === 'object'
  && typeof value.house?.biographyText === 'string' && Boolean(value.house.biographyText.trim());

/** These source-owned households have family profiles, not commissioned warrior pages. */
export function createRuralFamilyCoverageProfile(record, effectiveBiography) {
  const locality = profiles.get(record?.id);
  if (!locality || record.family?.document?.id !== locality.familyId
    || record.family.document.emblem !== locality.emblem
    || !hasBiography(record.family.extensions?.houseBiographyModule)) return null;
  return Object.freeze({
    kind: 'family-record', id: locality.familyId,
    href: `Stammbäume/Stammbaum.html?family=${encodeURIComponent(locality.familyId)}&mode=view`,
    sourcePath: locality.sourcePath,
    imageSource: locality.emblem, imageRole: 'family-crest', biographyAction: 'open-house-biography',
    biography: hasBiography(effectiveBiography) ? normalizeHouseBiographyModule(effectiveBiography) : null,
  });
}
