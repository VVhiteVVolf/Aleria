import { YSGELLFOR_EXECUTIONER } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-people.mjs';

// „Typ“ steuert auch die Auswahl vorhandener Ortsbilder im Kartenfenster.
const details = {
  'zollstation-westen': {
    Typ: 'Zollhaus', Lage: 'Blaues, quadratisches Haus am Südwesttor',
    Ansprechpartner: 'Nerys an der Durchfahrt', Fahrtrichtung: 'Aus der Burg nach Gwynthor',
    Unterlagen: 'Frachtbrief und Ausgangsvermerk', Prüfung: 'Ladung mit der Eintragung im Zollbuch abgleichen',
    Rückfragen: 'Rhiwallon führt die Abgabenbücher', Zugang: 'Von der Hauptstraße neben der Torsperre'
  },
  'zollstation-osten': {
    Typ: 'Zollhaus', Lage: 'Blaues, quadratisches Haus am Nordosttor',
    Herkunft: 'Fuhren aus Bronhir und Bronfelen', Unterlagen: 'Lieferzettel und Frachtbriefe',
    Prüfung: 'Gwenonwy klärt Abweichungen in den Angaben',
    Durchgang: 'Über die Hauptstraße zum Südwesttor', Lieferungen: 'Zur Waage unterhalb der Ährengarbe'
  },
  burghof: {
    Typ: 'Burg', Lage: 'Steinerne Hauptburg südlich der Straße',
    Stellvertretung: 'Leutnant Aelwyn', Verwaltung: 'Burgvogt Madog Ysgellfor',
    Bewohner: 'Rhydric Argall und sein Sohn Perwyn',
    'Gebäude / Räume': 'Amtsstube, Schreibstube, Hauptmannskammer und Arrest',
    Versorgung: 'Küche, Metzgerei und Brunnenhof', Zugang: 'Durch das Burgtor im Nordwesten des Hofs'
  },
  brunnenhof: {
    Typ: 'Brunnenhof', Lage: 'Zwischen Hauptgebäude und Nordmauer',
    Ansprechpartner: 'Eluned, Perdwen und Oeneth', Abnehmer: 'Burgküche, Wachunterkünfte und Zwinger',
    Aushänge: 'An der Tafel direkt neben dem Brunnen',
    Bekanntmachungen: 'Mündlicher Ausruf am Schafott auf der Hauptstraße',
    Zugang: 'Durch den Hof der Hauptburg', Orientierung: 'Die Wachunterkünfte liegen gleich östlich'
  },
  'ysgellfor-wohnstube': {
    Typ: 'Anwesen', Lage: 'Nördlich der Hauptstraße, östlich des kleinen Palisadentors',
    Bewohner: 'Madog, Angharad, Rhiwallon, Gwenonwy und Iorwerth',
    'Gebäude / Räume': 'Wohnstube und private Schreibkammer',
    Empfang: 'Private Anliegen am Familientisch', Schriftgut: 'Abschriften älterer Zollbücher und Briefe',
    Amtsangelegenheiten: 'Laufende Eingaben gehen an die Burgschreibstube',
    Hof: 'Eingefriedeter Vorplatz mit eigenem Brunnen'
  },
  annahmehof: {
    Typ: 'Warenannahme', Lage: 'Südlich der Herberge am Eingang zum Lagerhof',
    Arbeitskräfte: 'Lleuar im Speicher, Thalen an Waage und Wagen',
    Herkunft: 'Höfe des Bannkreises, Bronhir und Bronfelen',
    Annahme: 'Briallen prüft Zustand und Gewicht', Frachtbuch: 'Gwenonwy vermerkt Menge und Herkunft',
    Einlagerung: 'Angharad weist die Stellplätze zu',
    Getreide: 'Säcke nach Herkunft kennzeichnen und zum Kornspeicher bringen'
  },
  warenlager: {
    Typ: 'Lagerhof', Lage: 'Unterhalb der Ährengarbe an der westlichen Burgmauer',
    Ansprechpartner: 'Angharad und Briallen', Zustand: 'In Betrieb, der Platz reicht nicht mehr aus',
    Getreide: 'Nach Höfen getrennte Säcke im Kornspeicher',
    Frischware: 'Obst und Gemüse in luftigen Kisten, Wildbret in der kühlen Kammer',
    Weitertransport: 'Die älteste Ware geht zuerst nach Gwynthor',
    Erweiterung: 'Auf der anderen Straßenseite entsteht das neue Lagerhaus'
  },
  mannschaftsstube: {
    Typ: 'Wachunterkünfte', Lage: 'Ostseite der Hauptburg, neben dem Brunnenhof',
    Leitung: 'Waffenmeister Cefin führt die Waffenknechte',
    Ortswache: '20 Wachen in vier Ablösungen', Waffenknechte: 'Sechs unter Cefins Aufsicht',
    Posten: 'Beide Zollstationen, Burghof, Straßenstreife und Meldedienst',
    Ausrüstung: 'Ausgabe, Rücknahme und Schadensmeldungen bei Cefin',
    Ablösung: 'Offene Meldungen werden in der Wachstube übergeben'
  },
  remise: {
    Typ: 'Wagenbau und Fuhrbetrieb', Lage: 'Werkplatz an der nördlichen Palisade',
    Beschäftigte: 'Cyrwen lernt bei Celyn. Thalen und Iorwerth helfen beim Verladen.',
    Abholung: 'Getreide und weitere Erzeugnisse der umliegenden Höfe',
    Lieferweg: 'Von den Höfen durch die Zollstation zur Waage in der Burg',
    Werkstatt: 'Speichen, Naben und Achsen einpassen',
    Beschläge: 'Eiserne Radreifen aus Mabons Schmiede',
    Remise: 'Wagen bereitstellen, Ladung ordnen und Planen befestigen'
  },
  'aehrengarbe-schankstube': {
    Typ: 'Herberge', Lage: 'An der Hauptstraße zwischen Südwesttor und Schafott',
    Leitung: 'Sioned und Rhunedd Gwenithen', Bewohner: 'Beide Familienzweige mit Großmutter Aderys',
    'Speisen / Getränke': 'Warme Küche, Ausschank und Wegzehrung',
    Unterkunft: 'Eine Gästekammer mit zwei Betten',
    Stallhof: 'Ifan tränkt und füttert die Reisepferde',
    Wagen: 'Größere Fuhren fahren zur Annahme unterhalb der Herberge'
  },
  schmiedewerkstatt: {
    Typ: 'Schmiede', Lage: 'Südostecke der Hauptburg, direkt an der Mauer',
    Bewohner: 'Mabon und Celyn Haelarn, dazu Cyrwen in der Werkstattunterkunft',
    Lehrling: 'Brenwyn vom Ackerhof', Erzeugnisse: 'Hufeisen, Nägel, Haken und Radreifen',
    Dienstleistungen: 'Pferde beschlagen und beschädigtes Hofgerät richten',
    Zusammenarbeit: 'Celyn passt das Wagenholz an, Mabon den eisernen Reifen',
    Abnehmer: 'Fuhrstelle, Gestüt und Höfe des Umlands'
  },
  'maesren-kraemerladen': {
    Typ: 'Krämerladen', Lage: 'Gegenüber der Herberge, nahe dem Südwesttor',
    Inhaber: 'Anwen Maesren', Bewohner: 'Anwen, ihr Bruder Rhufan und ihre Tochter Tegan',
    'Waren / Angebot': 'Haltbarer Proviant und Bedarf für unterwegs',
    Verkauf: 'Tegan führt die Verkaufsliste und notiert Fehlmengen',
    Vorrat: 'Rhufan zählt die Lieferungen und packt die Waren',
    Nachschub: 'Mit den Fuhren durch die Burg und von den nahen Höfen'
  },
  ackerhof: {
    Typ: 'Ackerhof', Lage: 'Nordwestlich der Palisade zwischen den Feldern',
    Bewohner: 'Mair und Brenor Caeonwydd mit Gwenella, Brenwyn und Iwrban',
    Arbeitskräfte: 'Gwenella auf dem Feld, Iwrban an Haus und Garten',
    Anbau: 'Gemüsebeete, Obstbäume und Getreidestreifen',
    Abgabe: 'Ernte zur Waage, Futter zum Viehhof',
    Düngung: 'Stallmist von Gutos Viehhof',
    Haushalt: 'Brenor arbeitet in der Burgmetzgerei, Brenwyn lernt in der Schmiede'
  },
  viehhof: {
    Typ: 'Viehhof', Lage: 'Östlich der Burg zwischen den Koppeln',
    Bewohner: 'Guto, Nerys und Saithwyn Brynlaeth sowie Avelin in der Hofunterkunft',
    Arbeitskräfte: 'Saithwyn vertritt Guto bei Fuhren. Avelin versorgt die Milchtiere.',
    Anlage: 'Stallgebäude, eingezäunte Weiden und Tränke',
    Futter: 'Ergänzende Lieferungen von Mairs Ackerhof',
    Abgaben: 'Menge und Termin nach Absprache mit Briallen',
    Wachdienst: 'Nerys geht von hier zu ihrer Schicht am Südwesttor'
  },
  burgkapelle: {
    Typ: 'Kapelle', Lage: 'Vor der südöstlichen Mauer, jenseits des Friedhofs',
    Leitung: 'Burgkaplan Abaelen', Kurator: 'Neddyr liest Eingaben vor und hält die Namen fest',
    Akolyth: 'Saithen bereitet den Andachtsraum vor',
    Seelsorge: 'Persönliche Gespräche mit dem Kaplan',
    Totengedenken: 'Neddyr und Saithen begleiten die Arbeit auf dem Friedhof',
    Zugang: 'Über den Fußweg am Gräberfeld'
  },
  burggrabfeld: {
    Typ: 'Friedhof', Lage: 'Vor der südöstlichen Burgmauer, nordwestlich der Kapelle',
    Ansprechpartner: 'Kurator Neddyr für Anliegen an die Kapelle',
    Begräbnisdienst: 'Die beiden Büßer versehen ihren Dienst schweigend',
    Pflege: 'Kyror hält die Wege frei, Uwchban richtet die Grabzeichen auf',
    Gräber: 'Reihen mit einfachen Grabzeichen und bepflanzten Grabstätten',
    Totengedenken: 'Burgkaplan Abaelen mit Neddyr und Saithen',
    Zugang: 'Über den Weg zwischen Burgmauer und Kapelle'
  },
  hundezwinger: {
    Typ: 'Hundezwinger', Lage: 'An der Nordmauer der Hauptburg, westlich des Gestüts',
    Leitung: 'Zwingermeister Abaelor', Tierbestand: 'Sechs Burghunde',
    Anlage: 'Überdachter Zwinger und eingezäunter Auslauf',
    Versorgung: 'Oeneth bringt Wasser, Futter und frische Einstreu',
    Wachdienst: 'Abaelor teilt die Hunde mit Wachvogt Maeron ein',
    Jagd: 'Den Einsatz der Jagdhunde spricht Abaelor mit Tegid ab'
  },
  gestuet: {
    Typ: 'Gestüt', Lage: 'An der Nordmauer, unmittelbar östlich des Hundezwingers',
    Stallhilfe: 'Thalyn Rhoslan', Tierbestand: 'Reit- und Zugpferde, Stuten mit Fohlen',
    Tätigkeiten: 'Füttern, striegeln und die Jungtiere an den Umgang mit Menschen gewöhnen',
    Beschlag: 'Mabons Schmiede in der Südostecke der Burg',
    Ausrüstung: 'Sättel und Zaumzeug von der Sattlerei',
    Gastpferde: 'Für Reisende gibt es einen eigenen Stallhof an der Ährengarbe'
  },
  sattlerei: {
    Typ: 'Lederhandwerk', Lage: 'Zwischen der Fuhrstelle und dem nordöstlichen Zollhaus',
    Riemergeselle: 'Helian Rhoslan', Wohnort: 'Stube der Familie am Gestüt',
    Erzeugnisse: 'Reitsättel, Zäume, Zugriemen und Brustgeschirre',
    Dienstleistungen: 'Sättel anpassen, Nähte ausbessern und Schnallen ersetzen',
    Material: 'Sattelleder, Riemenleder, gewachster Faden und Metallbeschläge',
    Fuhrstelle: 'Gerissene Riemen am Zuggeschirr ersetzen und die Länge am Gespann prüfen',
    Gestüt: 'Zaumzeug und Sättel an die Reitpferde der Burg anpassen'
  },
  baeckerei: {
    Typ: 'Backstube', Lage: 'An der Hauptstraße östlich des Schafotts',
    Bäckergeselle: 'Peren Nanthelyn', Wohnort: 'An der Windmühle', Erzeugnisse: 'Brotlaibe für die Küche und Reisebrot',
    Rohstoffe: 'Mehl aus der Windmühle vor der Westpalisade',
    Anlieferung: 'Die Fuhrleute holen das Mehl beim Müller ab',
    Abnehmer: 'Burgküche, Bewohner und Durchreisende',
    Zugang: 'Von der Straße am Platz mit dem Schafott'
  },
  kueferei: {
    Typ: 'Fassbinderei', Lage: 'An der Nordpalisade, westlich der Fuhrstelle',
    Haushalt: 'Dyric, Avelena und ihre Tochter Gwenys', Erzeugnisse: 'Fässer und offene Bottiche',
    Dienstleistungen: 'Undichte Fässer prüfen, Dauben auswechseln und Reifen nachziehen',
    Material: 'Zugeschnittene Dauben, Fassböden und Reifen',
    Abnehmer: 'Lagerhof und Fuhrleute', Rückgabe: 'Vor der nächsten Fuhre werden die Gefäße auf Dichtigkeit geprüft'
  },
  schafott: {
    Typ: 'Richtstätte', Lage: 'Auf der Hauptstraße zwischen den beiden Zollhäusern',
    Anlage: 'Erhöhte Plattform mit Stufen und Pranger',
    Henker: YSGELLFOR_EXECUTIONER.name,
    Strafvollzug: 'Öffentliche Hinrichtungen und Prangerstrafen',
    Ausruf: 'Burgschreiberin Rhewella Penrhos', Aufsicht: 'Wachvogt Maeron Penhydd',
    Aushänge: 'Anzeigetafel am Brunnen der Hauptburg',
    Zugang: 'Über die Hauptstraße aus beiden Richtungen',
    Umgebung: 'Bäckerei im Osten, Herberge im Südwesten'
  },
  'lagerhaus-bau': {
    Typ: 'Baustelle', Lage: 'Nordwestlich des Schafotts, gegenüber dem unteren Lagerhof',
    Bauaufsicht: 'Cyran Craigddu aus Gwynthor', Ausführung: 'Brenan und Cyrwyn Cefnlas mit Dyror Maenglas',
    Bauzustand: 'Im Bau. Hier werden noch keine Lieferungen eingelagert.',
    Anlass: 'Der Lagerhof unterhalb der Herberge ist zu klein geworden.',
    Lagergut: 'Getreide und weitere Erzeugnisse der umliegenden Höfe',
    Bauziel: 'Mehr Stellfläche und besserer Schutz für die Vorräte',
    'Annahme bis zur Fertigstellung': 'An der Waage im bisherigen Lagerhof'
  },
  zimmerei: {
    Typ: 'Zimmerei', Lage: 'Großes helles Gebäude südöstlich der Hauptstraße',
    Bauaufsicht: 'Cyran Craigddu', Zimmergeselle: 'Cyrwyn Cefnlas', 'Gebäude / Räume': 'Werkstatt und offener Abbundplatz',
    Erzeugnisse: 'Zugeschnittene Balken und verbundene Dachstühle',
    Dienstleistungen: 'Bauholz zurichten, Tragwerke aufstellen und Bauten instand halten',
    Bauvorhaben: 'Großes Lagerhaus auf der anderen Straßenseite',
    Auftrag: 'Zuschnitt und Aufstellung des Tragwerks für den Neubau'
  },
  muehle: {
    Typ: 'Mühle', Lage: 'Westlich der Palisade, jenseits des Bachlaufs',
    Lehrling: 'Sairin Nanthelyn', Antrieb: 'Windflügel', Mahlgut: 'Getreide von den umliegenden Ackerhöfen',
    Erzeugnisse: 'Mehl für die Backstube', Anlieferung: 'Die Höfe geben ihr Korn in Säcken zum Mahlen ab.',
    Abholung: 'Die Fuhrleute bringen das Mehl durch das Südwesttor.',
    Abnehmer: 'Bäckerei an der Hauptstraße und Burgküche'
  }
};

export function ysgellforPinTable(place) {
  const key = place.scene || place.key;
  const fields = details[key];
  if (!fields) throw new Error(`Fehlende Ortstabelle für ${key}`);
  const { Typ, Lage, ...specific } = fields;
  return Object.entries({
    Typ, ...(place.steward ? { Zuständig: place.steward } : {}),
    Lage, Aufgabe: place.use, ...specific
  }).map(([k, v]) => ({ k, v }));
}
