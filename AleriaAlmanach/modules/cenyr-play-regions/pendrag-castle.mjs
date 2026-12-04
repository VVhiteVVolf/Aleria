import { CASTELL_PENDRAG_RULER_SCENE } from './castell-pendrag-complex.mjs';

const scene = (id, title, ...intro) => ({ id, title, intro });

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
        CASTELL_PENDRAG_RULER_SCENE
      ]
    },
    {
      id: 'koenigliche-burgwache', title: 'Königliche Burgwache und Wallgang', scenes: [
        scene('koeniglicher-wachsaal', 'Im Königlichen Wachsaal',
          'Über dem Hochtor liegt der Saal der Burgwache. Durch die tiefen Scharten sieht man einen Teil der steilen Zuwegung. Im geschützten Inneren nehmen Bänke und ein Meldetisch die gegenüberliegende Wand ein.',
          'Die Treppe zum Tor endet unter dem Saal. Eine hochgelegene Passage verbindet die Wachseite mit dem Wallgang über dem Bergwasser.'),
        scene('koeniglicher-wallgang', 'Auf dem Königlichen Wallgang',
          'Der gedeckte Weg folgt dem Rand des Felssporns. Zwischen tiefen Pfeilern öffnet sich der Blick auf das Bergbecken und die erste Stufe des abfließenden Wassers.',
          'Die höher liegenden Palastflügel sind nur in Ausschnitten zu sehen. Unter dem Wallgang verliert sich der Abstieg nach Mathragon zwischen Nebel und Fels.')
      ]
    },
    {
      id: 'koenigliche-kanzlei-archiv', title: 'Königliche Kanzlei und Archiv', scenes: [
        scene('koenigliche-kanzlei', 'In der Königlichen Kanzlei',
          'Zwischen Rat und Ehrenhof liegen die Schreibpulte der Kanzlei. Boten können eingegangene Briefe am vorderen Tisch abgeben. Neben den letzten Pulten befindet sich der Platz für Abschriften und Siegel.',
          'Zur Ratskammer führt ein kurzer innerer Gang. Die Stufen am Ende des Schreibsaals führen zum geschützten Archiv.'),
        scene('koenigliches-archiv', 'Im Königlichen Archiv',
          'Der älteste Archivraum sitzt tief im Fels hinter den Schreibstuben. Hohe Schränke und nummerierte Fächer reichen bis dicht unter die Gewölbe. An einem freistehenden Tisch lassen sich die großformatigen Karten und Urkunden auslegen.',
          'Die Tür zur Kanzlei hält Zugluft und Geräusche vom Hof fern. Über die innere Treppe gelangen die Schreiber wieder zu ihren Pulten.')
      ]
    },
    {
      id: 'koeniglicher-gaestefluegel', title: 'Königlicher Gästeflügel', scenes: [
        scene('koeniglicher-gaestefluegel', 'Im Königlichen Gästeflügel',
          'Entlang der inneren Galerie liegen Stuben für angereiste Gesandte. Die tiefen Sitze vor den Fenstern werfen den Blick über die Abstufungen des Burgfelsens bis ins Dunstband über der Stadt.',
          'Von hier führt ein gedeckter Weg zum Festsaal und zu den Königlichen Gärten. Der Zugang zu den privaten königlichen Gemächern zweigt an einer eigenen Tür ab.')
      ]
    },
    {
      id: 'koeniglicher-versorgungstrakt', title: 'Königlicher Versorgungstrakt', scenes: [
        scene('koenigliche-kueche', 'In der Königlichen Küche',
          'Die große Küche liegt unter dem Saalflügel. In den tiefen Herdnischen gibt es Platz für mehrere Kessel. Zwischen Backtisch und Vorratszugang bleibt ein breiter Gang frei.',
          'Durch den gedeckten Diensthof kommen Lieferungen von den Stallungen. Die Treppe zum Festsaal liegt am anderen Ende. So lässt sich der Hofbetrieb auch während eines Empfangs versorgen.')
      ]
    }
  ]
};
