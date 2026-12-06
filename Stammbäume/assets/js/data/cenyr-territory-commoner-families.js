import { createBlankHouseFamily } from './blank-house-family-factory.js';
import { CENYR_TERRITORY_COMMONER_DEFINITIONS } from './cenyr-territory-commoner-definitions.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';
import { createLlysfaenFamily } from './llysfaen-families/create-llysfaen-family.js';
import { JERNIGAN_DRAFT } from './llysfaen-families/jernigan-family.js';
import { GLYN_DRAFT } from './llysfaen-families/glyn-family.js';
import { CREWE_DRAFT } from './llysfaen-families/crewe-family.js';
import { TALFRYN_DRAFT } from './llysfaen-families/talfryn.js';
import { BLEVIS_DRAFT } from './llysfaen-families/blevis.js';
import { BROGAR_DRAFT } from './llysfaen-families/brogar-family.js';

const neutralEmblem = 'assets/images/placeholders/neutral-crest.png';
const blankFamilyRevision = 1;
// Previously shipped default biographies reached source revision 3.
const crestRevision = 4;
const previousEmblems = Object.freeze(['', neutralEmblem]);
const llysfaenDrafts = new Map([
  ['haus-jernigan', JERNIGAN_DRAFT], ['haus-glyn', GLYN_DRAFT], ['haus-crewe', CREWE_DRAFT],
  ['haus-talfryn', TALFRYN_DRAFT], ['haus-blevis', BLEVIS_DRAFT], ['haus-brogar', BROGAR_DRAFT]
]);

// Reuse the public territorial identities and the published heraldry defaults.
export const CENYR_TERRITORY_COMMONER_FAMILIES = Object.freeze(
  CENYR_TERRITORY_COMMONER_DEFINITIONS.map(definition => {
    const family = createBlankHouseFamily({
      id: definition.id, title: definition.title,
      emblem: definition.emblem || neutralEmblem,
      houseProfile: definition.houseProfile,
      description: `${definition.title} ist eine bürgerliche Familie aus ${definition.houseProfile.seat}.`
    });
    const crestMetadata = definition.emblem ? {
      sourceRevision: crestRevision,
      registryManagedEntitySourceRevision: blankFamilyRevision,
      registryManagedDocumentFields: ['emblem'],
      registryManagedDocumentFieldRevisions: { emblem: crestRevision },
      registryManagedDocumentFieldPreviousValues: { emblem: previousEmblems },
      registryManagedExtensionFields: ['heraldry'],
      registryManagedExtensionFieldRevisions: { heraldry: crestRevision }
    } : {};
    const territorialFamily = Object.freeze({
      ...family,
      houses: definition.emblem ? family.houses.map(house => replaceSourceManagedFieldValues(
        house, { emblem: definition.emblem }, crestRevision, { emblem: previousEmblems }
      )) : family.houses,
      lineage: Object.freeze({ ...family.lineage, crestFrame: 'iron' }),
      extensions: Object.freeze({
        ...family.extensions,
        sourceRevision: blankFamilyRevision,
        ...crestMetadata,
        heraldry: definition.emblem
          ? Object.freeze({ status: 'known', systemPlaceholder: false })
          : Object.freeze({ status: 'unknown', systemPlaceholder: true }),
        territorialHouseEvidence: definition.evidence
      })
    });
    const draft = llysfaenDrafts.get(definition.id);
    return draft ? createLlysfaenFamily(territorialFamily, draft) : territorialFamily;
  })
);
