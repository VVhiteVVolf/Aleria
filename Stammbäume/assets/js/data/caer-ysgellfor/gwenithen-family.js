import { householdHistory } from './family-stories.js';
import { birthHouses, nameInTree } from './resident-names.js';
import { createFamilyPerson, createMarriage, createParentages } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from '../gwynthor-fleischsammler/family-foundation.js';
import { replaceSourceManagedFieldValues } from '../source-family-field-upgrade.js';

const houseId = 'house-gwenithen';
const art = '/AleriaAlmanach/assets/caer-ysgellfor';
const worldPersonPrefix = 'caer-ysgellfor-';
const portraitRevision = 4;
const historicalDraft = { authoredSource: 'caer-ysgellfor-gwenithen-20261129', authoredStatus: 'draft' };
const householdDraft = { authoredSource: 'caer-ysgellfor-gwenithen-household-20261129', authoredStatus: 'draft' };

export const GWENITHEN_LOCALITY = Object.freeze({
  familyId: 'haus-gwenithen',
  surname: 'Gwenithen',
  placeName: 'Caer Ysgellfor',
  emblem: `${art}/icons/gwenithen-wappen.webp`,
  description: 'Die Familie betreibt mit ihren Angestellten die Herberge Zur Ährengarbe.',
  href: '../AleriaAlmanach/AleriaAlmanach.html?entry=caer-ysgellfor-herberge'
});

const sioned = createFamilyPerson({
  id: 'sioned-gwenithen', worldPersonId: `${worldPersonPrefix}sioned`, houseId,
  name: 'Sioned Gwenithen', sex: 'female', birth: '1697', lineageRole: 'head',
  title: 'Wirtin und Köchin', portrait: `${art}/portraits/sioned.webp`,
  notes: 'Sioned führt die Ährengarbe mit ihrem Bruder Rhunedd. Vor dem ersten Frühstück nimmt sie Lieferungen an und setzt den Herd in Gang. Sie entscheidet über die kleine Tageskarte und kann Rhunedd bei der Ankunft von Gästen vertreten.'
});
const rhunedd = createFamilyPerson({
  id: 'rhunedd-gwenithen', worldPersonId: `${worldPersonPrefix}rhunedd`, houseId,
  name: 'Rhunedd Gwenithen', sex: 'male', birth: '1704', title: 'Mitinhaber und Schankwirt',
  notes: 'Rhunedd führt abends den Ausschank und nimmt Ankommende an der Tür in Empfang. Er hält das Gästebuch, weist die Schlafplätze zu und übernimmt die Stallrunde, wenn Ifan seinen freien Tag hat.'
});
const aderys = createFamilyPerson({
  id: 'aderys-gwenithen', worldPersonId: `${worldPersonPrefix}aderys`, houseId,
  name: 'Aderys Gwenithen', sex: 'female', birth: '1670', title: 'Vorrats- und Wäscheführung',
  notes: 'Aderys ist die verwitwete Mutter von Sioned und Rhunedd. Sie führt die Keller- und Kammerbestände, teilt saubere Wäsche aus und passt auf den Warmhaltetopf auf, wenn Sioned eine Lieferung annimmt.'
});

const father = createFamilyPerson({
  id: 'vater-gwenithen', worldPersonId: 'person--haus-gwenithen--vater-gwenithen', houseId: '', familyRole: 'married',
  name: 'Unbekannter Vater', sex: 'male', birth: '1669',
  status: 'dead', title: 'Verstorbener Ehemann von Aderys',
  notes: 'Name und Lebensdaten sind nicht überliefert. Das Geburtsjahr dient der zeitlichen Einordnung im Entwurf.',
  extensions: historicalDraft
});
const parents = createMarriage('marriage-gwenithen-aderys', father.id, aderys.id, {
  start: '1696', status: 'widowed',
  extensions: { ...historicalDraft, chartAlignChildGroupBelowParentPair: true }
});

function createHouseholdMember({ id, ...person }) {
  return createFamilyPerson({
    id, worldPersonId: `${worldPersonPrefix}${id}`, houseId, extensions: householdDraft, ...person
  });
}

const sionedSpouse = createHouseholdMember({
  id: 'sioned-ehemann', name: 'Sioneds Ehemann', sex: 'male', birth: '1696',
  houseId: '', familyRole: 'married', title: 'Hof, Lieferungen und Brennholz',
  notes: 'Sioneds Ehemann nimmt die Lieferwagen im Hof in Empfang, bringt Säcke und Kisten in die Kammer und hält den Holzvorrat für Sioneds Herd bereit. Er spricht sich mit Ifan ab, wenn ein Lieferwagen den Weg zum Stall braucht.'
});
const sionedChildren = [
  createHouseholdMember({
    id: 'elen-gwenithen', name: 'Elen Gwenithen', sex: 'female', birth: '1724',
    title: 'Kalte Küche und Küchendienst',
    notes: 'Elen ist Sioneds älteste Tochter. Sie bereitet mit ihrer Mutter Brot, Käse und kalte Wegzehrung vor und richtet beim Abenddienst die Schüsseln an.'
  }),
  createHouseholdMember({
    id: 'iwan-gwenithen', name: 'Iwan Gwenithen', sex: 'male', birth: '1727',
    title: 'Wasser und Holz für die Küche',
    notes: 'Iwan ist Sioneds Sohn. Er füllt den Wasserkrug und bringt kleine Bündel trockenes Holz aus dem Vorrat seines Vaters bis vor die Küchentür.'
  }),
  createHouseholdMember({
    id: 'nia-gwenithen', name: 'Nia Gwenithen', sex: 'female', birth: '1730',
    portraitPlaceholder: 'child', title: 'Tischdecken und Brot richten',
    notes: 'Nia ist Sioneds jüngste Tochter. Bevor die Gäste hereinkommen, hilft sie ihrer Mutter beim Decken der Tische und legt das geschnittene Brot in die Körbe.'
  })
];
const rhuneddSpouse = createHouseholdMember({
  id: 'rhunedd-ehefrau', name: 'Rhunedds Ehefrau', sex: 'female', birth: '1703',
  houseId: '', familyRole: 'married', title: 'Zimmer und Abrechnung',
  notes: 'Rhunedds Ehefrau prüft mit Llinos, ob die Gästekammer bereit ist, und gleicht nach dem Abendessen die Zimmerkosten und offenen Rechnungen mit Rhunedds Einträgen im Hausbuch ab.'
});
const rhuneddChildren = [
  createHouseholdMember({
    id: 'bedwyr-gwenithen', name: 'Bedwyr Gwenithen', sex: 'male', birth: '1731',
    portraitPlaceholder: 'child', title: 'Becher und Löffel sortieren',
    notes: 'Bedwyr ist Rhunedds älterer Sohn. Vor dem Tagesdienst zählt er mit seinem Vater die sauberen Becher und legt die Löffel für den nächsten Tisch bereit.'
  }),
  createHouseholdMember({
    id: 'iestyn-gwenithen', name: 'Iestyn Gwenithen', sex: 'male', birth: '1733',
    portraitPlaceholder: 'child', title: 'Servietten falten',
    notes: 'Iestyn ist Rhunedds jüngerer Sohn. Wenn seine Mutter die Kammer prüft, sitzt er am Ende des Tisches und faltet mit Aderys die Servietten für die Schankstube.'
  })
];
const householdLayout = { ...householdDraft, chartAlignChildGroupBelowParentPair: true };
const sionedMarriage = createMarriage('marriage-gwenithen-sioned', sionedSpouse.id, sioned.id, {
  start: '1723', extensions: householdLayout
});
const rhuneddMarriage = createMarriage('marriage-gwenithen-rhunedd', rhunedd.id, rhuneddSpouse.id, {
  start: '1730', extensions: householdLayout
});

export const GWENITHEN_LOCAL_PERSONS = Object.freeze([
  sioned,
  ...[rhunedd, aderys, sionedSpouse, ...sionedChildren, rhuneddSpouse, ...rhuneddChildren].map(person => {
    const key = person.worldPersonId.slice(worldPersonPrefix.length);
    const illustrated = replaceSourceManagedFieldValues(person, { portrait: `${art}/portraits/${key}.webp` }, portraitRevision);
    return person.familyRole === 'married' ? nameInTree(illustrated, key, 5) : illustrated;
  })
]);
const family = createGwynthorRuralFamily({
  extraHouses: birthHouses(GWENITHEN_LOCAL_PERSONS),
  locality: GWENITHEN_LOCALITY,
  description: 'Bürgerliche Wirtsfamilie in der Ährengarbe an der Durchgangsstraße von Caer Ysgellfor.',
  focusPersonId: sioned.id,
  people: GWENITHEN_LOCAL_PERSONS,
  partnerships: [sionedMarriage, rhuneddMarriage],
  parentages: [
    ...createParentages(sionedChildren.map(person => person.id), sionedMarriage.participantIds, sionedMarriage.id, { extensions: householdDraft }),
    ...createParentages(rhuneddChildren.map(person => person.id), rhuneddMarriage.participantIds, rhuneddMarriage.id, { extensions: householdDraft })
  ],
  continuation: {
    people: [father], partnerships: [parents],
    parentages: createParentages([sioned.id, rhunedd.id], parents.participantIds, parents.id),
    lineageChildIds: [aderys.id],
    sourceNote: 'Ortsausbau und Folgeauftrag vom 29. November 2026. Sioned und Rhunedd haben je eine Ehe und Kinder, die in der Ährengarbe mithelfen. Die Namen und Geburtsjahre der Kinder, die Geburtsjahre der Ehepartner, die Heiratsjahre und die Aufgabenverteilung sind Entwurf. Ergänzung vom 20. Dezember 2026. Dyren stammt aus der Familie Rhoslan, Maelin aus der Familie Maesren. Geburtsjahr des verstorbenen Vaters und sein Heiratsjahr bleiben Entwurf.'
  },
  biographyText: '<p>Die Gwenithen wohnen in der Herberge Zur Ährengarbe am südwestlichen Zugang nach Caer Ysgellfor. Die Geschwister Sioned und Rhunedd betreiben das Haus mit ihren Ehepartnern und Kindern. Ihre Mutter Aderys führt Vorräte und Wäsche.</p>',
  historyText: householdHistory('Gwenithen', '<p>Sioned leitet die Küche, ihr Mann Dyren kümmert sich um Lieferungen, Holz und Hof. Elen hilft in der Küche, Iwan holt Wasser und Holz, und Nia deckt die Tische und richtet das Brot.</p><p>Rhunedd führt den Ausschank und empfängt die Gäste. Seine Frau Maelin prüft die Kammer und macht mit ihm die Abrechnung. Bedwyr sortiert Becher und Löffel, Iestyn faltet mit Aderys die Servietten. Die Angestellten Ifan und Llinos kümmern sich um Gastpferde sowie um Schank- und Zimmerdienst.</p>'),
  works: ['Bewirtung für Reisende und Fuhrleute.', 'Schlafplätze und saubere Wäsche bereithalten.', 'Gastpferde versorgen und den Hof für ankommende Wagen freihalten.']
});

export const GWENITHEN_FAMILY = Object.freeze({
  ...family,
  extensions: { ...family.extensions, sourceRevision: 5, registryManagedEntitySourceRevision: 2 }
});
