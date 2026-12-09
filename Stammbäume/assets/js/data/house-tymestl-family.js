import source from '../../data/family-sources/cenyr/tymestl.json' with { type: 'json' };
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { CELTIGERNS_WACHT_REGION_EMBLEMS } from './celtigerns-wacht-house-profiles.js';
import { createMarriedAwayBranch } from './family-record-builders.js';
import { HOUSE_TYMESTL_PORTRAITS } from './house-tymestl-portraits.js';
import { morfaenSpouseBirthFields } from './morfaen-spouse-birth-estimates.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

const importRevision = 1;
const birthAndHouseRevision = 2;
const sourceRevision = 3;
const title = 'Haus Tymestl';
const description = 'Seefahrendes Ritterhaus im Dienst der Saethwyr mit befestigtem Stammsitz bei Morfaen.';
const emblem = 'assets/images/houses/Llamreis Ankunft/Haus_Tymestl/tymestl-wappen-v1.png';
const folderPath = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Morfaen'];
const sourceNote = 'Der Stammbaum folgt der gleichlautenden ZIP-Quelle und ihrer veröffentlichten Revision 1. Für Rang, Sitz und Lehnsherrschaft gelten die ausgearbeitete Hausbeschreibung und der im Export belegte Ritterstand. Die 19 ergänzten Vornamen sind redaktionelle Entwürfe. Der undatierte Zeitsprung, das unbekannte Gründerpaar und die neun namenlosen Eheleute folgen der Stammbaumquelle.';

const houseProfile = createHouseProfileFromFolderPath(folderPath, {
  rankId: source.document.houseProfile.rankId,
  secondarySeats: ['Gwynthor'],
  liegeHouseId: 'haus-saethwyr',
  liegeHouseName: 'Haus Saethwyr',
  regionEmblems: {
    seat: 'assets/images/regions/Cenyr/Celtigerns Wacht/Llamreis Ankunft/Morfaen.png',
    barony: CELTIGERNS_WACHT_REGION_EMBLEMS.baronies['Llamreis Ankunft'],
    county: CELTIGERNS_WACHT_REGION_EMBLEMS.county,
    kingdom: CELTIGERNS_WACHT_REGION_EMBLEMS.kingdom
  }
});

const documentChanges = { title, description, emblem };
const profileFields = [
  'seat', 'barony', 'county', 'kingdom', 'secondarySeats', 'liegeHouseId', 'liegeHouseName', 'regionEmblems'
];

const draftedNames = {
  'person-dcc56b29': 'Dyric',
  'person-30cc8b7c': 'Saithan',
  'person-eefb5163': 'Helygwen',
  'person-dcd16510': 'Abaelwyn',
  'person-c28f3887': 'Brenar',
  'person-17cb0c5d': 'Maeleth',
  'person-6f2d47b2': 'Uwchan',
  'person-3aaa2301': 'Helian',
  'person-57920827': 'Rhewella',
  'person-ee66a99e': 'Perdyn',
  'person-12f77786': 'Lleuwyn',
  'person-2c9ddf13': 'Sairwen',
  'person-1129ba4b': 'Ellban',
  'person-4124dda9': 'Perban',
  'person-1f0ebd4d': 'Gwaeden',
  'person-bd988dce': 'Avelia',
  'person-7f76b02e': 'Neddric',
  'person-a0c0815d': 'Dynella',
  'person-4ad96921': 'Nerae'
};

const documentedNames = {
  'person-68f33c0f': 'Rhydian Tymestl',
  'person-c684c01a': 'Gwilym Tymestl',
  'person-a0ba4c7d': 'Gethin Tymestl'
};

const marriedAway = [
  { personId: 'person-eefb5163', partnershipId: 'partnership-584a5100' },
  { personId: 'person-17cb0c5d', partnershipId: 'partnership-dac6266f' }
].map(({ personId, partnershipId }) => createMarriedAwayBranch({
  id: `wegverheiratet-${personId}`,
  name: 'Unbekanntes Haus',
  subtitle: 'Wegverheiratet',
  parentPartnershipId: partnershipId,
  houseId: `house-unbekannt-${personId}`,
  targetFamilyId: 'haus-unbekannt',
  crestFrame: 'iron',
  notes: 'Die Ehe ist in der Stammbaumquelle verzeichnet. Der Name des Zielhauses ist offen.',
  extensions: { chartAlignBelowPartnership: true }
}));

function enrichPerson(person) {
  const portrait = HOUSE_TYMESTL_PORTRAITS[person.id];
  const draftedName = draftedNames[person.id];
  const namesUnknownSpouse = person.familyRole === 'married' && person.name === '??';
  const fields = {
    ...(draftedName ? { name: draftedName, notes: 'Der Vorname ist ein redaktioneller Entwurf.' } : {}),
    ...(namesUnknownSpouse ? { name: 'unbekannter Ehepartner' } : {}),
    ...(portrait ? { portrait: portrait.path } : {})
  };
  const enriched = Object.keys(fields).length ? replaceSourceManagedFieldValues(person, fields, importRevision) : person;
  const corrections = {
    ...morfaenSpouseBirthFields(enriched),
    ...(enriched.familyRole === 'core' && !enriched.houseId ? { houseId: source.lineage.houseId } : {})
  };
  const corrected = Object.keys(corrections).length
    ? replaceSourceManagedFieldValues(enriched, corrections, birthAndHouseRevision) : enriched;
  const name = draftedName ? `${draftedName} Tymestl` : documentedNames[person.id];
  return name ? replaceSourceManagedFieldValues(corrected, { name }, sourceRevision) : corrected;
}

export const HOUSE_TYMESTL_FAMILY = Object.freeze({
  ...source,
  document: { ...source.document, ...documentChanges, houseProfile },
  persons: source.persons.map(enrichPerson),
  houses: [
    ...source.houses.map(house => house.id === source.lineage.houseId
      ? replaceSourceManagedFieldValues(
        replaceSourceManagedFieldValues(house, { emblem }, importRevision), { name: title }, birthAndHouseRevision
      )
      : house),
    ...marriedAway.map(({ houseId: id, name }) => ({ id, name, motto: '', emblem: '', status: 'active' }))
  ],
  cadetBranches: [...source.cadetBranches, ...marriedAway],
  extensions: {
    ...source.extensions,
    sourceRevision,
    registryManagedEntitySourceRevision: 0,
    sourceInventory: 'assets/data/family-sources/cenyr/tymestl.json',
    sourceNote,
    registry: { ...source.extensions.registry, folderPath, unclassified: false },
    registryManagedDocumentFields: Object.keys(documentChanges),
    registryManagedDocumentFieldRevisions: { title: importRevision, description: importRevision, emblem: importRevision },
    registryManagedDocumentFieldPreviousValues: {
      title: [source.document.title],
      description: [source.document.description],
      emblem: [source.document.emblem, 'https://i.imgur.com/VtBcvUz.jpeg', '']
    },
    registryManagedHouseProfileFields: profileFields,
    registryManagedHouseProfileFieldRevisions: Object.fromEntries(profileFields.map(field => [field, importRevision])),
    registryManagedExtensionFields: ['registry', 'sourceInventory', 'sourceNote'],
    registryManagedExtensionFieldRevisions: { registry: importRevision, sourceInventory: importRevision, sourceNote: importRevision },
    registryManagedRecordFields: ['title', 'folderPath']
  }
});
