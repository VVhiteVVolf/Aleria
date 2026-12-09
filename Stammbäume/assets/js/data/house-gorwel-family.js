import { DEFAULT_RELATIONSHIP_COLORS } from '../config/family-colors.js';
import { createWorldPersonId } from '../domain/family-schema.js';
import { createLlamreisHouseProfile } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { HOUSE_GORWEL_PORTRAITS } from './house-gorwel-portraits.js';
import { morfaenSpouseBirthFields } from './morfaen-spouse-birth-estimates.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

export const GORWEL_FAMILY_ID = 'gorwel-1';
export const GORWEL_HOUSE_ID = 'house-gorwel-1';
export const GORWEL_EMBLEM = 'assets/images/houses/Llamreis Ankunft/Haus_Gorwel/gorwel-wappen-v1.png';
export const GORWEL_PERSON_IDS = Object.freeze({
  gwyddno: 'person-3d6dd3f6',
  tegid: 'person-8423c6e1',
  elidyr: 'person-8487aaa7'
});

const importRevision = 1;
const namingRevision = 2;
const birthAndHouseRevision = 3;
const sourceRevision = 4;
const fullNames = Object.freeze({
  [GORWEL_PERSON_IDS.gwyddno]: 'Gwyddno Gorwel',
  [GORWEL_PERSON_IDS.tegid]: 'Tegid Gorwel',
  [GORWEL_PERSON_IDS.elidyr]: 'Elidyr Gorwel'
});
const originalEmblem = 'blob:https://imgur.com/a92f265a-3043-40dd-817b-149e5a86018c';
const originalGwyddnoPortrait = 'blob:https://imgur.com/ebe8a912-ed95-4a2e-bf6d-672947314e58';
const { folderPath, folderIcons, ...houseProfile } = createLlamreisHouseProfile('knight', 'Morfaen', {
  liegeHouseId: 'haus-saethwyr', liegeHouseName: 'Haus Saethwyr'
});

function withSourcedPortrait(person) {
  const portrait = HOUSE_GORWEL_PORTRAITS[person.id];
  if (portrait) {
    return replaceSourceManagedFieldValues(person, { portrait: portrait.path }, importRevision, {
      portrait: [portrait.source, ...(person.id === GORWEL_PERSON_IDS.gwyddno ? [originalGwyddnoPortrait] : [])].filter(Boolean)
    });
  }
  if (person.id === GORWEL_PERSON_IDS.gwyddno) {
    return replaceSourceManagedFieldValues(person, { portrait: '' }, importRevision, { portrait: [originalGwyddnoPortrait] });
  }
  return person;
}

function sourcedPerson(id, { draftedGivenName, ...data }) {
  let person = createFamilyPerson({
    id, worldPersonId: createWorldPersonId(GORWEL_FAMILY_ID, id), name: '??', status: 'alive',
    houseId: GORWEL_HOUSE_ID, ...data
  });
  if (id === 'person-57623e1e') {
    person = replaceSourceManagedFieldValues(person, { status: 'dead' }, importRevision);
  }
  if (draftedGivenName) {
    person = replaceSourceManagedFieldValues(person, {
      name: `${draftedGivenName} Gorwel`, notes: 'Der Vorname ist eine redaktionelle Ergänzung aus dem Rheunwaith-Namensarchiv.'
    }, namingRevision);
  } else if (person.familyRole === 'married' && person.name === '??') {
    person = replaceSourceManagedFieldValues(person, { name: 'unbekannter Ehepartner' }, namingRevision);
  }
  const corrections = {
    ...morfaenSpouseBirthFields(person),
    ...(person.familyRole === 'core' && !person.houseId ? { houseId: GORWEL_HOUSE_ID } : {})
  };
  if (Object.keys(corrections).length) person = replaceSourceManagedFieldValues(person, corrections, birthAndHouseRevision);
  if (fullNames[id]) person = replaceSourceManagedFieldValues(person, { name: fullNames[id] }, sourceRevision);
  return withSourcedPortrait(person);
}

const founderId = 'gorwel-1-gruender';
const foundressId = 'gorwel-1-gruenderin';
const { gwyddno, tegid, elidyr } = GORWEL_PERSON_IDS;
const marriedIn = { houseId: '', familyRole: 'married' };

const persons = [
  sourcedPerson(founderId, { name: 'Unbekannter Gründer', sex: 'male', title: 'Gründer des Hauses', tags: ['Gründerfamilie'] }),
  sourcedPerson(foundressId, { name: 'Unbekannte Gründerin', sex: 'female', title: 'Gründerin des Hauses', familyRole: 'married', tags: ['Gründerfamilie'] }),
  sourcedPerson('person-aca464b6', { draftedGivenName: 'Abaelric', sex: 'male', birth: '1648', death: '1720', status: 'dead' }),
  sourcedPerson('person-57623e1e', { ...marriedIn, birth: '1650', death: '1739' }),
  sourcedPerson(gwyddno, { name: 'Gwyddno', sex: 'male', birth: '1669', title: 'Ritterherr' }),
  sourcedPerson('person-e47fa561', { draftedGivenName: 'Gweneth', sex: 'female', birth: '1671', lineageRole: 'mainline' }),
  sourcedPerson('person-0324723b', { draftedGivenName: 'Dyrwyn', sex: 'male', birth: '1674', title: 'Ritter / Hofmeister Haus Saethwyr?', lineageRole: 'mainline' }),
  sourcedPerson('person-6c558b4b', { draftedGivenName: 'Rhewena', sex: 'female', birth: '1677' }),
  sourcedPerson('person-0a4d9052', { draftedGivenName: 'Gwaedyr', sex: 'male', birth: '1679', title: 'Ritter', lineageRole: 'mainline' }),
  sourcedPerson('person-88b934f2', { ...marriedIn, sex: 'female', birth: '1672' }),
  sourcedPerson('person-5cf9ab4b', { ...marriedIn, sex: 'male' }),
  sourcedPerson('person-c5a7dc2a', { ...marriedIn, sex: 'female', birth: '1676' }),
  sourcedPerson('person-e8745d7e', { ...marriedIn, sex: 'male' }),
  sourcedPerson('person-68ee9f4a', { ...marriedIn, sex: 'female', birth: '1682' }),
  sourcedPerson('person-8886a40f', { draftedGivenName: 'Thalwen', houseId: '', sex: 'female', birth: '1692' }),
  sourcedPerson(tegid, { houseId: '', name: 'Tegid', birth: '1695', title: '??' }),
  sourcedPerson('person-f1f8127e', { draftedGivenName: 'Neddor', sex: 'male', birth: '1700' }),
  sourcedPerson('person-62356452', { draftedGivenName: 'Saithar', sex: 'male', birth: '1696' }),
  sourcedPerson('person-98f34213', { draftedGivenName: 'Nerella', houseId: '', sex: 'female', birth: '1698' }),
  sourcedPerson('person-57648c99', { draftedGivenName: 'Ellar', sex: 'male', birth: '1702' }),
  sourcedPerson('person-e1a4c4c9', { draftedGivenName: 'Thalyr', sex: 'male', birth: '1702' }),
  sourcedPerson('person-efb5450c', { draftedGivenName: 'Cyria', houseId: '', sex: 'female', birth: '1706' }),
  sourcedPerson('person-04a3d3c6', { ...marriedIn, sex: 'male', title: '??' }),
  sourcedPerson('person-8e371c92', { ...marriedIn, sex: 'female', birth: '1704' }),
  sourcedPerson('person-2345fc17', { ...marriedIn, sex: 'female', birth: '1700' }),
  sourcedPerson('person-4f2fb71e', { ...marriedIn, sex: 'female', birth: '1700' }),
  sourcedPerson('person-3cfd5871', { ...marriedIn, sex: 'male' }),
  sourcedPerson('person-98da0f15', { ...marriedIn, sex: 'female', birth: '1705' }),
  sourcedPerson('person-55fe96e9', { ...marriedIn, sex: 'female', birth: '1706' }),
  sourcedPerson('person-cced3426', { ...marriedIn, sex: 'male' }),
  sourcedPerson(elidyr, { name: 'Elidyr', sex: 'male', birth: '1720', title: 'Ritter / Navigator Arians Schiff' }),
  sourcedPerson('person-5eb0c134', { draftedGivenName: 'Brenwyn', sex: 'male', birth: '1723' }),
  sourcedPerson('person-6abf9bc3', { draftedGivenName: 'Gwenia', houseId: '', sex: 'female', birth: '1724' }),
  sourcedPerson('person-174bb14b', { draftedGivenName: 'Lleiryn', sex: 'female', birth: '1726' }),
  sourcedPerson('person-57b1c058', { draftedGivenName: 'Kyrban', sex: 'male', birth: '1729' }),
  sourcedPerson('person-3833480a', { draftedGivenName: 'Iwran', sex: 'male', birth: '1722', title: 'Ritter' }),
  sourcedPerson('person-8153ba2e', { draftedGivenName: 'Helygena', sex: 'female', birth: '1725' }),
  sourcedPerson('person-cead4556', { draftedGivenName: 'Avelys', sex: 'female', birth: '1724' }),
  sourcedPerson('person-1291ba31', { draftedGivenName: 'Lleuen', sex: 'male', birth: '1727' }),
  sourcedPerson('person-0e436219', { draftedGivenName: 'Uwchyr', sex: 'male', birth: '1726' }),
  sourcedPerson('person-fa53eca2', { draftedGivenName: 'Uffyra', sex: 'female', birth: '1732' }),
  sourcedPerson('person-0975d2c6', { draftedGivenName: 'Perian', sex: 'male', birth: '1730' })
];

const foundingMarriage = createMarriage('marriage-gorwel-1-founders', founderId, foundressId, { notes: 'Gründerehe des Hauses.' });
const partnerships = [
  foundingMarriage,
  createMarriage('partnership-8332a463', 'person-aca464b6', 'person-57623e1e'),
  createMarriage('partnership-2063734a', gwyddno, 'person-88b934f2'),
  createMarriage('partnership-b5c2675b', 'person-e47fa561', 'person-5cf9ab4b'),
  createMarriage('partnership-4fb8faed', 'person-0324723b', 'person-c5a7dc2a'),
  createMarriage('partnership-b51edfde', 'person-6c558b4b', 'person-e8745d7e'),
  createMarriage('partnership-6a50047f', 'person-0a4d9052', 'person-68ee9f4a'),
  createMarriage('partnership-e3c562cf', 'person-8886a40f', 'person-04a3d3c6'),
  createMarriage('partnership-765e80cd', 'person-f1f8127e', 'person-8e371c92'),
  createMarriage('partnership-15ac996e', tegid, 'person-2345fc17'),
  createMarriage('partnership-dd404c34', 'person-62356452', 'person-4f2fb71e'),
  createMarriage('partnership-485c2556', 'person-98f34213', 'person-3cfd5871'),
  createMarriage('partnership-8244d4a5', 'person-57648c99', 'person-98da0f15'),
  createMarriage('partnership-2dbef033', 'person-e1a4c4c9', 'person-55fe96e9'),
  createMarriage('partnership-884c40ed', 'person-efb5450c', 'person-cced3426')
];

const parentsByMarriage = new Map(partnerships.map(({ id, participantIds }) => [id, participantIds]));

function sourcedParentage(id, childId, marriageId, options) {
  const { parentIds = parentsByMarriage.get(marriageId), ...details } = options || {};
  const [parentage] = createParentages([childId], parentIds, marriageId, details);
  return { ...parentage, id };
}

const timeJump = {
  id: 'time-jump-81270a7f', parentPartnershipId: foundingMarriage.id,
  sharedParentPartnershipIds: [], parentPersonId: '', childIds: ['person-aca464b6'],
  years: 0, fromYear: '', toYear: '', label: '', notes: '', extensions: {}
};

const parentages = [
  sourcedParentage('parentage-194eaa2c', 'person-aca464b6', foundingMarriage.id, {
    type: 'claimed', certainty: 'probable', notes: 'Nach einem Zeitsprung wieder belegte Linie.',
    extensions: { timeJumpId: timeJump.id, timeJumpCreated: true }
  }),
  sourcedParentage('parentage-76c0a611', gwyddno, 'partnership-8332a463'),
  sourcedParentage('parentage-a499763f', 'person-e47fa561', 'partnership-8332a463'),
  sourcedParentage('parentage-fc3b7762', 'person-0324723b', 'partnership-8332a463'),
  sourcedParentage('parentage-1fee47d4', 'person-6c558b4b', 'partnership-8332a463'),
  sourcedParentage('parentage-61e7dbef', 'person-0a4d9052', 'partnership-8332a463'),
  sourcedParentage('parentage-4b19555f', 'person-8886a40f', 'partnership-2063734a'),
  sourcedParentage('parentage-e4c5e615', tegid, 'partnership-2063734a'),
  sourcedParentage('parentage-d9ce574d', 'person-f1f8127e', 'partnership-2063734a'),
  sourcedParentage('parentage-066c3e86', 'person-62356452', 'partnership-4fb8faed'),
  sourcedParentage('parentage-e666f7b6', 'person-98f34213', 'partnership-4fb8faed'),
  sourcedParentage('parentage-d2a1040a', 'person-57648c99', 'partnership-4fb8faed'),
  sourcedParentage('parentage-34de500a', 'person-e1a4c4c9', 'partnership-6a50047f'),
  sourcedParentage('parentage-cd61d1d8', 'person-efb5450c', 'partnership-6a50047f'),
  sourcedParentage('parentage-3823e4a4', elidyr, 'partnership-15ac996e'),
  sourcedParentage('parentage-2234cc8c', 'person-5eb0c134', 'partnership-15ac996e'),
  sourcedParentage('parentage-33384a7d', 'person-6abf9bc3', 'partnership-15ac996e', { parentIds: ['person-2345fc17', tegid] }),
  sourcedParentage('parentage-2893c860', 'person-174bb14b', 'partnership-765e80cd'),
  sourcedParentage('parentage-bc903a9b', 'person-57b1c058', 'partnership-765e80cd'),
  sourcedParentage('parentage-dd333ede', 'person-3833480a', 'partnership-dd404c34'),
  sourcedParentage('parentage-6180dd40', 'person-8153ba2e', 'partnership-dd404c34'),
  sourcedParentage('parentage-0e273c22', 'person-cead4556', 'partnership-8244d4a5'),
  sourcedParentage('parentage-c98562e3', 'person-1291ba31', 'partnership-8244d4a5'),
  sourcedParentage('parentage-9369d6f6', 'person-0e436219', 'partnership-2dbef033'),
  sourcedParentage('parentage-e86d8b5f', 'person-fa53eca2', 'partnership-2dbef033'),
  sourcedParentage('parentage-7f665adf', 'person-0975d2c6', 'partnership-8244d4a5')
];

const marriedAway = [
  'partnership-b5c2675b', 'partnership-b51edfde', 'partnership-e3c562cf', 'partnership-485c2556', 'partnership-884c40ed'
].map(parentPartnershipId => {
  const [personId] = parentsByMarriage.get(parentPartnershipId);
  return createMarriedAwayBranch({
    id: `wegverheiratet-${personId}`, name: 'Unbekanntes Haus', subtitle: 'Wegverheiratet',
    parentPartnershipId, houseId: `house-unbekannt-${personId}`, targetFamilyId: 'haus-unbekannt', crestFrame: 'iron',
    notes: 'Die Ehe ist in der Stammbaumquelle erfasst. Der Name des Zielhauses ist offen.',
    extensions: { chartAlignBelowPartnership: true }
  });
});

const motto = '„Hinter jedem Horizont liegt ein neuer.“';
const house = replaceSourceManagedFieldValues(
  { id: GORWEL_HOUSE_ID, name: 'Gorwel 1', motto, emblem: originalEmblem, status: 'active' },
  { name: 'Haus Gorwel', emblem: GORWEL_EMBLEM }, importRevision, { emblem: [''] }
);

export const HOUSE_GORWEL_FAMILY = Object.freeze({
  schema: 'aleria.family-tree', schemaVersion: 1,
  document: {
    id: GORWEL_FAMILY_ID, title: 'Haus Gorwel', motto,
    description: 'Ritterhaus aus der Hafensiedlung Morfaen. Die Gorwel dienen Haus Saethwyr und unterhalten eine Seefahrtschule.',
    emblem: GORWEL_EMBLEM, houseProfile
  },
  persons, partnerships, parentages,
  houses: [house, ...marriedAway.map(({ houseId: id, name }) => ({ id, name, motto: '', emblem: '', status: 'active' }))],
  cadetBranches: marriedAway, timeJumps: [timeJump],
  lineage: {
    founderPartnershipId: foundingMarriage.id, houseId: GORWEL_HOUSE_ID,
    crestSubtitle: 'Ritterhaus · Morfaen', crestEmblemScale: 0.86, crestFrame: 'silver', crestFrameScale: 1,
    timeGap: { enabled: false, years: 0, fromYear: '', toYear: '', label: '' }
  },
  presentation: { relationshipColors: { ...DEFAULT_RELATIONSHIP_COLORS } },
  view: {
    focusPersonId: founderId, orientation: 'vertical', ancestorDepth: 8, descendantDepth: 8,
    limitGenerations: false, showSiblings: true
  },
  extensions: {
    blankFamily: false, sourceRevision, registryManagedEntitySourceRevision: 0, sourceDocumentId: GORWEL_FAMILY_ID,
    registryManagedDocumentFields: ['title', 'description', 'emblem'],
    registryManagedDocumentFieldRevisions: { title: importRevision, description: importRevision, emblem: importRevision },
    registryManagedDocumentFieldPreviousValues: { title: ['Gorwel 1'], description: [''], emblem: ['', originalEmblem] },
    registryManagedHouseProfileFields: ['rankId', 'seat', 'barony', 'county', 'kingdom', 'liegeHouseId', 'liegeHouseName', 'regionEmblems'],
    registryManagedRecordFields: ['folderPath'],
    registryManagedLineageFields: ['crestSubtitle', 'crestFrame'],
    registryManagedLineageFieldRevisions: { crestSubtitle: importRevision, crestFrame: importRevision },
    registryManagedLineageFieldPreviousValues: { crestSubtitle: [''], crestFrame: ['gold'] },
    registryManagedExtensionFields: ['registry', 'sourceDocumentId', 'blankFamily', 'sourceNote'],
    registry: { folderPath, folderIcons, unclassified: false },
    registryTombstones: { partnerships: ['partnership-d29adffc'], persons: ['person-c0d459d4'] },
    generatorProfile: { origin: 'Morfaen' },
    sourceNote: 'Die Vorlage enthält ein namenloses Gründerpaar und einen undatierten Zeitsprung. 23 Kernmitglieder erhalten redaktionell gewählte Rheunwaith-Vornamen; 14 eingeheiratete Personen bleiben namenlos. Fünf Ehen von Frauen der Blutlinie enden in der Darstellung am Knoten „Unbekanntes Haus“. Das Todesjahr 1739 hat Vorrang vor dem abweichenden Lebensstatus. Das Hofmeisteramt und die Identität Arians bleiben offen. Rang, Sitz und Lehnsherr folgen dem ausgearbeiteten Haustext.'
  }
});
