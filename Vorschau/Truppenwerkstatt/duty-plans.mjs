// Suggested offices and reporting lines. These plans intentionally contain no person assignments.
const office = (title, division, rank, icon, description, requirements = '') =>
  ({ title, division, rank, icon, description, requirements });

const offices = {
  skipper: office('Schiffer', 'Führung', 'Kommando', 'role-anchor',
    'Führt das Handelsschiff, bestimmt die Route und verantwortet Schiff und Fracht.', 'Schiffsführung und Küstenkenntnis'),
  mate: office('Maat', 'Führung', 'Stellvertretung', 'command',
    'Führt die Freiwache, teilt Hafenarbeiten ein und vertritt den Schiffer.', 'Wachführung'),
  pilot: office('Lotse', 'Navigation', 'Fachdienst', 'role-compass',
    'Liest die Fahrrinne, meldet Sandbänke und führt das Schiff durch die Hafeneinfahrt.', 'Kenntnis der örtlichen Gewässer'),
  merchant: office('Frachtmeister', 'Handel', 'Leitung', 'supplies',
    'Gleicht die Lieferung mit den Frachtbriefen ab und bestimmt die Verteilung der Ladung.', 'Handelsrecht und Warenkunde'),
  loader: office('Stauer', 'Handel', 'Fachdienst', 'role-barrel',
    'Verkeilt schwere Fässer im Laderaum und sichert die empfindliche Fracht.', 'Ladungssicherung'),
  boatswain: office('Bootsmann', 'Decksdienst', 'Leitung', 'role-knot',
    'Leitet Anker- und Segelmanöver und wacht über den Zustand der Takelage.', 'Seemannschaft'),
  sailor: office('Matrose', 'Decksdienst', 'Mannschaft', 'role-sail',
    'Übernimmt Deckswache, setzt Segel und vertäut das Schiff im Hafen.'),
  cook: office('Schiffskoch', 'Versorgung', 'Fachdienst', 'role-stew',
    'Führt die Kombüse, teilt Trinkwasser ein und meldet fehlenden Proviant.', 'Vorratshaltung auf See'),

  knight: office('Ritter', 'Gefolge', 'Führung', 'role-helmet',
    'Führt das berittene Gefolge und trägt die Verantwortung für Schutz und Ausbildung.', 'Ritterschlag'),
  squire: office('Knappe', 'Gefolge', 'Ausbildung', 'role-gauntlet',
    'Bereitet Pferd und Rüstung für den Aufbruch vor und übt den Waffendienst.', 'Reitkenntnisse'),
  page: office('Page', 'Gefolge', 'Ausbildung', 'courier',
    'Überbringt Meldungen und lernt die Pflichten im Lager und bei Hof.'),
  groom: office('Pferdeknecht', 'Versorgung', 'Fachdienst', 'role-saddle',
    'Versorgt Reit- und Packpferde und achtet auf den Zustand von Hufen und Zaumzeug.', 'Pferdepflege'),
  lord: office('Hausoberhaupt', 'Haus', 'Oberbefehl', 'court',
    'Ruft die Hausmacht zusammen und bestimmt Auftrag und Dauer des Aufgebots.'),
  marshal: office('Hausmarschall', 'Haus', 'Führung', 'role-baton',
    'Mustert das Aufgebot und stimmt die Einsätze von Fußvolk und Reiterei ab.', 'Führung größerer Aufgebote'),
  rider: office('Berittener', 'Reiterei', 'Mannschaft', 'horse',
    'Sichert den Marschweg, begleitet Boten und hält die Verbindung zur Vorhut.', 'Reiten im Verband'),
  standard: office('Bannerträger', 'Führung', 'Vertrauensdienst', 'role-standard',
    'Hält das Banner am Sammelpunkt sichtbar und zeigt den Standort der Führung an.'),

  watchCaptain: office('Wachhauptmann', 'Führung', 'Kommando', 'command',
    'Plant den Wachdienst in den Vierteln und an den Stadttoren. Nimmt Berichte entgegen und ordnet Verstärkung an.', 'Orts- und Rechtskenntnis'),
  gate: office('Torwart', 'Torwache', 'Wachführung', 'role-tower',
    'Verwahrt die Torschlüssel und überwacht den Wechsel der Wache.', 'Schlüsseldienst'),
  sentinel: office('Torwächter', 'Torwache', 'Mannschaft', 'watch',
    'Prüft die Zugänge und meldet auffällige Einreisen an den Torwart.'),
  patrol: office('Streifenführer', 'Streife', 'Wachführung', 'role-lantern',
    'Teilt die Wege der Streife ein, prüft die Meldungen und fordert bei Bedarf Hilfe an.', 'Kenntnis der Stadtviertel'),
  watchman: office('Stadtwächter', 'Streife', 'Mannschaft', 'watch',
    'Geht die zugewiesenen Straßen ab, schlichtet Streit und ruft bei Feuer die Wache.'),
  gaoler: office('Kerkermeister', 'Gewahrsam', 'Fachdienst', 'role-keys',
    'Führt das Übergabebuch, sichert die Zellen und organisiert die Bewachung von Gefangenen.', 'Schlüsseldienst und Buchführung'),

  company: office('Hauptmann', 'Führung', 'Kommando', 'command',
    'Verhandelt den Soldvertrag, entscheidet über die Marschordnung und führt die Kompanie.', 'Felderfahrung und Vertragskenntnis'),
  lieutenant: office('Leutnant', 'Führung', 'Stellvertretung', 'role-horn',
    'Teilt die Trupps ein, meldet die Einsatzstärke und übernimmt bei Ausfall die Führung.', 'Truppführung'),
  paymaster: office('Zahlmeister', 'Verwaltung', 'Fachdienst', 'records',
    'Führt Soldlisten, vermerkt Vorschüsse und prüft die Auszahlung.', 'Rechnen und Buchführung'),
  castellan: office('Burgvogt', 'Führung', 'Kommando', 'role-tower',
    'Verantwortet die Verteidigung der Anlage und entscheidet über Tore, Ausfälle und Reserven.', 'Erfahrung im Festungsdienst'),
  rampart: office('Mauermeister', 'Befestigung', 'Leitung', 'works',
    'Prüft Wehrgänge, Mauerwerk und Scharten und leitet Ausbesserungen.', 'Festungsbau'),
  archer: office('Bogenschütze', 'Fernkampf', 'Mannschaft', 'role-bow',
    'Bezieht den zugewiesenen Schussbereich und meldet den Bedarf an Pfeilen.', 'Bogensicherheit'),
  sergeant: office('Weibel', 'Fußvolk', 'Truppführung', 'command',
    'Sammelt die Mannschaft, prüft die Ausrüstung und weist jedem einen Platz in der Formation zu.', 'Erfahrung im Fußkampf'),
  soldier: office('Waffenknecht', 'Fußvolk', 'Mannschaft', 'role-pike',
    'Hält die zugewiesene Stellung und deckt die Nebenleute mit dem Schild.', 'Waffenausbildung'),
  quarter: office('Quartiermeister', 'Versorgung', 'Leitung', 'supplies',
    'Plant die Unterbringung und teilt Proviant und Material nach Bedarf zu.', 'Vorratswirtschaft'),
  smith: office('Schmied', 'Versorgung', 'Handwerk', 'role-anvil',
    'Setzt Beschläge, Werkzeuge, Waffen und beschädigte Rüstungsteile instand.', 'Schmiedehandwerk'),
  medic: office('Feldscher', 'Versorgung', 'Fachdienst', 'care',
    'Versorgt Wunden, richtet den Verbandsplatz ein und begleitet den Verwundetentransport.', 'Wundversorgung'),
  clerk: office('Schreiber', 'Verwaltung', 'Fachdienst', 'records',
    'Verzeichnet Aufträge, Bestände und Übergaben. Hält die Berichte für die Führung bereit.', 'Lesen, Schreiben und Rechnen'),
  bodyguard: office('Hauptmann der Leibgarde', 'Führung', 'Kommando', 'command',
    'Bestimmt die Schutzformation und die Rückzugswege für die anvertraute Person.', 'Erfahrung im Personenschutz'),
  shield: office('Schildträger', 'Nahschutz', 'Leibwache', 'role-shield',
    'Hält sich in Reichweite der Schutzperson und sichert den Weg zum vereinbarten Rückzugsort.', 'Nahkampf und Schildführung'),
  scout: office('Späher', 'Vorhut', 'Aufklärung', 'scouting',
    'Prüft die bevorstehende Wegstrecke, erkundet Ausweichwege und meldet Gefahren frühzeitig.', 'Geländekunde'),
  messenger: office('Meldebote', 'Verbindung', 'Botendienst', 'courier',
    'Übermittelt Anweisungen und bringt die Bestätigung der Übergabe zurück.', 'Ortskenntnis')
};

// One row specifies the office, its immediate superior's office, and the number of seats.
const plans = {
  handelsschiff: [
    ['skipper'], ['mate', 'skipper'], ['pilot', 'skipper'], ['merchant', 'skipper'],
    ['boatswain', 'mate'], ['cook', 'mate'], ['sailor', 'boatswain', 6], ['clerk', 'merchant'], ['loader', 'merchant', 2]
  ],
  rittergefolge: [
    ['knight'], ['squire', 'knight'], ['page', 'squire'], ['soldier', 'knight', 2], ['groom', 'knight']
  ],
  hausmacht: [
    ['lord'], ['marshal', 'lord'], ['standard', 'lord'], ['quarter', 'lord'],
    ['knight', 'marshal', 2], ['rider', 'knight', 4], ['squire', 'knight', 2],
    ['sergeant', 'marshal', 2], ['soldier', 'sergeant', 8], ['clerk', 'quarter'], ['smith', 'quarter']
  ],
  stadtwache: [
    ['watchCaptain'], ['gate', 'watchCaptain'], ['patrol', 'watchCaptain', 2], ['gaoler', 'watchCaptain'],
    ['sentinel', 'gate', 4], ['watchman', 'patrol', 6], ['clerk', 'gaoler']
  ],
  soeldnerkompanie: [
    ['company'], ['lieutenant', 'company'], ['paymaster', 'company'], ['quarter', 'company'],
    ['sergeant', 'lieutenant', 2], ['soldier', 'sergeant', 10], ['scout', 'lieutenant', 2],
    ['clerk', 'paymaster'], ['medic', 'quarter'], ['smith', 'quarter']
  ],
  garnison: [
    ['castellan'], ['lieutenant', 'castellan'], ['rampart', 'castellan'], ['quarter', 'castellan'],
    ['gate', 'lieutenant'], ['sentinel', 'gate', 4], ['sergeant', 'lieutenant'], ['soldier', 'sergeant', 6],
    ['archer', 'lieutenant', 4], ['smith', 'rampart'], ['medic', 'quarter'], ['clerk', 'quarter']
  ],
  leibgarde: [
    ['bodyguard'], ['lieutenant', 'bodyguard'], ['scout', 'bodyguard', 2],
    ['shield', 'lieutenant', 4], ['messenger', 'lieutenant']
  ]
};

export function plannedOffices(planId) {
  return plans[planId].map(([id, parent = '', count = 1]) =>
    ({ ...offices[id], id, parent, seats: Array(count).fill(null) }));
}
