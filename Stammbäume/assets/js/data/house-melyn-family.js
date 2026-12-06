import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch } from './family-record-builders.js';
import { HYFRYD_EMBLEM, HYFRYD_FAMILY_ID, HYFRYD_HOUSE_ID, HYFRYD_PEOPLE } from './hyfryd-people.js';
import { createTegidAnestMarriage, MELYN_EMBLEM, MELYN_FAMILY_ID, MELYN_HOUSE_ID } from './hyfryd-melyn-marriage.js';
import { createMelynPerson as member, createMelynParentages as childrenOf, MELYN_PORTRAIT_REVISION, MELYN_ROLE_REVISION } from './melyn-family-records.js';
import { MELYN_NEDDWYN_BRANCH } from './melyn-neddwyn-branch.js';
import { MELYN_SEAFARING_BRANCH } from './melyn-seafaring-branch.js';
import { sourceManagedFields } from './source-family-field-upgrade.js';

const { anest, tegid } = HYFRYD_PEOPLE;
const { ancestor: maredudd } = MELYN_SEAFARING_BRANCH;
const { ancestor: neddwyn } = MELYN_NEDDWYN_BRANCH;
const gapId = 'gap-melyn-fruehe-generationen';
const expansionRevision = 2;
const neddwynExpansionRevision = MELYN_ROLE_REVISION;
const previousDescriptions = [
  'Eine Gwynthorer Bürgerfamilie, deren ältere Generationen am Hafen mit Tauwerk und Segeltuch arbeiteten. Zu ihr gehören die Seilerin Anest Melyn und ihr jüngerer Bruder Iorath, der 1740 mit Raban nach Llysfaen reiste.',
  'Eine Gwynthorer Bürgerfamilie mit zwei Zweigen. Heddwyns Nachkommen arbeiten am Hafen und in der Stadt, Maredudds Linie stellt mehrere Generationen von Seeleuten, Maaten und Bootsleuten für die Küstenfahrt.'
];

const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: MELYN_FAMILY_ID,
  title: 'Familie Melyn',
  emblem: MELYN_EMBLEM,
  description: 'Eine Gwynthorer Bürgerfamilie mit Verbindungen zum Hafen und zur Küstenfahrt. Aus Maredudds und Neddwyns Zweigen fahren mehrere Generationen zur See. Anest und Iorath gehören zu Deiniols Linie.',
  houseProfile: createHouseProfileFromFolderPath(['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'], {
    rankId: 'commoner',
    liegeHouseId: 'house-draig',
    liegeHouseName: 'Haus Draig'
  }),
  toYear: '1637',
  timeJumpLabel: 'Nicht einzeln überlieferte Generationen'
});

const heddwyn = member('heddwyn-melyn', 'Heddwyn Melyn', 'male', '1637', 'Seiler',
  'Das erste namentlich überlieferte Mitglied der Melyn fertigte Tauwerk für die Schiffer Gwynthors. Mit Eleri hatte er zwei Söhne, Deiniol und Neddwyn.',
  { death: '1712', hairColor: 'eisengrau' });
const eleri = member('eleri-melyn', 'Eleri', 'female', '1638', 'Markthändlerin',
  'Eleri verkaufte Bindfäden und kürzere Seile auf dem Gwynthorer Markt. Ihr Geburtsname ist unbekannt.',
  { death: '1717', houseId: '', familyRole: 'married', hairColor: 'silbergrau', eyeColor: 'braun' });
const deiniol = member('deiniol-melyn', 'Deiniol Melyn', 'male', '1665', 'Segelmacher',
  'Heddwyns älterer Sohn fertigte und flickte Segel. Er und Sioned waren die Eltern von Anest, Iorath und Bledri.',
  { death: '1733', hairColor: 'silbergrau' });
const sioned = member('sioned-melyn', 'Sioned', 'female', '1668', 'Leinentuchhändlerin',
  'Sioned handelte mit Leinentuch. Ihre Tochter Anest lernte an ihrem Marktstand schon früh, Stoffe und Tauwerk nach ihrem Gebrauch zu unterscheiden. Sioneds Geburtsname ist unbekannt.',
  { death: '1736', houseId: '', familyRole: 'married', hairColor: 'grau', eyeColor: 'blau' });
const iorath = member('iorath-melyn', 'Iorath Melyn', 'male', '1703', 'Gwynthorer Bürger',
  'Anests jüngerer Bruder lebt mit seiner Familie in Gwynthor. Am 9. Lichtkehr 1740 reiste er mit dem Söldner Raban nach Llysfaen, um dort Schriftstücke persönlich abzugeben. Am Folgetag meldete er die sichere Rückkehr.', {
    portrait: '../AleriaAlmanach/assets/gwynthor-reisegeleit/portraits/iorath-melyn.png',
    extensions: { birthplace: 'Gwynthor, Cenyr' }
  });
const bledri = member('bledri-melyn', 'Bledri Melyn', 'male', '1708', 'Segelmacher',
  'Anests und Ioraths jüngerer Bruder arbeitet als Segelmacher in Gwynthor. Er lernte bei seinem Vater und ist unverheiratet.');
const iorathsSpouse = member('unknown-spouse-iorath-melyn', 'Rhiannon', 'female', '1704', 'Netzflickerin',
  'Ioraths Ehefrau und Mutter von Gwynfor und Eirlys flickt Netze für die Fischer am Gwynthorer Kai. Ihr Geburtsname und ihre Herkunft sind offen.', {
    houseId: '', familyRole: 'married', hairColor: 'dunkelkastanienbraun', eyeColor: 'blaugrau',
    extensions: sourceManagedFields({
      registryManagedFieldPreviousValues: {
        name: ['Unbekannte Ehefrau'], title: [''],
        notes: ['Ioraths Ehefrau und Mutter von Gwynfor und Eirlys. Name und Herkunft sind offen.']
      }
    }, ['name', 'title', 'notes'], expansionRevision)
  });
const gwynfor = member('gwynfor-melyn', 'Gwynfor Melyn', 'male', '1732', 'Schüler',
  'Ioraths Sohn geht zur Schule. Am Hafen beobachtet er gern, wie die Schiffer beim Anlegen ihre Leinen werfen.');
const eirlys = member('eirlys-melyn', 'Eirlys Melyn', 'female', '1736', 'Kind',
  'Ioraths jüngere Tochter wächst mit ihrem Bruder Gwynfor in Gwynthor auf.');

const founderMarriage = { ...base.partnerships[0], status: 'ended', certainty: 'unknown' };
const heddwynEleri = createMarriage('marriage-heddwyn-melyn-eleri', heddwyn.id, eleri.id, {
  start: '1664', end: heddwyn.death, status: 'ended',
  extensions: {
    chartAlignParentPairOverChildPersonId: deiniol.id,
    registryManagedExtensionFields: ['chartPackLeafSiblingBranchesBesideAlignedChild'],
    registryManagedExtensionFieldRevisions: {
      chartPackLeafSiblingBranchesBesideAlignedChild: neddwynExpansionRevision
    }
  }
});
const deiniolSioned = createMarriage('marriage-deiniol-melyn-sioned', deiniol.id, sioned.id, {
  start: '1694', end: deiniol.death, status: 'ended',
  extensions: { chartAlignParentPairOverChildPersonId: iorath.id, chartPackLeafSiblingBranchesBesideAlignedChild: true }
});
const iorathMarriage = createMarriage('marriage-iorath-melyn', iorath.id, iorathsSpouse.id, {
  start: '1730', extensions: { chartAlignChildGroupBelowParentPair: true }
});
const tegidAnest = createTegidAnestMarriage(tegid.id, anest.id, HYFRYD_FAMILY_ID);

export const HOUSE_MELYN_FAMILY = Object.freeze({
  ...base,
  houses: [
    ...base.houses,
    { id: HYFRYD_HOUSE_ID, name: 'Familie Hyfryd', emblem: HYFRYD_EMBLEM, status: 'active' }
  ],
  persons: [
    ...base.persons.map(founder => ({
      ...founder,
      name: founder.sex === 'male' ? 'Unbekannter Gründer' : 'Unbekannte Gründerin'
    })),
    heddwyn, eleri, deiniol, sioned,
    createFamilyPerson({ ...anest, houseId: MELYN_HOUSE_ID, notes: `Ioraths ältere Schwester. ${anest.description}` }),
    iorath, bledri, iorathsSpouse, gwynfor, eirlys,
    ...MELYN_NEDDWYN_BRANCH.persons,
    ...MELYN_SEAFARING_BRANCH.persons,
    createFamilyPerson({ ...tegid, houseId: HYFRYD_HOUSE_ID, familyRole: 'married', notes: tegid.description })
  ],
  partnerships: [
    founderMarriage, heddwynEleri, deiniolSioned, tegidAnest, iorathMarriage,
    ...MELYN_NEDDWYN_BRANCH.partnerships, ...MELYN_SEAFARING_BRANCH.partnerships
  ],
  parentages: [
    ...childrenOf(founderMarriage, [heddwyn, maredudd], {
      type: 'claimed', certainty: 'unknown',
      notes: 'Die Brüder Heddwyn und Maredudd gehören derselben Generation an. Die genaue Abstammungsfolge vor ihnen ist nicht überliefert.',
      extensions: { timeJumpId: gapId }
    }),
    ...childrenOf(heddwynEleri, [deiniol, neddwyn]),
    ...childrenOf(deiniolSioned, [anest, iorath, bledri]),
    ...childrenOf(iorathMarriage, [gwynfor, eirlys]),
    ...MELYN_NEDDWYN_BRANCH.parentages,
    ...MELYN_SEAFARING_BRANCH.parentages
  ],
  cadetBranches: [createMarriedAwayBranch({
    id: 'married-away-anest-melyn-hyfryd',
    name: 'Familie Hyfryd',
    parentPartnershipId: tegidAnest.id,
    houseId: HYFRYD_HOUSE_ID,
    targetFamilyId: HYFRYD_FAMILY_ID,
    emblem: HYFRYD_EMBLEM,
    crestFrame: 'iron',
    notes: 'Anest heiratete 1723 zu Tegid Hyfryd. Die gemeinsamen Kinder Meilyr und Efa sind in der Hyfryd-Akte eingetragen.',
    extensions: { chartAlignBelowPartnership: true }
  })],
  timeJumps: [{
    ...base.timeJumps[0],
    id: gapId,
    childIds: [heddwyn.id, maredudd.id],
    extensions: sourceManagedFields({
      preparedPlaceholder: false,
      registryManagedFieldPreviousValues: { childIds: [[heddwyn.id]] }
    }, ['childIds'], expansionRevision)
  }],
  lineage: { ...base.lineage, crestSubtitle: 'Bürgerfamilie in Gwynthor' },
  view: { ...base.view, focusPersonId: iorath.id, limitGenerations: false, showSiblings: true },
  extensions: {
    ...base.extensions,
    blankFamily: false,
    sourceRevision: MELYN_PORTRAIT_REVISION,
    registryManagedEntitySourceRevision: neddwynExpansionRevision,
    registryManagedDocumentFields: ['description'],
    registryManagedDocumentFieldRevisions: { description: neddwynExpansionRevision },
    registryManagedDocumentFieldPreviousValues: { description: previousDescriptions },
    registryManagedExtensionFields: ['chartAlignLineageOriginOverPersonId', 'sourceNote'],
    registryManagedExtensionFieldRevisions: {
      chartAlignLineageOriginOverPersonId: neddwynExpansionRevision,
      sourceNote: neddwynExpansionRevision
    },
    registryManagedExtensionFieldPreviousValues: {
      chartAlignLineageOriginOverPersonId: [heddwyn.id, [heddwyn.id, maredudd.id]]
    },
    chartLayoutPolicy: 'strict-v1',
    // Reset the older target so the layout centers the founders after branch compaction.
    chartAlignLineageOriginOverPersonId: undefined,
    authoredOn: '2026-12-06',
    sourceNote: 'Der Reiseaushang belegt Iorath als Gwynthorer Bürger. Anests Geburtsjahr, Beruf und Ehe stammen aus der Hyfryd-Akte. Ioraths Geburtsjahr 1703 ist aus dem Alterseindruck seines Bestandsbilds abgeleitet. Maredudd ist Ioraths Großonkel, Neddwyn sein Onkel. Neddwyn und Eirwen begründen den ergänzten Matrosenzweig. Die Rollenbezeichnungen geben den allgemeinen Beruf an. Genaue Aufgaben und Ränge bleiben redaktionell offen.'
  }
});
