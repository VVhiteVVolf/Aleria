import { createClawddMemberBiography, NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT } from '../../../../shared/clawdd/member-biographies.mjs';
import { DEFAULT_RELATIONSHIP_COLORS } from '../config/family-colors.js';
import { createWorldPersonId } from '../domain/family-schema.js';
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { CELTIGERNS_WACHT_REGION_EMBLEMS } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { CLAWDD_PERSON_PORTRAITS } from './house-clawdd-portraits.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

export const CLAWDD_FAMILY_ID = 'haus-clawdd';
export const CLAWDD_HOUSE_ID = 'house-clawdd';
export const CLAWDD_EMBLEM = 'assets/images/houses/Llamreis Ankunft/haus-clawdd-v2.png';

const sourceDocumentId = 'clawdd';
const importRevision = 1;
const sourceRevision = 2;
const emblemRevision = 3;
const nerysRevision = 4;
const nerysId = 'person-a4d05d31';
const formerNerysPortrait = 'assets/images/portraits/haus-clawdd/nerys-clawdd-v1.webp';
const sourceEmblem = 'https://i.imgur.com/hqWJAfd.jpeg';
const previousEmblems = ['', 'assets/images/houses/Llamreis Ankunft/haus-clawdd.jpg', 'https://i.imgur.com/Npsdahf.jpeg'];
const seatPath = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'];
const houseProfile = createHouseProfileFromFolderPath(seatPath, {
  rankId: 'knight',
  liegeHouseId: 'house-saethwyr',
  liegeHouseName: 'Haus Saethwyr',
  regionEmblems: {
    seat: CELTIGERNS_WACHT_REGION_EMBLEMS.seats.Gwynthor,
    barony: CELTIGERNS_WACHT_REGION_EMBLEMS.baronies['Llamreis Ankunft'],
    county: CELTIGERNS_WACHT_REGION_EMBLEMS.county,
    kingdom: CELTIGERNS_WACHT_REGION_EMBLEMS.kingdom
  }
});

function sourcedPerson(id, data) {
  const person = createFamilyPerson({
    id,
    worldPersonId: createWorldPersonId(sourceDocumentId, id),
    houseId: CLAWDD_HOUSE_ID,
    ...data
  });
  const portrait = CLAWDD_PERSON_PORTRAITS[id];
  if (!portrait) return person;
  return replaceSourceManagedFieldValues(person, { portrait: portrait.path }, portrait.source ? importRevision : sourceRevision, {
    portrait: portrait.source ? [portrait.source] : ['']
  });
}

function member(id, givenName, title, birth, details = {}) {
  return sourcedPerson(id, { name: `${givenName} Clawdd`, sex: 'male', title, birth, ...details });
}

function draftedMember(id, givenName, sex, birth, { inferredBirth = false, lineageRole, detail = '', previousNotes = [] } = {}) {
  const person = sourcedPerson(id, {
    name: sex === 'female' ? 'Unbekannte Tochter' : 'Unbekannter Sohn',
    sex, birth: inferredBirth ? '' : birth,
    extensions: inferredBirth ? { sourceBirthInferred: true } : {}
  });
  const notes = [
    inferredBirth ? 'Name und Geburtsjahr sind redaktionelle Entwürfe.' : 'Der Name ist ein redaktioneller Entwurf. Das Geburtsjahr steht in der Vorlage.',
    detail
  ].filter(Boolean).join(' ');
  return replaceSourceManagedFieldValues(person, {
    name: `${givenName} Clawdd`, notes,
    ...(inferredBirth ? { birth, status: 'alive' } : {}),
    ...(lineageRole ? { lineageRole } : {})
  }, sourceRevision, {
    name: ['??'],
    status: ['alive'],
    notes: previousNotes
  });
}

function unnamedSpouse(id, sex) {
  return sourcedPerson(id, {
    name: sex === 'female' ? 'Unbekannte Ehefrau' : 'Unbekannter Ehemann',
    sex,
    houseId: '',
    familyRole: 'married',
    extensions: { portraitIntentionallyAbsent: true }
  });
}

const founder = sourcedPerson('clawdd-gruender', {
  name: 'Unbekannter Gründer', sex: 'male', status: 'dead', tags: ['Gründerfamilie']
});
const foundress = sourcedPerson('clawdd-gruenderin', {
  name: 'Unbekannte Gründerin', sex: 'female', status: 'dead', familyRole: 'married', tags: ['Gründerfamilie']
});

const rhodri = member('person-757923a1', 'Rhodri', 'Ritterherr', '1666', { lineageRole: 'head' });
const meurig = member('person-01c63d0e', 'Meurig', 'Hauptmann von Llysfael', '1668');
const cynan = member('person-a569353f', 'Cynan', 'Hauptmann von Craithllyn?', '1671', {
  notes: 'Das Fragezeichen der Stammbaumquelle lässt Cynans Zuordnung zum Hauptmannsamt in Craithllyn offen.'
});
const madog = member('person-605e4821', 'Madog', 'Ritter', '1686', { lineageRole: 'mainline' });
const goronvy = member('person-af749a73', 'Goronvy', 'Ritter', '1690');
const hywel = member('person-77bbf0c2', 'Hywel', 'Ritter', '1694');
const cadell = member('person-c1f3fd6a', 'Cadell', 'Ritter', '1708', {
  status: 'dead', lineageRole: 'mainline', notes: 'Der Stammbaum verzeichnet Cadell als verstorben. Sein Todesjahr ist unbekannt.'
});
const rhun = member('person-fe6168a8', 'Rhun', 'Ritter', '1711');
const geraint = member('person-bbb932ed', 'Geraint', 'Knappe', '1723');

const arianwen = draftedMember('person-7e00e3f6', 'Arianwen', 'female', '1693');
const eleri = draftedMember('person-293d0591', 'Eleri', 'female', '1696');
const mairwen = draftedMember('person-ef08df34', 'Mairwen', 'female', '1700');
const nerys = replaceSourceManagedFieldValues(
  draftedMember(nerysId, 'Nerys', 'female', '1715', { inferredBirth: true }),
  { title: 'Ritterin', portrait: CLAWDD_PERSON_PORTRAITS[nerysId].path },
  nerysRevision, { portrait: [formerNerysPortrait] }
);
const anwen = draftedMember('person-aedc3048', 'Anwen', 'female', '1716', { inferredBirth: true });
const elinor = draftedMember('person-1c7e0f80', 'Elinor', 'female', '1727', { inferredBirth: true });
const idwal = draftedMember('person-bbd054b9', 'Idwal', 'male', '1736', {
  inferredBirth: true, lineageRole: 'mainline',
  detail: 'Cadells einziger in der Vorlage verzeichneter Sohn führt dessen Zweig im Stammbaum fort.',
  previousNotes: ['Cadells einziger im Stammbaum verzeichneter Sohn setzt den Familienzweig in der Darstellung fort. Sein Name und seine Lebensdaten sind offen.']
});

const foundingMarriage = createMarriage('marriage-clawdd-founders', founder.id, foundress.id, {
  status: 'ended', notes: 'Gründerehe des Hauses.'
});
const gap = {
  id: 'time-jump-fbbb5463',
  parentPartnershipId: foundingMarriage.id,
  sharedParentPartnershipIds: [],
  parentPersonId: '',
  childIds: [rhodri.id, meurig.id, cynan.id],
  years: 0,
  fromYear: '',
  toYear: rhodri.birth,
  label: 'Nicht einzeln überlieferte Generationen bis zu Rhodri, Meurig und Cynan',
  notes: 'Die Gründerehe ist der Bezugspunkt des Zeitsprungs. Die dazwischenliegenden Generationen sind offen.',
  extensions: {}
};

const families = [
  {
    id: 'partnership-281caac1', person: rhodri, spouse: unnamedSpouse('person-7b8fb7ea', 'female'),
    children: [[madog, 'parentage-d97c5efa'], [arianwen, 'parentage-9cd86d64']], continuingChild: madog
  },
  {
    id: 'partnership-38c3aae1', person: meurig, spouse: unnamedSpouse('person-afaa22cb', 'female'),
    children: [[goronvy, 'parentage-d484c68c'], [eleri, 'parentage-d457ceeb']], continuingChild: goronvy
  },
  {
    id: 'partnership-983d12e2', person: cynan, spouse: unnamedSpouse('person-ed5ea070', 'female'),
    children: [[hywel, 'parentage-b016f5b6'], [mairwen, 'parentage-dcfe1629']], continuingChild: hywel
  },
  {
    id: 'partnership-5061579e', person: madog, spouse: unnamedSpouse('person-4ac70b76', 'female'),
    children: [[cadell, 'parentage-e714d5e0'], [nerys, 'parentage-94add54e']],
    continuingChild: cadell
  },
  { id: 'partnership-e1ade3fe', person: arianwen, spouse: unnamedSpouse('person-114a8a3d', 'male'), outgoing: true },
  {
    id: 'partnership-c0e6142d', person: goronvy, spouse: unnamedSpouse('person-bb96f5b1', 'female'),
    children: [[rhun, 'parentage-d93ee3d5'], [anwen, 'parentage-9da78501']]
  },
  { id: 'partnership-00c0d0d5', person: eleri, spouse: unnamedSpouse('person-649fbc07', 'male'), outgoing: true },
  {
    id: 'partnership-b2147044', person: hywel, spouse: unnamedSpouse('person-5403a005', 'female'),
    children: [[geraint, 'parentage-dc69549a'], [elinor, 'parentage-6f88e99b']]
  },
  { id: 'partnership-2a354080', person: mairwen, spouse: unnamedSpouse('person-415b15cb', 'male'), outgoing: true },
  {
    id: 'partnership-d9a1bf53', person: cadell, spouse: unnamedSpouse('person-947a2d98', 'female'),
    children: [[idwal, 'parentage-65019515']], continuingChild: idwal, status: 'ended'
  }
];

function createSourcedParentages(children, marriage, options = {}) {
  return createParentages(children.map(([person]) => person.id), marriage.participantIds, marriage.id, options)
    .map((parentage, index) => ({ ...parentage, id: children[index][1] }));
}

function createBranchMarriage({ id, person, spouse, children = [], continuingChild, status }) {
  const extensions = {};
  if (continuingChild) {
    extensions.chartAlignParentPairOverChildPersonId = continuingChild.id;
    if (children.length === 1) extensions.chartAutomaticSingleChildAlignment = true;
  } else if (children.length > 1) {
    extensions.chartAlignChildGroupBelowParentPair = true;
  }
  return createMarriage(id, person.id, spouse.id, { status, extensions });
}

const branches = families.map(branch => ({ ...branch, marriage: createBranchMarriage(branch) }));
const marriedAway = branches.filter(({ outgoing }) => outgoing).map(({ person, marriage }) => createMarriedAwayBranch({
  id: `wegverheiratet-${person.id}`,
  name: 'Unbekanntes Haus',
  parentPartnershipId: marriage.id,
  subtitle: 'Wegverheiratet',
  houseId: `house-unbekannt-${person.id}`,
  targetFamilyId: 'haus-unbekannt',
  crestFrame: 'iron',
  notes: 'Die Ehe ist im Stammbaum verzeichnet. Der Zielname und die weitere Linie sind offen.',
  extensions: { chartAlignBelowPartnership: true }
}));

function nerysBiographyUpgrade(person, biographyModule) {
  const former = createClawddMemberBiography({ ...person, title: '', portrait: formerNerysPortrait });
  return {
    // Jede bekannte Voreinstellung wird einzeln korrigiert, auch in Entwürfen vor der Erstaufnahme.
    registryManagedSourceRevision: 0,
    registryManagedExtensionFields: ['biographyModule'],
    registryManagedExtensionFieldRevisions: { biographyModule: nerysRevision },
    registryManagedExtensionFieldMergeModes: { biographyModule: 'replace-known-paths' },
    registryManagedExtensionFieldCorrections: {
      biographyModule: [
        { path: ['biography', 'biographyText'], previousValues: [NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT],
          value: biographyModule.biography.biographyText },
        { path: ['biography', 'biographyTitle'], previousValues: [former.biography.biographyTitle],
          value: biographyModule.biography.biographyTitle },
        { path: ['biography', 'portrait'], previousValues: [former.biography.portrait],
          value: biographyModule.biography.portrait },
        { path: ['stats'], previousValues: [former.stats, former.stats.map(({ label, value }) => [label, value])],
          value: biographyModule.stats }
      ]
    }
  };
}

const persons = [
  founder, foundress, rhodri, meurig, cynan,
  ...branches.flatMap(({ spouse, children = [] }) => [spouse, ...children.map(([person]) => person)])
].map(person => {
  const biographyModule = createClawddMemberBiography(person);
  if (!biographyModule) return person;
  const upgrade = person.id === nerys.id ? nerysBiographyUpgrade(person, biographyModule) : {};
  return { ...person, extensions: { ...person.extensions, ...upgrade, biographyModule } };
});

export const HOUSE_CLAWDD_FAMILY = Object.freeze({
  schema: 'aleria.family-tree',
  schemaVersion: 1,
  document: {
    id: CLAWDD_FAMILY_ID,
    title: 'Haus Clawdd',
    motto: '',
    description: 'Cenyrisches Ritterhaus mit Hauptwohnsitz in Gwynthor, aus der Bauernsiedlung Llysfael hervorgegangen.',
    emblem: CLAWDD_EMBLEM,
    houseProfile
  },
  persons,
  partnerships: [foundingMarriage, ...branches.map(({ marriage }) => marriage)],
  parentages: [
    ...createSourcedParentages([
      [rhodri, 'parentage-cd92024c'], [meurig, 'parentage-e35d8628'], [cynan, 'parentage-36f5bee7']
    ], foundingMarriage, {
      type: 'claimed', certainty: 'probable', notes: 'Nach einem Zeitsprung wieder belegte Linie.',
      extensions: { timeJumpId: gap.id, timeJumpCreated: true }
    }),
    ...branches.flatMap(({ children = [], marriage }) => createSourcedParentages(children, marriage))
  ],
  houses: [
    replaceSourceManagedFieldValues(
      { id: CLAWDD_HOUSE_ID, name: 'Clawdd', motto: '', emblem: sourceEmblem, status: 'active' },
      { emblem: CLAWDD_EMBLEM }, emblemRevision, { emblem: previousEmblems }
    ),
    ...marriedAway.map(({ houseId: id, name }) => ({ id, name, motto: '', emblem: '', status: 'active' }))
  ],
  cadetBranches: marriedAway,
  timeJumps: [gap],
  lineage: {
    founderPartnershipId: foundingMarriage.id,
    houseId: CLAWDD_HOUSE_ID,
    crestSubtitle: 'Ritterhaus · Gwynthor',
    crestEmblemScale: 0.86,
    crestFrame: 'silver',
    crestFrameScale: 1,
    timeGap: { enabled: false, years: 0, fromYear: '', toYear: '', label: '' }
  },
  presentation: { relationshipColors: { ...DEFAULT_RELATIONSHIP_COLORS } },
  view: {
    focusPersonId: founder.id, orientation: 'vertical', ancestorDepth: 8, descendantDepth: 8,
    limitGenerations: false, showSiblings: true
  },
  extensions: {
    blankFamily: false,
    sourceRevision: nerysRevision,
    registryManagedEntitySourceRevision: sourceRevision,
    sourceDocumentId,
    sourceInventory: 'assets/data/source-inventories/clawdd-20261204/images.json',
    registryManagedDocumentFields: ['emblem'],
    registryManagedDocumentFieldRevisions: { emblem: emblemRevision },
    registryManagedDocumentFieldPreviousValues: { emblem: [sourceEmblem, ...previousEmblems] },
    registryManagedHouseProfileFields: ['rankId', 'seat', 'barony', 'county', 'kingdom', 'liegeHouseId', 'liegeHouseName', 'regionEmblems'],
    registryManagedHouseProfileFieldRevisions: {
      rankId: importRevision, seat: importRevision, barony: importRevision, county: importRevision,
      kingdom: importRevision, liegeHouseId: importRevision, liegeHouseName: importRevision, regionEmblems: importRevision
    },
    registryManagedRecordFields: ['folderPath'],
    registryManagedExtensionFields: ['registry', 'sourceDocumentId', 'sourceInventory', 'blankFamily', 'sourceNote'],
    registryManagedExtensionFieldRevisions: { registry: importRevision, sourceDocumentId: importRevision, sourceInventory: emblemRevision, blankFamily: importRevision, sourceNote: sourceRevision },
    chartLayoutPolicy: 'strict-v1',
    chartAlignLineageOriginOverPersonId: rhodri.id,
    registry: { folderPath: seatPath, unclassified: false },
    generatorProfile: { origin: 'Llysfael', culture: 'Cenyri', religion: 'Alerische Kirche' },
    sourceNote: 'Personen, Ehepaare und Elternschaften folgen dem gelieferten Stammbaum. Die drei direkten Wegverheiratet-Knoten stellen die verzeichneten Ehen von Arianwen, Eleri und Mairwen dar. Ihre Zielhäuser bleiben offen. Die Namen der sieben zuvor unbenannten Nachkommen und vier zuvor fehlende Geburtsjahre sind redaktionelle Entwürfe.'
  }
});
