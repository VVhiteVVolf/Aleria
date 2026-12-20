import { preserveSourceMetadataBoundaries } from './source-family-field-upgrade.js';
import { withSourcePortraitFieldUpgrade } from './source-portrait-field-upgrade.js';

export const CRAIG_IMPORTED_PORTRAITS = Object.freeze({
  "template-person-1wdgm0x-g2-1": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g2-1-v1.jpg",
  "template-person-1wdgm0x-g2-2": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g2-2-v1.jpg",
  "template-person-1wdgm0x-g2-3": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g2-3-v1.jpg",
  "template-person-1wdgm0x-g3-1": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g3-1-v1.jpg",
  "template-person-1wdgm0x-g3-2": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g3-2-v1.jpg",
  "template-person-1wdgm0x-g3-5": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g3-5-v1.jpg",
  "template-person-1wdgm0x-g3-6": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g3-6-v1.jpg",
  "template-person-1wdgm0x-g3-7": "assets/images/portraits/haus-craig/template-person-1wdgm0x-g3-7-v1.jpg",
  "person-c7fe6335": "assets/images/portraits/haus-craig/person-c7fe6335-v1.jpg",
  "person-15bdeef7": "assets/images/portraits/haus-craig/person-15bdeef7-v1.jpg",
  "person-cc944bc0": "assets/images/portraits/haus-craig/person-cc944bc0-v1.jpg",
  "person-73a71244": "assets/images/portraits/haus-craig/person-73a71244-v1.jpg",
  "person-9c4bb5b0": "assets/images/portraits/haus-craig/person-9c4bb5b0-v1.jpg",
  "person-92902938": "assets/images/portraits/haus-craig/person-92902938-v1.jpg",
  "person-9310a81e": "assets/images/portraits/haus-craig/person-9310a81e-v1.jpg",
  "person-0c43bca7": "assets/images/portraits/haus-craig/person-0c43bca7-v1.jpg",
  "person-21509c43": "assets/images/portraits/haus-craig/person-21509c43-v1.jpg"
});

const additions = {
  'person-1181e2c1': 'assets/images/portraits/haus-craig/person-1181e2c1-v1.webp',
  'person-d5d7ade1': 'assets/images/portraits/haus-craig/person-d5d7ade1-v1.webp',
  'person-b04a2496': 'assets/images/portraits/haus-craig/person-b04a2496-v1.webp',
  'person-e7aa7bd0': 'assets/images/portraits/haus-craig/person-e7aa7bd0-v1.webp',
  'person-f075c54a': 'assets/images/portraits/haus-craig/person-f075c54a-v1.webp'
};

export const HOUSE_CRAIG_PORTRAITS = Object.freeze({ ...CRAIG_IMPORTED_PORTRAITS, ...additions });

const revision = 2;
const marker = 'craigPortraitInventory';
const inventory = '../AleriaAlmanach/docs/art/craig-portraets-20261220/portrait-series-v1.json';

// Revision 1 marked the unillustrated children as intentionally blank.
// Only their portrait and that marker are managed by this revision.
export function withCraigPortraits(family) {
  const persons = Object.fromEntries(Object.entries(additions).map(([id, portrait]) => [id, { portrait }]));
  const source = preserveSourceMetadataBoundaries(family);
  const updated = withSourcePortraitFieldUpgrade(source, { revision, collections: { persons } }, { inventory, marker });
  if (updated === source) return family;

  const original = new Map(family.persons.map(person => [person.id, person]));
  return Object.freeze({
    ...family,
    persons: updated.persons.map(person => {
      if (!Object.hasOwn(additions, person.id)) return original.get(person.id);
      const { extensions } = person;
      return {
        ...person,
        extensions: {
          ...extensions,
          portraitIntentionallyAbsent: false,
          registryManagedExtensionFields: [...new Set([...(extensions.registryManagedExtensionFields || []), 'portraitIntentionallyAbsent'])],
          registryManagedExtensionFieldRevisions: {
            ...extensions.registryManagedExtensionFieldRevisions, portraitIntentionallyAbsent: revision
          }
        }
      };
    }),
    extensions: {
      ...updated.extensions,
      registryManagedExtensionFieldRevisions: {
        ...updated.extensions.registryManagedExtensionFieldRevisions, [marker]: revision
      }
    }
  });
}
