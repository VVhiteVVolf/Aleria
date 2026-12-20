import { householdId, residentName } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-names.js';
import { YSGELLFOR_TOWN_ROLES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/town-residents.js';
import { MAESREN_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/maesren-family.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { YSGELLFOR_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/ysgellfor-family.js';
import { ARGALL_CAPTAIN_PEOPLE } from '../fleischsammler-argall/household.mjs';
import { YSGELLFOR_ASSIGNED_SERVICES } from './ysgellfor-assigned-services.mjs';
import { YSGELLFOR_ARREST_RESIDENTS, YSGELLFOR_CASTLE_STAFF } from './ysgellfor-castle-staff.mjs';
import { YSGELLFOR_INN_STAFF } from './ysgellfor-inn.mjs';
import { YSGELLFOR_CRAFT_RESIDENTS, YSGELLFOR_LODGERS } from './ysgellfor-residences.mjs';
import { YSGELLFOR_BUILDING_CREW } from './ysgellfor-building-crew.mjs';
import { YSGELLFOR_ART } from './ysgellfor-scenes.mjs';
import { KLOSTER_FAMILY_NAME } from '../stille-einkehr/kloster-people.mjs';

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

const townRoles = [...YSGELLFOR_TOWN_ROLES, ...YSGELLFOR_CASTLE_STAFF];

function localPerson([key, name, title, age, gender, place, bio, origin = 'Rheunwaith · Cenyr'], placeLabel) {
  return { key, name: residentName(key, name), familyId: householdId(key), title, age, gender, place, placeLabel, bio, origin,
    worldPersonId: `caer-ysgellfor-${key}`, portrait: `${YSGELLFOR_ART}/portraits/${key}.webp` };
}

function residentPerson(person, residence) {
  const { key, name, title, birth, sex, workplace = residence, notes, origin, familyId } = person;
  const local = { key, name, title, age: 1740 - Number(birth), gender: sex === 'female' ? 'weiblich' : 'männlich',
    place: workplace, placeLabel: 'Arbeitsort', bio: notes, origin: origin || 'Rheunwaith · Cenyr' };
  return { ...local, residence, familyId, worldPersonId: person.worldPersonId, portrait: person.portrait };
}

// Der gemeinsame Name der Waisen bezeichnet die Herkunft aus dem Kloster.
export const YSGELLFOR_EXECUTIONER = {
  key: 'gwaedan-o-cenyr', name: `Gwaedan ${KLOSTER_FAMILY_NAME}`, monasticSurname: KLOSTER_FAMILY_NAME,
  worldPersonId: 'caer-ysgellfor-gwaedan-o-cenyr', portrait: `${YSGELLFOR_ART}/portraits/gwaedan-o-cenyr.webp`,
  title: 'Henker von Caer Ysgellfor', gender: 'männlich', age: 39,
  origin: 'Asketenkloster der Stillen Einkehr · Cenyr',
  place: 'schafott', placeLabel: 'Arbeitsort', workplaceTitle: 'Schafott und Pranger',
  bio: `Als Waise kam Gwaedan in die Stille Einkehr nördlich von Caer Ysgellfor. Wie die anderen Kinder der Waisenstube trug er von da an den Namen ${KLOSTER_FAMILY_NAME}. Als junger Mann verließ er das Kloster und verdiente sein Brot als Totengräber auf dem Burgfriedhof. Erst Jahre später übernahm er das Amt des Henkers. Auf Geheiß der Burg vollstreckt er die Urteile am Schafott und legt den Verurteilten das Prangerholz an. In der Schankstube bleibt der Platz neben ihm meist leer. Wenn er abends zu seiner Hütte am Bach zurückkehrt, nimmt er oft den Umweg über den Friedhof. Dort schnitzt er noch immer die Grabzeichen für die Toten, die keine Angehörigen haben.`
};

export const YSGELLFOR_STAFF = [
  YSGELLFOR_EXECUTIONER,
  ...townRoles.map(person => localPerson(person, 'Arbeitsort')),
  ...YSGELLFOR_NEW_FAMILIES.flatMap(({ roomKey, residents }) => residents.map(person => residentPerson(person, roomKey))),
  ...YSGELLFOR_LODGERS.map(person => residentPerson(person, person.residence)),
  ...YSGELLFOR_CRAFT_RESIDENTS.filter(person => person.workplace).map(person => residentPerson(person, person.residence)),
  ...YSGELLFOR_INN_STAFF
];
export const YSGELLFOR_LOCAL_FIGURES = [...YSGELLFOR_STAFF,
  ...YSGELLFOR_CRAFT_RESIDENTS.filter(person => !person.workplace).map(person => ({
    ...residentPerson(person, person.residence), place: person.residence, placeLabel: 'Wohnort', roleLabel: 'Familie'
  })),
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

const people = new Map([...captainPeople, ...incumbents, ...detachedArmsStaff, ...YSGELLFOR_ASSIGNED_SERVICES, ...YSGELLFOR_BUILDING_CREW, ...YSGELLFOR_LOCAL_FIGURES]
  .map(person => [person.key, person]));

export function ysgellforPerson(key) {
  const person = people.get(key);
  if (!person) throw new Error(`Unbekannte Ortsfigur Caer Ysgellfor: ${key}`);
  return person;
}

export const ysgellforPersonActorId = person => person.profileId || person.worldPersonId;
