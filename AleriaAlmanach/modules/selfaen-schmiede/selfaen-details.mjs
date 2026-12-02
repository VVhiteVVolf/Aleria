import { SELFAEN_EMBLEM, SELFAEN_FAMILY_ID, SELFAEN_PEOPLE, selfaenPerson, selfaenPortraitHref } from '../../../shared/selfaen/selfaen-family.mjs';

export const SELFAEN_WORKSHOP_TITLE = 'Kirchenschmiede Sêlfaen';
export const SELFAEN_LOCATION = 'Gwynthor-Stadt · nahe dem Kathedralbezirk';
export const SELFAEN_ART = './assets/selfaen-schmiede';
export const SELFAEN_WORKSHOP_SIGN = `${SELFAEN_ART}/ladenschild-v1.webp`;
export const SELFAEN_WORKSHOP_EMBLEM = `../Stammbäume/${SELFAEN_EMBLEM}`;
export const SELFAEN_WORKSHOP_STAFF = SELFAEN_PEOPLE.filter(person => person.workshop);

export function paragraphs(...texts) {
  return texts.map(text => `<p>${text}</p>`).join('');
}

export function selfaenSceneImage(id) {
  return `${SELFAEN_ART}/scenes/${id}.webp`;
}

export function selfaenStaffMember(id) {
  const person = selfaenPerson(id);
  if (!person?.workshop || person.death || person.marriedAway || person.age < 18) {
    throw new Error(`Ungültige Besetzung der Sêlfaen-Schmiede: ${id}`);
  }
  return person;
}

export const selfaenFamilyDocument = {
  title: 'Stammbaum der Sêlfaen',
  icon: SELFAEN_WORKSHOP_EMBLEM,
  text: 'Der Stammbaum widmet sich der ältesten überlieferten Generation, den Werkstattleuten und den jüngeren Angehörigen.',
  link: `../Stammbäume/Stammbaum.html?family=${SELFAEN_FAMILY_ID}&mode=view`
};

export const selfaenHouseDocument = {
  title: 'Familie Sêlfaen',
  icon: SELFAEN_WORKSHOP_EMBLEM,
  text: 'Die Familienakte der Gwynthorer Handwerker mit den Lebenswegen ihrer Angehörigen.',
  link: `../Familien Häuser und Clans/kleinehaeuser.html?haus=${SELFAEN_FAMILY_ID}`
};

export function selfaenPersonConnection(id) {
  const person = selfaenStaffMember(id);
  return { name: person.name, detail: person.title, image: selfaenPortraitHref(person), imageFormat: 'portrait' };
}
