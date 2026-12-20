import { YSGELLFOR_CRAFT_FAMILIES } from './craft-residents.js';
import { createFamilyPerson } from '../family-record-builders.js';
import { townPersonId, birthHouseId, householdId, residentName, birthName } from './resident-names.js';

const art = '/AleriaAlmanach/assets/caer-ysgellfor';

// Namen aus dem Rheunwaith-Namensarchiv. Alle Personen sind neue Ortsfiguren.
export const YSGELLFOR_CASTLE_STAFF = [
  ['rhewella', 'Rhewella', 'Schreiberin der Burg', 24, 'weiblich', 'burg',
    'Rhewella nimmt Eingaben entgegen, fertigt Abschriften an und prüft Namen auf den Quittungen. Für Zoll- und Frachtfragen stimmt sie sich mit Gwenonwy ab. Reisenden erklärt sie, wer über ihr Anliegen entscheidet.'],
  ['helban', 'Helban', 'Amtsbursche', 18, 'männlich', 'burg',
    'Helban trägt Schriftstücke zwischen Amtsstube, Tor und Vorratshof. Iwrwyn gibt ihm die Wege vor. In der Schreibstube bringt Helban Papier und räumt den Tisch für die nächste Vorsprache frei.'],
  ['oeneth', 'Oeneth', 'Hofbursche und Zwingerhilfe', 20, 'männlich', 'burg',
    'Oeneth hilft Abaelor bei Wasser, Futter und Einstreu. Er bringt außerdem kleinere Lasten über den Burghof und ist häufig beim Brunnen anzutreffen.'],
  ['neryn', 'Neryn', 'Küchenmagd', 21, 'weiblich', 'burg',
    'Neryn hilft Eluned am Herd und bereitet vor, was für den täglichen Tisch gebraucht wird. Beim Austeilen kennt sie die Reihenfolge im Haus und nimmt leere Krüge gleich wieder mit.'],
  ['perdwen', 'Perdwen', 'Hausmagd', 28, 'weiblich', 'burg',
    'Perdwen besorgt Wäsche, saubere Decken und Wasser für die Amts- und Wachräume. Beschädigte Leinensachen legt sie beiseite und bringt sie nach der Arbeit in Ordnung. Seit 1740 ist sie mit Idwal Penllan verheiratet. Während seines Wachdienstes wohnt sie weiter bei ihrer Tante Eluned und ihrer Cousine Neryn.'],
  ['firric', 'Firic', 'Kerkermeister', 52, 'männlich', 'burg',
    'Firic führt den kleinen Arrest und nimmt Übergaben auf Anordnung der zuständigen Obrigkeit entgegen. Er hält die Aufenthalte schriftlich fest, achtet auf Wasser und Verpflegung und meldet sich beim Wachvogt.'],
  ['abaelor', 'Abaelor', 'Zwingermeister', 44, 'männlich', 'burg',
    'Abaelor betreut die sechs Burghunde und hält den Zwinger sauber. Er stimmt den Einsatz der Tiere mit dem Wachvogt ab. Für die Jagdhunde spricht er sich mit Tegid aus, während Oeneth ihm bei der täglichen Versorgung hilft.'],
  ['kyrban', 'Kyrban', 'Metzgergeselle', 27, 'männlich', 'burg',
    'Kyrban prüft die Lieferliste unter Brenors Aufsicht. Er hält den Arbeitsplatz ordentlich und bringt die für das Essen vorgesehenen Mengen zu Eluned in die Küche.'],
  ['cyror', 'Cyror', 'Metzgerlehrling', 17, 'männlich', 'burg',
    'Cyror trägt Körbe und Tücher zwischen Nebenstube und Küche. Er lernt die Waren und Einträge auseinanderzuhalten und hilft beim Säubern der Arbeitsbank.'],
  ['abaelen', 'Abaelen', 'Burgkaplan', 96, 'männlich', 'burg',
    'Abaelen stammt aus der Buchbinder- und Schreiberfamilie Llynor in Gwynthor. Der sechsundneunzigjährige Kaplan ist seit Langem blind und steht noch aufrecht. Auf seinen schlichten Stab gestützt empfängt er Menschen, die in der Kapelle Ruhe oder ein Gespräch suchen. Er lehrt Neddyr und Saithen, die Aufgaben der Kapelle und das Gedenken an die Verstorbenen weiterzuführen. Sein Großneffe Gwaeden bindet ihm die Gebetbücher mit unterschiedlich geknoteten Lesebändern. An den Knoten ertastet der Kaplan den Beginn jedes Gebets.', 'Gwynthor · Cenyr'],
  ['neddyr', 'Neddyr', 'Kurator der Burgkapelle', 24, 'männlich', 'burg',
    'Neddyr kümmert sich mit Eifer um den kleinen Andachtsraum. Er liest Abaelen Eingaben vor, hält Anliegen und Namen fest und spricht die anfallenden Arbeiten am Gräberfeld mit den beiden Totengräbern ab.'],
  ['saithen', 'Saithen', 'Kapellenbursche und Akolyth', 16, 'männlich', 'burg',
    'Saithen lernt bei Abaelen und Neddyr. Er bringt Wasser, bereitet den Andachtsraum vor und begleitet Neddyr zum Gräberfeld. Bei der Kapellenarbeit bekommt er zunächst die kleinen Aufgaben anvertraut.'],
  ['kyror', 'Kyror', 'Büßer und Totengräber', 31, 'männlich', 'burg',
    'Kyror arbeitet schweigend am Gräberfeld und hält die Wege zwischen den Gräbern frei. Mit unverdecktem Gesicht und der hellen Büßermaske in der Hand hört er zu, wenn Neddyr die anstehenden Arbeiten bespricht.'],
  ['uwchban', 'Uwchban', 'Büßer und Totengräber', 38, 'männlich', 'burg',
    'Uwchban versieht mit Kyror den schweigenden Begräbnisdienst. Er richtet die einfachen Grabzeichen wieder auf. Wenn Neddyr zu ihnen kommt, hält Uwchban die helle Büßermaske in der Hand und zeigt sein Gesicht.']
];

// Die beiden Reisenden gehören zur Arrestszene und haben keine Personalstelle.
export const YSGELLFOR_ARREST_RESIDENTS = [
  ['hakon', 'Hakon', 'Gefangener im Burgarrest', 32, 'männlich', 'burg',
    'Hakon ist ein Reisender aus Aldrimar und befindet sich vorläufig im Burgarrest. Über den Anlass der Festhaltung und eine Entscheidung liegt hier keine bestätigte Auskunft vor.', 'Aldrimar'],
  ['ragnvald', 'Ragnvald', 'Gefangener im Burgarrest', 39, 'männlich', 'burg',
    'Ragnvald stammt aus Aldrimar und wird vorläufig im Burgarrest festgehalten. Firic führt ihn im Übergabebuch. Eine Entscheidung über seinen Fall ist offen.', 'Aldrimar']
];

export const YSGELLFOR_TOWN_ROLES = [
  ['aelwyn', 'Aelwyn', 'Stellvertretender Leutnant', 36, 'männlich', 'burg', 'Aelwyn stammt aus Gwynthor und vertritt Rhydric im laufenden Dienst. Er nimmt in der Amtsstube Meldungen und Anliegen entgegen und hält Absprachen mit der zivilen Burgvogtei fest.', 'Gwynthor · Cenyr'],
  ['cefin', 'Cefin', 'Waffenmeister der Burg', 47, 'männlich', 'burg', 'Cefin stammt aus Cenyr. Er führt Bestand und Ausgabe des Dienstgeräts und hat die sechs Waffenknechte unter sich. In der Wachunterkunft nimmt er Schäden und Fehlbestände entgegen.'],
  ['maeron', 'Maeron', 'Wachvogt', 51, 'männlich', 'burg', 'Maeron führt die zwanzig Ortswachen und hält ihre Meldungen zusammen. Er kennt die meisten Fuhrleute an Stimme oder Gespann. Beunruhigte Reisende führt er zuerst zur Bank in der Wachstube.'],
  ['eifion', 'Eifion', 'Waffenknecht', 19, 'männlich', 'burg', 'Eifion stammt aus Cenyr, ist ledig und der Jüngste im Dienst des Waffenmeisters. Er hat ein gutes Gedächtnis für die Menschen, die etwas abholen oder zurückbringen.', 'Cenyr'],
  ['rhobert', 'Rhobert', 'Waffenknecht', 24, 'männlich', 'burg', 'Rhobert stammt aus Cenyr und ist ledig. Wenn Cefin den Bestand aufnimmt, vergleicht er die ausgegebenen Stücke mit den Einträgen auf der Liste.', 'Cenyr'],
  ['rhunon', 'Rhunon', 'Waffenknecht', 22, 'männlich', 'burg', 'Rhunon stammt aus Cenyr und ist ledig. Er meldet abgenutztes Dienstgerät bei Cefin und bringt kleinere Reparaturaufträge in die Werkstatt.', 'Cenyr'],
  ['stig', 'Stig', 'Waffenknecht', 23, 'männlich', 'burg', 'Stig stammt aus Aldrimar, ist ledig und hilft Cefin bei der Ausgabe des Dienstgeräts. Er lernt noch die örtlichen Amtsausdrücke und fragt geduldig nach.', 'Aldrimar'],
  ['idwal', 'Idwal', 'Torwächter', 27, 'männlich', 'burg', 'Idwal begegnet an der östlichen Station vor allem den ankommenden Fuhren. Bei unklaren Papieren holt er Gwenonwy hinzu. Den pünktlichsten Fuhrleuten kennt er die Rufnamen ihrer Zugtiere.'],
  ['eluned', 'Eluned', 'Burgköchin', 52, 'weiblich', 'burg', 'Eluned kocht für die Burg und teilt den Küchenvorrat ein. Ob jemand einen Becher Wasser oder eine warme Mahlzeit braucht, erkennt sie oft noch vor der Bitte.'],
  ['tegid', 'Tegid', 'Jäger und Lieferant', 39, 'männlich', 'vorratshof', 'Tegid liefert gelegentlich Wildbret und Felle zur Waage. Bei kleineren Fuhren hilft er beim Tragen. Er arbeitet für eigene Rechnung und kennt die Wege zu den verstreuten Höfen.'],
];

export const YSGELLFOR_INN_EMPLOYEES = [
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

export const YSGELLFOR_LODGERS = [
  {
    key: 'cyrwen', name: 'Cyrwen', title: 'Stellmacherlehrling', sex: 'female', birth: '1724', residence: 'schmiede',
    notes: 'Cyrwen lernt bei Celyn, Speichen einzupassen und Räder auf ihren Lauf zu prüfen. Sie schläft in der Werkstattunterkunft und trifft nach Feierabend oft Brenwyn und Elen Gwenithen in der Ährengarbe.'
  },
  {
    key: 'avelin', name: 'Avelin', title: 'Hilfe für Milchwirtschaft und Futter', sex: 'female', birth: '1718', residence: 'viehhof',
    notes: 'Avelin übernimmt das Melken, spült die Gefäße und hält Futter für die nächste Runde bereit. Sie wohnt in der Hofunterkunft und ist mit Guto und Nerys befreundet.'
  },
  {
    key: 'thalen', name: 'Thalen', title: 'Wagen- und Ladehilfe', sex: 'male', birth: '1721', residence: 'vorratshof',
    notes: 'Thalen stellt Wagen an der Remise bereit und trägt Säcke und Kisten von der Waage zum Speicher. Er wohnt in der Unterkunft am Hof. Mit Iorwerth und Tegan verabredet er sich, wenn die letzte Fuhre abgefertigt ist.'
  }
];

// Dienst und Unterkunft werden unabhängig von der genealogischen Zuordnung gelesen.
const inhabitants = new Map();
for (const [key, name, title, age, gender, , notes] of [
  ...YSGELLFOR_TOWN_ROLES, ...YSGELLFOR_CASTLE_STAFF, ...YSGELLFOR_ARREST_RESIDENTS
]) {
  inhabitants.set(key, { name, title, notes, age, sex: gender === 'weiblich' ? 'female' : 'male' });
}
for (const person of [...YSGELLFOR_INN_EMPLOYEES, ...YSGELLFOR_LODGERS, ...YSGELLFOR_CRAFT_FAMILIES]) inhabitants.set(person.key, person);

export function townPerson(key) {
  const p = inhabitants.get(key);
  const origin = birthName(key);
  const surname = householdId(key).slice(5);
  return createFamilyPerson({
    id: townPersonId(key), worldPersonId: 'caer-ysgellfor-' + key, name: residentName(key, p.name),
    houseId: birthHouseId(key) || 'house-' + surname, familyRole: origin ? 'married' : 'core',
    portrait: `${art}/portraits/${key}.webp`, title: p.title, sex: p.sex,
    birth: p.birth || String(1740 - p.age), notes: p.notes + (origin ? ' Geburtsfamilie ' + origin + '.' : ''),
    extensions: origin ? { birthFamilyId: 'haus-' + origin.toLowerCase() } : {}
  });
}
