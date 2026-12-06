export const BLEVIS_DRAFT = Object.freeze({
  description: 'Die Blevis bewirtschaften den Futterpflanzenhof in Llysfaen. Die Ortsquelle führt den Hofbesitzer Iestin Blevins und seinen Sohn Garan, den Hoferben, unter der Namensform Blevins. Ergänzte Angehörige und Familienverbindungen sind genealogische Entwürfe.',
  head: 'iestin-blevis',
  roots: ['morcant-blevis'],
  sourceFathers: { 'garan-blevis': 'iestin-blevis' },
  people: [
    {
      id: 'morcant-blevis', name: 'Morcant Blevins', sex: 'male', birth: 1640, death: 1710, lineageRole: 'mainline',
      notes: 'Morcant wandte die erste gute Ernte auf der alten Hofwiese dreimal. Als andere Höfe beim frühen Frost ihr Futter verloren, hatte er schon eine volle Scheune.',
      appearance: { hairColor: 'weiß', eyeColor: 'bernstein', clothing: 'dunkle moorbraune Wolltunika mit Leinenschal', look: 'kantige Schläfen, schmaler Bart und würdiges altes Gesicht', setting: 'geschützte rückwärtige Scheunenwand' }
    },
    {
      id: 'einion-blevis', name: 'Einion Blevins', sex: 'male', birth: 1670, death: 1734, lineageRole: 'mainline',
      notes: 'Einion baute die Bretterroste im Futterlager. Er traute dem trockenen Klang eines Bündels mehr als jedem Blick auf seine Oberfläche.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'dunkelrostfarbener Arbeitsrock unter einem Wollmantel', look: 'länglich kantiges Gesicht, asymmetrisch gekämmte Frisur, ruhiger strenger Blick', setting: 'Vorplatz des Futterlagers' }
    },
    {
      id: 'pader-blevis', name: 'Pader Blevins', sex: 'male', birth: 1674, death: 1720,
      notes: 'Pader war als Fuhrmann selbst in den nassen Wochen unterwegs. Er zog mit dem Aufgebot und fiel 1720 im Großen Krieg.',
      appearance: { hairColor: 'kupferbraun', eyeColor: 'haselbraun', clothing: 'dunkler Wetterumhang über gepolstertem Wams', look: 'breite gebogene Brauen, viereckiges Kinn und aufmerksamer Blick', setting: 'ruhiger Durchgang am Rand eines Feldlagers' }
    },
    {
      id: 'merryl-blevis', name: 'Merryl Blevins', sex: 'female', birth: 1680, death: 1738,
      notes: 'Merryl heiratete auf einen Nachbarhof. Einmal schickte sie im Umtopf eines jungen Apfelbaums genau genug Klee mit, um die kahle Ecke am Zaun einzusäen.',
      appearance: { hairColor: 'grau', eyeColor: 'braun', clothing: 'abgedunkeltes rostfarbenes Wollkleid und warmer Leinenkragen', look: 'tief liegende Augen, breite Nase und eng gedrehter tiefer Haarknoten', setting: 'Holztür eines Nachbarhofes' }
    },
    {
      id: 'iestin-blevis', name: 'Iestin Blevins', sex: 'male', status: 'alive', title: 'Hofbesitzer', lineageRole: 'head',
      notes: 'Iestin diente in seiner Jugend als Milwr im Krieg gegen Ceitheach. Heute führt er den zweitgrößten Hof von Llysfaen und lässt vor allem Futterpflanzen anbauen. Er gilt als schweigsam, pragmatisch und hart. Im Dorfrat streitet er seit Langem mit Meurig Glyn. Sein Sohn Garan ist der Hoferbe. Iestin wünscht sich für ihn eine Ehe mit Anwen Crewe, weil er sich davon Halt für den Hof verspricht.',
      sourceCorrections: {
        birth: ['1699'],
        title: ['Hofoberhaupt'],
        notes: ['Iestin führt Hof Blevins. Der Hof beliefert andere Höfe mit Futterpflanzen. Geburtsjahr und Einordnung in diese Familienlinie sind Entwurf.']
      },
      appearance: { hairColor: 'grau', clothing: 'dunkelolivfarbene Tunika, dunkelbraune Weste und schlichte Lederstulpen', look: 'kahler Oberkopf, kurze graue Seitenpartien und kräftiger grauer Schnurrbart, kantiges Gesicht und strenger Blick', setting: 'vor einem steinernen Bauernhaus' }
    },
    {
      id: 'faendry-blevis', name: 'Faendry Blevins', sex: 'male', birth: 1702, title: 'Feldarbeit und Heuernte',
      notes: 'Faendry prüft das Gras am Morgen mit der flachen Hand. Gibt er das Zeichen, bringt man noch vor dem ersten Wagen die Rechen hinaus.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'bernstein', clothing: 'tiefgrünes Wams mit rußigem Rand', look: 'hageres flaches Gesicht, kurzer Nacken und konzentrierter Blick', setting: 'gedeckter Hofdurchgang mit einem hellen Tor' }
    },
    {
      id: 'bryna-blevis', name: 'Bryna Blevins', sex: 'female', birth: 1703,
      notes: 'Bryna lebt seit ihrer Heirat auf einem anderen Hof. Bei ihren Besuchen merkt sie als Erste, wenn jemand den früheren Durchgang zur Scheune wieder zugestellt hat.',
      appearance: { hairColor: 'kupferbraun', eyeColor: 'bernstein', clothing: 'dunkles grauviolettes Wollkleid', look: 'hochgebundene Flechtfrisur, volle Wangen und unabhängiger ruhiger Blick', setting: 'dünn bewachsener Laubengang ihres heutigen Hofes' }
    },
    {
      id: 'llinora-blevis', name: 'Llinora Blevins', sex: 'female', birth: 1705,
      notes: 'Llinora nahm bei ihrer Heirat ein altes Flickbrett aus dem Elternhaus mit. Kaum jemand in ihrem neuen Haushalt kann einen Futtersack so dicht vernähen wie sie.',
      appearance: { hairColor: 'dunkelrotbraun', eyeColor: 'haselbraun', clothing: 'warmroter Wollrock mit dunkelbraunem Leinentuch', look: 'glatt anliegende Zopffrisur, schmales Kinn und nachdenklicher Gesichtsausdruck', setting: 'ruhiges Fenster mit hölzernem Rahmen' }
    },
    {
      id: 'dewan-blevis', name: 'Dewan Blevins', sex: 'male', birth: 1705, title: 'Bündelung und Futterlager',
      notes: 'Dewan bindet die Vorräte des Hofs mit anderen Knoten als die Ballen für den Verkauf. Selbst im Schummerlicht der Scheune findet er so die richtige Fuhre.',
      appearance: { hairColor: 'dunkelrotbraun', eyeColor: 'haselgrün', clothing: 'olivfarbener Wollrock über grauem Leinen', look: 'breites Gesicht, sehr kurze Haare und zustimmender Ausdruck', setting: 'Futterschuppen mit strukturierter hölzerner Wand' }
    },
    {
      id: 'kynara-blevis', name: 'Kynara Blevins', sex: 'female', birth: 1707,
      notes: 'Auf ihrem neuen Hof streute Kynara Klee an den Rand der Viehweide. Als die Kälber ihn vor dem ersten Schnitt abfraßen, musste sie selbst darüber lachen.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'bernstein', clothing: 'gedämpft blondbraunes Wollkleid ohne Muster', look: 'asymmetrisch gebundene Haarflechte, kleine Nase und entschlossene Mimik', setting: 'stiller Laubengang mit grauer Steinbrüstung' }
    },
    {
      id: 'rhiwaedd-blevis', name: 'Rhiwaedd Blevins', sex: 'male', birth: 1708, title: 'Abholung und Fuhrwerke',
      notes: 'Rhiwaedd wartet an der Scheune auf die abholenden Fuhrleute. Für schlechte Wege schiebt er die schweren Ballen immer zuerst über die Achse.',
      appearance: { hairColor: 'rostbraun', eyeColor: 'bernstein', clothing: 'braune Wolljacke mit Leinenbesatz', look: 'wellig seitlich gescheiteltes Haar, schmaler Kiefer und freundliche Aufmerksamkeit', setting: 'Bündel aus Futtergras im unscharfen Hofhintergrund' }
    },
    {
      id: 'steffyn-blevis', name: 'Steffyn Blevins', sex: 'male', birth: 1712, title: 'Vieh und Koppeln',
      notes: 'Steffyn achtet darauf, dass der kleine Viehbestand genügend Platz hat. Von den wieder ausgebrochenen Schafen kennt er inzwischen jedes Loch im Zaun.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'haselbraun', clothing: 'schlichter taubengrauer Arbeitsrock', look: 'freier Haaransatz, sommersprossige Wangen und kurzer skeptischer Blick', setting: 'gepflegte Stalltür ohne Gerätschuppen im Vordergrund' }
    },
    {
      id: 'garan-blevis', name: 'Garan Blevins', sex: 'male', status: 'alive', title: 'Hoferbe', lineageRole: 'mainline',
      notes: 'Garan ist Iestins erwachsener Sohn und Erbe des Futterhofs. Er arbeitet mit auf dem Hof und gilt als diszipliniert, verschlossen und unnachgiebig. Cadoc Glyn begegnet er mit offener Abneigung. Eine Ehe mit Anwen Crewe sieht er als Verbindung zweier Höfe. Anwen erwidert sein Interesse nicht.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'braun', clothing: 'olivfarbene Tunika mit hochgekrempelten Ärmeln, dunkelbraune Weste und Lederstulpen', look: 'kurzes dunkles Haar, kräftige Brauen, dunkler Schnurr- und Kinnbart, fester Blick', setting: 'vor einem steinernen Bauernhaus' }
    },
    {
      id: 'garren-blevis', name: 'Garren Blevins', sex: 'male', birth: 1726,
      notes: 'Garren begleitet Iestin zu den Absprachen mit den Nachbarhöfen. Wenn es ums Wiegen geht, fragt er manchmal so lange nach, bis sein Vater ihm selbst die Gewichte überlässt.',
      sourceCorrections: { lineageRole: ['mainline'] },
      appearance: { hairColor: 'kupferbraun', eyeColor: 'bernstein', clothing: 'hochgeschlossenes dunkelgrünes Jugendwams aus Wolle', look: 'schmales jugendliches Gesicht und kräftiges gerades Stirnhaar', setting: 'offene Scheunentür im warmen Tageslicht' }
    },
    {
      id: 'eluned-blevis', name: 'Eluned Blevins', sex: 'female', birth: 1727,
      notes: 'Eluned hilft, die nassen Futterreihen zum Trocknen auseinanderzuziehen. Ihre letzte Reihe liegt so gerade, dass die Jüngeren daran Wettrennen veranstalten.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'haselbraun', clothing: 'hellbraunes jugendliches Wollkleid und Leinen', look: 'offenes Stirnhaar mit kurzen Zöpfchen und ernsten sanften Gesichtszügen', setting: 'stilles Beet neben der Scheune' }
    },
    {
      id: 'ogwen-blevis', name: 'Ogwen Blevins', sex: 'female', birth: 1731,
      notes: 'Ogwen sucht zwischen den gefüllten Säcken nach herausgerieselten Samen. Im Frühjahr sät sie ihre Funde in einer eigenen Reihe hinter dem Stall.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'bernstein', clothing: 'schlichter bernsteinfarbener Wollrock mit Leinen', look: 'runde Kinderwangen, leicht abstehende Zöpfe und unverstellter Blick', setting: 'Lehmwand neben einem kleinen Hofgarten' }
    },
    {
      id: 'tudur-blevis', name: 'Tudur Blevins', sex: 'male', birth: 1734,
      notes: 'Tudur kann das Knarren des Hoftors täuschend nachmachen. Die Leute in der Scheune sind schon mehr als einmal mit leeren Händen zur verwaisten Einfahrt gelaufen.',
      appearance: { hairColor: 'mittelbraun', eyeColor: 'haselbraun', clothing: 'hochgeschlossenes eichenbraunes Kinderwams', look: 'dichte rechteckig geschnittene Kinderfrisur und lachende Augen', setting: 'warmer Hauseingang mit unscharfen Holzbalken' }
    },
    {
      id: 'anela-blevis', name: 'Anela Blevins', sex: 'female', birth: 1737,
      notes: 'Anela schläft in der Kammer neben der Küche ein, wenn jemand am Tisch Leinen faltet. Morgens besteht sie darauf, das kleinste Stück selbst dorthin zurückzutragen.',
      appearance: { hairColor: 'kupferbraun', eyeColor: 'bernstein', clothing: 'gefüttertes dunkelrotbraunes Kinderleinen', look: 'kurzer weicher Lockenansatz und volle Wangen', setting: 'Fensterlicht in einer aufgeräumten häuslichen Kammer' }
    },
    {
      id: 'merwen-blevis', name: 'Merwen Blevins', sex: 'female', birth: 1732,
      notes: 'Merwen liest die Namen der Nachbarhöfe von den Markierungen der Futterstapel ab. Mit einem Stück Kreide schreibt sie dieselben Zeichen neben die Tür der Kinderkammer.',
      appearance: { hairColor: 'dunkelrotbraun', eyeColor: 'braun', clothing: 'hellgraues Kinderleinen und ockergelber Überrock', look: 'ordentlich gekämmtes Haar, gerade Nase und verträumtes Lächeln', setting: 'überdachter Hofweg mit weichen Schatten' }
    },
    {
      id: 'cadel-blevis', name: 'Cadel Blevins', sex: 'male', birth: 1736,
      notes: 'Cadel nimmt den Nachmittag ernst, an dem er seinem Vater Dewan einen losen Halm vom Arbeitsrock zupfen darf. Danach sucht er an allen Mänteln im Flur nach weiteren.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'haselbraun', clothing: 'grüngraue Kinderweste mit natürlichem Leinen', look: 'runder Kinderkopf, leicht schiefe Frisur und konzentriertes Blinzeln', setting: 'ruhige Holzwand mit Licht von links' }
    },
    {
      id: 'velfyn-blevis', name: 'Velfyn Blevins', sex: 'male', birth: 1736,
      notes: 'Velfyn hört schon vom Hof aus, wenn Rhiwaedd mit dem Wagen zurückkommt. Zum Tor geht er erst, wenn der Vater ihm von der Böschung zuwinkt.',
      appearance: { hairColor: 'rostbraun', eyeColor: 'bernstein', clothing: 'weich fallender hellbrauner Kinderschlupf aus Wolle', look: 'runde Nase, glatte kurze Haare und sehr wacher Blick', setting: 'sonnige schlichte Bank am Hof' }
    }
  ],
  unions: [
    { person: 'morcant-blevis', partner: { birth: 1643, death: 1717 }, start: 1669, children: ['einion-blevis', 'pader-blevis', 'merryl-blevis'], continuingChild: 'einion-blevis' },
    { person: 'einion-blevis', partner: { birth: 1671, death: 1739 }, start: 1698, children: ['iestin-blevis', 'bryna-blevis', 'llinora-blevis', 'rhiwaedd-blevis'], continuingChild: 'iestin-blevis' },
    { person: 'pader-blevis', partner: { birth: 1674, death: 1736 }, start: 1701, children: ['faendry-blevis', 'dewan-blevis', 'kynara-blevis', 'steffyn-blevis'], continuingChild: 'dewan-blevis' },
    { person: 'merryl-blevis', partner: { birth: 1679, death: 1737 }, start: 1707, children: [], marriedAway: true },
    { person: 'iestin-blevis', partner: { status: 'alive' }, children: ['garren-blevis', 'eluned-blevis', 'ogwen-blevis', 'tudur-blevis', 'anela-blevis'] },
    { person: 'bryna-blevis', partner: { birth: 1704 }, start: 1731, children: [], marriedAway: true },
    { person: 'llinora-blevis', partner: { birth: 1706 }, start: 1733, children: [], marriedAway: true },
    { person: 'dewan-blevis', partner: { birth: 1705, status: 'alive' }, start: 1731, children: ['merwen-blevis', 'cadel-blevis'] },
    { person: 'kynara-blevis', partner: { birth: 1708 }, start: 1734, children: [], marriedAway: true },
    { person: 'rhiwaedd-blevis', partner: { birth: 1707, status: 'alive' }, start: 1734, children: ['velfyn-blevis'], continuingChild: 'velfyn-blevis' }
  ]
});
