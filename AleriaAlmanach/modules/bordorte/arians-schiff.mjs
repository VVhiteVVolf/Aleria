export const ARIAN_SHIP_NAME = 'Adroddwr Straeon';

export const ariansSchiff = {
  id: 'arians-schiff', title: ARIAN_SHIP_NAME, previousTitle: 'Arians Schiff', type: 'Schiff', category: 'Schiffskommando',
  coverPosition: 'center 30%',
  stamp: 'Haus Saethwyr · Celtigerns Wacht',
  symbol: '/Stammbäume/assets/images/houses/Llamreis Ankunft/haus-saethwyr.png',
  description: `Arian Saethwyr führt die ${ARIAN_SHIP_NAME} im Gefolge Anaraut Draigs.`,
  captain: ['Kapitänin', 'Arian Saethwyr'],
  duties: [['Erster Maat', 'Nerys Macrell'], ['Zweiter Maat', 'Gethin Tymestl']],
  intro: 'Zuerst tauchen die goldenen Segelsäume aus dem Nebel auf. Dann sieht man den schwarzen Drachen auf dem Großsegel. Zur See führt <strong>Arian Saethwyr</strong> das Kommando. Mit Anaraut Draig stimmt sie ab, wo sein Gefolge an Land geht. Elidyr hat die Untiefen vor der Küste bereits auf der Karte markiert.',
  berths: 'Arian schläft unter dem Achterdeck. Wer sie bei Nacht wecken muss, klopft erst an die Tür der Kartenstube. Im Logis liegen die Kojen der Wache dicht am Aufgang, die Hängematten der Freiwache weiter im Schiffsinneren.',
  quarters: [
    { room: 'kajuete', residents: ['Arian Saethwyr'],
      note: 'Die Koje liegt hinter einem schweren Vorhang. Vom Schreibtisch aus hat Arian die Tür im Blick.' },
    { room: 'kartenstube', residents: ['Elidyr Gorwel'],
      note: 'Elidyrs schmale Klappkoje sitzt über den Kartenfächern. Zum Ausbreiten der großen Küstenkarte klappt er sie hoch.' },
    { room: 'logis', residents: ['Nerys Macrell', 'Gethin Tymestl', 'Saithyr Penwaig'],
      note: 'Nerys und Gethin schlafen nahe dem Aufgang, damit sie zum Wachwechsel rasch an Deck sind. Saithyrs Koje liegt an der Vorratsluke.' }
  ],
  decks: [
    {
      id: 'oberdeck', title: 'Oberdeck', subtitle: 'Eine Durchfahrt im Morgennebel',
      route: 'An der Reling hört man die Rufe aus dem Krähennest. Achtern führt eine Treppe zu Arians Kajüte, unter der Back geht es zur Waffenkammer.',
      scenes: [{
        id: 'oberdeck', title: 'Im Schutz der Klippen', imageLabel: 'An der Reling',
        views: [{ id: 'ausguck', label: 'Krähennest' }, { id: 'fallreep', label: 'Fallreep' }],
        cast: ['Arian Saethwyr', 'Nerys Macrell', 'Gethin Tymestl', 'Saithyr Penwaig', 'Elidyr Gorwel'],
        intro: ['Nebel zieht über den Poller am Fallreep. Gleich unter der Strickleiter knarrt ein Riemen in der Dolle. Weiter draußen antwortet das Echo von der Klippe.',
          'Oben im Mastkorb hat die Sonne den Dunst schon durchbrochen. Der Ausguck meldet eine Lücke zwischen den Felsen, gerade als die Leute in der Jolle die Leine loswerfen wollen.'],
        hint: 'Welches Zeichen gibt Arian der Jolle, und was sieht der Ausguck jenseits der Felsen?'
      }]
    },
    {
      id: 'kajueten', title: 'Kajüte und Kartenstube', subtitle: 'Arians Schreibtisch und Elidyrs Karten',
      route: 'Die Kajüte und die Kartenstube haben eigene Türen zum Aufgang. Eine schmale Verbindungstür liegt zwischen den beiden Räumen.',
      scenes: [
        {
          id: 'kajuete', title: 'Arians Kajüte', imagePosition: 'center 61%', cast: ['Arian Saethwyr', 'Nerys Macrell', 'Gethin Tymestl', 'Elidyr Gorwel'],
          intro: ['Auf dem Tisch liegt ein gefalteter Brief. Eine schwarze Schnur verschwindet unter dem Siegel. Das Licht aus dem Heckfenster fällt auf den goldenen Flügel im Wachs.',
            'Der Bote hat um eine mündliche Antwort gebeten. Durch die geschlossene Tür ist zu hören, wie er auf dem Aufgang Platz für jemanden macht.'],
          hint: 'Wem will Arian den Brief zeigen, ehe sie den Boten zurückruft?'
        },
        {
          id: 'kartenstube', title: 'Elidyrs Kartenstube', imagePosition: 'center 44%', cast: ['Elidyr Gorwel', 'Arian Saethwyr', 'Nerys Macrell'],
          intro: ['Neben dem Stundenglas hat Elidyr den Zirkel in die Küstenkarte gestochen. Seine beiden letzten Peilungen passen genau auf den Abstand zwischen zwei Landspitzen.',
            'Jetzt fällt der letzte Sand durchs Glas. Von draußen kommt das Brandungsgeräusch inzwischen von der anderen Seite.'],
          hint: 'Welchen Punkt auf der Karte will Elidyr ein zweites Mal peilen lassen?'
        }
      ]
    },
    {
      id: 'zwischendeck', title: 'Zwischendeck', subtitle: 'Logis, Waffenkammer und Kombüse',
      route: 'Vom Logis aus geht es durch eine schwere Tür nach vorn zu den Waffen. Auf der anderen Seite der Backen liegt die Kombüse.',
      scenes: [
        {
          id: 'logis', title: 'Mannschaftslogis', imagePosition: 'center 60%', cast: ['Nerys Macrell', 'Gethin Tymestl', 'Saithyr Penwaig', 'Elidyr Gorwel'],
          intro: ['Eine leere Hängematte schwingt langsam über den Kisten. Das blaue Kissen darin ist noch warm. Vom Niedergang her tropft Wasser auf die unterste Stufe.',
            'Nerys hat eben die Stimme eines Kameraden an der Luke erkannt. Die Freiwache sollte eigentlich noch eine Stunde schlafen können.'],
          hint: 'Wen sucht die Wache zu dieser Stunde im Logis?'
        },
        {
          id: 'kammer', title: 'Waffenkammer', imagePosition: 'center 24%', cast: ['Gethin Tymestl', 'Arian Saethwyr', 'Elidyr Gorwel'],
          intro: ['Hier vorn ist jeder Stoß gegen die Wellen zu spüren. Gethin hebt den Schild aus der Halterung. Hinter dem Rand kommen zwei Speerschäfte zum Vorschein.',
            'Am Griff des einen klebt noch nasser Sand. Seit gestern Abend liegt die Küste außer Sicht.'],
          hint: 'Wer hat den Speer zurückgebracht?'
        },
        {
          id: 'kombuese', title: 'Kombüse', imagePosition: 'center 59%', cast: ['Nerys Macrell', 'Gethin Tymestl', 'Arian Saethwyr', 'Saithyr Penwaig'],
          intro: ['In der geschlossenen Kombüse ist der Nebel bloß ein heller Fleck im Fenster. Über einem dunklen Becher steigt der Dampf in schmalen Fäden auf.',
            'Nerys schiebt den Becher über das Brett. Die Geschichte von der letzten Überfahrt würde sie gern noch einmal von Anfang an hören.'],
          hint: 'Weshalb hat sich damals niemand getraut, die Kapitänin zu wecken?'
        }
      ]
    },
    {
      id: 'unterraum', title: 'Unterraum', subtitle: 'Ersatzsegel und der Weg zum Kiel',
      route: 'Die Ladeluke öffnet sich über den Segelballen. Hinter dem letzten Gestell führt eine Leiter zur Bilge.',
      scenes: [
        {
          id: 'proviant', title: 'Segellast und Vorräte', imagePosition: 'center 63%', cast: ['Saithyr Penwaig', 'Nerys Macrell', 'Elidyr Gorwel', 'Gethin Tymestl'],
          intro: ['Als Saithyr die Vorräte zählt, entdeckt er auf dem zusammengelegten Segel eine Rolle gelbes Garn. Eine einzelne Schlaufe zieht sich bis zu dem schmalen Gang hinter den Ballen.',
            'Beim nächsten Rollen des Schiffes spannt sich der Faden. Jenseits des Gestells ist ein dumpfer Schlag zu hören.'],
          hint: 'Was hat sich hinter dem Ersatzsegel losgerissen?'
        },
        {
          id: 'bilge', title: 'Bilge', imagePosition: 'center 72%', cast: ['Gethin Tymestl', 'Nerys Macrell', 'Arian Saethwyr'],
          intro: ['Unter der letzten Sprosse steht ein Fingerbreit Wasser. Im Licht der Laterne lässt sich ein schmales Rinnsal bis zum nächsten Spant verfolgen.',
            'Hoch über dem Kiel geht die Ladeluke zu. Für einen Moment kann man jeden Tropfen einzeln hören.'],
          hint: 'Woher kommt das Wasser, und wer holt die Laterne näher heran?'
        }
      ]
    }
  ]
};
