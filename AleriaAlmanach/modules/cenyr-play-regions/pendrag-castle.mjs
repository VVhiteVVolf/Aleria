const scene = (id, title, intro) => ({ id, title, intro: [intro] });

export const CASTELL_PENDRAG = {
  id: 'castell-pendrag',
  title: 'Castell Pendrag',
  placeId: 'mathragon',
  crest: '../Stammbäume/assets/images/houses/Vortigerns Ruh/haus-pendrag.png',
  subtitle: 'Königsburg hoch über Mathragon',
  mapId: 'cenyr-vortigerns-ruh',
  areas: [
    {
      id: '', title: 'Königliches Hochtor und Ehrenhof', scenes: [
        scene('koenigliches-hochtor', 'Am Königlichen Hochtor', 'Am Gipfel der befestigten Zuwegung öffnet sich das breite Tor in den oberen Burgbereich. Durch die Gewölbe fällt der Blick weit hinab auf Mathragons Dächer. Neben der Mauer steigt der Fels höher als die Türme.'),
        scene('koeniglicher-ehrenhof', 'Im Königlichen Ehrenhof', 'Arkaden und hoch aufragende Flügel fassen den Hof ein. Die breite Treppe führt zu den Sälen. Zwischen den Balustraden sind tief unter dem Hof die aufsteigenden Mauerringe der Stadt zu erkennen.')
      ]
    },
    {
      id: 'koenigliche-gaerten', title: 'Königliche Gärten', scenes: [
        scene('koenigliche-gaerten', 'In den Königlichen Gärten', 'Die Gartenwege führen über mehrere geschützte Terrassen am Palast. Blühende Beete und Steinlauben säumen den Weg. Hinter der äußersten Balustrade öffnet sich der weite Blick über die Hänge und das tiefe Tal.')
      ]
    },
    {
      id: 'koenigliche-stallungen', title: 'Königliche Stallungen', scenes: [
        scene('koenigliche-stallungen', 'In den Königlichen Stallungen', 'Ein großer, geschützter Hof liegt zwischen den Toren und den Stallgassen. Hier werden Pferde gesattelt und Wagen für den langen Abstieg in die Stadt vorbereitet. Die Mauern halten den Bergwind von den Boxen fern.')
      ]
    },
    {
      id: 'koeniglicher-thronsaal', title: 'Königlicher Thronsaal', scenes: [
        scene('koeniglicher-thronsaal', 'Im Königlichen Thronsaal', 'Der Saal erhebt sich über mehrere Fensterreihen. Licht fällt auf die helle Steinbahn, die zur Freitreppe des Throns führt. Der weitläufige Raum bietet Platz für königliche Audienzen und feierliche Empfänge.')
      ]
    },
    {
      id: 'ratskammer-des-koenigs', title: 'Ratskammer des Königs', scenes: [
        scene('ratskammer-des-koenigs', 'In der Ratskammer des Königs', 'Auf dem langen Tisch ist Raum für Briefe, Karten und vorgelegte Bücher. Die hohen Fenster zeigen nur Bergluft und den fernen Hang. Wer zum Rat gerufen wird, wartet nahe der schweren Innentür.')
      ]
    },
    {
      id: 'festsaal-gemaecher', title: 'Königlicher Festsaal und Gemächer', scenes: [
        scene('koeniglicher-festsaal', 'Im Königlichen Festsaal', 'Unter dem hohen Gewölbe führen breite Gänge zwischen den langen Tafeln hindurch. Die innere Galerie überblickt den Saal. Von den Fenstern aus liegt unterhalb der Burg das weite Tal.'),
        scene('koenigliche-gemaecher', 'In den Königlichen Gemächern', 'In der privaten Stube hält ein Kamin den Bergwind fern. Hohe Fenster öffnen sich auf eine Loggia. Vom Geländer sieht man über Dächer und Wolken hinweg auf die Hänge von Mathragon.')
      ]
    }
  ]
};
