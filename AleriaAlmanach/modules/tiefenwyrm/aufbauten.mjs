// A change of viewpoint on the open deck keeps the same scene and speaker order.
export const weatherDecks = [
  {
    id: 'hauptdeck', title: 'Oberdeck', subtitle: 'Vom Fallreep bis ins Krähennest',
    route: 'An der Ankerwinde vorn und an der Pinne achtern hört man den Ruf aus dem Krähennest. Neben dem Großmast führen die Luken hinunter ins Schiff.',
    scenes: [
      {
        id: 'hauptmast', title: 'Auf dem offenen Deck',
        imageLabel: 'Großmast',
        views: [
          { id: 'kraehennest', label: 'Krähennest' },
          { id: 'pinne', label: 'Steuerstand' },
          { id: 'beiboot', label: 'Fallreep' }
        ],
        cast: ['Sindre Brandstolz', 'Trevor Gwyvern', 'Talon Trydar', 'Cederic Chwedonol',
          'Rhodri Aelmor', 'Cenric Scandyn', 'Ifor Beryn', 'Idwal Draig'],
        intro: [
          'Vom Krähennest aus ist vor den Klippen ein heller Fleck zu sehen. Mal verschwindet er in der Gischt, mal scheint er sich gegen den Wind zu bewegen. Unten am Großmast sieht man von alledem noch nichts.',
          'Ein Ruf von oben erreicht die Wache an der Ankerwinde ebenso gut wie den Steuermann an der Pinne. Am Fallreep schlägt die Leiter gegen die Bordwand. Wer von dort in die Jolle steigen will, braucht beide Hände frei.'
        ],
        hint: 'Was ruft der Ausguck, und wer antwortet ihm vom Deck?'
      }
    ]
  },
  {
    id: 'achterkastell', title: 'Kajüten und Kartenstube', subtitle: 'Hinter den Türen des Achterkastells',
    route: 'Vom Steuerstand sind es nur ein paar Stufen zu Idwals Kajüte, zur Kammer des Ersten Maats und zur Kartenstube.',
    scenes: [
      {
        id: 'idwals-kajuete', title: 'Idwals Kajüte', imagePosition: 'center 53%',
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
        id: 'kartenstube', title: 'Kartenstube und Schiffskasse', imagePosition: 'center 55%',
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
