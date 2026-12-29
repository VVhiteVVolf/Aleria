// Warenrichtungen aus Sicht Gwynthors. Eine Warenherkunft belegt für sich
// weder einen Frachtführer noch die Anfahrt über einen bestimmten Hafen.
const entry = id => `../AleriaAlmanach/AleriaAlmanach.html?entry=${id}`;
const city = './grossstadt.html?id=gwynthor';

export const routes = [
  {
    id: 'nordoststrasse', name: 'Die Zollstraße über Caer Ysgellfor',
    partner: 'Bronhir, Bronfelen und die Höfe im Nordosten', mode: 'Land',
    waypoints: ['Nordöstliche Zollstation', 'Vorratshof von Caer Ysgellfor', 'Südwestliche Zollstation', 'Gwynthor'],
    imports: ['gemuese', 'fleisch', 'obst', 'holz', 'felle', 'getreide'],
    actors: ['Familie Ysgellfor', 'Rhydric Argall', 'Rhiwallon', 'Gwenonwy'],
    detail: 'Wagen aus Bronhir und Bronfelen treffen an der Burg auf kleinere Fuhren der Höfe. Am Vorratshof erfassen die Schreiber Gemüse, Fleisch, Obst, Holz, Felle, Weizen und anderes Getreide. Vor der Weiterfahrt nach Gwynthor prüft die südwestliche Zollstation die Begleitzettel.',
    open: 'Welche Ware von welchem Hof oder aus welchem Ort stammt, ist für die einzelnen Fuhren offen.',
    source: 'Caer Ysgellfor · Burg und Zollstation, beide Zollhäuser und Vorratshof',
    href: entry('caer-ysgellfor')
  },
  {
    id: 'rhosmere', name: 'Die Hauptstraße nach Rhosmere',
    partner: 'Rhosmere', mode: 'Land',
    waypoints: ['Gwynthor', 'Zum Roten Drachen bei Morddwr', 'Rhosmere'],
    actors: ['Egan Gochwyr', 'Mairead Gochwyr'],
    detail: 'Bei Morddwr nehmen die Gochwyr Reisende auf. Im Wagenhof können Fuhrleute ihren Wagen abstellen, die Pferde versorgen lassen und auf Geleit für die Weiterfahrt warten.',
    open: 'Die Herberge bezieht Wild, Fisch und Gemüse aus der Gegend. Welche Frachten zwischen den beiden Städten verkehren, bleibt offen.',
    source: 'Zum Roten Drachen · Taverne und Herberge, Wagenhof und Stallungen',
    href: entry('zum-roten-drachen-taverne')
  },
  {
    id: 'eschenrain', name: 'Bogenholz für die Grüne Sehne',
    partner: 'Holzhof am Eschenrain', mode: 'Land',
    waypoints: ['Eschenrain', 'Gwynthorer Stadttor', 'Lieferhof der Grünen Sehne im Marktviertel'],
    imports: ['holz'], actors: ['Elgan Glynnaer', 'Gwennan Glynnaer', 'Cadwyn Glynnaer', 'Branoc Glynnaer'],
    detail: 'Gwennan vergleicht die Marken der Holzbündel mit dem Lagerbuch, bevor der Karren zur Stadt fährt. Am Lieferhof prüft Rhydan den Lieferschein für Cadwyns Bogenbank und Branocs Pfeilwerkstatt.',
    open: 'Welches Stadttor der Karren passiert, ist offen.',
    source: 'Holzhof am Eschenrain · Lagerplatz und Zur Grünen Sehne · Lieferhof, eigener Holzbezug',
    href: entry('glynnaer-gruene-sehne')
  },
  {
    id: 'gwregysdu', name: 'Vom Umland in die Hafenspeicher',
    partner: 'Höfe, Jäger und Bergbaubetriebe im Umland', mode: 'Land',
    waypoints: ['Gwynthors Umland', 'Kaihof der Klingenden Münze', 'Lagerhäuser der Gwregysdu'],
    imports: ['holz', 'felle', 'erz', 'metall'], actors: ['Bleddyn Gwregysdu', 'Cynan Gwregysdu', 'Tudur Gwregysdu', 'Klingende Münze'],
    detail: 'Vier Fuhrleute übernehmen Fahrten zwischen Umland, Stadt und Handelsposten. Holz, Felle und Pelze lagern trocken, Erz und Metalle nahe am Boden. Cynan betreut Lager und Verträge, Tudur vermittelt Frachtraum und sucht Handelspartner. Lebende Pferde warten auf geeigneten Höfen auf ihre Übergabe.',
    open: 'Welches Gebinde später auf ein Schiff kommt, entscheidet der einzelne Auftrag.',
    source: 'Lagerhäuser der Gwregysdu · Haus, Logistik und Rote Kompanie, Fracht und Auslieferung',
    href: entry('gwynthor-gwregysdu-lagerhaeuser')
  },
  {
    id: 'klingende-krone', name: 'Fässer und Flaschen aus der Klingenden Krone',
    partner: 'Wirte und Händler auf den Gildenwegen der Klingenden Münze', mode: 'Land',
    waypoints: ['Marktviertel von Gwynthor', 'Ladehof der Klingenden Krone'],
    exports: ['bier', 'brand'], actors: ['Finlay Cneacail', 'Klingende Münze'],
    detail: 'Die Brauer der Münze stellen in Gwynthor zwei Biere und einen fünf Jahre gereiften Malzwhisky her. Fuhrleute liefern vorbestellte Flaschen und 50-Liter-Fässer in der Stadt und entlang der angeschlossenen Gildenwege aus. Den Rücklauf der Pfandfässer halten sie bei der Bestellung fest.',
    open: 'Die Gilde vereinbart Ziel und Termin je Auftrag. Auswärtige Abnehmer sind nicht namentlich genannt.',
    source: 'Zur Klingenden Krone · Sude, Malzwhisky und kleine Bretter, Am Tisch und ab Werk',
    href: entry('gwynthor-zur-klingenden-krone')
  },
  {
    id: 'nordtor', name: 'Die nördliche Landstraße',
    partner: 'Vorort am Nordtor', mode: 'Land',
    waypoints: ['Nördliche Landstraße', 'Vorort', 'Steinbrücke', 'Nordtor'],
    actors: ['Cochllamwyr'],
    detail: 'Unter dem Vordach vor der Brücke sammeln sich Reisegruppen. Neben der Bank ist Platz zum Umladen. Wagen warten vor der Torbrücke auf ihre Begleitung, während die Stadtwache den Einlass regelt.',
    open: 'Ein weiter entfernter Ausgangsort und feste Warenladungen sind hier nicht überliefert.',
    source: 'Gwynthor Nordtorbezirk · Vor dem Nordtor und Am Nordtor',
    href: entry('gwynthor-nordtor')
  },
  {
    id: 'gwyllach', name: 'Der Wagenplatz der Gwyllach',
    partner: 'Westliche Vorstadt', mode: 'Land',
    waypoints: ['Offene Gassen der Vorstadt', 'Wagenplatz der Gwyllach', 'Zirkuswiese'],
    actors: ['Haus Gwyllach'],
    detail: 'Die Kutscher und Fuhrleute der Gwyllach halten Reisewagen und Lastkarren bereit. Auf dem Weg vom Wagenplatz zur Zirkuswiese kommen zwei Gespanne aneinander vorbei.',
    open: 'Weitere Fahrtziele und die Ladung der Lastkarren erfährt man bei den Fuhrleuten.',
    source: 'Gwynthorer Vorstadt · Die offenen Gassen und Wagenplatz der Gwyllach',
    href: entry('gwynthor-vorstadt')
  },
  {
    id: 'tirnara-veltrane', name: 'Die Stoffroute der Veltrane',
    partner: 'Tirnara im Kaiserreich Argentum', mode: 'See',
    waypoints: ['Tirnara', 'Lothir', 'Gwynthor in Estryll', 'Göttliche Eleganz'],
    imports: ['stoffe', 'seide', 'brokat'], actors: ['Haus Veltrane', 'Tiberian Raves', 'Eleonora Cassia Raves', 'Markt der Fortuna'],
    detail: 'Die Veltrane bringen Seide, Brokat und südliche Tuche über Lothir nach Estryll. Tiberian reist nach Tirnara und stimmt Mengen und Qualität ab. In Gwynthor verarbeitet Eleonoras Schneiderhaus die Stoffe mit Beschlägen aus örtlichen Werkstätten.',
    open: 'Matteo handelte früher auch mit Gewürzen und Olivenöl. Ob sie heute noch regelmäßig mit den Stoffballen ankommen, ist offen.',
    source: 'Göttliche Eleganz · Die Stoffe kommen über die eigene Verbindung, Vom Krämerladen zur ersten Adresse',
    href: entry('goettliche-eleganz')
  },
  {
    id: 'venalys-fortuna', name: 'Die Schiffe der Falto am alten Handelshof',
    partner: 'Venalys', mode: 'See',
    waypoints: ['Venalys', 'Fortuna-Hafen in Gwynthor'],
    actors: ['Markt der Fortuna', 'Haus Falto', 'Haus Nerva', 'Blaue Bank', 'Blaue Kompanie'],
    detail: 'Schiffe der Falto laufen Gwynthor seit Jahrhunderten an. Die Falto führen hier die Blaue Bank, die Nerva die Kommandantur der Blauen Kompanie. Am Handelshof bauen die Aelmor Handelsschiffe und die Braglas fertigen Fässer für Lager und Fahrt.',
    open: 'Welche Waren die Schiffe auf der Fahrt von oder nach Venalys laden, ist offen.',
    source: 'Stadtakte Gwynthor · Handelshof des Marktes der Fortuna und Fortuna · Interessenbünde der Falto und Nerva',
    href: entry('gwynthor-fortuna-interessenbuende')
  },
  {
    id: 'venalys-muenze', name: 'Die Seegeschäfte der Klingenden Münze',
    partner: 'Venalys', mode: 'See',
    waypoints: ['Venalys', 'Handelsposten der Klingenden Münze in Gwynthor'],
    actors: ['Klingende Münze', 'Haus Falveri', 'Haus Ergalla', 'Haus Gwregysdu', 'Rote Bank', 'Rote Kompanie'],
    detail: 'Die venalysischen Häuser Falveri und Ergalla unterhalten eigene Zweige in Gwynthor. Die Gwregysdu handeln mit den Falveri und vermitteln Schiffsraum. Ein Falveri führt die örtliche Kommandantur der Roten Kompanie, ein Ergalla die Rote Bank. Die Werft der Gwlannor liegt im Hafenkomplex.',
    open: 'Warenart, Zwischenhäfen und Rückladung sind für die einzelnen Fahrten offen.',
    source: 'Klingende Münze · Interessenbünde der Falveri und Ergalla, Lagerhäuser der Gwregysdu · Fracht und Auslieferung',
    href: entry('gwynthor-klingende-muenze-interessenbuende')
  },
  {
    id: 'weisenfluh-mariels-gabe', name: 'Mariels Gabe am Fortuna-Hafen',
    partner: 'Weisenfluh', mode: 'See',
    waypoints: ['Weisenfluh', 'Fortuna-Hafen in Gwynthor'],
    actors: ['Mariels Gabe', 'Markt der Fortuna', 'Tafel der Mutter'],
    detail: 'Die Schiffe von Mariels Gabe laufen mit Weisenfluher Gütern den Hafen ihrer Muttergilde an. Die Kaufleute wickeln den Verkauf dort ab. Im Handelshof prüft die Tafel der Mutter genießbare Lebensmittelüberschüsse und gibt sie an Bedürftige und kirchliche Stellen weiter.',
    open: 'Die Warenlisten der Schiffe fehlen. Welche der örtlichen Weinkeller Mariels Gabe beliefert, ist offen.',
    source: 'Markt der Fortuna · Mariels Gabe und Tafel der Mutter',
    href: entry('gwynthor-handelshof-markt-der-fortuna')
  },
  {
    id: 'seeumschlag', name: 'Vom Seehafen ins Landesinnere',
    partner: 'Ausländische Handelsschiffe und das Hinterland Cenyrs', mode: 'See',
    waypoints: ['Gwynthors Seehafen', 'Speicher am Kai', 'Landesinneres von Cenyr'],
    actors: ['Hafenarbeiter', 'Fuhrleute', 'Cochllamwyr'],
    detail: 'Das Gebirge erschwert die großen Routen im Norden. So gelangen viele fremde Waren über Gwynthor bis weit ins Land. Am alten Kai des Westhafens warten Säcke vor den Speichern. Im Zentralen Hafen führen die Anleger zur breiten Kaifläche, im Südosten liegen die Stege nahe dem Südtor.',
    open: 'Der Seeweg endet am Hafen. Wie und wohin einzelne Ladungen danach weiterreisen, ist offen.',
    source: 'Stadtakte Gwynthor · Wirtschaft und Gwynthor Hafen · Westhafen, Zentraler Hafen und Südtor-Hafen',
    href: entry('gwynthor-hafen')
  },
  {
    id: 'flussarme', name: 'Die Wasserwege im Bannkreis',
    partner: 'Gwynthor und sein unmittelbares Umland', mode: 'Fluss',
    waypoints: ['Flussarme von Gwynthor'], actors: [],
    detail: 'Flussarme gliedern die Stadtviertel. Unter den Torbrücken im Osten und Westen zieht das Wasser an den Mauern vorbei. Die Stadtakte zählt neben Straßen und Brücken auch Wasserwege zu den Verbindungen ins Umland.',
    open: 'Eine feste Frachtroute mit Zielort, Anlegestellen, Bootstyp oder Ladung ist für diese Flussarme bisher nicht belegt.',
    source: 'Stadtakte Gwynthor · Lage und Bannkreis, Gwynthor Osttor und Westtor · Torbrücken',
    href: city
  },
  {
    id: 'umland', name: 'Die Versorgung der Stadt aus dem Umland',
    partner: 'Höfe, Weiden, Wälder und Küstenplätze im Bannkreis', mode: 'Offen',
    waypoints: ['Umland von Gwynthor', 'Gwynthor'],
    imports: ['getreide', 'gemuese', 'wild', 'fisch', 'bier', 'rinder', 'schafe', 'ziegen', 'pferde', 'holz', 'erz', 'glas'],
    actors: [],
    detail: 'Getreide, Gemüse, Wild, Fisch und Bier erreichen die Stadt aus der Umgebung. Aus dem Umland kommen auch Rinder, Schafe, Ziegen und Schlachtrösser. Das Handwerk bezieht Holz, Eisenerz und Glas.',
    open: 'Die Stadtakte beschreibt die gesamte Versorgung. Für welche Güter die Händler Land- oder Wasserwege nutzen, ist nur bei einzelnen Lieferungen bekannt.',
    source: 'Stadtakte Gwynthor · Lage, Bannkreis und Wirtschaft',
    href: city
  },
  {
    id: 'weisenfluh-keller', name: 'Wein, Honig und Trockenobst für Gwynthor',
    partner: 'Weisenfluh', mode: 'Offen',
    waypoints: ['Weisenfluh', 'Gwynthor'],
    imports: ['wein', 'honig', 'obst', 'rosinen'], actors: ['Weinlaub', 'Weissmann', 'Brenn Vann', 'Helviane Desele'],
    detail: 'Celtigerns Letzte Rast bezieht Weine, Honig und ausgewählte Trockenfrüchte aus Weisenfluh. Im Keller liegen Rotweine von Weinlaub sowie Weißwein und Champagnia von Weissmann. Helviane Desele bezieht ebenfalls Weisenfluher Weine, darunter Rosenstolz.',
    open: 'Für diese Lieferungen sind weder der Frachtführer noch die einzelnen Etappen bekannt.',
    source: 'Celtigerns Letzte Rast · Güterregister, Die Gestiefelte Muschi · Weisenfluher Weine',
    href: entry('celtigerns-letzte-rast')
  },
  {
    id: 'tirnara-tabak', name: 'Tabaklieferungen über die Klingende Münze',
    partner: 'Tirnara', mode: 'Offen',
    waypoints: ['Tirnara', 'Die Gestiefelte Muschi in Gwynthor'],
    imports: ['tabak'], actors: ['Klingende Münze', 'Helviane Desele', 'Gaston'],
    detail: 'Gaston, der Kellermeister von Helviane Desele, stimmt den Bezug mit Händlern der Klingenden Münze ab. Aus Tirnara kommen Pfeifentabak in verschlossenen Beuteln und von Hand gerollte Zigarren.',
    open: 'Die Tabaklieferungen sind keiner bestimmten Schiffslinie oder Lagerhalle zugeordnet.',
    source: 'Die Gestiefelte Muschi · Kellermeister Gaston, Tirnaras Tabak und Pfeifen',
    href: entry('gwynthor-gestiefelte-muschi')
  },
  {
    id: 'zunftgetraenke', name: 'Zunftbiere und Whisky im Gwynthorer Ausschank',
    partner: 'Brauerzunft Teyrngarch und Brauer- und Destillierzunft Penderyn', mode: 'Offen',
    waypoints: ['Celtigerns Letzte Rast in Gwynthor'],
    imports: ['bier'], transit: ['bier', 'brand'], actors: ['Haus Teyrngarch', 'Haus Penderyn', 'Haus Vann'],
    detail: 'Die Letzte Rast führt Hellwacht, Hopfgold und Sonnenglanz aus dem Brauereinetz der Teyrngarch mit Sitz in Aberon. Die Penderyn liefern Goldschuppen sowie die Whiskys Rhagorol und Penderyn. Die Zunft produziert in Mathragon und in Gwynthor selbst.',
    open: 'Aus welcher Braustätte die Fässer stammen und wo die einzelnen Flaschen abgefüllt wurden, ist offen.',
    source: 'Celtigerns Letzte Rast · Cenyrische Importe und Zunftakten Teyrngarch und Penderyn · Standorte',
    href: entry('penderyn-brauer-destillierzunft')
  },
  {
    id: 'halenrhyd', name: 'Vom Landgestüt zum Silberhalm',
    partner: 'Halenrhyd-Gestüt und Futterhof im östlichen Bannkreis', mode: 'Offen',
    waypoints: ['Östlicher Bannkreis', 'Zum Silberhalm in Gwynthor'],
    imports: ['pferde', 'heu'], actors: ['Bryndor Halenrhyd', 'Odrig Halenrhyd', 'Gorweth Halenrhyd', 'Eirfena Halenrhyd'],
    detail: 'Bryndor betreut die Zucht im Bannkreis. Ausgewählte Tiere kommen in den Vorführhof von Gorweth und Eirfena, die in der Stadt Pferde kaufen und verkaufen. Odrigs Hof versorgt beide Betriebe mit Futter.',
    open: 'Der genaue Weg und die Art der Überführung sind für die einzelnen Pferde offen.',
    source: 'Zum Silberhalm · Familienbetriebe und Klingende Münze · Interessenbund Halenrhyd',
    href: entry('zum-silberhalm-halenrhyd')
  },
  {
    id: 'rhosmeres-roesser', name: 'Die Partnerhöfe von Rhosmeres Rössern',
    partner: 'Zuchtpartner der Gwynthorer Niederlassung', mode: 'Offen',
    waypoints: ['Partnerhof der Gilde', 'Rhosmeres Rösser in Gwynthor'],
    imports: ['pferde'], actors: ['Rhosmeres Rösser', 'Maelrig Caeffyn', 'Kyria Aurdden'],
    detail: 'Die Gilde lässt Tiere auf Partnerhöfen aufziehen und prüft sie vor der Übernahme. So kam die ausgebildete Tirashan-Stute Mondzisel nach Gwynthor. Maelrig führt die Niederlassung, Kyria verwaltet ihre Finanzen.',
    open: 'Der Herkunftshof der Stute und ihr Weg sind ungenannt. Rhosmere ist als Gründungsort der Gilde bekannt.',
    source: 'Rhosmeres Rösser – Gwynthor · Standort und Pferdeakte Mondzisel',
    href: entry('rhosmeres-roesser-gwynthor')
  },
  {
    id: 'fortuna-pendrwn', name: 'Sammellieferungen für den Vollen Korb',
    partner: 'Markt der Fortuna und Haus Pendrwn', mode: 'Offen',
    waypoints: ['Markt der Fortuna', 'Zum Vollen Korb'],
    transit: ['werkzeug', 'hausrat'], actors: ['Markt der Fortuna', 'Cadwgan Pendrwn', 'Idwal Pendrwn'],
    detail: 'Cadwgan und Idwal bestellen Werkzeuge und Alltagswaren für ihren Laden an den Marktwegen direkt bei Fortuna. Die Händler bündeln Nachbestellungen für das Grundsortiment und Cadwgans zusätzliche Auswahl zu regelmäßigen Sammelfrachten.',
    open: 'Die ursprünglichen Hersteller und das Transportmittel der Sammelfrachten sind offen.',
    source: 'Zum Vollen Korb · Cadwgan Pendrwn, Lieferanten und Sammellieferungen',
    href: entry('gwynthor-zum-vollen-korb')
  },
  {
    id: 'aehrental', name: 'Die Kornkammer von Ährental', mode: 'Offen',
    partner: 'Grafschaft Ährental', waypoints: ['Ährental', 'Gwynthor'],
    detail: 'Die Grafschaft zählt Gwynthor zu ihren wichtigsten Handelspartnern. Ihre Höfe liefern Weizen, Vieh und Rösser für den Handel.',
    open: 'Welche dieser Güter nach Gwynthor gehen, auf welchem Weg und in welchen Mengen, ist bislang offen.',
    source: 'Grafschaft Ährental · Handel und Ressourcen',
    href: encodeURI('../Kontinente/Estryll/Königreich Cenyr/Grafschaft Ährental/Grafschaft Ährental.html')
  },
  {
    id: 'kontore', name: 'Die vier Handelsposten der Grafschaft',
    partner: 'Abergwint, Castellbryn und Rhosmere', mode: 'Offen',
    waypoints: ['Grafschaftskontor der Klingenden Münze in Gwynthor'],
    actors: ['Klingende Münze', 'Rote Bank', 'Rote Kompanie'],
    detail: 'Gwynthor beherbergt den größten der vier Handelsposten in Celtigerns Wacht. Drei Regionalschreiber halten den Austausch mit den anderen Kontoren aufrecht. Die Kommandantur in Gwynthor plant Geleite für die Grafschaft.',
    open: 'Der Austausch zwischen den Kontoren belegt keine regelmäßige Warenfahrt. Fracht und Verkehrsmittel sind je Verbindung offen.',
    source: 'Klingende Münze · Die vier großen Handelsposten und Kaufmannschaft, Regionalschreiber',
    href: entry('gwynthor-handelsposten-klingende-muenze')
  }
];
