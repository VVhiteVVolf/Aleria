import { householdHistory } from './family-stories.js';
import { addBirthBranch } from './family-links.js';
import { GWENITHEN_FAMILY } from './gwenithen-family.js';
import { createFamilyPerson, createMarriage, createParentages } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from '../gwynthor-fleischsammler/family-foundation.js';

const houseId = 'house-maesren';
const art = '/AleriaAlmanach/assets/caer-ysgellfor';
const draftSource = { authoredSource: 'caer-ysgellfor-maesren-20261128', authoredStatus: 'draft' };
const draftRelationship = { certainty: 'unknown', extensions: draftSource };
const locality = {
  familyId: 'haus-maesren', surname: 'Maesren', placeName: 'Caer Ysgellfor',
  emblem: `${art}/icons/maesren-wappen.webp`, description: 'Kleiner Krämerladen für Reisebedarf und alltägliche Einkäufe.',
  href: '../AleriaAlmanach/AleriaAlmanach.html?entry=caer-ysgellfor-kraemerladen'
};

function resident(person) {
  return createFamilyPerson({ houseId, ...person, portrait: `${art}/portraits/${person.id}.webp` });
}

const anwen = resident({ id: 'anwen-maesren', name: 'Anwen Maesren', sex: 'female', birth: '1694',
  lineageRole: 'head', title: 'Krämerin und Ladeninhaberin',
  notes: '46 Jahre. Die verwitwete Krämerin führt den Laden, besorgt die Waren und entscheidet über Einkäufe für den Betrieb.' });
const rhufan = resident({ id: 'rhufan-maesren', name: 'Rhufan Maesren', sex: 'male', birth: '1696',
  title: 'Packen und Lager', notes: '44 Jahre. Anwens jüngerer Bruder ist ledig. Er nimmt Waren an, packt die Einkäufe und hält das Lager in Ordnung.' });
const tegan = resident({ id: 'tegan-maesren', name: 'Tegan Maesren', sex: 'female', birth: '1720',
  title: 'Theke und Warenlisten', notes: '20 Jahre. Anwens Tochter arbeitet an der Theke, führt die Warenlisten und bereitet vorbestellte Einkäufe vor.' });

const spouse = createFamilyPerson({ id: 'spouse-anwen-maesren', name: 'Unbekannter Ehemann', sex: 'male', birth: '1690', death: '1736',
  familyRole: 'married', houseId: '', title: 'Verstorbener Ehemann Anwens', notes: 'Entwurf. Tegans Vater. Herkunftsfamilie unbekannt.', extensions: draftSource });
const marriage = createMarriage('marriage-anwen-maesren', anwen.id, spouse.id, {
  start: '1720', end: '1736', status: 'widowed', ...draftRelationship,
  extensions: { ...draftSource, chartAlignParentPairOverChildPersonId: tegan.id }
});

const father = createFamilyPerson({ id: 'maelren-maesren', name: 'Maelren Maesren', sex: 'male', birth: '1665', death: '1731',
  houseId, title: 'Früherer Händler', notes: 'Entwurf. Vater Anwens und Rhufans.', extensions: draftSource });
const mother = createFamilyPerson({ id: 'spouse-maelren-maesren', name: 'Unbekannte Ehefrau', sex: 'female', birth: '1667', death: '1734',
  houseId: '', familyRole: 'married', title: 'Ehefrau Maelrens', notes: 'Entwurf. Herkunftsfamilie unbekannt.', extensions: draftSource });
const parents = createMarriage('marriage-maelren-maesren', father.id, mother.id, {
  start: '1694', end: '1731', status: 'ended', ...draftRelationship
});

export const MAESREN_LOCAL_PERSONS = Object.freeze([anwen, rhufan, tegan]);
const base = createGwynthorRuralFamily({
  locality, description: 'Bürgerliche Rheunwaith-Familie, die den Krämerladen an der Hauptstraße von Caer Ysgellfor führt.',
  focusPersonId: anwen.id,
  people: [anwen, rhufan, tegan, spouse], partnerships: [marriage],
  parentages: createParentages([tegan.id], marriage.participantIds, marriage.id, draftRelationship),
  continuation: {
    people: [father, mother], partnerships: [parents],
    parentages: createParentages([anwen.id, rhufan.id], parents.participantIds, parents.id, draftRelationship),
    lineageChildIds: [father.id],
    sourceNote: 'Ortsauftrag vom 28. November 2026. Die Rollen, Altersangaben und nahen Verwandtschaften von Anwen, Rhufan und Tegan beruhen auf dem Auftrag. Historische Personen und genaue Heirats- und Sterbejahre sind Entwurf.'
  },
  biographyText: '<p>Die Maesren führen einen kleinen Krämerladen an der Hauptstraße. Reisende finden dort schlichten Bedarf für die nächste Etappe. Die nahen Höfe kommen für ihre täglichen Einkäufe.</p>',
  historyText: householdHistory('Maesren', '<p>Anwen Maesren führt nach dem Tod ihres Mannes den Laden. Ihr Bruder Rhufan kümmert sich um Packen und Lager. Ihre Tochter Tegan steht an der Theke und führt die Warenlisten. Anwens und Rhufans jüngere Schwester Maelin lebt mit Rhunedd Gwenithen in der Ährengarbe.</p>'),
  documents: [{ title: 'Familie Maesren · Hausseite', text: 'Der Familienbetrieb und seine Angehörigen.',
    link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-maesren' }],
  works: ['Reisebedarf und alltägliche Waren bereithalten.', 'Lieferungen annehmen und die Vorräte zählen.', 'Kleine Einkäufe und vorbestellte Waren ausgeben.']
});

export const MAESREN_FAMILY = Object.freeze({
  ...addBirthBranch(base, parents.id, GWENITHEN_FAMILY, 'marriage-gwenithen-rhunedd'),
  extensions: { ...base.extensions, sourceRevision: 3, registryManagedEntitySourceRevision: 2 }
});
