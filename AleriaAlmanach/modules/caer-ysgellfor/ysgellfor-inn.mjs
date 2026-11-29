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
    portrait: '/AleriaAlmanach/assets/caer-ysgellfor/portraits/llinos.webp',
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
    'Sioned und ihr jüngerer Bruder Rhunedd führen die Ährengarbe. Hinter der Schankstube wohnen ihre beiden Familien zusammen mit ihrer verwitweten Mutter Aderys. Ifan arbeitet im Stall und Llinos betreut die Gästekammer und hilft beim Auftragen.',
    'Sioned leitet die Küche. Ihr Mann nimmt Lieferungen im Hof an und kümmert sich um das Brennholz. Elen hilft ihrer Mutter bei der kalten Küche, Iwan bringt Wasser und Holz zum Herd und Nia richtet Brot und Tischdecken. Rhunedd führt den Ausschank und das Gästebuch. Seine Frau betreut die Zimmer und rechnet die Übernachtungen mit ihm ab. Bedwyr sortiert Becher und Löffel, Iestyn faltet neben den Erwachsenen die Servietten. Aderys behält Vorräte und Wäsche im Blick.',
    'Vor dem Aufbruch kann man bei Sioned Wegzehrung abholen. Ifan füttert und tränkt die Pferde im kleinen Gästehof. Sind die wenigen Plätze belegt, geht eine größere Fuhre zum Vorratshof weiter. Essen, Nachtlager und Pferdeversorgung werden einzeln abgerechnet. Wer sich nach Pferdezucht erkundigen will, kann sich an das Marchwern-Gestüt im Bannkreis wenden.'
  ],
  stats: [
    ['Wirtsfamilie', 'Gwenithen'],
    ['Leitung', 'Sioned und Rhunedd Gwenithen'],
    ['Haushalt', 'Die beiden Familien mit fünf Kindern und Großmutter Aderys'],
    ['Angestellte', 'Ifan und Llinos'],
    ['Unterkunft', 'Eine Gästekammer mit zwei Betten · kleiner Gästestall']
  ],
  relatedPlaces: [['marchwern-gestuet', 'Zum Marchwern-Gestüt im Bannkreis']],
  hierarchy: [
    { id: 'betrieb', label: 'Wirtsfamilie Gwenithen', levels: [
      ['Betriebsleitung und Küche', ['sioned']],
      ['Schankstube, Hausbuch und Vorräte', ['rhunedd', 'aderys'], 2],
      ['Sioneds Haushalt · Küche und Hof', ['sioned-ehemann', 'elen-gwenithen', 'iwan-gwenithen', 'nia-gwenithen'], 2, true],
      ['Rhunedds Haushalt · Gästedienst', ['rhunedd-ehefrau', 'bedwyr-gwenithen', 'iestyn-gwenithen'], 2, true]
    ] },
    { id: 'personal', label: 'Angestellte', parentTreeId: 'betrieb', levels: [
      ['Stallhof und Gästedienst', ['ifan', 'llinos'], 2]
    ] }
  ],
  hierarchyNote: 'Sioned und ihre Familie arbeiten vor allem an Herd und Hof. Rhunedd und seine Familie kümmern sich um Schankstube und Übernachtungen. Aderys führt Vorräte und Wäsche. Die Kinder helfen bei kleinen Handgriffen unter Aufsicht. Llinos arbeitet in der Kammer und im Schankraum. Ifan betreut die Gastpferde und wird bei Bedarf von Rhunedd vertreten.'
};

export const YSGELLFOR_INN_SCENES = [
  { id: 'aehrengarbe-schankstube', title: 'Schankstube der Ährengarbe', people: ['sioned', 'rhunedd', 'llinos', 'elen-gwenithen', 'nia-gwenithen', 'bedwyr-gwenithen', 'iestyn-gwenithen'],
    intro: 'Sioned lässt den Tageskessel leise köcheln. Elen richtet Wegzehrung, während Nia Brot und Tischdecken bereitlegt. Am anderen Ende der Stube schlägt Rhunedd am Tresen das Hausbuch auf. Bedwyr sortiert für ihn Becher und Löffel. Iestyn sitzt daneben und faltet Servietten. Llinos trägt die Schüsseln zu den Gästen.' },
  { id: 'aehrengarbe-gaestekammer', title: 'Gästekammer der Ährengarbe', people: ['rhunedd', 'aderys', 'llinos', 'rhunedd-ehefrau'],
    intro: 'In der Kammer stehen zwei Betten, ein Waschkrug und ein Haken für nasse Mäntel. Llinos füllt den Krug und wechselt das Leinen, das Aderys aus der Wäschekammer gebracht hat. Rhunedd und seine Frau gleichen am Hausbuch ab, welche Betten noch frei sind.' },
  { id: 'aehrengarbe-stallhof', title: 'Stallhof der Ährengarbe', people: ['ifan', 'rhunedd', 'sioned-ehemann', 'iwan-gwenithen'],
    intro: 'Ifan weist ankommenden Fuhrleuten die wenigen freien Stellplätze zu. Rhunedd kommt bei Bedarf aus der Schankstube dazu. Sioneds Mann nimmt an der Hintertür eine Lieferung entgegen. Iwan hilft ihm, Wasser und gespaltenes Holz zum Kücheneingang zu bringen. Größere Warenfuhren fahren zur Annahme am Vorratshof weiter.' }
];
