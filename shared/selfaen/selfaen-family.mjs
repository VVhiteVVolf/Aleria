export const SELFAEN_FAMILY_ID = 'haus-selfaen';
export const SELFAEN_NAME = 'Familie Sêlfaen';
export const SELFAEN_EMBLEM = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Selfaen.png';
export const SELFAEN_WORKSHOP_ID = 'selfaen-schmiede';

const portraitRoot = 'assets/images/portraits/haus-selfaen';

function member(givenName, sex, birth, title, notes, { death = '', marriedAway = false, workshop = false } = {}) {
  const id = `${givenName.toLowerCase()}-selfaen`;
  return Object.freeze({
    id, givenName, name: `${givenName} Sêlfaen`, sex, birth: String(birth), death: String(death),
    age: (death || 1740) - birth, title, notes, marriedAway, workshop,
    worldPersonId: `person--${SELFAEN_FAMILY_ID}--${id}`,
    portrait: `${portraitRoot}/${id}-v1.webp`
  });
}

export const SELFAEN_PEOPLE = Object.freeze([
  member('Eurddan', 'male', 1640, 'Früher Siegelgießer',
    'Die älteste namentlich überlieferte Generation beginnt mit Eurddan. Als Siegelgießer fertigte er schlichte Matrizen und Weihezeichen für die Eneiniog. Seine Söhne Gwyndren und Aelthun setzten die Werkstattarbeit fort.', { death: 1714 }),
  member('Gwyndren', 'male', 1672, 'Sakralfeinschmied · verstorben',
    'Eurddans ältester Sohn fertigte Kelche und Reliquienfassungen. Er brachte seinen Kindern bei, alte Werkstücke zuerst auf Schäden zu prüfen und die brauchbaren Teile weiterzuverwenden.', { death: 1736 }),
  member('Maredwen', 'female', 1676, 'Wegverheiratete Tochter Eurddans · verstorben',
    'Maredwen war die Schwester Gwyndrens und Aelthuns. Sie heiratete aus der Familie fort. Name und Herkunftshaus ihres Mannes sind offen.', { death: 1733, marriedAway: true }),
  member('Aelthun', 'male', 1679, 'Harnischmeister · verstorben',
    'Eurddans jüngerer Sohn passte Waffen und Harnische für Kleriker im Waffendienst an. Seine Söhne Eirfyd und Morys übernahmen Aufgaben in der Werkstatt.', { death: 1734 }),
  member('Maelion', 'male', 1700, 'Werkstattleitung · Reliquienfassungen',
    'Der älteste Sohn Gwyndrens führt die Werkstatt und spricht Aufträge mit den Eneiniog ab. Er nimmt Maß an alten Fassungen und entscheidet mit dem Auftraggeber, welche Teile erneuert werden müssen.', { workshop: true }),
  member('Ceridwen', 'female', 1703, 'Wegverheiratete Schwester Maelions',
    'Gwyndrens Tochter heiratete aus der Familie fort. Name und Herkunftshaus ihres Mannes sind offen.', { marriedAway: true }),
  member('Iorwerin', 'male', 1706, 'Werkstattmeister · Waffen und Harnische',
    'Iorwerin bearbeitet Aufträge für Kleriker im Waffendienst. Anproben hält er knapp und gründlich. Seine Tochter Olwedd wächst im Familienhaushalt auf.', { workshop: true }),
  member('Eurig', 'male', 1710, 'Instandsetzung liturgischer Geräte',
    'Der jüngste Sohn Gwyndrens arbeitet vor allem an beschädigten Leuchtern, Kelchen und anderen liturgischen Geräten. Er hält alte Verbindungen instand, wenn das Stück dadurch weiter im Gebrauch bleiben kann. Er ist unverheiratet.', { workshop: true }),
  member('Eirfyd', 'male', 1709, 'Lieferungen · Bücher und Abnahmen',
    'Aelthuns ältester Sohn nimmt Aufträge, Materiallieferungen und zurückgebrachte Werkstücke entgegen. Er vermerkt die Abnahmen und hält Rückfragen für die Werkstatt fest.', { workshop: true }),
  member('Morys', 'male', 1713, 'Feinschmied · Siegel und Weihezeichen',
    'Der jüngere Sohn Aelthuns fertigt Siegel und Weihezeichen. Er prüft Abdrücke, bevor er ein Siegel zur Abnahme bringt. Er ist unverheiratet.', { workshop: true }),
  member('Rhunella', 'female', 1728, 'Älteste Tochter Maelions',
    'Rhunella hört aufmerksam zu, wenn ältere Verwandte die Herkunft eines Stücks besprechen. Sie wächst mit Gwenlir und Cynfor auf und hat keinen Werkstattposten.'),
  member('Gwenlir', 'female', 1732, 'Jüngere Tochter Maelions',
    'Gwenlir kennt die Wege zwischen Wohnraum und Werkstatttür. Sie wartet gern bei Rhunella, wenn nach Feierabend noch jemand eine Geschichte erzählt.'),
  member('Cynfor', 'male', 1735, 'Jüngstes Kind Maelions',
    'Cynfor ist Maelions jüngstes Kind. In der Werkstatt bleibt er bei den Erwachsenen und hält sich von der Esse fern.'),
  member('Olwedd', 'female', 1734, 'Tochter Iorwerins',
    'Olwedd ist Iorwerins einziges Kind. Sie spielt oft mit ihren Vettern und Cousinen und lebt im Haushalt ihrer Eltern.')
]);

export function selfaenPerson(id) {
  return SELFAEN_PEOPLE.find(person => person.id === id || person.givenName.toLowerCase() === id);
}

export function selfaenPortraitHref(person) {
  return `/Stammbäume/${person.portrait}`;
}
