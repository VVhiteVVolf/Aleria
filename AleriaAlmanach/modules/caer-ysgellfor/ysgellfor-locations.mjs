import { YSGELLFOR_WORK_LOCATIONS } from './ysgellfor-worksites.mjs';
import { YSGELLFOR_MILITARY_INVESTIGATOR, YSGELLFOR_SERVICE_TREES } from './ysgellfor-assigned-services.mjs';
import { YSGELLFOR_INN_LOCATION } from './ysgellfor-inn.mjs';
import { YSGELLFOR_WATCH_TREES } from './ysgellfor-watch.mjs';

export const YSGELLFOR_LOCATIONS = [
  {
    key: 'burg', id: 'caer-ysgellfor', title: 'Caer Ysgellfor', type: 'Burg und Zollstation',
    summary: 'Kleine Straßenburg und Kontrollpunkt für Gwynthors Versorgung',
    history: [
      'Die Ysgellfor beaufsichtigten Zoll und Verkehr an diesem Straßenstück schon vor dem Ausbau der Befestigung. Seit dem Bau wohnen sie am Ort. Die Burg wurde nach den Beamten benannt, deren Arbeit den Durchgang und die Abgaben über Generationen geordnet hat.',
      'Die Hauptstraße läuft gerade durch den befestigten Straßenabschnitt, mit einem blau gedeckten Zollhaus neben jedem Tor. Eine unregelmäßig gezogene Holzpalisade umgibt den offenen Platz, den Vorratshof und die kleine südliche Hauptburg aus Stein. Jenseits der Palisade liegen Getreidestreifen, Brachen und Viehweiden.',
      'Statthalter und Hauptmann Rhydric Argall hat die örtliche Obrigkeit. Er folgte 1738 auf den verstorbenen Burgherrn und lebt mit seinem Sohn und Knappen Perwyn auf der Burg. Die Ysgellfor besetzen die zivilen Ämter auch bei einem Wechsel des Hauptmanns.',
      'Wachvogt Maeron teilt die Ortswache in vier Ablösungen ein. Jede Besetzung hält beide Zollstationen, den Burghof, die Wachstube und die Straßenstreife im Blick. Die Wache prüft den Durchgang und leitet Fragen zu Abgaben an Rhiwallon weiter. Cefins Waffenknechte halten das Dienstgerät bereit und verstärken bei Bedarf eine Ablösung.',
      'Kleine Fuhren der umliegenden Höfe und Lieferungen aus dem Nordosten, auch aus Bronhir und Bronfelen, gehen über Caer Ysgellfor nach Gwynthor. An der Annahme werden Gemüse, Fleisch, Obst, Holz, Felle, Weizen und anderes Getreide getrennt erfasst. Der Lagerhof unterhalb der Herberge hält die Ware bis zur Weiterfahrt bereit. Dort wird der Platz knapp. Gegenüber richten die Zimmerleute das Tragwerk für ein größeres, besser geschütztes Lagerhaus auf.',
      'Schreiber, Burschen und Mägde halten die Amtsarbeit und die Versorgung in Gang. Neben der Küche liegt die kleine Metzgerei, die mit Jäger Tegid zusammenarbeitet. Zur Burg gehören ein Arrest und der Zwinger für sechs Burghunde.',
      'Burgkaplan Abaelen betreut die kleine Kapelle. Er gibt die Arbeit an Kurator Neddyr und Akolyth Saithen weiter. Die beiden schweigenden Büßer pflegen das Gräberfeld am Burgrand.',
      'Die Rhoslan wohnen am Gestüt neben dem Hundezwinger, die Nanthelyn an der Windmühle vor der Palisade. Die Porthonnen haben zwei Haushalte, einen am Lagerhof und einen an der Küferei. Brenor kommt vom Ackerhof zur Burgmetzgerei, Iwrwyn vom Vorratshof zur Schreibstube und Nerys vom Viehhof zum Südwesttor. Brenwyn lernt bei den Haelarn und kehrt nach Feierabend zu seiner Familie auf dem Ackerhof zurück.',
      `Talyfer Gwyllach ermittelt in örtlichen Fällen für Rhydric. ${YSGELLFOR_MILITARY_INVESTIGATOR.name} ist als militärischer Ermittler für Dienstvorfälle abgeordnet. Grenzgesandte Helygae Swyll hält den Schriftverkehr mit Gwynthor aufrecht und untersteht dort der Gesandtschaftsmeisterin Neala Wyrm.`
    ],
    stats: [['Lage', 'Östlicher Bannkreis Gwynthor · Hauptstraße'], ['Leitung', 'Rhydric Argall · seit 1738'],
      ['Zivilverwaltung', 'Familie Ysgellfor'], ['Lieferbeziehungen', 'Örtliche Höfe · Bronhir · Bronfelen · Gwynthor']],
    hierarchy: [
      { id: 'obrigkeit', label: 'Ortsleitung', levels: [
        ['Statthalterschaft', ['rhydric']], ['Stellvertretung und Fachaufsicht', ['aelwyn', 'cefin', 'maeron'], 3],
        ['Persönlicher Dienst', ['perwyn']]
      ] },
      { id: 'verwaltung', label: 'Zivile Ämter', parentTreeId: 'obrigkeit', levels: [
        ['Burgvogtei', ['madog']], ['Wirtschaft und Abgaben', ['angharad', 'rhiwallon']], ['Vorratsannahme und Lehrdienst', ['gwenonwy', 'iorwerth']],
        ['Burgschreibstube unter der Burgvogtei', ['iwrwyn', 'rhewella'], 2, true], ['Amtsgänge', ['helban']]
      ] },
      ...YSGELLFOR_WATCH_TREES,
      { id: 'haushalt', label: 'Burgküche und Metzgerei', parentTreeId: 'obrigkeit', levels: [
        ['Küche', ['eluned']], ['Küche, Haus und Wäsche', ['neryn', 'perdwen'], 2],
        ['Burgmetzgerei', ['brenor'], 1, true], ['Geselle und Lehrling', ['kyrban', 'cyror'], 2]
      ] },
      { id: 'kapelle', label: 'Burgkapelle', parentTreeId: 'obrigkeit', levels: [
        ['Burgkaplan', ['abaelen']], ['Kurator und Akolyth', ['neddyr', 'saithen'], 2],
        ['Begräbnisdienst', ['kyror', 'uwchban'], 2]
      ] },
      { id: 'burgdienst', label: 'Arrest, Zwinger und Burghunde', parentTreeId: 'ortswache', levels: [
        ['Arrest unter dem Wachvogt', ['firric']],
        ['Zwingerdienst unter dem Wachvogt', ['abaelor'], 1, true], ['Hofbursche und Zwingerhilfe', ['oeneth']]
      ] },
      ...YSGELLFOR_SERVICE_TREES
    ],
    hierarchyNote: `Aelwyn vertritt Rhydric. Cefin führt die sechs Waffenknechte. Maeron verantwortet die zwanzig Ortswachen sowie den Arrest- und Zwingerdienst. Madog koordiniert die zivile Amtsarbeit und die Burgschreibstube. Rhiwallon führt Zoll und Abgaben. Angharad ist für die Lagerwirtschaft zuständig. Eluned leitet die Burgküche und stimmt den Bedarf mit Metzgermeister Brenor ab. Abaelen betreut die Kapelle und den geistlichen Nachwuchs. Talyfer berichtet Rhydric direkt. ${YSGELLFOR_MILITARY_INVESTIGATOR.name} arbeitet in Dienstsachen mit Rhydric und berichtet fachlich an Brenric Coeddu. Helygaes Weisungen kommen von Neala Wyrm in Gwynthor.`
  },
  {
    key: 'haus', id: 'caer-ysgellfor-haus-ysgellfor', title: 'Haus der Ysgellfor', type: 'Bürgerliches Wohnhaus',
    summary: 'Wohnhaus, Familie und zivile Amtsüberlieferung',
    history: [
      'Das Wohnhaus der Ysgellfor liegt im Burgbereich. Die Familie empfängt private Gäste am Tisch im Erdgeschoss. Nebenan liegen ihre Abschriften früherer Zollbücher, die bei Fragen zu alten Abgaben herangezogen werden. Laufende Eingaben und amtliche Register führt die Burgschreibstube.',
      'Die Ysgellfor sind eine bürgerliche Beamtenfamilie. Madog ist der zivile Burgvogt, seine Frau Angharad führt als Hofmeierin den Vorrat, und sein Bruder Rhiwallon verwaltet Zoll und Abgaben. Gwenonwy arbeitet an den Lieferlisten. Ihr jüngerer Bruder Iorwerth lernt die praktische Lagerarbeit. Bei strittigen Abgaben gibt Rhiwallon der Burgschreibstube den alten Eintrag, damit sie ihn bei der Entscheidung beiziehen kann.'
    ],
    stats: [['Bewohner', 'Madog, Angharad, Rhiwallon, Gwenonwy und Iorwerth'], ['Aufgaben', 'Burgvogtei · Hofmeierei · Zoll · Abgaben']],
    hierarchy: [{ id: 'familie', label: 'Familie und ziviler Dienst', levels: [
      ['Burggeschäfte', ['madog']], ['Hofmeierei und Abgaben', ['angharad', 'rhiwallon']], ['Schreibstube und Vorrat', ['gwenonwy', 'iorwerth']]
    ] }],
    hierarchyNote: 'Dargestellt sind die Aufgaben im Alltag. Die Familienübersicht der Burg führt zum Stammbaum der Ysgellfor.'
  },
  YSGELLFOR_INN_LOCATION,
  {
    key: 'schmiede', id: 'caer-ysgellfor-schmiede', title: 'Schmiede & Stellmacherei', type: 'Ländliche Handwerkswerkstatt',
    summary: 'Eisenwaren, Wagenholz und Reparaturen für den täglichen Bedarf',
    history: [
      'Schmiede und Stellmacherei teilen sich den Werkstattbau und den Hof. Mabon nimmt Hufbeschlag, Eisenarbeiten und die Reparatur von Werkzeug an. Celyn prüft Rad, Nabe und Wagenholz. Bei einem lockeren Rad nimmt Celyn das Maß und richtet das Holz, bevor Mabon den Eisenreifen anpasst.',
      'Kleine Ausbesserungen können Fuhrleute am Tor anfragen. Für längere Arbeiten vereinbaren die beiden eine Abholung. Steht ein beladener Wagen in der Remise, bespricht Celyn mit Briallen vorab, ob umgeladen und der Wagen in die Werkstatt gebracht werden muss.',
      'Mabon und Celyn sind verheiratet und wohnen neben ihren Werkstätten. Brenwyn lernt bei Mabon das Schmiedehandwerk und geht abends zurück auf den Ackerhof. Cyrwen ist bei Celyn in der Lehre und wohnt in der Werkstattunterkunft. Bei besonders schweren Aufträgen bestellen Mabon und Celyn bei Bedarf tagweise eine Hofhilfe.'
    ],
    relatedPlaces: [['caer-ysgellfor-sattlerei', 'Sattlerei und Riemerei'], ['caer-ysgellfor-gestuet', 'Gestüt der Burg']],
    stats: [['Eisen', 'Mabon'], ['Holz und Wagen', 'Celyn'], ['Kundschaft', 'Höfe · Fuhrleute · Burg und Herberge']],
    hierarchy: [{ id: 'werkstatt', label: 'Werkstattbetrieb', levels: [
      ['Schmiede und Stellmacherei', ['mabon', 'celyn'], 2], ['Lehre an den beiden Werkplätzen', ['brenwyn', 'cyrwen'], 2],
      ['Bei schweren Aufträgen', [{ id: 'hofhilfe', title: 'Hofhilfe', subtitle: 'Tagweise bestellt',
        text: 'Hilft beim Freimachen der Arbeitsfläche, Heben schwerer Räder und Umladen. Mabon und Celyn teilen die Arbeit auf dem Hof ein.' }]]
    ] }],
    hierarchyNote: 'Mabon entscheidet über Eisen, Celyn über Wagenholz. Gemeinsame Aufträge teilen sie nach Arbeitsgang auf. Briallen ist ihre Ansprechpartnerin für Wagen in der Remise.'
  },
  {
    key: 'vorratshof', id: 'caer-ysgellfor-vorratshof', title: 'Vorratshof und Speicher', type: 'Sammel- und Umschlaghof',
    summary: 'Waage, Zwischenlager und Wagenremise innerhalb der Befestigung',
    history: [
      'Briallen nimmt die vom Tor eingewiesenen Wagen an der Waage an und prüft Menge und Zustand der Fracht. Gwenonwy übernimmt die Angaben auf den Lieferzettel und vermerkt, ob die Ladung als Abgabe oder im Auftrag eines Lieferanten eingeht. Über strittige Mengen entscheidet Madog mit Rhiwallon.',
      'Angharad weist den Lagerplatz zu. Trockene Säcke kommen auf Unterlagen in den Kornspeicher. Obst und Gemüse stehen luftig, Fleisch kommt für die kurze Wartezeit in eine kühle Kammer. Holz und Felle bleiben in einem eigenen trockenen Abteil. Auffällige Ware bleibt bis zur Entscheidung getrennt.',
      'Lleuar hält die Gänge im Kornspeicher frei und Thalen stellt die Wagen an der Remise bereit. Iorwerth richtet die Säcke und Kisten in der Reihenfolge der nächsten Fahrt her. Bei mehreren gleichzeitigen Fuhren kann eine zusätzliche Ladehilfe dazukommen. Angharad gibt die Fuhre erst frei, wenn Gwenonwy die Ausgangsliste geprüft hat.',
      'Bis das große Lagerhaus gegenüber fertig ist, nehmen Angharad und Briallen weiterhin alle Lieferungen hier unterhalb der Herberge an. Beschädigte Fässer bringt Lleuar zu seinem Bruder Dyric in die Küferei.',
      'Briallen wohnt mit ihrem Mann Iwrwyn und ihrem Bruder Lleuar am Vorratshof. Iwrwyn arbeitet in der Burgschreibstube. Thalen hat einen Platz in der Hofunterkunft. Nach der Arbeit trifft er sich gelegentlich mit Iorwerth und Tegan.'
    ],
    relatedPlaces: [['caer-ysgellfor-lagerhaus-bau', 'Baustelle des Lagerhauses'], ['caer-ysgellfor-kueferei', 'Küferei der Porthonnen']],
    stats: [['Vorratswirtschaft', 'Madog und Angharad'], ['Annahme', 'Briallen · Gwenonwy'], ['Ziel', 'Gwynthor-Stadt']],
    hierarchy: [
      { id: 'annahme-lager', label: 'Annahme und Lager', levels: [
        ['Aufsicht', ['madog']], ['Lager- und Ausgabeleitung', ['angharad']], ['Waage und Lieferbuch', ['briallen', 'gwenonwy'], 2],
        ['Speicher, Wagen und Verladen', ['lleuar', 'iorwerth', 'thalen'], 3],
        ['Zusätzliche Hilfe bei Arbeitsspitzen', [{ id: 'ladehilfe', title: 'Ladehilfe', subtitle: 'Bei gebündelten Fuhren',
          text: 'Bei mehreren gleichzeitigen Lieferungen helfen Fuhrleute und tageweise bestellte Kräfte beim Tragen und Verladen.' }]]
      ] },
      { id: 'lieferpartner', label: 'Lieferpartner', levels: [['Jagd, Acker und Vieh', ['tegid', 'mair', 'guto']]] }
    ],
    hierarchyNote: 'Briallen bestätigt die tatsächliche Menge. Gwenonwy dokumentiert Ein- und Ausgang. Angharad entscheidet über Lagerplatz und Freigabe. Die Partnerhöfe und der Jäger liefern auf eigene Rechnung oder nach ihrer Abgabepflicht.'
  },
  {
    key: 'ackerhof', id: 'caer-ysgellfor-ackerhof', title: 'Ackerhof bei den Feldern', type: 'Kleiner Acker- und Gartenhof',
    summary: 'Getreidestreifen, Gemüsebeete und Obst am Rand des Ortes',
    history: [
      'Mair bewirtschaftet am Rand des Orts schmale Getreidestreifen, einen Küchengarten und wenige Obstbäume. Saatgut, Eigenbedarf und für die Wintermonate eingelagertes Gemüse rechnet sie aus der verfügbaren Ernte heraus. Erst danach meldet sie Gwenonwy, was zur Abgabe und zur nächsten Fuhre bereitliegt.',
      'Mair und ihr Mann Brenor wohnen mit Gwenella, Brenwyn und Iwrban am Hof. Gwenella arbeitet mit Mair auf dem Feld und sortiert die Ernte. Iwrban gießt die Beete am Haus und trägt kleine Körbe. Brenor führt die Burgmetzgerei, Brenwyn lernt in der Schmiede.',
      'Für Pflügen, Schnitt und das Einbringen der Ernte helfen sich die kleinen Höfe gegenseitig. Guto hilft bei schweren Fuhren. Mair legt dafür Futter vom Ackerhof zurück. Bei besonders reicher Ernte bestellt sie zusätzliche Hände zum Binden und Tragen.'
    ],
    stats: [['Hofbetrieb', 'Mair'], ['Ertrag', 'Gemüse · Getreide · saisonales Obst'], ['Arbeitsspitzen', 'Nachbarschaftshilfe · Erntehilfe']],
    hierarchy: [{ id: 'hofbetrieb', label: 'Ackerhof', levels: [
      ['Hofleitung und Feldarbeit', ['mair', 'gwenella'], 2], ['Kleine Arbeiten in Hausnähe', ['iwrban']],
      ['Nachbarhilfe bei der Fuhre', ['guto']],
      ['Saisonarbeit', [{ id: 'erntehilfe', title: 'Erntehilfe', subtitle: 'Bei Schnitt und Einbringen',
        text: 'Hilft bei vollem Ernteanfall beim Binden, Sammeln und Tragen. Mair weist die Feldstücke und den trockenen Ablageplatz zu.' }]]
    ] }, { id: 'haushalt', label: 'Haushalt am Ackerhof', levels: [['Familie mit Arbeit auf der Burg und in der Schmiede', ['brenor', 'brenwyn'], 2]] }],
    hierarchyNote: 'Mair führt den Ackerhof und teilt Feldarbeit und Hilfen ein. Guto hilft als Nachbar bei Fuhren. Gwenonwy nimmt die Abgabemeldung für den Vorratshof entgegen.'
  },
  {
    key: 'viehhof', id: 'caer-ysgellfor-viehhof', title: 'Viehhof und Koppel', type: 'Kleiner Viehhof',
    summary: 'Stallarbeit und Viehversorgung am Ortsrand',
    history: [
      'Guto führt einen kleinen Nutzviehbestand und lässt die Koppel abschnittsweise abweiden. Sein Bruder Saithwyn kümmert sich um Futter, Tränke und Heu und vertritt ihn bei Fuhren. Avelin übernimmt die Milcharbeit und hält Futter bereit. Bei der Heuernte können weitere Hände tageweise dazukommen.',
      'Gutos Frau Nerys wohnt mit ihm und Saithwyn am Viehhof und geht von dort zum Wachdienst an der südwestlichen Zollstation. Avelin lebt in der Hofunterkunft und ist mit der Familie befreundet.',
      'Vor einer Abgabe stimmt Guto Menge und Termin mit Briallen ab. Was an die Burgküche geht, spricht die Annahme mit Angharad ab. Mair liefert gelegentlich Futter vom Ackerhof und erhält Stallmist für ihre Beete. Tegid meldet Wildbret aus eigener Jagd getrennt am Vorratshof an.'
    ],
    stats: [['Hofbetrieb', 'Guto'], ['Betrieb', 'Nutzvieh · Koppel · Winterfutter'], ['Anbindung', 'Vorratshof und örtliche Versorgung']],
    hierarchy: [{ id: 'hofbetrieb', label: 'Viehhof', levels: [
      ['Viehversorgung und Leitung', ['guto']], ['Stall, Milch und Futter', ['saithwyn', 'avelin'], 2],
      ['Zusätzliche Stallhilfe zur Heuernte', [{ id: 'stallhilfe', title: 'Stallhilfe', subtitle: 'Bei der Heuernte',
        text: 'Hilft vor dem Winter beim Einbringen und Stapeln des Heus.' }]],
      ['Nachbarhof für Futter und Mist', ['mair']], ['Wohnt am Hof und versieht den Wachdienst', ['nerys']]
    ] }],
    hierarchyNote: 'Guto verantwortet Tiere und Koppel. Saithwyn vertritt ihn bei Fuhren, Avelin kümmert sich um Milch und Futter. Mair ist Nachbarin und Tauschpartnerin. Briallen nimmt Gutos Lieferungen am Vorratshof an.'
  },
  {
    key: 'kraemerladen', id: 'caer-ysgellfor-kraemerladen', title: 'Maesrens Reisebedarf', type: 'Kleiner Krämerladen',
    summary: 'Alltagswaren und Reisebedarf an der nordöstlichen Durchfahrt',
    history: [
      'Maesrens Reisebedarf steht in einem separaten kleinen Gebäude am offenen Straßenrand an der nordöstlichen Durchfahrt. Fuhrleute, Reisende und Leute aus den nahen Höfen kaufen dort Dinge des täglichen Gebrauchs für den Weg oder für daheim.',
      'Anwen Maesren führt den Laden und entscheidet, wie viel nachbestellt wird. Ihre Tochter Tegan führt die Verkaufsliste und vermerkt Fehlmengen. Rhufan nimmt den Nachschub entgegen, zählt und packt für die Reise. Meist nutzt die Familie eine ohnehin kommende Fuhre. Frische Ware kauft sie bei den Höfen in der Umgebung, wenn gerade etwas zu bekommen ist.'
    ],
    stats: [['Leitung', 'Anwen Maesren'], ['Mitarbeit', 'Rhufan und Tegan Maesren'], ['Lage', 'Offener Straßenrand an der nordöstlichen Durchfahrt']],
    hierarchy: [{ id: 'ladenbetrieb', label: 'Krämerladen', levels: [
      ['Ladenführung', ['anwen']], ['Lager, Packen und Verkauf', ['rhufan', 'tegan']]
    ] }],
    hierarchyNote: 'Anwen führt Laden und Kasse. Aus Tegans Verkaufs- und Fehlmengenliste macht sie die Bestellung. Rhufan prüft die eintreffende Ware gegen die Liste und füllt den Vorrat nach.'
  },
  ...YSGELLFOR_WORK_LOCATIONS
];
