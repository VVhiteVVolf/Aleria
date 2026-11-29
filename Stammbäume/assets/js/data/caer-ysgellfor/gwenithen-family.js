import { createFamilyPerson, createMarriage, createParentages } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from '../gwynthor-fleischsammler/family-foundation.js';

const houseId = 'house-gwenithen';
const art = '/AleriaAlmanach/assets/caer-ysgellfor';
const historicalDraft = { authoredSource: 'caer-ysgellfor-gwenithen-20261129', authoredStatus: 'draft' };

export const GWENITHEN_LOCALITY = Object.freeze({
  familyId: 'haus-gwenithen',
  surname: 'Gwenithen',
  placeName: 'Caer Ysgellfor',
  emblem: `${art}/icons/gwenithen-wappen.webp`,
  description: 'Die Familie betreibt mit ihren Angestellten die Herberge Zur Ährengarbe.',
  href: '../AleriaAlmanach/AleriaAlmanach.html?entry=caer-ysgellfor-herberge'
});

const sioned = createFamilyPerson({
  id: 'sioned-gwenithen', worldPersonId: 'caer-ysgellfor-sioned', houseId,
  name: 'Sioned Gwenithen', sex: 'female', birth: '1697', lineageRole: 'head',
  title: 'Wirtin und Köchin', portrait: `${art}/portraits/sioned.webp`,
  notes: 'Sioned führt die Ährengarbe mit ihrem Bruder Rhunedd. Vor dem ersten Frühstück nimmt sie Lieferungen an und setzt den Herd in Gang. Sie entscheidet über die kleine Tageskarte und kann Rhunedd bei der Ankunft von Gästen vertreten.'
});
const rhunedd = createFamilyPerson({
  id: 'rhunedd-gwenithen', worldPersonId: 'caer-ysgellfor-rhunedd', houseId,
  name: 'Rhunedd Gwenithen', sex: 'male', birth: '1704', title: 'Mitinhaber und Schankwirt',
  notes: 'Rhunedd führt abends den Ausschank und nimmt Ankommende an der Tür in Empfang. Er hält das Gästebuch, weist die Schlafplätze zu und übernimmt die Stallrunde, wenn Ifan seinen freien Tag hat.'
});
const aderys = createFamilyPerson({
  id: 'aderys-gwenithen', worldPersonId: 'caer-ysgellfor-aderys', houseId,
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

export const GWENITHEN_LOCAL_PERSONS = Object.freeze([sioned, rhunedd, aderys]);
export const GWENITHEN_FAMILY = createGwynthorRuralFamily({
  locality: GWENITHEN_LOCALITY,
  description: 'Bürgerliche Wirtsfamilie in der Ährengarbe an der Durchgangsstraße von Caer Ysgellfor.',
  focusPersonId: sioned.id,
  people: GWENITHEN_LOCAL_PERSONS, partnerships: [], parentages: [],
  continuation: {
    people: [father], partnerships: [parents],
    parentages: createParentages([sioned.id, rhunedd.id], parents.participantIds, parents.id),
    lineageChildIds: [aderys.id],
    sourceNote: 'Ortsausbau vom 29. November 2026. Der heutige Haushalt und seine Aufgaben sind für die Ährengarbe ausgearbeitet. Die frühen Generationen sind unbekannt. Geburtsjahr des Vaters und Heiratsjahr sind Entwurf.'
  },
  biographyText: '<p>Die Gwenithen wohnen in der Herberge Zur Ährengarbe am südwestlichen Zugang nach Caer Ysgellfor. Die Geschwister Sioned und Rhunedd betreiben das Haus gemeinsam. Ihre Mutter Aderys führt Vorräte und Wäsche.</p>',
  historyText: '<p>Sioned leitet die Küche, Rhunedd den Ausschank und die Gästeaufnahme. Die Angestellten Ifan und Llinos kümmern sich um Gastpferde sowie um Schank- und Zimmerdienst.</p>',
  works: ['Bewirtung für Reisende und Fuhrleute.', 'Schlafplätze und saubere Wäsche bereithalten.', 'Gastpferde versorgen und den Hof für ankommende Wagen freihalten.']
});
