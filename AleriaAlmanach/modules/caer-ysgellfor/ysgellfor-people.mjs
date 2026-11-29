import { MAESREN_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/maesren-family.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { YSGELLFOR_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/ysgellfor-family.js';
import { ARGALL_CAPTAIN_PEOPLE } from '../fleischsammler-argall/household.mjs';
import { YSGELLFOR_ASSIGNED_SERVICES } from './ysgellfor-assigned-services.mjs';
import { YSGELLFOR_ARREST_RESIDENTS, YSGELLFOR_CASTLE_STAFF } from './ysgellfor-castle-staff.mjs';
import { YSGELLFOR_INN_STAFF } from './ysgellfor-inn.mjs';
import { YSGELLFOR_LODGERS } from './ysgellfor-residences.mjs';
import { YSGELLFOR_ART } from './ysgellfor-scenes.mjs';

const familyRoles = {
  'madog-ysgellfor': ['madog', 'Madog ist der zivile Burgvogt. Er führt die Vorratsannahme und legt Rhydric Fragen vor, die seinen eigenen Auftrag überschreiten.'],
  'angharad-spouse-ysgellfor': ['angharad', 'Angharad führt als Hofmeierin Lager und Ausgabe. Sie vergleicht die Lieferlisten mit Briallen und achtet darauf, dass empfindliche Ware rechtzeitig auf die nächste Fuhre kommt.'],
  'rhiwallon-ysgellfor': ['rhiwallon', 'Rhiwallon führt die Zoll- und Abgabenbücher. Bei Fragen zu Fracht, geleisteten Naturalabgaben oder älteren Einträgen kennen die Fuhrleute seinen Schreibtisch.'],
  'gwenonwy-ysgellfor': ['gwenonwy', 'Gwenonwy schreibt Lieferzettel ab und prüft sie gegen die Einträge am Tor und auf dem Vorratshof. Bei ungeklärten Abgaben holt sie Rhiwallon hinzu.'],
  'iorwerth-ysgellfor': ['iorwerth', 'Iorwerth lernt die Vorratswirtschaft. Er hilft bei Sackmarken, Handkarren und beim Verladen.'],
  'anwen-maesren': ['anwen', 'Anwen ist 46 Jahre alt und verwitwet. Sie führt den Krämerladen und kennt den Vorrat, die Kundschaft und die Preise. Reisende empfängt sie selbst.'],
  'rhufan-maesren': ['rhufan', 'Rhufan ist Anwens jüngerer Bruder, 44 Jahre alt und ledig. Er verwaltet den kleinen Vorrat, füllt die Regale nach und packt die Ware für den Weiterweg ein.'],
  'tegan-maesren': ['tegan', 'Tegan ist 20 Jahre alt und Anwens Tochter. Sie bedient an der Theke und hält den Bedarf für den nächsten Einkauf schriftlich fest.']
};

const townRoles = [
  ['aelwyn', 'Aelwyn', 'Stellvertretender Leutnant', 36, 'männlich', 'burg', 'Aelwyn stammt aus Gwynthor und vertritt Rhydric im laufenden Dienst. Er nimmt in der Amtsstube Meldungen und Anliegen entgegen und hält Absprachen mit der zivilen Burgvogtei fest.', 'Gwynthor · Cenyr'],
  ['cefin', 'Cefin', 'Waffenmeister der Burg', 47, 'männlich', 'burg', 'Cefin stammt aus Cenyr. Er führt Bestand und Ausgabe des Dienstgeräts und hat die sechs Waffenknechte unter sich. In der Wachunterkunft nimmt er Schäden und Fehlbestände entgegen.'],
  ['maeron', 'Maeron', 'Wachvogt', 51, 'männlich', 'burg', 'Maeron führt die zwanzig Ortswachen und hält ihre Meldungen zusammen. Er kennt die meisten Fuhrleute an Stimme oder Gespann. Beunruhigte Reisende führt er zuerst zur Bank in der Wachstube.'],
  ['eifion', 'Eifion', 'Waffenknecht', 19, 'männlich', 'burg', 'Eifion stammt aus Cenyr, ist ledig und der Jüngste im Dienst des Waffenmeisters. Er hat ein gutes Gedächtnis für die Menschen, die etwas abholen oder zurückbringen.', 'Cenyr'],
  ['rhobert', 'Rhobert', 'Waffenknecht', 24, 'männlich', 'burg', 'Rhobert stammt aus Cenyr und ist ledig. Wenn Cefin den Bestand aufnimmt, vergleicht er die ausgegebenen Stücke mit den Einträgen auf der Liste.', 'Cenyr'],
  ['rhunon', 'Rhunon', 'Waffenknecht', 22, 'männlich', 'burg', 'Rhunon stammt aus Cenyr und ist ledig. Er meldet abgenutztes Dienstgerät bei Cefin und bringt kleinere Reparaturaufträge in die Werkstatt.', 'Cenyr'],
  ['stig', 'Stig', 'Waffenknecht', 23, 'männlich', 'burg', 'Stig stammt aus Aldrimar, ist ledig und hilft Cefin bei der Ausgabe des Dienstgeräts. Er lernt noch die örtlichen Amtsausdrücke und fragt geduldig nach.', 'Aldrimar'],
  ['idwal', 'Idwal', 'Torwächter', 27, 'männlich', 'burg', 'Idwal begegnet an der östlichen Station vor allem den ankommenden Fuhren. Bei unklaren Papieren holt er Gwenonwy hinzu. Den pünktlichsten Fuhrleuten kennt er die Rufnamen ihrer Zugtiere.'],
  ['eluned', 'Eluned', 'Burgköchin', 52, 'weiblich', 'burg', 'Eluned kocht für die Burg und teilt den Küchenvorrat ein. Ob jemand einen Becher Wasser oder eine warme Mahlzeit braucht, erkennt sie oft noch vor der Bitte.'],
  ...YSGELLFOR_CASTLE_STAFF,
  ['tegid', 'Tegid', 'Jäger und Lieferant', 39, 'männlich', 'vorratshof', 'Tegid liefert gelegentlich Wildbret und Felle zur Waage. Bei kleineren Fuhren hilft er beim Tragen. Er arbeitet für eigene Rechnung und kennt die Wege zu den verstreuten Höfen.'],
];

function localPerson([key, name, title, age, gender, place, bio, origin = 'Rheunwaith · Cenyr'], placeLabel) {
  return { key, name, title, age, gender, place, placeLabel, bio, origin,
    worldPersonId: `caer-ysgellfor-${key}`, portrait: `${YSGELLFOR_ART}/portraits/${key}.webp` };
}

function residentPerson(person, residence) {
  const { key, name, title, birth, sex, workplace = residence, notes, origin, familyId } = person;
  const local = localPerson([key, name, title, 1740 - Number(birth), sex === 'female' ? 'weiblich' : 'männlich', workplace, notes, origin], 'Arbeitsort');
  return { ...local, residence, ...(familyId ? { familyId, worldPersonId: person.worldPersonId, portrait: person.portrait } : {}) };
}

export const YSGELLFOR_STAFF = [
  ...townRoles.map(person => localPerson(person, 'Arbeitsort')),
  ...YSGELLFOR_NEW_FAMILIES.flatMap(({ roomKey, residents }) => residents.map(person => residentPerson(person, roomKey))),
  ...YSGELLFOR_LODGERS.map(person => residentPerson(person, person.residence)),
  ...YSGELLFOR_INN_STAFF
];
export const YSGELLFOR_LOCAL_FIGURES = [...YSGELLFOR_STAFF,
  ...YSGELLFOR_ARREST_RESIDENTS.map(person => ({ ...localPerson(person, 'Aufenthalt'), roleLabel: 'Aktenvermerk' }))];

function familyIncumbents(persons, familyId) {
  return persons.map(person => {
    const [key, bio] = familyRoles[person.id];
    return { ...person, key, bio, familyId };
  });
}

const incumbents = [
  ...familyIncumbents(YSGELLFOR_LOCAL_PERSONS, 'haus-ysgellfor'),
  ...familyIncumbents(MAESREN_LOCAL_PERSONS, 'haus-maesren')
];

const captainPeople = [
  { ...ARGALL_CAPTAIN_PEOPLE.captain, key: 'rhydric', title: 'Statthalter und Hauptmann', familyId: 'haus-argall',
    bio: 'Rhydric Argall hat die örtliche Obrigkeit und führt die Wache. Er übernahm den Dienst im Jahr 1738, nach dem Tod des vorherigen Burgherrn. Die zivile Amtsarbeit besorgen die Ysgellfor unter seiner Aufsicht.' },
  { ...ARGALL_CAPTAIN_PEOPLE.squire, key: 'perwyn', title: 'Knappe des Hauptmanns', familyId: 'haus-argall',
    bio: 'Perwyn ist Rhydrics Sohn und Knappe. Er lebt bei ihm auf der Burg und begleitet ihn im Alltag seines Dienstes.' }
];

const detachedArmsStaff = [
  { key: 'selydr', name: 'Selydr Myrgath', worldPersonId: 'person--haus-myrgath--selydr-myrgath', familyId: 'haus-myrgath',
    portrait: '/Stammbäume/assets/images/portraits/haus-myrgath/selydr-myrgath-v2.webp', title: 'Abgeordneter Waffenknecht der Draig',
    bio: 'Selydr ist 20 Jahre alt und ohne Partner. Er ist von den Draig nach Caer Ysgellfor abgeordnet und arbeitet hier unter Waffenmeister Cefin. Sein Hausdienst bleibt bei den Draig.' },
  { key: 'aerwych', name: 'Aerwych Brândyddyn', worldPersonId: 'person--haus-brandyddyn--aerwych-brandyddyn', familyId: 'haus-brandyddyn',
    portrait: '/Stammbäume/assets/images/portraits/haus-brandyddyn/aerwych-brandyddyn-v1.webp', title: 'Abgeordneter Waffenknecht der Draig',
    bio: 'Aerwych ist 37 Jahre alt und ledig. Er ist von den Draig nach Caer Ysgellfor abgeordnet und unterstützt hier Waffenmeister Cefin. Sein Hausdienst bleibt bei den Draig.' }
];

const people = new Map([...captainPeople, ...incumbents, ...detachedArmsStaff, ...YSGELLFOR_ASSIGNED_SERVICES, ...YSGELLFOR_LOCAL_FIGURES]
  .map(person => [person.key, person]));

export function ysgellforPerson(key) {
  const person = people.get(key);
  if (!person) throw new Error(`Unbekannte Ortsfigur Caer Ysgellfor: ${key}`);
  return person;
}

export const ysgellforPersonActorId = person => person.profileId || person.worldPersonId;
