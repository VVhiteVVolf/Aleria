import { DEFAULT_RELATIONSHIP_COLORS } from '../config/family-colors.js';
import { CELTIGERNS_WACHT_HOUSE_PROFILES } from './celtigerns-wacht-house-profiles.js';
import {
  createFamilyPerson,
  createMarriage,
  createMarriedAwayBranch,
  createParentages
} from './family-record-builders.js';
import { HOUSE_GWYLLACH_PORTRAITS, TALYFER_PREVIOUS_PORTRAIT } from './house-gwyllach-portraits.js';
import { branwyddHouse, gwyllachAlliances, withArtemirOrigin } from './branwydd-gwyllach-marriages.js';
import { sourceManagedFields } from './source-family-field-upgrade.js';
import { addPersonBiography } from './family-chronicle-biography.js';

const BRANWYDD_REVISION = 5;
const KORUGAN_REVISION = 6;
const GWYLLACH_EMBLEM = 'assets/images/houses/Llamreis Ankunft/haus-gwyllach.png';
const GWYLLACH_HOUSE_ID = 'house-gwyllach';
// Gwyllach ist bürgerlich und vererbt nach Eignung statt nach starrer Erstgeburt:
// die Kopfschaft wechselt zwischen Tewrigs und Odriths Linien hin und her
// (Tewrig -> Rhydderch, dann zurück auf Odriths Sohn Rhovan) statt gerade fortzuschreiten.
// Laut User ist Rhovans vorgesehene Erbfolge Drystan, danach dessen Sohn Meirion.
const HOUSE_HEAD_IDS = new Set([
  'maelgoran-gwyllach',
  'tewrig-gwyllach',
  'odrith-gwyllach',
  'rhydderch-gwyllach',
  'rhovan-gwyllach',
  'drystan-gwyllach',
  'meirion-gwyllach'
]);

function lineageRoleFor(personId) {
  return HOUSE_HEAD_IDS.has(personId) ? 'head' : 'branch';
}

function person(id, name, sex, birth = '????', death = '', houseId = GWYLLACH_HOUSE_ID, options = {}) {
  return createFamilyPerson({
    id,
    name,
    sex,
    birth,
    death,
    houseId,
    portrait: HOUSE_GWYLLACH_PORTRAITS[id] || '',
    familyRole: options.familyRole || (houseId === GWYLLACH_HOUSE_ID ? 'core' : 'married'),
    lineageRole: options.lineageRole || lineageRoleFor(id),
    ...options
  });
}

// Die Quelltabelle überliefert für die meisten Ehepartner nur ein
// unbeschriftetes „???"-Bildfeld; sie bleiben namenlos und ohne Portrait.
function unnamedSpouse(id, name, sex, birth = '????', death = '????', options = {}) {
  return person(id, name, sex, birth, death, '', { familyRole: 'married', status: 'unknown', ...options });
}

function childrenOf(childIds, parentIds, partnershipId, options = {}) {
  return createParentages(childIds, parentIds, partnershipId, options);
}

// Die bisherigen Gatten und Wegheiraten behalten ihre Kennungen. Nur frühere
// Standardwerte werden ersetzt, eigene Notizen und Bilder bleiben erhalten.
function updateDefaults(entity, previousValues, fields = [], revision = BRANWYDD_REVISION) {
  const extensions = sourceManagedFields(entity.extensions, [...Object.keys(previousValues), ...fields], revision);
  return {
    ...entity,
    extensions: {
      ...extensions,
      registryManagedFieldPreviousValues: { ...extensions.registryManagedFieldPreviousValues, ...previousValues }
    }
  };
}

function resolveEarlierMarriage({ wife, husband, marriage, branch }) {
  const firstName = wife.name.split(' ')[0];
  return {
    wife,
    husband: updateDefaults(husband, {
      name: ['Unbekannter Ehemann'], houseId: [''], status: ['unknown'], birth: ['????'], death: ['????'],
      title: [''], notes: [''], portrait: ['']
    }),
    marriage: updateDefaults({
      ...marriage,
      extensions: {
        ...marriage.extensions,
        registryManagedExtensionFields: ['crossFamilyRelationship'],
        registryManagedExtensionFieldRevisions: { crossFamilyRelationship: BRANWYDD_REVISION }
      }
    }, { start: [''], end: [''], status: ['active'] }),
    branch: updateDefaults(branch, {
      notes: [`${firstName} wurde an ein nicht überliefertes Haus verheiratet.`]
    }, ['name', 'houseId', 'targetFamilyId', 'emblem', 'crestFrame', 'subtitle'])
  };
}

const [eirlys, ...earlierMarriages] = gwyllachAlliances;
const [mablen, talaneth, anelen] = earlierMarriages.map(resolveEarlierMarriage);

const MAELGORAN_IDS = ['maelgoran-gwyllach', 'cyrelle-gwyllach'];
const gethinMarriage = createMarriage('marriage-gethin-gwyllach-spouse', 'gethin-gwyllach', 'unknown-gethin-gwyllach-spouse', {
  start: '1147', end: '1196', status: 'ended'
});
const gethinGap = {
  id: 'gap-gethin-gwyllach',
  parentPartnershipId: gethinMarriage.id,
  childIds: ['tewrig-gwyllach', 'unbekannte-tochter-gwyllach', 'odrith-gwyllach'],
  fromYear: '1199',
  toYear: '1627',
  label: 'Nicht einzeln überlieferte Generationen',
  notes: 'Von Gethins Zweig sind erst ab Tewrig wieder einzelne Angehörige bekannt.'
};

const TEWRIG_IDS = ['tewrig-gwyllach', 'unknown-tewrig-spouse'];
const TOCHTER_IDS = ['unbekannte-tochter-gwyllach', 'unknown-tochter-spouse'];
const ODRITH_IDS = ['odrith-gwyllach', 'unknown-odrith-spouse'];
const RHYDDERCH_IDS = ['rhydderch-gwyllach', 'unknown-rhydderch-spouse'];
const ROVAN_IDS = ['rhovan-gwyllach', 'unknown-rhovan-spouse'];
const EFAEL_IDS = ['efael-gwyllach', 'unknown-efael-spouse'];
const MEREDYDD_IDS = ['meredydd-gwyllach', 'unknown-meredydd-spouse'];
const DRYSTAN_IDS = ['drystan-gwyllach', 'unknown-drystan-spouse'];

export const HOUSE_GWYLLACH_FAMILY = Object.freeze({
  schema: 'aleria.family-tree',
  schemaVersion: 1,
  document: {
    id: 'haus-gwyllach',
    title: 'Haus Gwyllach',
    motto: '',
    description: 'Die belegte Linie des bürgerlichen Hauses Gwyllach in Gwynthor, öffentlich die Kutscher- und Fuhrmannszunft, insgeheim Augen und Ohren des Drachen im Dienst Haus Draigs: vom Begründer Maelgoran bis zur Generation um 1731.',
    emblem: GWYLLACH_EMBLEM,
    houseProfile: CELTIGERNS_WACHT_HOUSE_PROFILES.gwyllach
  },
  houses: [
    { id: GWYLLACH_HOUSE_ID, name: 'Haus Gwyllach', motto: '', emblem: GWYLLACH_EMBLEM, status: 'active' },
    { id: 'house-unbekannt-tochter-gwyllach', name: 'Unbekanntes Haus', motto: '', emblem: '', status: 'active' },
    branwyddHouse
  ],
  persons: [
    // Begründer und seine Frau
    person('maelgoran-gwyllach', 'Maelgoran Gwyllach', 'male', '????', '????', GWYLLACH_HOUSE_ID, {
      status: 'dead',
      title: 'Begründer des bürgerlichen Hauses Gwyllach',
      notes: 'Gründete unter dem Deckmantel der Kutscher- und Fuhrmannszunft von Gwynthor das Spähernetz, das Haus Gwyllach seither insgeheim für Haus Draig unterhält.'
    }),
    person('cyrelle-gwyllach', 'Cyrelle', 'female', '????', '????', '', { familyRole: 'married', status: 'dead' }),

    // Kinder Maelgorans und Cyrelles
    addPersonBiography(person('gethin-gwyllach', 'Gethin Gwyllach', 'male', '1118', '1196', GWYLLACH_HOUSE_ID, {
      title: 'Fuhrmann',
      lineageRole: 'mainline',
      notes: 'Gethin übernahm die Fuhrwerke seines Vaters. Während seine Schwester Eirlys mit ihrem Mann das Haus Brânwydd begründete, führte er den Namen Gwyllach in Gwynthor fort.'
    })),
    unnamedSpouse('unknown-gethin-gwyllach-spouse', 'Unbekannte Ehefrau', 'female', '1120', '1199', { status: 'dead' }),
    eirlys.wife, withArtemirOrigin(eirlys.husband, KORUGAN_REVISION),

    // Erste überlieferte Geschwister nach der Lücke
    person('tewrig-gwyllach', 'Tewrig Gwyllach', 'male', '1627', '????'),
    unnamedSpouse('unknown-tewrig-spouse', 'Unbekannte Ehefrau', 'female'),
    updateDefaults(person('unbekannte-tochter-gwyllach', 'Unbekannte Gwyllach', 'female', '1630', '????', GWYLLACH_HOUSE_ID, {
      notes: 'Die Quelle überliefert weder Name noch Portrait für dieses Kind; das Geschlecht ist eine Annahme.'
    }), { name: ['Unbekannte Tochter Maelgorans'] }),
    unnamedSpouse('unknown-tochter-spouse', 'Unbekannter Ehemann', 'male'),
    person('odrith-gwyllach', 'Odrith Gwyllach', 'male', '1633', '????'),
    unnamedSpouse('unknown-odrith-spouse', 'Unbekannte Ehefrau', 'female'),

    // Kinder Tewrigs
    person('rhydderch-gwyllach', 'Rhydderch Gwyllach', 'male', '1653', '????'),
    unnamedSpouse('unknown-rhydderch-spouse', 'Unbekannte Ehefrau', 'female'),
    mablen.wife, mablen.husband,

    // Kind Odriths — heutiges Familienoberhaupt
    person('rhovan-gwyllach', 'Rhovan Gwyllach', 'male', '1659', '', GWYLLACH_HOUSE_ID, {
      title: 'Oberhaupt des Hauses Gwyllach'
    }),
    unnamedSpouse('unknown-rhovan-spouse', 'Unbekannte Ehefrau', 'female'),

    // Kinder Rhydderchs
    person('efael-gwyllach', 'Efael Gwyllach', 'male', '1698', '', GWYLLACH_HOUSE_ID, {
      notes: 'Erneute Autorenkorrektur vom 02.11.2026 nach Porträtprüfung: etwa 42 Jahre im Weltjahr 1740 und 23 bei der Geburt seiner Zwillingstöchter. Das Jahr ist eine redaktionelle Alterseinordnung.',
      extensions: { registryManagedFields: ['birth', 'notes'] }
    }),
    unnamedSpouse('unknown-efael-spouse', 'Unbekannte Ehefrau', 'female', '1700', '????', {
      notes: 'Redaktionelle Einordnung vom 02.11.2026 passend zur jüngeren Elterngeneration: etwa 40 Jahre im Weltjahr 1740 und 21 bei der Geburt der Zwillinge. Name und Lebensstatus bleiben unüberliefert.',
      extensions: { registryManagedFields: ['birth', 'notes'] }
    }),
    talaneth.wife, talaneth.husband,
    person('meredydd-gwyllach', 'Meredydd Gwyllach', 'male', '1695', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } }),
    unnamedSpouse('unknown-meredydd-spouse', 'Unbekannte Ehefrau', 'female'),

    // Kinder Rhovans
    person('drystan-gwyllach', 'Drystan Gwyllach', 'male', '1694', '', GWYLLACH_HOUSE_ID, {
      extensions: { registryManagedFields: ['birth'] },
      title: 'Vorgesehener Erbe des Hauses Gwyllach'
    }),
    unnamedSpouse('unknown-drystan-spouse', 'Unbekannte Ehefrau', 'female'),
    anelen.wife, anelen.husband,

    // Jüngste Generation: Kinder Efaels
    person('meirawen-gwyllach', 'Meirawen Gwyllach', 'female', '1721', '', GWYLLACH_HOUSE_ID, {
      title: 'Zwillingsschwester',
      tags: ['Zwillinge'],
      notes: 'Zwillingsschwester Morwellas; beide sind im Weltjahr 1740 etwa neunzehn Jahre alt. Die Porträt- und Alterskorrektur vom 02.11.2026 ersetzt die bisherige Datierung 1716; das Zwillingsverhältnis bleibt erhalten.',
      extensions: { registryManagedFields: ['birth', 'title', 'tags', 'notes'] }
    }),
    person('morwella-gwyllach', 'Morwella Gwyllach', 'female', '1721', '', GWYLLACH_HOUSE_ID, {
      title: 'Zwillingsschwester',
      tags: ['Zwillinge'],
      notes: 'Zwillingsschwester Meirawens; beide sind im Weltjahr 1740 etwa neunzehn Jahre alt. Die Porträt- und Alterskorrektur vom 02.11.2026 ersetzt die bisherige Datierung 1716; das Zwillingsverhältnis bleibt erhalten.',
      extensions: { registryManagedFields: ['birth', 'title', 'tags', 'notes'] }
    }),

    // Jüngste Generation: Kinder Meredydds
    person('talyfer-gwyllach', 'Talyfer Gwyllach', 'male', '1718', '', GWYLLACH_HOUSE_ID, {
      extensions: {
        registryManagedFields: ['birth', 'portrait'],
        registryManagedFieldRevisions: { portrait: 4 },
        registryManagedFieldPreviousValues: {
          portrait: [TALYFER_PREVIOUS_PORTRAIT, `/Stammbäume/${TALYFER_PREVIOUS_PORTRAIT}`, `../Stammbäume/${TALYFER_PREVIOUS_PORTRAIT}`]
        }
      }
    }),
    person('saerwyn-gwyllach', 'Saerwyn Gwyllach', 'female', '1721', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } }),

    // Jüngste Generation: Kinder Drystans
    person('meirion-gwyllach', 'Meirion Gwyllach', 'male', '1716', '', GWYLLACH_HOUSE_ID, {
      extensions: { registryManagedFields: ['birth'] },
      title: 'Zweiter Erbe des Hauses Gwyllach'
    }),
    person('olyndor-gwyllach', 'Olyndor Gwyllach', 'male', '1721', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } }),
    person('rhufaed-gwyllach', 'Rhufaed Gwyllach', 'male', '1725', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } }),
    person('eryndor-gwyllach', 'Eryndor Gwyllach', 'male', '1728', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } }),
    person('liora-gwyllach', 'Liora Gwyllach', 'female', '1731', '', GWYLLACH_HOUSE_ID, { extensions: { registryManagedFields: ['birth'] } })
  ],
  partnerships: [
    createMarriage('marriage-maelgoran-spouse', ...MAELGORAN_IDS),
    gethinMarriage, eirlys.marriage,
    createMarriage('marriage-tewrig-spouse', ...TEWRIG_IDS),
    createMarriage('marriage-tochter-spouse', ...TOCHTER_IDS),
    createMarriage('marriage-odrith-spouse', ...ODRITH_IDS, {
      extensions: { chartAlignParentPairOverChildPersonId: 'rhovan-gwyllach' }
    }),
    createMarriage('marriage-rhydderch-spouse', ...RHYDDERCH_IDS),
    mablen.marriage,
    createMarriage('marriage-rhovan-spouse', ...ROVAN_IDS),
    createMarriage('marriage-efael-spouse', ...EFAEL_IDS, {
      extensions: { chartAlignChildGroupBelowParentPair: true }
    }),
    talaneth.marriage,
    createMarriage('marriage-meredydd-spouse', ...MEREDYDD_IDS, {
      extensions: { chartAlignChildGroupBelowParentPair: true }
    }),
    createMarriage('marriage-drystan-spouse', ...DRYSTAN_IDS, {
      extensions: { chartAlignChildGroupBelowParentPair: true }
    }),
    anelen.marriage
  ],
  parentages: [
    ...childrenOf(['gethin-gwyllach', eirlys.wife.id], MAELGORAN_IDS, 'marriage-maelgoran-spouse'),
    ...childrenOf(gethinGap.childIds, gethinMarriage.participantIds, gethinMarriage.id, {
      type: 'claimed', certainty: 'probable',
      extensions: sourceManagedFields({
        timeJumpId: gethinGap.id,
        registryManagedExtensionFields: ['timeJumpId'],
        registryManagedExtensionFieldRevisions: { timeJumpId: BRANWYDD_REVISION }
      }, ['parentIds', 'partnershipId'], BRANWYDD_REVISION)
    }),
    ...childrenOf(['rhydderch-gwyllach', 'mablen-gwyllach'], TEWRIG_IDS, 'marriage-tewrig-spouse'),
    ...childrenOf(['rhovan-gwyllach'], ODRITH_IDS, 'marriage-odrith-spouse'),
    ...childrenOf(
      ['efael-gwyllach', 'talaneth-gwyllach', 'meredydd-gwyllach'],
      RHYDDERCH_IDS,
      'marriage-rhydderch-spouse'
    ),
    ...childrenOf(['drystan-gwyllach', 'anelen-gwyllach'], ROVAN_IDS, 'marriage-rhovan-spouse'),
    ...childrenOf(['meirawen-gwyllach', 'morwella-gwyllach'], EFAEL_IDS, 'marriage-efael-spouse'),
    ...childrenOf(['talyfer-gwyllach', 'saerwyn-gwyllach'], MEREDYDD_IDS, 'marriage-meredydd-spouse'),
    ...childrenOf(
      ['meirion-gwyllach', 'olyndor-gwyllach', 'rhufaed-gwyllach', 'eryndor-gwyllach', 'liora-gwyllach'],
      DRYSTAN_IDS,
      'marriage-drystan-spouse'
    )
  ],
  lineage: {
    founderPartnershipId: 'marriage-maelgoran-spouse',
    houseId: GWYLLACH_HOUSE_ID,
    crestSubtitle: '',
    crestEmblemScale: 0.8,
    // Bürgerliches Haus: eiserner statt goldener/silberner Wappenrahmen.
    crestFrame: 'iron',
    crestFrameScale: 1,
    timeGap: { enabled: false, years: 0, fromYear: '', toYear: '', label: '' }
  },
  cadetBranches: [
    updateDefaults(eirlys.branch, { notes: ['Eirlys Gwyllach heiratete 1148 Artemir Brânwydd.'] }, [], KORUGAN_REVISION),
    updateDefaults(createMarriedAwayBranch({
      id: 'married-away-unbekannt-tochter',
      name: 'Unbekanntes Haus',
      parentPartnershipId: 'marriage-tochter-spouse',
      houseId: 'house-unbekannt-tochter-gwyllach',
      targetFamilyId: 'haus-unbekannt',
      crestFrame: 'gold',
      extensions: { chartAlignBelowPartnership: true },
      notes: 'Die Schwester Tewrigs und Odriths wurde an ein nicht überliefertes Haus verheiratet.'
    }), { notes: ['Die namenlose Tochter Maelgorans wurde an ein nicht überliefertes Haus verheiratet.'] }),
    mablen.branch, talaneth.branch, anelen.branch
  ],
  timeJumps: [gethinGap],
  presentation: { relationshipColors: { ...DEFAULT_RELATIONSHIP_COLORS } },
  view: {
    focusPersonId: 'maelgoran-gwyllach',
    orientation: 'vertical',
    ancestorDepth: 10,
    descendantDepth: 10,
    showSiblings: true
  },
  extensions: {
    sourceNote: [
      'Die Hoftabelle belegt die Geburtsjahre von Rhydderch (1653), Mablen (1656) und Rhovan (1659). Die übrigen Jahre sind redaktionelle Einordnungen. Das namenlose Kind neben Tewrig und Odrith ist in der Vorlage nur durch ein Bildfeld mit Dolch vertreten. Die Darstellung als Schwester ist eine Annahme.',
      'Das bürgerliche Haus wählt seine Oberhäupter nach Eignung. Tewrig und Odrith sind Geschwister, ihre Söhne Rhydderch und Rhovan Vettern. Auf Rhovan sollen Drystan und danach Meirion folgen. Der Rahmen kennzeichnet auch die vorgesehenen Erben.',
      'Die Alterskorrektur vom 02.11.2026 ersetzt die älteren Schätzungen einschließlich der Fassung vom 05.09.2026. Meirawen und Morwella sind Zwillinge des Jahrgangs 1721. Die Altersrevision nennt die neu eingeordneten Geburtsjahre. Talyfers Porträt folgte in Revision 4.',
      'Nach dem Autorenauftrag vom 15.12.2026 stehen Gethin und Eirlys als Geschwister vor dem Zeitsprung. Die Linie ab 1627 setzt Gethins Zweig fort. Eirlys begründete mit ihrem Mann Haus Brânwydd. Die bisher offenen Ehen von Mablen, Talaneth und Anelen führen dorthin. Die neuen Namen, Lebensjahre und Zuordnungen sind Entwürfe.'
    ].join(' '),
    blankFamily: false,
    chartLayoutPolicy: 'strict-v1',
    ageRevision: { date: '2026-11-02', worldYear: 1740, reason: 'Autorenauftrag: Porträts prüfen und jüngere Kinder- und Elterngenerationen einordnen; Saerwyn etwa 19. Die früheren Altersnotizen im Quellenverlauf sind historisch ersetzt.', preservedBirths: ['rhovan-gwyllach', 'rhydderch-gwyllach', 'mablen-gwyllach'], estimatedBirths: ['efael-gwyllach', 'unknown-efael-spouse', 'talaneth-gwyllach', 'meredydd-gwyllach', 'drystan-gwyllach', 'anelen-gwyllach', 'meirawen-gwyllach', 'morwella-gwyllach', 'talyfer-gwyllach', 'saerwyn-gwyllach', 'meirion-gwyllach', 'olyndor-gwyllach', 'rhufaed-gwyllach', 'eryndor-gwyllach', 'liora-gwyllach'] },
    sourceRevision: KORUGAN_REVISION,
    registryManagedEntitySourceRevision: 3,
    registryManagedLineageFields: ['timeGap'],
    registryManagedLineageFieldRevisions: { timeGap: BRANWYDD_REVISION },
    registryTombstones: { houses: ['house-unbekannt-mablen', 'house-unbekannt-talaneth', 'house-unbekannt-anelen'] },
    registryManagedExtensionFields: ['sourceNote'],
    registryManagedExtensionFieldRevisions: { sourceNote: BRANWYDD_REVISION }
  }
});
