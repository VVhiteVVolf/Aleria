import { resolvePortraitSource } from '../../../Stammbäume/assets/js/config/portrait-placeholders.js';
import { GWENITHEN_LOCALITY, GWENITHEN_LOCAL_PERSONS } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';

const innPlace = 'herberge';
const personIdPrefix = 'caer-ysgellfor-';
const localOrigin = 'Rheunwaith · Cenyr';
const portrait = person => person.portrait || `/Stammbäume/${resolvePortraitSource(person)}`;

const employees = [
  {
    key: 'ifan', name: 'Ifan', title: 'Angestellter Stallwart', age: 30, sex: 'male',
    portrait: '/AleriaAlmanach/assets/caer-ysgellfor/portraits/ifan.webp',
    notes: 'Als angestellter Stallwart nimmt Ifan die Gastpferde an, tränkt und füttert sie und bereitet die Gespanne vor dem Aufbruch vor. Er teilt die wenigen Wagenplätze im Hof ein. An seinem freien Tag übernimmt Rhunedd die Fütterung.'
  },
  {
    key: 'llinos', name: 'Llinos', title: 'Angestellte Schank- und Kammermagd', age: 28, sex: 'female',
    notes: 'Llinos richtet das Waschwasser und die Gästebetten. Vor dem Abendessen legt sie Aderys die benutzte Wäsche zur Seite und wechselt dann in die Schankstube. Dort trägt sie auf und hält den Tresen frei, während Rhunedd die Ankünfte ins Hausbuch schreibt.'
  }
];

function innPerson(person) {
  return {
    key: person.key || person.worldPersonId.slice(personIdPrefix.length),
    worldPersonId: person.worldPersonId || `${personIdPrefix}${person.key}`,
    name: person.name, title: person.title, age: person.age ?? 1740 - Number(person.birth),
    gender: person.sex === 'female' ? 'weiblich' : 'männlich',
    place: innPlace, placeLabel: 'Arbeitsort', origin: localOrigin,
    bio: person.notes, portrait: portrait(person)
  };
}

export const YSGELLFOR_INN_STAFF = [
  ...GWENITHEN_LOCAL_PERSONS.map(person => ({ ...innPerson(person), familyId: GWENITHEN_LOCALITY.familyId })),
  ...employees.map(innPerson)
];

export const YSGELLFOR_INN_LOCATION = {
  key: innPlace, id: 'caer-ysgellfor-herberge', title: 'Zur Ährengarbe', type: 'Herberge und Schankstube',
  summary: 'Die Straßenherberge der Gwenithen mit Schankstube, Gästekammer und kleinem Stallhof',
  history: [
    'Die Gwenithen wohnen hinter der Schankstube. Sioned leitet die Ährengarbe mit ihrem jüngeren Bruder Rhunedd. Ihre verwitwete Mutter Aderys kümmert sich um die trockenen Vorräte und die Wäsche. Die Familie beschäftigt Ifan für Stall und Hof sowie Llinos für die Gästekammer und das Auftragen.',
    'Sioned setzt den Kessel früh auf und nimmt die Lieferungen aus dem Ort an. Rhunedd vergibt die Betten und führt das Hausbuch. Gegen Abend steht er am Tresen, während Llinos die Speisen aufträgt. Aderys kennt den Vorrat an Mehl und Leinen und richtet saubere Bettwäsche für den nächsten Wechsel.',
    'Vor dem Aufbruch kann man bei Sioned Wegzehrung abholen. Ifan füttert und tränkt die Pferde im kleinen Gästehof. Sind die wenigen Plätze belegt, geht eine größere Fuhre zum Vorratshof weiter. Essen, Nachtlager und Pferdeversorgung werden einzeln abgerechnet. Wer sich nach Pferdezucht erkundigen will, kann sich an das Marchwern-Gestüt im Bannkreis wenden.'
  ],
  stats: [
    ['Wirtsfamilie', 'Gwenithen'],
    ['Leitung', 'Sioned und Rhunedd Gwenithen'],
    ['Angestellte', 'Ifan und Llinos'],
    ['Unterkunft', 'Eine Gästekammer mit zwei Betten · kleiner Gästestall']
  ],
  relatedPlaces: [['marchwern-gestuet', 'Zum Marchwern-Gestüt im Bannkreis']],
  hierarchy: [
    { id: 'betrieb', label: 'Wirtsfamilie Gwenithen', levels: [
      ['Betriebsleitung und Küche', ['sioned']],
      ['Schankstube, Hausbuch und Vorräte', ['rhunedd', 'aderys'], 2]
    ] },
    { id: 'personal', label: 'Angestellte', parentTreeId: 'betrieb', levels: [
      ['Stallhof und Gästedienst', ['ifan', 'llinos'], 2]
    ] }
  ],
  hierarchyNote: 'Sioned verantwortet Herd und Einkauf. Rhunedd führt die Schankstube und regelt die Übernachtungen. Aderys führt Vorrat und Wäsche. Llinos richtet tagsüber die Kammer und hilft abends im Schankraum. Ifan macht Stall und Hof. Rhunedd vertritt ihn dort an seinem freien Tag.'
};

export const YSGELLFOR_INN_SCENES = [
  { id: 'aehrengarbe-schankstube', title: 'Schankstube der Ährengarbe', people: ['sioned', 'rhunedd', 'llinos'],
    intro: 'Fuhrleute und Reisende teilen die wenigen Tische. Sioned lässt den Tageskessel leise köcheln und nimmt Bestellungen für die Wegzehrung entgegen. Rhunedd schenkt am Tresen aus und trägt Übernachtungen ins Hausbuch ein. Llinos kommt mit den Schüsseln vom Herd.' },
  { id: 'aehrengarbe-gaestekammer', title: 'Gästekammer der Ährengarbe', people: ['rhunedd', 'aderys', 'llinos'],
    intro: 'In der Kammer stehen zwei Betten, ein Waschkrug und ein Haken für nasse Mäntel. Llinos füllt den Krug und wechselt das Leinen. Aderys bringt eine ausgebesserte Decke. Wer die Kammer allein haben möchte, prüft mit Rhunedd am Hausbuch, ob beide Betten frei sind.' },
  { id: 'aehrengarbe-stallhof', title: 'Stallhof der Ährengarbe', people: ['ifan', 'rhunedd'],
    intro: 'Unter dem Schuppendach ist Platz für wenige Gastpferde. Ifan prüft die Anbinderinge, bringt Wasser und zeigt den Fuhrleuten den freien Platz. Rhunedd kommt aus der Schankstube, wenn zum Bett noch ein Stallplatz gebraucht wird. Größere Warenfuhren fahren zur Annahme am Vorratshof weiter.' }
];
