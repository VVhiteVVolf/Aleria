export const leereFlasche = {
  id: 'leere-flasche', title: 'Die Leere Flasche', type: 'Schiff', category: 'Schwere Kriegskogge',
  coverPosition: 'center 62%',
  stamp: 'Haus Arth · Heimathafen Talgarth',
  symbol: '/Stammbäume/assets/images/houses/Klaueninsel/haus-arth.png',
  description: 'Lady Lynne Arths schwere Kriegskogge aus Talgarth.',
  captain: ['Kapitänin', 'Lady Lynne Arth'],
  intro: 'Über den hellen Segeln der <strong>Leeren Flasche</strong> flattert ein grüner Wimpel. Die Kogge lief in der Werft der Familie Bowen vom Stapel. Von Talgarth aus begleitet Lynne Gesandte durch die Klaueninseln und jagt die Plünderer, die sich zwischen den Felsen verstecken. Zur Taufe hatte ihr Zwillingsbruder Rhydian bereits den ganzen Whisky ausgetrunken. Als Lynne die Flasche über der Reling umdrehte, hörte der halbe Hafen, wie das Schiff fortan heißen sollte.',
  berths: 'Cerys und Telyn wechseln sich mit der Wache ab. Wer von Deck herunterkommt, lässt die nassen Sachen am Niedergang. Beim Essen bleibt der Weg zur Heilkammer frei, selbst wenn Nuppi ihn für einen guten Schlafplatz hält. Sir Schmusefuß findet auch bei voller Besetzung noch einen weichen Platz.',
  quarters: [
    { room: 'kajuete', fixed: 1, residents: ['Lady Lynne Arth'],
      note: 'Die Tür lässt sich von innen verriegeln. Für eine vertrauliche Unterredung mit Gästen genügt der Platz am Fenster.' },
    { room: 'maate', fixed: 2, residents: ['Cerys Blodyn', 'Telyn Diafol'],
      note: 'Die beiden Maate teilen sich die Kammer neben Lynne. Die untere Koje liegt gleich am Aufgang.' },
    { room: 'kammer', fixed: 8, residents: ['Sigrid Hirschhorn', 'Arianrhod Cwingod', 'Eira Beryn', 'Una Dyfrgi', 'Mabli Morgwynt', 'Nest Mathgraig'],
      note: 'Die Wache und die beiden Knappinnen sind von hier aus mit wenigen Schritten bei den Waffen. Zwei Kojen bleiben für weitere Wachleute.' },
    { room: 'logis', fixed: 39, extra: 10, residents: ['Bethan Prys', 'Jenya Eirth', 'Angharad Morglan', 'Ffion Bowen',
      'Nerys Bevan', 'Lowri Arian', 'Awen Dyger', 'Meleri Penry', 'Tesni Parry'],
      note: 'Im Logis teilen sich Cenyri und Vennyri die Backen. Bei voller Fahrt hängen nach dem Abräumen zehn weitere Hängematten über den Tischen.' }
  ],
  decks: [
    {
      id: 'oberdeck', title: 'Oberdeck', subtitle: 'Die Klippen von Talgarth',
      route: 'An der Pforte zur Jolle hört man die Rufe aus dem Krähennest. Am Großmast öffnen sich die Luken zu Logis und Stauraum.',
      scenes: [{
        id: 'oberdeck', title: 'Zwischen den Felsnadeln', imageLabel: 'An der Reling',
        views: [{ id: 'ausguck', label: 'Krähennest' }, { id: 'fallreep', label: 'Fallreep' }],
        cast: ['Lady Lynne Arth', 'Cerys Blodyn', 'Telyn Diafol', 'Nest Mathgraig', 'Mabli Morgwynt', 'Jenya Eirth', 'Sigrid Hirschhorn', 'Una Dyfrgi'],
        intro: [
          'Der Wind drückt das weiße Segel so weit nach Lee, dass am Steuerstand die letzte Felsnadel dahinter verschwindet. Zwischen zwei Wellen ist vom Krähennest aus eine zweite Brandungslinie zu erkennen.',
          'Mabli hält die Jolle am Fallreep. Vom Bug bis zur Pinne wartet die Wache auf die nächste Peilung. In dem Augenblick, in dem das Tuch wieder straff steht, hört man über das Wasser einen Pfiff.'
        ],
        hint: 'Wem gilt der Pfiff, und wer kann von oben die Durchfahrt sehen?'
      }]
    },
    {
      id: 'kajueten', title: 'Kajüten und Kartenstube', subtitle: 'Lynne, ihre Maate und die Gesandten',
      route: 'Unter dem Achterkastell liegen drei Türen nebeneinander. In der Kartenstube kann eine Gesandtschaft ungestört warten.',
      scenes: [
        {
          id: 'kajuete', title: 'Lynnes Kajüte', imagePosition: 'center 39%', cast: ['Lady Lynne Arth', 'Meleri Penry', 'Cerys Blodyn', 'Eira Beryn'],
          intro: ['Die Sonne fällt durch grünes Glas auf Lynnes Schreibbrett. Wenn jemand fragt, was bei der Taufe aus dem Whisky geworden ist, zeigt Meleri wortlos auf die leere Flasche.',
            'Auf der letzten Seite des Buchs ist noch Platz für eine Zeile. Draußen klopft jemand zweimal, wartet und klopft ein drittes Mal.'],
          hint: 'Wer wartet vor der Tür, und darf Meleri beim Gespräch bleiben?'
        },
        {
          id: 'maate', title: 'Kammer der Maate', cast: ['Cerys Blodyn', 'Telyn Diafol', 'Mabli Morgwynt'],
          intro: ['Zwischen zwei übereinanderliegenden Kojen und der verriegelten Tür bleibt gerade genug Platz für den Wachwechsel. Der grüne Gurt am Pfosten schwingt mit jeder Welle gegen die Wand.',
            'Cerys und Telyn können die meisten Leute am Schritt über ihren Köpfen erkennen. Heute bleibt ein Paar Stiefel genau über der Kammer stehen.'],
          hint: 'Wessen Schritte fehlen bei der Ablösung?'
        },
        {
          id: 'kartenstube', title: 'Kartenstube und Gesandtenzimmer', cast: ['Jenya Eirth', 'Meleri Penry', 'Lowri Arian', 'Lady Lynne Arth'],
          intro: ['Ein Glasgewicht hält die Seekarte flach. Je nachdem, wie Jenya es dreht, verschiebt sich der grüne Lichtfleck von einer Bucht in die nächste.',
            'Auf der Karte liegt ein versiegelter Brief. Die Bucht unter dem Siegel ist der einzige Ort auf der ganzen Insel, an dem die Kogge bei ablaufendem Wasser nicht wenden kann.'],
          hint: 'Wer hat die Bucht als Treffpunkt vorgeschlagen?'
        }
      ]
    },
    {
      id: 'zwischendeck', title: 'Zwischendeck', subtitle: 'Backen, Wachkammer, Herd und Heilkammer',
      route: 'Vom Logis gehen Türen zur Wache, zur Kombüse und zu Nerys’ Heilkammer ab. Die vordere Treppe mündet unter der Back.',
      scenes: [
        {
          id: 'logis', title: 'Mannschaftslogis', imagePosition: 'center 61%', cast: ['Awen Dyger', 'Bethan Prys', 'Ffion Bowen', 'Tesni Parry', 'Meleri Penry'],
          intro: ['Die Bänke sind blank gescheuert. Unter dem Lukengitter wandert ein Muster aus hellem Licht über die Back, im gleichen Takt klopft draußen eine lose Leine gegen den Mast.',
            'Awen hat für den Refrain ihres Lieds genau eine Pause gelassen. Wer seine Tasse zu spät auf den Tisch setzt, darf die nächste Strophe dichten.'],
          hint: 'Welche Geschichte aus Talgarth fehlt dem Lied noch?'
        },
        {
          id: 'kammer', title: 'Wachkammer', imagePosition: 'center 68%', cast: ['Sigrid Hirschhorn', 'Arianrhod Cwingod', 'Eira Beryn', 'Una Dyfrgi', 'Mabli Morgwynt'],
          intro: ['Unter der Back sitzen die Waffengurte auf Haken über den Kojen. Eine Schnalle schlägt im Seegang so laut ans Brett, dass man auch hinter der geschlossenen Tür kein Auge zubekommt.',
            'Am Fuß der Treppe liegen zwei fast gleiche Gürtel. Nur einer davon hat innen eine frische Kerbe.'],
          hint: 'Welche der beiden Knappinnen erkennt die Kerbe?'
        },
        {
          id: 'kombuese', title: 'Kombüse', imagePosition: 'center 68%', cast: ['Tesni Parry', 'Angharad Morglan', 'Bethan Prys'],
          intro: ['Sobald Tesni die Tür öffnet, zieht der Duft von Brot durchs Logis. Auf dem Brett liegt schon ein dicker Kanten für die Steuerfrau.',
            'Die Schale daneben rutscht bei jeder Welle ein Stück näher zum Rand. Von der Vorratsluke darunter klopft jemand mit dem Stiel eines Löffels.'],
          hint: 'Wer bekommt die erste warme Schale der neuen Wache?'
        },
        {
          id: 'heilkammer', title: 'Nerys’ Heilkammer', imagePosition: 'center 61%', cast: ['Nerys Bevan', 'Bethan Prys', 'Jenya Eirth'],
          intro: ['Nerys kann die Tür schließen und die Liege von beiden Seiten erreichen. Im Fenster trocknet ein Zweig Schafgarbe, darunter stehen Fläschchen mit unterschiedlich geknoteten Schnüren.',
            'Eines davon riecht verdächtig nach Talgarther Whisky. Bethan kennt den Geruch aus der Taverne ihrer Familie.'],
          hint: 'Welche Medizin hat Nerys für diesen Besuch vorgesehen?'
        }
      ]
    },
    {
      id: 'unterraum', title: 'Unterraum', subtitle: 'Angharads Vorräte und die Lenzpumpe',
      route: 'Unter der großen Luke liegen die Vorräte und Ffions Werkzeug. Eine kurze Leiter führt tiefer zum Pumpenstock.',
      scenes: [
        {
          id: 'proviant', title: 'Vorräte und Werkbank', imagePosition: 'center 64%', cast: ['Angharad Morglan', 'Ffion Bowen', 'Lowri Arian', 'Tesni Parry'],
          intro: ['Am Rand des Lichtschachts stehen die Säcke auf trockenen Holzrosten. Gegenüber hat Ffion das Brett für die nächste Reparatur zwischen zwei Böcke geklemmt.',
            'Eine feine Spur Hafer führt bis unter die Werkbank. Beim letzten Sack hält die Naht noch, doch die Schnur ist sauber durchtrennt.'],
          hint: 'Wer war zuletzt mit einem Messer an den Säcken?'
        },
        {
          id: 'bilge', title: 'Bilge und Lenzpumpe', imagePosition: 'center 65%', cast: ['Ffion Bowen', 'Mabli Morgwynt', 'Una Dyfrgi'],
          intro: ['Die Leiter endet zwischen den Ballaststeinen. Wer am Pumpenstock kniet, hört das Wasser am Kiel rauschen und spürt das Stampfen der Kogge in den Handflächen.',
            'Ffion kennt die Spanten aus der Werft ihrer Familie. Dicht neben dem Pumpenfuß glänzt eine frische Spur auf dem Holz.'],
          hint: 'Wohin führt die Spur, wenn die Kogge sich nach Backbord neigt?'
        }
      ]
    }
  ]
};
