export const PORTRAIT_PLACEHOLDERS = Object.freeze({
  male: 'assets/images/placeholders/male.png',
  female: 'assets/images/placeholders/female.png',
  child: 'assets/images/placeholders/child.png',
  unknown: 'assets/images/placeholders/unknown.png',
  crest: 'assets/images/placeholders/neutral-crest.png'
});

const placeholderDirectory = 'assets/images/placeholders/';

export const PORTRAIT_PLACEHOLDER_VARIANTS = Object.freeze({
  male: Object.freeze(['mann-torhalle-v2.webp', 'mann-wallweg-v2.webp'].map(file => placeholderDirectory + file)),
  female: Object.freeze(['frau-innenhof-v2.webp', 'frau-galerie-v2.webp'].map(file => placeholderDirectory + file)),
  child: Object.freeze(['kind-arkaden-v2.webp', 'kind-garten-v2.webp'].map(file => placeholderDirectory + file)),
  unknown: Object.freeze(['unbekannt-archiv-v2.webp', 'unbekannt-nordtor-v2.webp'].map(file => placeholderDirectory + file))
});

// Keep the stored PNG paths as aliases for older family records and imports.
const legacyPortraitPath = /^(?:\.\/|\.\.\/|\/)?(?:Stammb(?:ä|%C3%A4)ume\/)?assets\/images\/placeholders\/(male|female|child|unknown)\.png(?:[?#].*)?$/iu;

export function resolvePortraitSource(person) {
  const savedSource = person?.portrait;
  const legacyType = legacyPortraitPath.exec(savedSource || '')?.[1]?.toLowerCase();
  if (savedSource && !legacyType) return savedSource;

  const explicitType = person?.portraitPlaceholder;
  const type = legacyType
    || (Object.hasOwn(PORTRAIT_PLACEHOLDER_VARIANTS, explicitType) ? explicitType : person?.sex);
  const variants = Object.hasOwn(PORTRAIT_PLACEHOLDER_VARIANTS, type)
    ? PORTRAIT_PLACEHOLDER_VARIANTS[type]
    : PORTRAIT_PLACEHOLDER_VARIANTS.unknown;
  const identity = person?.worldPersonId || person?.extensions?.identity?.worldPersonId || person?.id;
  if (!identity) return variants[0];

  let hash = 2166136261;
  for (const character of String(identity)) {
    hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  }
  return variants[(hash >>> 0) % variants.length];
}
