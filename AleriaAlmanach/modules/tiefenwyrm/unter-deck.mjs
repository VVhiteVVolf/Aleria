export const lowerDecks = [
  {
    id: 'zwischendeck', title: 'Zwischendeck', subtitle: 'Kojen, Kombüse und Verbandsplatz',
    route: 'An den beiden Enden des Logis schlafen die Wachen. Der Geruch aus der Kombüse zieht bis zur vordersten Koje.',
    scenes: [
      {
        id: 'logis', title: 'Mannschaftslogis und Backen',
        cast: ['Rhy Dyger', 'Cenric Scandyn', 'Murdo Marlòn', 'Angus Lònan', 'Cadell Ysgrif', 'Caradog Tonnarth'],
        intro: [
          'Unter dem Lukengitter stehen die langen Tische. An einem Pfosten hängt Rhys Laute. Meistens geht der erste Takt schon auf einem Zinnbecher los, und wer beim Essen kleckert, hört sich wenig später im nächsten Vers wieder.',
          'Nach der letzten Mahlzeit lassen sich die Tische hochklappen. Die Haken in den Balken tragen bei Bedarf zehn weitere Hängematten. Selbst dann bleibt der Gang zum Verbandsplatz frei.'
        ],
        hint: 'Welches Missgeschick soll Rhy heute aus seinem Lied streichen?'
      },
      {
        id: 'wachkammer', title: 'Wachkammer', imagePosition: 'center 32%',
        cast: ['Cederic Chwedonol', 'Ifor Beryn', 'Sindre Brandstolz', 'Llewarch Tonnarth'],
        intro: [
          'Zwei Kojen übereinander an jeder Seite, dazwischen der Aufgang zum Heck. Zieht jemand im Halbschlaf am falschen Vorhang, hat er schnell den Fuß des Bootsmanns im Gesicht.',
          'Durch die Luke hört man die Glocke gut. Bei der Ablösung reicht ein Griff nach den Stiefeln und ein kurzer Bericht auf der Leiter. Wer von der nächsten Wache etwas unter vier Augen wissen will, wartet besser oben.'
        ],
        hint: 'Wen weckst du vor der Zeit, und wer soll davon nichts hören?'
      },
      {
        id: 'bordwache', title: 'Quartier der Bordwache',
        cast: ['Rhodri Aelmor', 'Afan Gwyntog', 'Talon Trydar'],
        intro: [
          'Die vordersten Kojen liegen so dicht unter der Back, dass jeder Schlag der Ankerwinde durchs Kopfbrett fährt. Wämser, Gurte und Scheiden hängen an den Pfosten. Vom Fuß der Treppe aus kann Rhodri sehen, wer seine Stiefel schon anhat.',
          'Talon schläft bei der Wache. Wenn Idwal nach seinem Knappen schickt, läuft der Ruf durch die ganze Kogge, lange bevor der Bote hier unten ist.'
        ],
        hint: 'Ein Paar Stiefel steht noch unter der Koje. Wer fehlt beim Antreten?'
      },
      {
        id: 'kombuese', title: 'Kombüse',
        cast: ['Murdo Marlòn', 'Angus Lònan', 'Rhy Dyger'],
        intro: [
          'Über der eingefassten Glut pendelt Murdos Kessel an einer kurzen Kette. Die erste Schale geht an die Wache, die letzte bleibt für den Ausguck warm. Wer sich früher anstellt, darf Kohl schneiden.',
          'Eine verbeulte Kanne hängt am Balken. Rhy braucht nur auf sie zu zeigen und von der Rosenhecke anzufangen, schon schaut jeder zur Treppe, ob der Kapitän in Hörweite ist.'
        ],
        hint: 'Angus hat nachgezählt. Für wen ist die zusätzliche Schale gedacht?'
      },
      {
        id: 'verbandsplatz', title: 'Verbandsplatz',
        cast: ['Llewarch Tonnarth', 'Rhodri Aelmor', 'Talon Trydar'],
        intro: [
          'Zwei Bahnen Segeltuch schirmen eine einzelne Liege vom Logis ab. Tageslicht fällt durch die Luke auf die Waschschale. Die Binden liegen zusammengerollt neben dem kleinen Kasten, weit genug vom Spritzwasser entfernt.',
          'Die Stelle des Feldschers ist frei. Llewarch kennt den Bestand, und Rhodri kann einen Boten von der Wache abstellen. Die Liege bleibt auch dann frei, wenn im Logis die letzten Hängematten hängen.'
        ],
        hint: 'Wer bleibt bei einem Verletzten, während jemand Hilfe holt?'
      }
    ]
  },
  {
    id: 'unterraum', title: 'Unterraum', subtitle: 'Vorräte, Reparaturen und Bilge',
    route: 'Durch die Ladeluke geht es an die Wasserfässer. Hinter der Segellast führt eine Leiter bis hinunter zum Kiel.',
    scenes: [
      {
        id: 'proviant', title: 'Wasser und Proviant',
        cast: ['Angus Lònan', 'Llewarch Tonnarth', 'Murdo Marlòn'],
        intro: [
          'Unter der Ladeluke hängen die Taljen still, bis jemand oben am Tau zieht. Seitlich stehen die Wasserfässer zwischen Keilen. Getreidesäcke und Schiffszwieback liegen auf Rosten über den feuchten Planken.',
          'Angus misst die Ausgabe ab, Llewarch vergleicht sie mit dem Bestand. An einem Fass zieht sich ein nasser Streifen bis unter den untersten Reifen. Sindre würde keinen Tropfen davon einfach versickern lassen.'
        ],
        hint: 'Ist beim Schöpfen etwas übergelaufen oder gibt eine Daube nach?'
      },
      {
        id: 'segellast', title: 'Segellast und Werkbank', imagePosition: 'center 71%',
        cast: ['Sindre Brandstolz', 'Llewarch Tonnarth', 'Talon Trydar'],
        intro: [
          'Unter dem Gitter erkennt man selbst einen feinen Riss im Segeltuch. Sindre lässt die guten Bahnen verschnüren und die schadhaften auf dem Werktisch ausbreiten. Ein Satz Blöcke hängt nach Größe geordnet an der Wand.',
          'Neben Schlägel und Kalfateisen ist Platz für eine zweite Hand. Wird oben ein Ersatzfall verlangt, muss hier jemand das richtige Tau aus den Buchten heben und bis zur Luke durchreichen.'
        ],
        hint: 'Welches Stück lässt sich noch flicken, und wofür muss das letzte gute Tuch herhalten?'
      },
      {
        id: 'bilge', title: 'Bilge und Lenzpumpe', imagePosition: 'center 33%',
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
