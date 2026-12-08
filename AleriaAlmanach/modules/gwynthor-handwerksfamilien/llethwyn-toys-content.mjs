export const LLETHWYN_TOYS = {
  id: 'llethwyn-bunte-stube',
  assetRoot: 'llethwyn-toys',
  title: 'Bunte Stube',
  type: 'Spielzeugmacherei',
  subtitle: 'Spielzeug, Spielfiguren und Spiele · Haus Llethwyn',
  owner: 'elidyr-llethwyn',
  ownerPortrait: 'elidyr',
  intakeScene: 'laden',
  craft: 'Stoffspielzeug, Schnitzwaren, Zinnfiguren und Spiele',
  overview: [
    'Stofftiere hängen in einer Reihe über der Fensterbank. Darunter stehen bemalte Holzpferde und ein kleiner Gwynthorer Wachttrupp aus Zinn mit Eisenhüten und Wappenschilden. In der <strong>Bunten Stube</strong> kann man eine einzelne Spielfigur kaufen, ein Spiel aussuchen oder bei Elidyr Llethwyn ein Geschenk bestellen.',
    'Hinter dem Verkaufsraum liegen Schnitzbank, Zinnwerkstatt und Nähstube. Elidyr führt den Betrieb. Seine Ehepartnerin kümmert sich um Stoffarbeiten, Kasse und Aufträge. Wenn ein Spiel oder ein Figurensatz unvollständig geworden ist, bringen viele Stammkunden die übrigen Teile mit.'
  ],
  guild: {
    title: 'Stoff, Holz und Zinn unter einem Dach',
    description: [
      'Elidyr teilt den Laden nach Werkstoffen. Am Fenster entstehen hölzerne Figuren und Kreisel, in der Zinnwerkstatt kleine Wachttrupps, an der Nähbank Stofftiere und Puppen.',
      'Die Familie hält einfache Spielsachen in Reichweite. Für eine bestimmte Farbe, eine kleine Serie oder ein neues Kleid für eine alte Puppe nimmt die Theke einen Auftrag an.'
    ],
    traits: [
      ['sorgfalt', 'Sorgfalt', 'Puppenkleider und Tierohren werden vor der Ausgabe auf lose Nähte geprüft.', '../IconOrdner/Big Traits/Trait_diligent.png'],
      ['farbe', 'Freude an Farbe', 'Bemalte Figuren eines Satzes erkennt man an den wiederkehrenden Farben.', '../IconOrdner/Big Traits/Trait_patient.png'],
      ['spielwert', 'Spielwert', 'Ein Kreisel soll gut laufen, ein Spiel vollständig sein und ein Stofftier in kleine Hände passen.', '../IconOrdner/Big Traits/Trait_honest.png']
    ],
    historyTitle: 'Elidyrs Werkstatt',
    history: ['Unter den drei fortgeführten Linien der Llethwyn erhielt Elidyrs Zweig mit der Bunten Stube eine eigene Werkstatt. Die Instrumentenmacherei seines Bruders Anarawd und die Arbeit von Serens Künstlerzweig bilden die übrigen Standbeine der Familie.'],
    works: ['Spielzeug und Spiele in kleinen Serien.', 'Puppen, Farbaufträge und Figurensätze nach Absprache.', 'Ausbesserungen und passende Ersatzteile für liebgewonnene Stücke.']
  },
  biography: {
    description: [
      'Elidyr Llethwyn leitet die Bunte Stube und arbeitet am Schnitz- und Bemaltisch. Bei einer neuen Bestellung fragt er, wer damit spielen soll. Häufig holt er daraufhin ein Beispiel aus einer Schublade, damit die Kundschaft Größe und Farben in den Händen beurteilen kann.',
      'Er ist der jüngere Bruder von Anarawd und Seren. Sein Zweig hat sich auf Spielsachen aus Holz, Zinn und Stoff spezialisiert. Seine Ehepartnerin erfasst die Wünsche der Kundschaft und betreut die Nähstube. Nia und Teleri gehören zu ihrem Haushalt.'
    ],
    historyTitle: 'Eine Werkstatt für Spielsachen',
    history: ['Elidyr führt seinen Laden als eigenen Betrieb der Llethwyn. Er prüft die Serien vor der Ausgabe und nimmt sich für schwierige Ausbesserungen persönlich Zeit.'],
    traits: [
      ['diligent', 'Sorgfältig', 'Prüft Farbe, Nähte und fehlende Teile vor jeder Übergabe.'],
      ['patient', 'Geduldig', 'Lässt Kinder die Farben selbst aussuchen, wenn das Stück für sie bestimmt ist.'],
      ['honest', 'Geradeheraus', 'Sagt früh, ob er ein altes Spielzeug wieder verwendbar machen kann.']
    ],
    works: ['Holzfiguren und Spiele für das laufende Sortiment.', 'Aufträge für Puppen und individuell bemalte Sets.', 'Abnahme und Reparaturplanung für alle Werkstoffe.']
  },
  connections: [
    { person: 'anarawd-llethwyn', detail: 'Elidyrs Bruder · führt Zu den Drei Saiten' },
    { person: 'seren-llethwyn', detail: 'Elidyrs Schwester · Künstlerzweig der Llethwyn' }
  ],
  hierarchy: [
    ['leitung', 'Führung', [
      ['Inhaberschaft', [['inhaber', 'Inhaber', 'Elidyr entscheidet über Sortiment, größere Aufträge und Freigabe zur Ausgabe.', 'elidyr-llethwyn']]]
    ]],
    ['auftragsbuch', 'Auftragsbuch', [
      ['Annahme und Kasse', [['buch-und-kasse', 'Auftragsbuch und Kasse', 'Erfasst Wünsche und Abholtermine und führt die Kasse.', 'partner-elidyr-llethwyn']]],
      ['Schreiben und Abholbelege', [['schreibplatz', 'Schreib- und Abholplatz', 'Bereitet Namenszettel und Abholbelege vor.']]]
    ]],
    ['werkstatt', 'Werkstatt', [
      ['Arbeitsbereiche', [
        ['holz-und-farbe', 'Holz und Bemalung', 'Elidyr gibt Schnitzwaren und bemalte Serien frei.', 'elidyr-llethwyn'],
        ['zinnfiguren', 'Zinnfiguren', 'Verantwortet die Zusammenstellung der Zinnserien und die Nacharbeit einzelner Figuren.'],
        ['textilien', 'Textilien', 'Leitet Stoffarbeiten und nimmt Puppenkleider vor der Ausgabe ab.', 'partner-elidyr-llethwyn']
      ]],
      ['Hilfsplätze', [
        ['schnitzhilfe-a', 'Schnitzhilfe', 'Unterstützt Elidyr bei schlichten Holzfiguren und Kreiseln.'],
        ['schnitzhilfe-b', 'Schnitzhilfe', 'Bereitet hölzerne Teile zur Kontrolle und Bemalung vor.'],
        ['malhilfe-a', 'Malhilfe', 'Malt einfache Farbflächen nach dem Muster des Satzes.'],
        ['malhilfe-b', 'Malhilfe', 'Vergleicht fertige Farbvarianten und bessert Stellen nach.'],
        ['zinnhilfe', 'Zinnhilfe', 'Sortiert Figuren und prüft die Stückzahl eines Satzes.'],
        ['naehhilfe', 'Nähhilfe', 'Hilft beim Zuschnitt und bei einfachen Stoffarbeiten.']
      ]]
    ]],
    ['verkauf', 'Verkauf', [
      ['Theke', [
        ['beratung', 'Beratung und Ausgabe', 'Zeigt Beispiele und händigt fertige Bestellungen aus.', 'partner-elidyr-llethwyn'],
        ['zweite-theke', 'Zweite Beratung', 'Hilft in Stoßzeiten an der Theke.']
      ]]
    ]],
    ['lager', 'Lager', [
      ['Sortiment und Material', [
        ['verpackung', 'Verpackung', 'Hält fertige Sets zur Ausgabe zusammen.'],
        ['vorrat', 'Vorrat', 'Zählt Spiele, Figuren, Stoffe und Materialien.']
      ]]
    ]]
  ],
  services: {
    title: 'Anfertigungen und Ausbesserungen',
    intro: 'Wünsche zu Stoff, Farbe oder Zusammenstellung werden im Laden aufgenommen. Elidyr entscheidet nach dem Gespräch oder nach Sichtung, welche Arbeit er übernehmen kann.',
    intakeLabel: 'Zum Verkaufstisch',
    process: 'Die Theke notiert Umfang und Wünsche, legt eine Vorlage oder das mitgebrachte Stück zum Auftrag und vereinbart mit der Werkstatt Preis und Abholtermin.',
    conditions: 'Maßstücke, besondere Stoffe und ältere Spielzeuge erhalten einen eigenen Kostenvoranschlag. Bei fehlenden Figuren helfen ein Muster oder die übrigen Teile des Satzes.',
    cards: [
      ['wunschpuppe', 'Wunschpuppe', 'Eine Stoffpuppe mit ausgesuchtem Kleid und nach Vereinbarung mit einem Namenszeichen.', 'Familien und Geschenkekäufer', 'Eine Puppe mit vereinbarter Ausstattung.', 'Stoff, Ausführung und Termin am Tresen.', './assets/pendrwn-general-store/goods/nadel-faden.png'],
      ['figurenset', 'Bemaltes Figurenset nach Auftrag', 'Elidyr stimmt Farben und Zusammenstellung anhand eines Musters ab und gibt den vollständigen Satz zur Abholung frei.', 'Familien und Spielrunden', 'Ein Satz aus Holz oder Zinn.', 'Preis nach Figurenanzahl und Aufwand.', './assets/pendrwn-general-store/goods/holzfigur.png'],
      ['reparatur', 'Reparatur oder fehlende Spielfigur', 'Aufgegangene Nähte, gelöste Holzteile und fehlende Spielfiguren werden nach Sichtung passend ausgebessert oder ergänzt.', 'Besitzer vorhandener Spielzeuge und Spiele', 'Ein Spielzeug oder ein fehlendes Teil.', 'Vorlage oder Gegenstück mitbringen.', './assets/pendrwn-general-store/goods/holznadel.png']
    ]
  },
  scenes: [
    ['laden', 'Verkaufsraum', 'Stofftiere sitzen auf der niedrigen Bank. Auf dem Tresen steht ein kleiner Gwynthorer Wachttrupp aus Zinn. Elidyr legt eine Holzfigur daneben und fragt den nächsten Besucher nach dem Anlass. Die Theke nimmt Bestellungen und Reparaturen an.', 'Eine Geschenksuche, ein Einkauf oder ein neuer Auftrag beginnt hier.', ['elidyr-llethwyn', 'partner-elidyr-llethwyn']],
    ['bemaltisch', 'Schnitz- und Bemaltisch', 'Neben zwei Pinselbechern steht ein trockenes Tierpaar aus Holz. Elidyr gleicht die Farben mit einer Probefigur ab. Eine Kundin soll ihren bemalten Satz heute abholen.', 'Zeigt einen Abholzettel oder bringt einen Farbwunsch mit.', ['elidyr-llethwyn']],
    ['zinnwerkstatt', 'Zinnwerkstatt', 'Drei cenyrische Zinnfiguren stehen auf dem Arbeitstisch. Das Fensterlicht fällt auf ihre bemalten Schilde und die kleinen Standfüße. In den Schachteln dahinter liegen die übrigen Figuren und ein verpackter Ritter zu Pferd. Elidyr hebt eine Miniatur ans Fenster und prüft ihren Sockel.', 'Ein Satz wird gesichtet oder eine einzelne Figur gesucht.', ['elidyr-llethwyn']],
    ['naehstube', 'Nähstube', 'Ein Stoffhase wartet neben zwei sorgfältig gefalteten Puppenkleidern. Hinter der Bank liegen Muster in kleinen Körben aus. Elidyrs Ehepartnerin zieht ein Tuch zur Ansicht hervor.', 'Für ein Puppenkleid oder ein Stofftier lässt sich hier ein Stoff aussuchen.', ['partner-elidyr-llethwyn']],
    ['warenkammer', 'Warenkammer', 'In niedrigen Regalen stehen Schachteln mit Würfeln, Spielsteinen und Figuren. Auf der Verpackungsbank liegt ein geöffnetes Mühlespiel. Vor der Abgabe wird der Inhalt durchgezählt.', 'Die Vollständigkeit eines Satzes oder ein Ersatzteil lässt sich hier klären.', ['elidyr-llethwyn', 'partner-elidyr-llethwyn']]
  ],
  catalogs: [{
    key: 'sortiment',
    title: 'Spielzeug und Spiele',
    categories: [['stoff', 'Stofftiere und Puppen'], ['holz', 'Schnitzwaren'], ['zinn', 'Zinnfiguren'], ['spiele', 'Spiele']],
    noteTitle: 'Am Tresen direkt zum Spiel',
    noteText: 'Stofftiere, Figuren und Spiele werden einzeln oder als gekennzeichnete Sätze ausgegeben. Einfache Waren folgen den vorhandenen Handelseinheiten.',
    items: [
      ['stoffhase', 'Stoffhase', 'stoff', 13, '1 Stofftier', 'Ein weicher Hase mit langen Stoffohren und kleinen gestickten Augen.'],
      ['stoffbaer', 'Stoffbär', 'stoff', 15, '1 Stofftier', 'Ein gedrungener Stoffbär mit rundem Bauch und dunkel vernähten Pfoten.'],
      ['stoffpuppe', 'Stoffpuppe mit Kleid', 'stoff', 18, '1 Puppe mit Kleid', 'Eine genähte Puppe mit abnehmbarem Stoffkleid und eingefasstem Saum.'],
      ['tuchpuppe', 'Einfache Tuchpuppe', 'stoff', 7, '1 Puppe', 'Eine kleine Puppe aus gebundenem Leinen für eine Reise oder einen Nachmittag im Hof.'],
      ['holzfigur', 'Holzfigur (klein)', 'holz', null, '', 'Eine kleine geschnitzte Figur aus dem allgemeinen Handelssortiment.', 'standard:gemischtwarenhandler:holzfigur'],
      ['holzpferd', 'Holzpferd', 'holz', 11, '1 Figur', 'Ein geschnitztes Pferd mit breitem Stand und schlicht gemalter Decke.'],
      ['tierpaar', 'Bemaltes Tierpaar', 'holz', 16, '1 Satz mit 2 Figuren', 'Zwei handbemalte kleine Holztiere für freies Spiel oder als Geschenk.'],
      ['kreisel', 'Kreisel', 'holz', 6, '1 Stück', 'Ein schlichter Holzkreisel mit zwei farbigen Ringen auf der Oberseite.'],
      ['holzbaukloetze', 'Holzbauklötze', 'holz', 21, '1 Satz mit 12 Klötzen', 'Zwölf einfache Klötze in verschiedenen Formen im Leinenbeutel.'],
      ['zinnsoldat', 'Cenyrischer Zinnsoldat', 'zinn', 8, '1 Figur', 'Ein winziger Gwynthorer Stadtwächter mit Eisenhut, angedeutetem Kettenhemd und kleinem Wappenschild auf seinem eigenen Standfuß.'],
      ['wachttrupp', 'Cenyrischer Wachttrupp aus Zinn', 'zinn', 32, '1 Satz mit 5 Figuren', 'Fünf Spielfiguren in einer schlichten Schachtel. Zwei Stadtwächter mit Eisenhüten, zwei Waffenknechte in Kettenhemden und ein Ritter zu Fuß mit Wappenschild bilden den Trupp.'],
      ['zinnreiter', 'Cenyrischer Zinnritter zu Pferd', 'zinn', 14, '1 Figur', 'Ein kleiner cenyrischer Ritter auf seinem Pferd, mit Helm, Schild und gemalter Schabracke auf einer breiten Grundplatte.'],
      ['holzspielwuerfel', 'Holzspielwürfel', 'spiele', null, '', 'Handgeschnitzte Würfel aus dem allgemeinen Handelssortiment.', 'standard:gemischtwarenhandler:holzspielwuerfel'],
      ['muehlespiel', 'Mühlespiel', 'spiele', 25, '1 Brett mit 18 Spielsteinen', 'Ein Holzbrett mit eingeritztem Spielfeld und je neun hellen und dunklen Steinen.'],
      ['spielsteine', 'Beutel Spielsteine', 'spiele', 9, '1 Beutel mit 18 Steinen', 'Schlichte flache Spielsteine in zwei Farben zum Ergänzen vorhandener Spiele.']
    ]
  }]
};
