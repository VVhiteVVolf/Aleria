// The ids double as permanent session keys and artwork keys.
export const weatherDecks = [
  {
    id: 'hauptdeck', title: 'Hauptdeck', subtitle: 'Vom Fallreep bis ins Krähennest',
    route: 'Hier kommt man an Bord. Am Mast teilen sich die Wege zum Bug, zum Heck und hinunter ins Logis.',
    scenes: [
      {
        id: 'hauptmast', title: 'Am Hauptmast',
        cast: ['Sindre Brandstolz', 'Trevor Gwyvern', 'Talon Trydar'],
        intro: [
          'Unter dem Rahsegel trägt der Wind jedes Wort bis zum Bug. Zwischen Mast und Ladeluke bleibt eine Gasse frei. Ein Mann mit einem Sack auf der Schulter kommt gerade an der festgezurrten Jolle vorbei.',
          'Sindre hat die Angewohnheit, jeden Knoten im Vorübergehen mit der Hand zu prüfen. Manchmal kehrt er eigens um. Diesmal liegt ein kurzes Stück ausgefranstes Tau auf dem Lukendeckel.'
        ],
        hint: 'Wem zeigst du das Tau, bevor die nächste Last hochkommt?'
      },
      {
        id: 'beiboot', title: 'Fallreep und Beiboot', imagePosition: 'center 33%',
        cast: ['Cederic Chwedonol', 'Sindre Brandstolz', 'Rhodri Aelmor'],
        intro: [
          'An der schmalen Pforte in der Bordwand endet das feste Deck. Das Fallreep schlägt gegen die Planken. Sobald die Jolle zu Wasser gelassen ist, hebt die nächste Welle ihre Sitzbank fast bis an die unterste Sprosse.',
          'Von oben kann die Wache eine Leine reichen oder den Zugang sperren. Wer beide Hände an der Leiter braucht, muss sein Gepäck zuerst jemandem anvertrauen.'
        ],
        hint: 'Wer wartet an der Pforte, und was soll zuerst an Bord?'
      },
      {
        id: 'kraehennest', title: 'Krähennest', imagePosition: 'center 12%',
        cast: ['Cenric Scandyn', 'Cederic Chwedonol'],
        intro: [
          'Mit jeder Sprosse der Wanten wird das Rufen an Deck leiser. Hinter der runden Brüstung spürt man, wie weit der Mast bei jeder Welle ausschwingt. Hier oben hat Cenric die ganze Küste im Blick.',
          'Vor den Klippen steht ein heller Fleck. Mal verschwindet er in der Gischt, mal scheint er sich gegen den Wind zu bewegen. Vom Deck aus ist er noch nicht zu sehen.'
        ],
        hint: 'Was meldest du nach unten, und auf welche Antwort wartest du?'
      }
    ]
  },
  {
    id: 'vorderkastell', title: 'Vorderkastell', subtitle: 'Ankergeschirr und bewaffnete Wache',
    route: 'Auf der Back läuft das Ankertau aus. Unter ihren Planken hält die Wache die Waffen bereit.',
    scenes: [
      {
        id: 'bug', title: 'Back und Ankerwinde', imagePosition: 'center 65%',
        cast: ['Sindre Brandstolz', 'Ifor Beryn', 'Rhodri Aelmor'],
        intro: [
          'Die Gischt reicht über die vordere Schanz. Wer an den Spaken der Winde steht, spürt am Zug der schweren Trosse, ob der Anker schon frei ist. Ein Zuruf vom Heck kann im nächsten Brecher untergehen.',
          'Außen am Bug liegt das schmale Abtrittsbrett. Innen bleibt der Weg zwischen Klüse und Winde frei. Selbst die Schiffsjungen wissen, wie schnell eine lose Schlinge um einen Stiefel gerät.'
        ],
        hint: 'Von achtern kommt ein Handzeichen. Wer gibt es an die Männer an der Winde weiter?'
      },
      {
        id: 'waffenkammer', title: 'Wachbank und Waffenkammer', imagePosition: 'center 36%',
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
    id: 'achterkastell', title: 'Achterkastell', subtitle: 'Kurs, Befehle und die beiden Kajüten',
    route: 'Vom Steuerstand sind es nur ein paar Stufen bis zu den Karten und den Türen des Kapitäns und seines Ersten Maats.',
    scenes: [
      {
        id: 'pinne', title: 'Ruderpinne und Schiffsglocke',
        cast: ['Ifor Beryn', 'Idwal Draig', 'Trevor Gwyvern', 'Cederic Chwedonol'],
        intro: [
          'Die Pinne ragt weit über die Heckplanken. Bei schwerer See muss Ifor die Schulter dagegenstemmen. Hinter ihm verrät die helle Spur im Wasser, wie sauber die Tiefenwyrm den letzten Kurs gehalten hat.',
          'Die Glockenleine hängt neben dem Steuerstand. Vom Krähennest dringt ein halber Ruf herüber. Den Rest holt sich der Wind.'
        ],
        hint: 'Lässt du die Meldung wiederholen oder weckst du den Kapitän?'
      },
      {
        id: 'idwals-kajuete', title: 'Idwals Kajüte', imagePosition: 'center 22%',
        cast: ['Idwal Draig', 'Trevor Gwyvern', 'Talon Trydar', 'Llewarch Tonnarth'],
        intro: [
          'Über der Tür schläft ein weißer Drache, den Kopf auf den eigenen Schweif gebettet. Neben dem Pfosten steckt Idwals Dreizack in zwei Lederriemen. Zwischen der schmalen Koje und dem Kartentisch müssen sich zwei Besucher schon seitlich aneinander vorbeischieben.',
          'Wer nach dem Schnitzwerk fragt, hört von Uffyrmael, der den Ruf seines Gottes überging und als Meereswyrm in die Tiefe verbannt wurde. Idwal hat sich die Mahnung dorthin setzen lassen, wo er sie jedes Mal sieht, wenn er zum Dienst hinausgeht.'
        ],
        hint: 'Was ist so wichtig, dass du es Idwal hinter verschlossener Tür sagen willst?'
      },
      {
        id: 'trevors-kammer', title: 'Trevors Kammer',
        cast: ['Trevor Gwyvern', 'Ifor Beryn', 'Cederic Chwedonol'],
        intro: [
          'Der Erste Maat kann von seiner Koje aus den Riegel erreichen. Die Schritte der ablösenden Wache erkennt er schon an der ersten Stufe. Wo der nasse Mantel tropft, muss man den Kopf einziehen.',
          'Auf der Truhe bleiben helle und orangefarbene Haare zurück. Bwmbo hält den Deckel für seinen Platz. Uffel war schon auf der Kogge, als Idwal sie übernahm, und kennt wohl noch einen zweiten Weg herein.'
        ],
        hint: 'Wie bekommt man die Truhe auf, ohne die halbe Achterwache zu wecken?'
      },
      {
        id: 'kartenstube', title: 'Kartenstube und Schiffskasse', imagePosition: 'center 65%',
        cast: ['Caradog Tonnarth', 'Cadell Ysgrif', 'Ifor Beryn', 'Idwal Draig'],
        intro: [
          'Messinggewichte halten die Küstenkarte flach. Auf der einen Seite der Tafel führt Caradog das Logbuch, auf der anderen rechnet Cadell den Sold aus. Zwischen den beiden wandert ein einziges Tintenfass hin und her.',
          'Unter den Luken ist die Schiffskasse festgezurrt. Für eine Kursbesprechung räumt Cadell die Bücher fort, schließt die Truhe und überlässt Ifor die ganze Tafel. Auf einer alten Karte läuft eine zweite Linie dicht an den Klippen entlang.'
        ],
        hint: 'Ist die zweite Linie eine Abkürzung, eine Warnung oder eine alte Peilung?'
      }
    ]
  }
];
