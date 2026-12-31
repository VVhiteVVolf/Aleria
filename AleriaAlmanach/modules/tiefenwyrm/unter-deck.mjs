export const lowerDecks = [
  {
    id: 'zwischendeck', title: 'Zwischendeck', subtitle: 'Kojen, Kombüse und Waffenkammer',
    route: 'Die Wachen schlafen in eigenen Kammern an den Enden des Logis. Vorn unter der Back liegt die Waffenkammer. Durch die Tür der Kombüse zieht der Duft von Kohlsuppe.',
    scenes: [
      {
        id: 'logis', title: 'Mannschaftslogis und Verbandsplatz', imagePosition: 'center 55%',
        imageLabel: 'Logis', views: [{ id: 'verbandsplatz', label: 'Verbandsplatz' }],
        cast: ['Rhy Dyger', 'Cenric Scandyn', 'Murdo Marlòn', 'Angus Lònan', 'Cadell Ysgrif', 'Caradog Tonnarth',
          'Llewarch Tonnarth', 'Rhodri Aelmor', 'Talon Trydar'],
        intro: [
          'Unter dem Lukengitter stehen die langen Tische. An einem Pfosten hängt Rhys Laute. Meistens geht der erste Takt schon auf einem Zinnbecher los, und wer beim Essen kleckert, hört sich wenig später im nächsten Vers wieder.',
          'Nach der letzten Mahlzeit lassen sich die Tische hochklappen. Die Haken in den Balken tragen bei Bedarf zehn weitere Hängematten. Neben der Luke schirmen zwei Bahnen Segeltuch die Liege am Verbandsplatz ab. Dahinter hört man jedes Lied. Der Gang zur Liege bleibt auch dann frei, wenn alle Hängematten hängen.'
        ],
        hint: 'Welches Missgeschick soll Rhy heute aus seinem Lied streichen?'
      },
      {
        id: 'wachkammer', title: 'Wachkammer',
        cast: ['Cederic Chwedonol', 'Ifor Beryn', 'Sindre Brandstolz', 'Llewarch Tonnarth'],
        intro: [
          'Zwei Kojen übereinander an jeder Seite, dazwischen der Aufgang zum Heck. Zieht jemand im Halbschlaf am falschen Vorhang, hat er schnell den Fuß des Bootsmanns im Gesicht.',
          'Durch die Luke hört man die Glocke gut. Bei der Ablösung reicht ein Griff nach den Stiefeln und ein kurzer Bericht auf der Leiter. Wer von der nächsten Wache etwas unter vier Augen wissen will, wartet besser oben.'
        ],
        hint: 'Wen weckst du vor der Zeit, und wer soll davon nichts hören?'
      },
      {
        id: 'bordwache', title: 'Quartier der Bordwache', imagePosition: 'center 74%',
        cast: ['Rhodri Aelmor', 'Afan Gwyntog', 'Talon Trydar'],
        intro: [
          'Die vordersten Kojen liegen so dicht unter der Back, dass jeder Schlag der Ankerwinde durchs Kopfbrett fährt. Wämser, Gurte und Scheiden hängen an den Pfosten. Vom Fuß der Treppe aus kann Rhodri sehen, wer seine Stiefel schon anhat.',
          'Talon schläft bei der Wache. Wenn Idwal nach seinem Knappen schickt, läuft der Ruf durch die ganze Kogge, lange bevor der Bote hier unten ist.'
        ],
        hint: 'Ein Paar Stiefel steht noch unter der Koje. Wer fehlt beim Antreten?'
      },
      {
        id: 'kombuese', title: 'Kombüse', imagePosition: 'center 75%',
        cast: ['Murdo Marlòn', 'Angus Lònan', 'Rhy Dyger'],
        intro: [
          'Über der eingefassten Glut pendelt Murdos Kessel an einer kurzen Kette. Die erste Schale geht an die Wache, die letzte bleibt für den Ausguck warm. Wer sich früher anstellt, darf Kohl schneiden.',
          'Eine verbeulte Kanne hängt am Balken. Rhy braucht nur auf sie zu zeigen und von der Rosenhecke anzufangen, schon schaut jeder zur Treppe, ob der Kapitän in Hörweite ist.'
        ],
        hint: 'Angus hat nachgezählt. Für wen ist die zusätzliche Schale gedacht?'
      },
      {
        id: 'waffenkammer', title: 'Wachbank und Waffenkammer',
        cast: ['Rhodri Aelmor', 'Afan Gwyntog', 'Talon Trydar'],
        intro: [
          'Neben der Tür steht die Wachbank. Von hier sieht man die Pforte am Fallreep und hört, wer die Stufen aus dem vorderen Quartier heraufkommt. Speere sitzen in Lederschlaufen, die Schilde lassen sich mit einem Griff abheben.',
          'Rhodri Aelmor führt die Bordwache. Solange der Posten des Waffenmeisters frei ist, muss bei der Ablösung besonders genau geklärt werden, wer welche Waffe mitgenommen hat.'
        ],
        hint: 'Zu welchem Mann gehört der Helm, der nach der Ablösung noch auf der Bank liegt?'
      }
    ]
  },
  {
    id: 'unterraum', title: 'Unterraum', subtitle: 'Vorräte, Reparaturen und Bilge',
    route: 'Durch die Ladeluke geht es an die Wasserfässer. Hinter der Segellast führt eine Leiter bis hinunter zum Kiel.',
    scenes: [
      {
        id: 'proviant', title: 'Proviant und Segellast', imagePosition: 'center 56%',
        imageLabel: 'Vorräte', views: [{ id: 'segellast', label: 'Segellast' }],
        cast: ['Angus Lònan', 'Llewarch Tonnarth', 'Murdo Marlòn', 'Sindre Brandstolz', 'Talon Trydar'],
        intro: [
          'Unter der Ladeluke hängen die Taljen still, bis jemand oben am Tau zieht. Seitlich stehen die Wasserfässer zwischen Keilen. Getreidesäcke und Schiffszwieback liegen auf Rosten über den feuchten Planken.',
          'Gegenüber steht Sindres Werkbank. Unter dem Lukengitter kann er selbst feine Risse im schwarzroten Segeltuch erkennen. Heute fällt ihm von dort ein nasser Streifen auf, der sich an einem Wasserfass bis unter den untersten Reifen zieht.'
        ],
        hint: 'Ist beim Schöpfen etwas übergelaufen oder gibt eine Daube nach?'
      },
      {
        id: 'bilge', title: 'Bilge und Lenzpumpe', imagePosition: 'center 61%',
        cast: ['Sindre Brandstolz', 'Llewarch Tonnarth'],
        intro: [
          'Unter der letzten Leiter bleibt gerade genug Platz, um sich am Pumpenhebel vorbeizudrehen. Ein schmaler Steg trennt die beiden Reihen Ballaststeine. Durch die offene Bodenplanke glänzt das Wasser über dem Kiel.',
          'Hier unten hört man die See durch das Holz. Ein dumpfer Schlag kann ein Stein sein, der sich gelöst hat. Wer mit der Geschichte vom schlafenden Wyrm aufgewachsen ist, lauscht beim zweiten Mal ein wenig länger.'
        ],
        hint: 'Hältst du die Laterne tiefer oder rufst du jemanden an die Pumpe?'
      }
    ]
  }
];
