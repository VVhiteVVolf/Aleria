export const JERNIGAN_DRAFT = Object.freeze({
  description: 'Bedwyr Jernigan leitet das Große Gestüt von Llysfaen, das formell dem Haus Wyrm gehört. Sein einziger Sohn Taliesin ist der vorgesehene Erbe. Die übrigen Zweige und Lebensjahre sind genealogische Entwürfe.',
  head: 'bedwyr-jernigan',
  roots: ['cered-jernigan', 'melys-jernigan', 'gweran-jernigan'],
  sourceFathers: { 'taliesin-jernigan': 'bedwyr-jernigan' },
  sourceMoves: { 'branfyr-jernigan': 'bedwyr-jernigan', 'maerdan-jernigan': 'bedwyr-jernigan' },
  people: [
    {
      id: 'cered-jernigan', name: 'Cered Jernigan', sex: 'male', birth: 1645, death: 1714, lineageRole: 'mainline',
      notes: 'Cered stellte auf den feuchten Koppeln hölzerne Tritthilfen für die Stallknechte auf. Unter seinen Kindern blieb der älteste Sohn auf dem Gestüt.',
      appearance: { hairColor: 'weiß', eyeColor: 'bernstein', clothing: 'dunkelblaue Wollweste', look: 'schmales wettergezeichnetes Gesicht, glatt gekämmte Haare, gerader Blick', setting: 'Alte Pferdekoppel im frühen Morgenlicht' }
    },
    {
      id: 'melys-jernigan', name: 'Melys Jernigan', sex: 'female', birth: 1649, death: 1719,
      notes: 'Cereds Schwester zog mit ihrer Heirat fort. Sie schickte den Kindern am Gestüt jedes Jahr einen Brief über die ersten Fohlen der Saison.',
      appearance: { hairColor: 'grau', eyeColor: 'grün', clothing: 'taubenblaues Wolltuch und schlichtes Leinen', look: 'feines längliches Gesicht, lockere Steckfrisur, fast lächelnde Augen', setting: 'Ruhige Stube mit bleigefasstem Fenster' }
    },
    {
      id: 'gweran-jernigan', name: 'Gweran Jernigan', sex: 'male', birth: 1654, death: 1733,
      notes: 'Gweran gewöhnte die jungen Zugpferde an langsame Gespanne. Später hielt er seinen eigenen Zweig am Hof zusammen.',
      appearance: { hairColor: 'weiß', eyeColor: 'braun', clothing: 'karminbrauner Wollrock', look: 'breite Brauen, kurz geschnittener Bart, bedächtige Miene', setting: 'Holztor zum Wirtschaftshof' }
    },
    {
      id: 'tegon-jernigan', name: 'Tegon Jernigan', sex: 'male', birth: 1673, death: 1734, lineageRole: 'mainline',
      notes: 'Tegon führte das Gestüt vor Bedwyr. Er kannte die Eigenheiten der Zuchttiere auswendig und bestand auf klaren Absprachen mit seinen Käufern.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'dunkelbraune Weste mit schlichtem Stehkragen', look: 'gerade schmale Nase, dichtes kurzes Haar, wach prüfender Ausdruck', setting: 'Scheunenwand und eine ruhige Pferdebox' }
    },
    {
      id: 'hefrun-jernigan', name: 'Hefrun Jernigan', sex: 'female', birth: 1677, death: 1737,
      notes: 'Hefrun heiratete fort. Wenn es nasse Winter gab, schickte sie ihrem Herkunftshof brauchbare Hinweise zum Trocknen von Decken und Leder.',
      appearance: { hairColor: 'grau', eyeColor: 'braun', clothing: 'dunkelgrüner Schal über grober Wolle', look: 'langes Gesicht, sauber um den Hinterkopf gelegte Zöpfe, mildes Lächeln', setting: 'Geräumige Stube mit einem Fenster zur Scheune' }
    },
    {
      id: 'arddur-jernigan', name: 'Arddur Jernigan', sex: 'male', birth: 1680, death: 1720,
      notes: 'Arddur half bei der Versorgung von Marschpferden. Er zog mit in den Großen Krieg und kam 1720 ums Leben.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'grün', clothing: 'schlichte gesteppt gefütterte Reisetracht', look: 'breite Kieferlinie, kurz geschorenes Haar, entspannter ernster Blick', setting: 'Geschützter Pferdeunterstand an einer Landstraße' }
    },
    {
      id: 'dewena-jernigan', name: 'Dewena Jernigan', sex: 'female', birth: 1685,
      notes: 'Nach der Heirat zog Dewena fort. Auch heute erkennt sie an der Unterlippe, welches der jungen Pferde seine Mutter sucht.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'silbergraues Leinen unter wärmendem blauem Wolltuch', look: 'hohe Schläfen, lockerer Knoten, ruhiges behagliches Gesicht', setting: 'Offene Stallgasse an einer fremden Hofstelle' }
    },
    {
      id: 'cynfor-jernigan', name: 'Cynfor Jernigan', sex: 'male', birth: 1681,
      notes: 'Cynfor hält die älteren Zugpferde im Blick. Wenn ein Tier den Tränkebrunnen meidet, bemerkt er es vor allen anderen.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'schlichter brauner Stallmantel', look: 'quadratisches Gesicht, kurz geschnittene graue Haare, ruhiger aufgeweckter Blick', setting: 'Tränke am alten Stall' }
    },
    {
      id: 'aelwra-jernigan', name: 'Aelwra Jernigan', sex: 'female', birth: 1686,
      notes: 'Aelwra lebt seit ihrer Heirat auswärts. Bei Besuchen bringt sie die Kräuter mit, die sie für ihre Einreibungen trocknet.',
      appearance: { hairColor: 'grau', eyeColor: 'grün', clothing: 'olivfarbener Wollrock und naturfarbenes Tuch', look: 'schmales Gesicht mit runden Wangen, zurückgenommene Zopffrisur, freundlicher Blick', setting: 'Kräutergestell und Holztür im Morgenlicht' }
    },
    {
      id: 'tyrfydd-jernigan', name: 'Tyrfydd Jernigan', sex: 'male', birth: 1690, death: 1720,
      notes: 'Tyrfydd versorgte die Zugtiere im Tross. Er kam im Großen Krieg 1720 ums Leben.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'bernstein', clothing: 'robuste dunkelbraune Trosskleidung aus Leinen und Wolle', look: 'kurzes krauses Haar, kräftige Nase, wacher aber entspannter Blick', setting: 'Wagenhof mit schattigem Unterstand' }
    },
    {
      id: 'bedwyr-jernigan', name: 'Bedwyr Jernigan', sex: 'male', status: 'alive', title: 'Leiter des Großen Gestüts', lineageRole: 'head',
      notes: 'Bedwyr führt das Große Gestüt von Llysfaen für das Haus Wyrm. Er hält die Stallungen in strenger Ordnung und misst seinen einzigen Sohn Taliesin an denselben Maßstäben. Für Taliesin denkt er an eine Ehe mit Anwen Crewe, weil ihm die Verbindung der Höfe politisch nützt.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'braun', clothing: 'brauner Hut mit dunklem Band, braune Weste und helles Leinenhemd', look: 'kantige Züge, rotbrauner Vollbart, strenger Blick', setting: 'Wirtschaftshof am Großen Gestüt' },
      sourceCorrections: {
        birth: ['1700'],
        title: ['Inhaber des Großen Gestüts'],
        notes: ['Im Llysfaener Gewerbeverzeichnis als Inhaber des Hofes Jernigan belegt. Das Gestüt züchtet Pferde und steht unter dem Schutz der Wyrm. Seine hier eingetragenen Lebensjahre und Verwandtschaften sind Entwurf.']
      }
    },
    {
      id: 'taliesin-jernigan', name: 'Taliesin Jernigan', sex: 'male', status: 'alive', title: 'Erbe des Großen Gestüts', lineageRole: 'mainline',
      notes: 'Taliesin ist Bedwyr Jernigans einziger Sohn und Erbe. Er ist ehrgeizig und achtet darauf, wie er auftritt. Die von seinem Vater gewünschte Ehe mit Anwen Crewe hält er für folgerichtig. Seit beide um Anwen werben, ist seine frühere Freundschaft mit Garan Blevins erkaltet.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'graubraun', clothing: 'braune Reitweste mit rundem Pferdezeichen, helles Hemd, braunes Halstuch und Handschuhe', look: 'glatt zurückgenommenes Haar im tiefen Schweif, kurzer Kinnbart, prüfender Blick', setting: 'Wirtschaftshof am Großen Gestüt' }
    },
    {
      id: 'nerdda-jernigan', name: 'Nerdda Jernigan', sex: 'female', birth: 1701,
      notes: 'Nerdda heiratete fort. In Briefen an Bedwyr beschreibt sie lieber ein Tier bei der Arbeit als seine Statur.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'bernstein', clothing: 'warmes schieferblaues Wolloberteil mit naturfarbenem Leinenkragen', look: 'feines ovales Gesicht, langer seitlich eingeflochtener Zopf, ruhiger wissender Blick', setting: 'Ländlicher Hofeingang mit warmem Fensterlicht' }
    },
    {
      id: 'ilar-jernigan', name: 'Ilar Jernigan', sex: 'male', birth: 1704,
      notes: 'Ilar betreut die Stallausrüstung. Er prüft Sättel und Zuggeschirre persönlich, bevor die Rösser auf eine längere Strecke gehen.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'grün', clothing: 'abgetragene Lederweste über hellem Leinen', look: 'rotbraunes Haar fällt locker nach vorn, breites Gesicht, stille konzentrierte Miene', setting: 'Wand mit gepflegtem Zaumzeug im Stall' }
    },
    {
      id: 'meraith-jernigan', name: 'Meraith Jernigan', sex: 'female', birth: 1708,
      notes: 'Meraith wohnt nach ihrer Heirat auswärts. Den Neffen und Nichten bringt sie von dort kleine bemalte Holzpferde.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'grün', clothing: 'hellbraunes Reiseoberteil und grobe Wollkapuze auf den Schultern', look: 'runde ruhige Augen, glattes offenes Haar, feine spitze Kinnlinie', setting: 'Heller ländlicher Vorplatz' }
    },
    {
      id: 'owrell-jernigan', name: 'Owrell Jernigan', sex: 'male', birth: 1708,
      notes: 'Owrell führt im Zweig Cynfors die jungen Arbeitspferde an die Deichsel heran. Er lässt ihnen viel Zeit, sich an das Geräusch zu gewöhnen.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'braun', clothing: 'schlichter olivbrauner Wollrock', look: 'breite Nase, weiche kurze Locken, abgeklärte Miene', setting: 'Weidezufahrt mit hölzerner Deichsel im Hintergrund' }
    },
    {
      id: 'tegella-jernigan', name: 'Tegella Jernigan', sex: 'female', birth: 1711,
      notes: 'Tegella heiratete fort und führt den Briefwechsel ihres Zweigs mit ihrem Vater Cynfor weiter.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'bernstein', clothing: 'torfbraune Weste und helles Leinentuch', look: 'weiche Wangen, offener halb gebundener Zopf, ruhige aufgeweckte Augen', setting: 'Treppe unter einem ländlichen Vordach' }
    },
    {
      id: 'gwaen-jernigan', name: 'Gwaen Jernigan', sex: 'male', birth: 1713,
      notes: 'Gwaen ist ledig. Er betreut junge Tiere auf der Weide und schreibt auf, an welche Menschen sie sich ohne Zögern herantrauen.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'grün', clothing: 'schiefergrauer Wollmantel mit grobem Leinenkragen', look: 'schmales Gesicht, kurz gewelltes Haar, zurückhaltender prüfender Blick', setting: 'Niedrige Weidehecke im kühlen Morgenlicht' }
    },
    {
      id: 'donnic-jernigan', name: 'Donnic Jernigan', sex: 'male', birth: 1714,
      notes: 'Donnic läuft die Wege zwischen Stall und Außenkoppeln ab. Er kennt die Übergänge, die bei hohem Wasser noch trocken bleiben.',
      watchDuty: 'Bei der Ortswache von Llysfaen begleitet er die Streife auf den Wegen zwischen den Höfen. Den Fuhrleuten zeigt er nach Starkregen die trockenen Übergänge.',
      appearance: { hairColor: 'dunkles Kastanienbraun', eyeColor: 'bernstein', clothing: 'abgetragene feldgrüne Kurzweste', look: 'kantige Brauen, dichtes kurzes welliges Haar, freundlicher schräger Blick', setting: 'Heckenweg zu den Außenkoppeln' }
    },
    {
      id: 'idwren-jernigan', name: 'Idwren Jernigan', sex: 'male', birth: 1718,
      notes: 'Idwren war klein, als Tyrfydd starb. Inzwischen kümmert er sich um Gurte, Riemen und Knoten für die Pferdewägen.',
      appearance: { hairColor: 'braun', eyeColor: 'bernstein', clothing: 'schieferblaue Wollweste mit nachgearbeitetem Kragen', look: 'lange gerade Brauen, dunkle lockere Haare, still konzentrierte Miene', setting: 'Gedeckter hölzerner Wagenunterstand' }
    },
    {
      id: 'branfyr-jernigan', name: 'Branfyr Jernigan', sex: 'male', birth: 1727,
      notes: 'Branfyr wächst in Cynfors Zweig auf. Auf kleinen Wegen am Hof übt er, im Schritt neben einem Pferd zu bleiben, ohne es am Strick zu ziehen.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'bernstein', clothing: 'nachtblauer Wollkittel über hellem Leinen', look: 'jugendlich schmales Gesicht, gerader Pony, aufmerksam aber gelassen', setting: 'Lichtstreifen zwischen offenen Stallflügeln' },
      sourceCorrections: {
        lineageRole: ['mainline'],
        notes: ['Branfyr ist Bedwyrs ältestes Kind. Auf kleinen Wegen am Hof übt er, im Schritt neben einem Pferd zu bleiben, ohne es am Strick zu ziehen.']
      }
    },
    {
      id: 'derena-jernigan', name: 'Derena Jernigan', sex: 'female', birth: 1729,
      notes: 'Derena zeichnet im Kopf die weißen Abzeichen der Pferde nach. Bei Tieren mit sehr ähnlicher Fellfarbe kennt sie den Unterschied am schnellsten.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'einfacher petrolfarbener Wollrock und beiges Tuch', look: 'jugendliche breite Stirn, halblanges leicht gewelltes Haar, still neugierige Augen', setting: 'Sonnige Stalltür mit matter Holzmaserung' }
    },
    {
      id: 'ithwyn-jernigan', name: 'Ithwyn Jernigan', sex: 'female', birth: 1733,
      notes: 'Ithwyn zählt die Stalltüren mit, wenn sie zu den Fohlen hinübergeht.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'bernstein', clothing: 'braunblauer Kinderkittel mit naturfarbenem Saum', look: 'rundes Kindergesicht, zwei kurze Zöpfe, ruhiger neugieriger Blick', setting: 'Holzschwelle im hellen Stallgang' }
    },
    {
      id: 'maerdan-jernigan', name: 'Maerdan Jernigan', sex: 'male', birth: 1737,
      notes: 'Maerdan wächst noch in der Kinderstube am Gestüt auf.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'einfacher brauner Kinderkittel über Leinen', look: 'rundes Kleinkindgesicht, weiche braune Kurzhaare, freundlicher ruhiger Blick', setting: 'Helle Fensterbank der Kinderstube ohne sichtbare Spielzeuge' }
    },
    {
      id: 'rheuneth-jernigan', name: 'Rheuneth Jernigan', sex: 'female', birth: 1732,
      notes: 'Rheuneth kennt den besten Platz, von dem aus man die Koppeln überblickt, ohne im Weg zu stehen.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'schlichter blaugrauer Kinderrock', look: 'kleines lebendiges Gesicht, brauner schulterlanger gewellter Bob, fröhliche Augen', setting: 'Hofmauer am Zaun zur Pferdeweide' }
    },
    {
      id: 'gwyneth-jernigan', name: 'Gwyneth Jernigan', sex: 'female', birth: 1736,
      notes: 'Gwyneth bleibt gern am Hofbrunnen stehen und lauscht, wenn die Älteren dort die Eimer füllen.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'bernstein', clothing: 'wollener rostbrauner Kinderkittel', look: 'weiches Kindergesicht, lockere kurze Zöpfe, leichtes Lächeln', setting: 'Schattige Ecke in der Hofstube' }
    },
    {
      id: 'elion-jernigan', name: 'Elion Jernigan', sex: 'male', birth: 1739,
      notes: 'Elion ist das jüngste Kind von Ilars Zweig.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'einfaches helles Leinenhemd und Wolltuch', look: 'ruhiges Babygesicht mit feinem braunem Haar und großen warmen Augen', setting: 'Warmes Fensterlicht in der Hofstube' }
    },
    {
      id: 'elwran-jernigan', name: 'Elwran Jernigan', sex: 'male', birth: 1735,
      notes: 'Elwran erkennt die älteren Zugpferde an der Länge ihrer Schritte.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'kleiner dunkelgrüner Wollkittel', look: 'brauner rundlicher Kurzhaarschnitt, breite Kinderwangen, nachdenklicher Blick', setting: 'Heller zum Hof gewandter Fensterplatz' }
    },
    {
      id: 'mairwyn-jernigan', name: 'Mairwyn Jernigan', sex: 'female', birth: 1738,
      notes: 'Mairwyn ist die jüngere Schwester von Elwran.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'grün', clothing: 'einfach gedecktes blaues Kindergewand', look: 'kleines rundes Gesicht mit weichen Locken, ausgeglichener Blick', setting: 'Kinderstube mit hölzernem Fensterrahmen' }
    }
  ],
  unions: [
    { person: 'cered-jernigan', start: 1672, children: ['tegon-jernigan', 'hefrun-jernigan', 'arddur-jernigan', 'dewena-jernigan'], continuingChild: 'tegon-jernigan', ended: true },
    { person: 'melys-jernigan', start: 1675, children: [], marriedAway: true, ended: true },
    { person: 'gweran-jernigan', start: 1680, children: ['cynfor-jernigan', 'aelwra-jernigan', 'tyrfydd-jernigan'], continuingChild: 'cynfor-jernigan', ended: true },
    { person: 'tegon-jernigan', start: 1699, children: ['bedwyr-jernigan', 'nerdda-jernigan', 'ilar-jernigan', 'meraith-jernigan'], continuingChild: 'bedwyr-jernigan', ended: true },
    { person: 'hefrun-jernigan', start: 1703, children: [], marriedAway: true, ended: true },
    { person: 'arddur-jernigan', start: 1707, children: [], ended: true },
    { person: 'dewena-jernigan', start: 1711, children: [], marriedAway: true },
    { person: 'cynfor-jernigan', partner: { birth: 1680 }, start: 1707, children: ['owrell-jernigan', 'tegella-jernigan', 'gwaen-jernigan', 'donnic-jernigan', 'branfyr-jernigan'], continuingChild: 'owrell-jernigan' },
    { person: 'aelwra-jernigan', start: 1713, children: [], marriedAway: true },
    { person: 'tyrfydd-jernigan', start: 1717, children: ['idwren-jernigan'], continuingChild: 'idwren-jernigan', ended: true },
    { person: 'bedwyr-jernigan', partner: { birth: 1698 }, start: 1726, children: ['derena-jernigan', 'ithwyn-jernigan'] },
    { person: 'nerdda-jernigan', start: 1727, children: [], marriedAway: true },
    { person: 'ilar-jernigan', partner: { birth: 1703 }, start: 1730, children: ['rheuneth-jernigan', 'gwyneth-jernigan', 'maerdan-jernigan', 'elion-jernigan'] },
    { person: 'meraith-jernigan', start: 1735, children: [], marriedAway: true },
    { person: 'owrell-jernigan', partner: { birth: 1707 }, start: 1734, children: ['elwran-jernigan', 'mairwyn-jernigan'] },
    { person: 'tegella-jernigan', start: 1738, children: [], marriedAway: true }
  ]
});
