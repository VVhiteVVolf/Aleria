import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';

export const COEDDU_FAMILY_ID = 'haus-coeddu';
export const COEDDU_FORGE_ID = 'coeddu-schmiede';
export const COEDDU_FORGE_TITLE = 'Coeddu-Auftragsschmiede';
export const COEDDU_ART = './assets/coeddu-schmiede';
export const COEDDU_SIGN = `${COEDDU_ART}/schild.webp`;

const family = getRegisteredFamily(COEDDU_FAMILY_ID).family;
const people = new Map(family.persons.map(person => [person.id, person]));
export const COEDDU_CREST = `../Stammbäume/${family.document.emblem}`;
export const COEDDU_FAMILY_LINK = `../Stammbäume/Stammbaum.html?family=${COEDDU_FAMILY_ID}&mode=view`;
export const COEDDU_GUARD_LINK = './AleriaAlmanach.html?entry=draig-leibgarde';

// Roles here describe work in the forge and refer to existing world identities.
const staff = {
  maelyr: ['Schmiedemeister · Werkstattleitung', 'Maelyr entscheidet, welche Arbeiten die Schmiede annimmt. Er hält die Bestellungen für Schwerter und maßgefertigte Plattenharnische zusammen und gibt jedes fertige Stück zur Abnahme frei.'],
  perdin: ['Werkstattausstattung · Auftragsvorbereitung', 'Perdin hält die Werkstatt arbeitsfähig. Sie prüft, ob die für einen Auftrag vorgesehenen Materialien und die Zeit für Anproben verfügbar sind, bevor eine Zusage ins Buch kommt.'],
  ellwen: ['Schwertfegerin · Fertigstellung und Abnahme', 'Ellwen begleitet die Fertigstellung der Schwerter und bespricht bei der Übergabe den Zustand eines Stücks. Bei unklarer Beanstandung holt sie Maelyr dazu.'],
  cyrban: ['Schmiedelehre · Schwerter und Plattenharnische', 'Cyrban lernt unter Maelyrs Aufsicht. Er bereitet Werkstücke und Anproben vor und führt keine eigene Schlussprüfung durch.'],
  saireth: ['Werkstattlehre · Vorbereitung der Anproben', 'Saireth hilft beim Bereitlegen und Zuordnen der Stücke, die zur Anprobe oder Abnahme bestellt sind.'],
  helygeth: ['Werkstattlehre · Ordnung und Werkzeugpflege', 'Helygeth lernt die Ordnung der Werkbank, pflegt Werkzeuge und hilft unter Aufsicht bei der Vorbereitung der nächsten Arbeit.'],
  rhydian: ['Kontor · Auftragsbuch und Kundschaft', 'Rhydian hält Besteller, Anproben und zugesagte Termine im Kontor fest. Er führt reguläre Draig-Aufträge und Leibgarde-Bestellungen in getrennten Listen.'],
  thalor: ['Übergaben · Materialannahme', 'Thalor quittiert die Annahme mitgebrachter Stücke, vermerkt die Materiallieferungen für offene Aufträge und bereitet vereinbarte Übergaben vor.']
};
const connections = {
  neddban: ['Waffenknecht der Draig', 'Dyrbans Sohn dient als Waffenknecht des Hauses Draig.'],
  firan: ['Ritter im Dienst der Draig', 'Dyrbans jüngster Sohn dient als Ritter des Hauses Draig.'],
  llywelyn: ['Leibgardist der Draig', 'Brenrics Sohn gehört zu den Leibgardisten und übernimmt persönliches Geleit. Seine Rolle hier ist die Familienverbindung zum Gardedienst.', 'person--craigddu--person-d189ca4a']
};

function projectPerson(key, [role, description, expectedWorldId = `person--haus-coeddu--${key}-coeddu`]) {
  const person = people.get(`${key}-coeddu`);
  if (!person || person.status !== 'alive' || person.worldPersonId !== expectedWorldId || !person.portrait) {
    throw new Error(`Aktive Coeddu-Figur für die Schmiede fehlt: ${key}`);
  }
  return Object.freeze({ key, id: person.id, name: person.name, worldPersonId: person.worldPersonId,
    portrait: `../Stammbäume/${person.portrait}`, role, description, age: 1740 - Number(person.birth) });
}

export const COEDDU_STAFF = Object.freeze(Object.entries(staff).map(([key, details]) => projectPerson(key, details)));
const peopleByKey = new Map([
  ...COEDDU_STAFF,
  ...Object.entries(connections).map(([key, details]) => projectPerson(key, details))
].map(person => [person.key, person]));

export function coedduForgePerson(key) {
  const person = peopleByKey.get(key);
  if (!person) throw new Error(`Unbekannte Coeddu-Rolle: ${key}`);
  return person;
}

export function coedduSceneIllustration(key) {
  return { image: `${COEDDU_ART}/scenes/${key}.webp`, imageWidth: 34, imageFit: 'cover', imagePosition: 'center', imageTall: true };
}
