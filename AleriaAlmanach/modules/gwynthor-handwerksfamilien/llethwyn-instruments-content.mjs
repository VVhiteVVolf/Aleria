export const LLETHWYN_INSTRUMENTS = {
  id: 'llethwyn-drei-saiten',
  assetRoot: 'llethwyn-instruments',
  title: 'Zu den Drei Saiten',
  type: 'Instrumentenmacherei',
  subtitle: 'Instrumente, Klangproben und Reparaturen · Haus Llethwyn',
  owner: 'anarawd-llethwyn',
  ownerPortrait: 'anarawd',
  intakeScene: 'verkaufsraum',
  craft: 'Streich-, Zupf-, Blas- und Schlaginstrumente',
  overview: [
    'Ein Lautenschild hängt über der schmalen Front. Drinnen stehen Flöten, Geigen und Lauten bereit. Wer ein Instrument zur Reparatur bringt oder ein neues Stück anspielen will, wendet sich an Anarawd Llethwyn oder seine Tochter Lleucu.',
    'Die Werkstatt liegt hinter dem Laden. In der ruhigen Anspielstube prüft Lleucu die fertigen Stücke. Die Llethwyn halten Kontakt zur Instrumentenwerkstatt der Sgrechiwr in Lynthor. Gerallt Sgrechiwr nimmt dort Anfragen zu Lieferungen und Arbeiten entgegen, die sich zwischen beiden Werkstätten abstimmen lassen.'
  ],
  guild: {
    title: 'Der Klang muss sich im Raum bewähren',
    description: [
      'Anarawd führt den Betrieb und stimmt anspruchsvolle Bestellungen ab. Lleucu leitet Werkstatt und Auftragsabnahme. Die gewöhnlichen Instrumente stehen im Laden bereit, vier ausgesuchte Schaustücke erhalten eigene Warenkarten.',
      'Seren und Tegwen gehören zum Künstlerzweig der Llethwyn. Bei einer Probe in der Anspielstube treffen Werkstatt und Bühnenpraxis zusammen. Für mögliche Gwynthorer Gastspiele ist das Haus mit dem örtlichen Theater in Kontakt.'
    ],
    traits: [
      ['rosette', 'Sorgfältige Auswahl', 'Jedes Instrument erhält eine Prüfung der Einfassung und des Oberflächenzustands vor der Übergabe.', '../IconOrdner/Big Traits/Trait_diligent.png'],
      ['klang', 'Gehör für den Klang', 'Lleucu spielt neue und reparierte Stücke in der ruhigen Stube an.', '../IconOrdner/Etablissemant Icons/LauteIcon.png'],
      ['uebergabe', 'Verlässliche Übergabe', 'Im Auftrag stehen Stück, Zubehör, Preis und Abholzeit nebeneinander.', '../IconOrdner/Big Traits/Trait_honest.png']
    ],
    historyTitle: 'Werkbänke in Gwynthor, Kontakte nach Lynthor',
    history: ['Anarawds Hauptlinie führt die Instrumentenmacherei in Gwynthor. Die Sgrechiwr besitzen eine eigene Instrumentenwerkstatt in Lynthor. Die Verbindung beider Häuser erleichtert die Abstimmung von Lieferungen und Sonderaufträgen.'],
    works: ['Neue Instrumente und ausgewählte Schaustücke.', 'Klangproben, Stimmung und Ausbesserung vorhandener Instrumente.', 'Anfertigungen und Übergaben für Spielleute, Haushalte und Bühnen.']
  },
  biography: {
    description: [
      'Anarawd Llethwyn nimmt sich bei einem Auftrag zuerst Zeit für den Klang, den jemand sucht. Ein Instrument für eine laute Stube und eines für einen kleinen Kreis beurteilt er nach verschiedenen Maßstäben. Vor einer größeren Arbeit schreibt er auf, was tatsächlich vereinbart wurde.',
      'Er ist der ältere Bruder von Seren und Elidyr. Lleucu leitet die tägliche Werkstattarbeit, während Anarawd im Kontor auch die Verbindung nach Lynthor hält. Gerallt Sgrechiwr ist sein Ansprechpartner, wenn eine Lieferung oder ein Auftrag zwischen den beiden Werkstätten abgestimmt werden soll.'
    ],
    historyTitle: 'Anarawds Hauptlinie',
    history: ['Unter den drei fortgeführten Linien der Llethwyn führt Anarawds Haushalt die Instrumentenmacherei. Seine Tochter Lleucu verantwortet die Abnahme der Stücke, Ioan hat einen Lehrplatz.'],
    traits: [
      ['patient', 'Geduldig', 'Lässt die Kundschaft Instrumente in Ruhe gegeneinander hören.'],
      ['diligent', 'Sorgfältig', 'Vergleicht bei einer Abholung Stück, Auftrag und Zubehör.'],
      ['honest', 'Verbindlich', 'Hält Sonderwünsche und Folgekosten im Auftragsbuch fest.']
    ],
    works: ['Sonderaufträge abstimmen und fertige Schaustücke auswählen.', 'Mit Lleucu über Ankäufe und Ausbesserungen entscheiden.', 'Lieferungen und Anfragen mit Gerallt Sgrechiwr in Lynthor koordinieren.']
  },
  connections: [
    { person: 'lleucu-llethwyn', detail: 'Anarawds Tochter · Werkstattleitung und Abnahme' },
    { person: 'seren-llethwyn', detail: 'Anarawds Schwester · Probe und Bühnenarbeit' },
    { person: 'tegwen-llethwyn', detail: 'Serens Tochter · Stimme und Probe beim Künstlerzweig' },
    { name: 'Gerallt Sgrechiwr', detail: 'Ansprechpartner der Lynthorer Werkstatt', house: 'sgrechiwr' },
    { name: 'Elenid Awenfryn', detail: 'Intendanz des Gwynthorer Theaters · Kontakt für mögliche Gastspiele' }
  ],
  hierarchy: [
    ['leitung', 'Führung', [
      ['Inhaberschaft und Werkstattleitung', [
        ['inhaber', 'Inhaber', 'Anarawd führt den Betrieb und zeichnet größere Aufträge ab.', 'anarawd-llethwyn']
      ]],
      ['Werkstattleitung und Abnahme', [
        ['werkstattleitung', 'Werkstattleitung', 'Lleucu teilt Arbeiten ein, leitet Klangproben und gibt Stücke zur Abholung frei.', 'lleucu-llethwyn']
      ]]
    ]],
    ['bestellbuch', 'Bestellbuch', [
      ['Aufträge und Lynthor', [
        ['bestellbuch', 'Bestellbuch', 'Madryn hält Preis, Zubehör und Abholtermin fest und legt Anarawd die Lynthorer Bestellungen vor.', 'madryn-llethwyn']
      ]]
    ]],
    ['werkstatt', 'Werkstatt', [
      ['Fachbereiche', [
        ['saiteninstrumente', 'Saiteninstrumente', 'Betreut Streich- und Zupfinstrumente nach den Vorgaben der Werkstattleitung.'],
        ['blasinstrumente', 'Blasinstrumente', 'Prüft Flöten und bereitet sie zur Klangprobe vor.'],
        ['schlaginstrumente', 'Schlaginstrumente', 'Betreut Hand- und Rahmentrommeln, hält Bauteile und Aufträge zusammen.']
      ]],
      ['Lehrplätze', [
        ['lehrling-ioan', 'Lehrling', 'Ioan arbeitet unter Lleucus Anleitung.', 'ioan-llethwyn'],
        ['lehrling-a', 'Lehrling', 'Hilft im Arbeitsbereich der Saiteninstrumente.'],
        ['lehrling-b', 'Lehrling', 'Hilft in den Arbeitsbereichen für Flöten und Trommeln.']
      ]]
    ]],
    ['laden', 'Laden und Anspielstube', [
      ['Beratung und Ausgabe', [
        ['ladenberatung', 'Ladenberatung', 'Erklärt Sortiment und Verkaufseinheiten und verweist zur Probe.'],
        ['ausgabe', 'Ausgabe', 'Hält die Abholung am Tresen im Buch fest.'],
        ['anspielung', 'Klangprobe', 'Lleucu probiert Instrumente mit der Kundschaft aus.', 'lleucu-llethwyn']
      ]]
    ]],
    ['lager', 'Lager und Übergabe', [
      ['Vorrat und Abholung', [
        ['material', 'Vorratsplatz', 'Führt Buch über Instrumente, Saiten, Futterale und Etuis.'],
        ['abholung', 'Abholplatz', 'Ordnet fertige Instrumente und Zubehör den Übergabezetteln zu.']
      ]]
    ]]
  ],
  services: {
    title: 'Klang, Arbeit und Übergabe',
    intro: 'Die Theke nimmt Instrumente und Wünsche auf. Klangproben finden in der Anspielstube statt. Lleucu und Anarawd entscheiden nach einer Sichtung, welche Arbeiten sich in der eigenen Werkstatt erledigen lassen.',
    intakeLabel: 'Zur Auftragsannahme',
    process: 'Die Theke erfasst das Anliegen und vereinbart mit der Werkstatt einen Termin. Preis, Zubehör und Übergabe werden vor Auftragsbeginn besprochen.',
    conditions: 'Maßstücke, aufwendige Reparaturen und Bühnenaufträge erhalten ein eigenes Angebot. Für die spätere Abholung ist der Auftragszettel mitzubringen.',
    cards: [
      ['klangprobe', 'Stimmen und Klangprobe', 'Lleucu prüft den Klang und spielt das Stück in der ruhigen Anspielstube an.', 'Spielleute und Instrumentenbesitzer', 'Ein Instrument mit kurzer Übergabeprobe.', 'Termin am Tresen vereinbaren.', '../IconOrdner/Etablissemant Icons/LauteIcon.png'],
      ['reparatur', 'Reparatur und Ausbesserung', 'Die Werkstatt prüft ein mitgebrachtes Instrument und nennt danach Umfang und Kosten.', 'Besitzer beschädigter Instrumente', 'Ein Instrument zur Sichtung.', 'Befund vor Preis und Termin.', './assets/pendrwn-general-store/goods/holznadel.png'],
      ['massanfertigung', 'Maßanfertigung', 'Anarawd bespricht Instrument, Ausstattung und Ausführung. Lleucu übernimmt die Abnahme.', 'Musiker, Haushalte und Bühnen', 'Ein Stück nach vereinbarter Ausführung.', 'Auftrag und Abholtermin werden im Kontor festgehalten.', '../IconOrdner/Big Traits/Trait_diligent.png'],
      ['buehnenuebergabe', 'Übergabe für einen Bühnenauftrag', 'Instrument, Futteral und vereinbartes Zubehör werden gemeinsam kontrolliert und zur Abholung bereitgelegt.', 'Bühnen und Spielgruppen', 'Ein vereinbarter Auftrag mit Zubehör.', 'Stückliste und Übergabezeit am Tresen abstimmen.', './assets/pendrwn-general-store/goods/schriftroehre.png']
    ]
  },
  scenes: [
    ['verkaufsraum', 'Verkaufsraum', 'Neben zwei hölzernen Flöten liegt ein neues Saitenbündel auf dem Tresen. Anarawd räumt eine freie Stelle beiseite, noch bevor der Besucher das beschädigte Instrument aus der Hülle nimmt. Hier werden Käufe, Klangproben und Reparaturen aufgenommen.', 'Ein Instrument ansehen, eine Reparatur anfragen oder einen Termin vereinbaren.', ['anarawd-llethwyn', 'lleucu-llethwyn']],
    ['werkstatt', 'Werkstatt', 'Lleucu prüft ein fertiges Instrument im Seitenlicht. Ioan legt sein Werkzeug weg, als ein Besucher in der Tür erscheint. Zwei Aufträge sind zur Abnahme bereit und einer wartet noch auf das Zubehör.', 'Eine Reparatur besprechen oder ein fertiges Instrument mit Lleucu prüfen.', ['lleucu-llethwyn', 'ioan-llethwyn']],
    ['kontor', 'Kontor', 'Auf Anarawds Tisch liegen ein Saitenmuster, ein offener Brief aus Lynthor und eine kurze Liste bestellter Stücke. Madryn setzt neben einen Auftrag das Zeichen für die nächste Lieferung.', 'Über eine Lieferung, ein Angebot oder einen Übergabetermin sprechen.', ['anarawd-llethwyn', 'madryn-llethwyn']],
    ['anspielstube', 'Anspielstube', 'Zwei Bänke und ein einfacher Notenständer lassen in der Stube Platz für eine kleine Probe. Seren stimmt sich mit Tegwen über den Einsatz ab. Lleucu bringt ein Instrument vorbei, dessen Klang sie in dem ruhigen Raum hören möchte.', 'Eine Klangprobe miterleben oder mit Seren über einen Bühnenauftritt sprechen.', ['lleucu-llethwyn', 'seren-llethwyn', 'tegwen-llethwyn']],
    ['abhollager', 'Abhollager', 'Mehrere Futterale stehen einzeln an der Wand. Lleucu vergleicht den Abholzettel mit dem Zubehör auf der gepolsterten Bank und öffnet das Etui für die letzte Sichtung.', 'Ein verpacktes Stück mit Auftragszettel abholen.', ['lleucu-llethwyn', 'madryn-llethwyn']]
  ],
  catalogs: [
    {
      key: 'sortiment',
      title: 'Instrumente und Zubehör',
      categories: [['streich', 'Streichinstrumente'], ['zupf', 'Zupfinstrumente'], ['blas', 'Blasinstrumente'], ['schlag', 'Schlaginstrumente'], ['zubehoer', 'Zubehör']],
      noteTitle: 'Vor der Ausgabe anspielen',
      noteText: 'Die Werkstatt bietet gängige Instrumente und passendes Zubehör an. Die Anspielstube ist für Klangproben eingerichtet.',
      items: [
        ['spielgeige', 'Kleine Spielgeige', 'streich', 108, '1 Instrument', 'Eine einfache Geige mit hellem Korpus für Musik in kleinen Stuben und zum Üben.'],
        ['konzertvioline', 'Konzertvioline', 'streich', 238, '1 Instrument', 'Eine sorgfältig ausgeführte Violine mit rotbrauner Oberfläche und klarer, tragender Stimme.'],
        ['reibelaute', 'Reibelaute', 'streich', 152, '1 Instrument', 'Eine schmale Reibelaute mit dunklem Hals und einem vollen, leicht rauen Klang.'],
        ['reiselaute', 'Reiselaute', 'zupf', 124, '1 Instrument', 'Eine kleinere Laute für unterwegs mit schlichtem Hals und rundem Klang für leise Gesänge.'],
        ['schwanenhalslaute', 'Schwanenhalslaute', 'zupf', 206, '1 Instrument', 'Eine größere Laute mit gebogenem Halsabschluss und reicheren tiefen Tönen.'],
        ['handharfe', 'Handharfe', 'zupf', 216, '1 Instrument', 'Eine tragbare Harfe mit hellem Rahmen und deutlichen oberen Tönen.'],
        ['holzfloete', 'Holzflöte', 'blas', 28, '1 Instrument', 'Eine glatte, schlichte Holzflöte mit weichem Ton für kleine Räume.'],
        ['doppelfloete', 'Doppelflöte', 'blas', 64, '1 Instrument', 'Zwei Flötenstimmen in einem Stück für ruhige Begleitungen und Spielstücke.'],
        ['handtrommel', 'Handtrommel', 'schlag', 54, '1 Instrument', 'Eine runde Handtrommel mit kräftiger Mitte für Tanz, Reise und Feste.'],
        ['rahmentrommel', 'Rahmentrommel', 'schlag', 42, '1 Instrument', 'Eine flache Trommel mit einfachem Holzreif, die sich leicht tragen lässt.'],
        ['saitensatz', 'Saitensatz', 'zubehoer', 12, '1 passender Satz', 'Ersatzsaiten. Die Werkstatt wählt den Satz passend zur Instrumentengruppe aus.'],
        ['geigenbogen', 'Geigenbogen', 'zubehoer', 31, '1 Stück', 'Ein schlichter Ersatzbogen für Geige oder Violine.'],
        ['futteral', 'Futteral', 'zubehoer', 18, '1 Stück', 'Eine weiche ausgepolsterte Hülle. Die passende Form wird vor der Ausgabe gewählt.'],
        ['etui', 'Etui', 'zubehoer', 37, '1 Stück', 'Ein festes ausgekleidetes Etui für ein kleines Instrument nebst Zubehör.']
      ]
    },
    {
      key: 'schaustuecke',
      title: 'Vier Schaustücke',
      unique: true,
      categories: [['schaustuecke', 'Schaustücke']],
      noteTitle: 'Vier einzelne Stücke',
      noteText: 'Die Werkstatt gibt jedes Stück nach einer Klangprobe und Sichtung aus. Ausführung und Klang bestimmen die Preisstufe.',
      items: [
        ['rosette-von-lynthor', 'Rosette von Lynthor', 'schaustuecke', 478, '1 Zierlaute', 'Eine Laute mit geschnittener Rosette, hellem eingelegtem Rand und warmer Stimme. Der Name erinnert an die Werkstattverbindung nach Lynthor.'],
        ['seidenabend', 'Seidenabend', 'schaustuecke', 525, '1 Konzertvioline', 'Eine rotbraune Konzertvioline mit fein eingelegter Randzeichnung und tragendem Ton.'],
        ['vier-morgen', 'Vier Morgen', 'schaustuecke', 552, '1 Handharfe', 'Eine kleine Harfe mit vier Blattmotiven am Rahmen. Die oberen Töne setzen hell und klar ein.'],
        ['wasserstimme', 'Wasserstimme', 'schaustuecke', 146, '1 Zierflöte', 'Dunkle Zierflöte mit silberfarbenen Linien und einem feinen Wellenmotiv. Ihr Ton ist weich und ruhig.']
      ]
    }
  ]
};
