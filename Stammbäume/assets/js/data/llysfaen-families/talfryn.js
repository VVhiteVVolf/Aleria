export const TALFRYN_DRAFT = Object.freeze({
  description: 'Die Talfryn führen einen gemischten Hof in Llysfaen. Die Ortsquelle belegt den Hofbesitzer Gareth Talfryn und seinen Sohn Eilian als Hoferben. Ergänzte Angehörige und Familienverbindungen sind genealogische Entwürfe.',
  head: 'gareth-talfryn',
  roots: ['cadfael-talfryn', 'geraun-talfryn'],
  sourceFathers: { 'eilian-talfryn': 'gareth-talfryn' },
  people: [
    {
      id: 'cadfael-talfryn', name: 'Cadfael Talfryn', sex: 'male', birth: 1640, death: 1710, lineageRole: 'mainline',
      notes: 'Cadfael setzte die Hecke an der offenen Seite des Hofes. Im Winter führte er die Pferde dahinter, wo der Wind weniger scharf blies.',
      appearance: { hairColor: 'weiß', eyeColor: 'grüngrau', clothing: 'dunkler Wollrock', look: 'wettergegerbtes kantiges Gesicht', setting: 'südliche Giebelwand des alten Hofes' }
    },
    {
      id: 'geraun-talfryn', name: 'Geraun Talfryn', sex: 'male', birth: 1650, death: 1718,
      notes: 'Geraun spaltete im Herbst das Holz für beide Haushalte. Seine ordentlichste Reihe hob er immer bis zum letzten Frost auf.',
      appearance: { hairColor: 'grau', eyeColor: 'grüngrau', clothing: 'graubrauner Leinenkragen und grobe Wollweste', look: 'breite Nase, weiche Falten, ruhiges Lächeln', setting: 'Holzstapel neben dem Hofschuppen' }
    },
    {
      id: 'bledri-talfryn', name: 'Bledri Talfryn', sex: 'male', birth: 1667, death: 1737, lineageRole: 'mainline',
      notes: 'Bledri ließ das Hoftor neu hängen, als sich die Lieferwagen im Hof zu stauen begannen. Eine seiner behauenen Schwellen liegt noch am Schuppen.',
      appearance: { hairColor: 'weiß', eyeColor: 'graugrün', clothing: 'moorbrauner Arbeitsrock', look: 'längliches ernstes Gesicht und kurze dichte Frisur', setting: 'übersichtlicher Wirtschaftshof mit Holztor' }
    },
    {
      id: 'gwynerth-talfryn', name: 'Gwynerth Talfryn', sex: 'male', birth: 1671, death: 1720,
      notes: 'Gwynerth kannte die trockenen Triften zwischen den Sommerweiden. Im Großen Krieg zog er mit dem Aufgebot und fiel 1720.',
      appearance: { hairColor: 'braun', eyeColor: 'haselgrün', clothing: 'schlichter wetterfester Wollrock über gepolstertem Wams', look: 'fester Blick, dichter Schnurrbart, ausgeprägte Wangen', setting: 'ruhiger Vorhof einer Feldunterkunft' }
    },
    {
      id: 'idruna-talfryn', name: 'Idruna Talfryn', sex: 'female', birth: 1674, death: 1736,
      notes: 'Nach ihrer Heirat pflanzte Idruna am anderen Ende des Dorfes Stecklinge aus ihrem alten Hofgarten. Zur ersten Ernte brachte sie die besten Zwiebeln zu ihrem Bruder.',
      appearance: { hairColor: 'grau', eyeColor: 'grün', clothing: 'rostfarbener Wollrock mit dunkelbraunem Schultertuch', look: 'hellwaches Gesicht und festgezurrter niedriger Zopf', setting: 'schlichter Laubengang eines fremden Hofes' }
    },
    {
      id: 'dewryn-talfryn', name: 'Dewryn Talfryn', sex: 'male', birth: 1677, death: 1720,
      notes: 'Dewryn war mit den Fuhren oft auf den aufgeweichten Straßen unterwegs. Als das Aufgebot auszog, half er beim Transport des Proviants. Er fiel 1720 im Großen Krieg.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'warmbraun', clothing: 'dunkler Reisemantel über wattiertem Wams', look: 'kantige Schläfen, tiefe Augen und knappe Mimik', setting: 'schattiger Unterstand am Weg' }
    },
    {
      id: 'gareth-talfryn', name: 'Gareth Talfryn', sex: 'male', status: 'alive', title: 'Hofbesitzer', lineageRole: 'head',
      notes: 'Gareth führt den Talfryn-Hof zwischen den Höfen der Crewe und der Blevins. Er hält Pferde, Schafe und Schweine und bewirtschaftet einen Gemüsegarten sowie zwei Getreidefelder. Im Dorf ist er für seine Herzlichkeit und seine Nachdenklichkeit bekannt. Mit Urien Crewe verband ihn eine enge Freundschaft. Seit Uriens Tod besucht und unterstützt er dessen Tochter Anwen. Sein Sohn Eilian ist Hoferbe. Gareth überlässt es Eilian und Anwen, welche Nähe sie zueinander finden.',
      sourceCorrections: {
        birth: ['1694'],
        title: ['Hofoberhaupt'],
        notes: ['Gareth bewirtschaftet Hof Talfryn und genießt im Dorfrat Vertrauen. Er hilft Anwen Crewe aus alter Freundschaft zu ihrem Vater Urien. Seine Einordnung in diese Familienlinie und sein Geburtsjahr sind Entwurf.']
      },
      appearance: { hairColor: 'grau', clothing: 'braune Weste, helles Leinenhemd und ockerfarbenes Halstuch', look: 'graue Locken und kurzer grauer Vollbart, breite Wangen und herzhaftes Lächeln', setting: 'mit Hirtenstab vor einem steinernen Hof im Weideland' }
    },
    {
      id: 'elisedd-talfryn', name: 'Elisedd Talfryn', sex: 'male', birth: 1698, title: 'Gemüsebau und Gerätepflege',
      notes: 'Elisedd setzt die neuen Gerätestiele ein, sobald die Feldarbeit ruht. Wer ihm eine stumpfe Hacke bringt, geht bisweilen noch mit einem Bündel Lauch nach Hause.',
      appearance: { hairColor: 'haselnussbraun', eyeColor: 'grün', clothing: 'raue salbeigrüne Arbeitsweste', look: 'weiches quadratisches Gesicht, kurzer glatt gekämmter Bart', setting: 'Werkbank an der Gartenseite' }
    },
    {
      id: 'gwennan-talfryn', name: 'Gwennan Talfryn', sex: 'female', birth: 1702,
      notes: 'Gwennan lebt seit ihrer Heirat auf einem anderen Hof. Bei ihren Besuchen tauscht sie mit Elisedd Saatgut und vergleicht, was in den beiden Gärten besser wächst.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'haselgrün', clothing: 'warm-schieferblaues Leinenkleid', look: 'niedrig gebundener Zopf, klare Wangen und selbstsicherer Blick', setting: 'ruhige Türschwelle ihres heutigen Hofes' }
    },
    {
      id: 'tegarin-talfryn', name: 'Tegarin Talfryn', sex: 'male', birth: 1702, title: 'Vieh und Weidewechsel',
      notes: 'Tegarin führt das Vieh auf die trockene Weide, sobald der Bach übertritt. Er erkennt die eigenen Schafe auch im Gedränge vor dem Tor am Gang.',
      appearance: { hairColor: 'zimtbraun', eyeColor: 'haselgrün', clothing: 'warmes ecrufarbenes Wochenwams', look: 'leicht gewelltes Haar, freundliche und fragende Mimik', setting: 'Wirtschaftshof mit ruhiger Hecke' }
    },
    {
      id: 'maelyth-talfryn', name: 'Maelyth Talfryn', sex: 'female', birth: 1704,
      notes: 'Maelyth lernte auf Hof Talfryn, Äpfel so einzulagern, dass sie bis zum Frost halten. In ihrem heutigen Haushalt ist ihr das obere Regal dafür vorbehalten.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'grün', clothing: 'dunkles violettbraunes Wollkleid', look: 'markante Brauen, sanfte spitze Kinnform und geschlossene Flechtfrisur', setting: 'überdachter Hofgang ihres heutigen Hauses' }
    },
    {
      id: 'maedwyn-talfryn', name: 'Maedwyn Talfryn', sex: 'male', birth: 1705, title: 'Pflege der Jungtiere',
      notes: 'Wenn ein Lamm kaum auf den Beinen bleibt, liegt in Maedwyns Stallecke schon trockenes Stroh bereit. Er ist derjenige, den man dafür auch nachts weckt.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'braun', clothing: 'kurzer dunkelgrüner Wollrock', look: 'kräftige Brauen, runder Unterkiefer und feine Lachfalten', setting: 'offene Stalltür mit Innenhof im Hintergrund' }
    },
    {
      id: 'sioned-talfryn', name: 'Sioned Talfryn', sex: 'female', birth: 1709,
      notes: 'Sioned lebt seit ihrer Heirat außerhalb des Talfryn-Haushalts. Bei ihrem Besuch zur Ernte bringt sie meistens Brot für die Leute auf dem Feld mit.',
      appearance: { hairColor: 'braun', eyeColor: 'grüngrau', clothing: 'warmes gelbbraunes Leinenkleid mit grünem Wolltuch', look: 'runde Wangen, locker aufgestecktes Haar und freundlicher Blick', setting: 'Steinschwelle mit Laub im Hintergrund' }
    },
    {
      id: 'neddan-talfryn', name: 'Neddan Talfryn', sex: 'male', birth: 1713, title: 'Acker- und Fuhrarbeit',
      notes: 'Neddan ist der Erste auf dem Feld, wenn die Furche trocken genug ist. Am Wagen erkennt er schon am Rattern, an welchem Rad sich ein Keil gelockert hat.',
      appearance: { hairColor: 'mittelbraun', eyeColor: 'braun', clothing: 'dunkelolivfarbener Arbeitsrock', look: 'dichtes Stirnhaar, schmaler Kiefer und offenes Lachen', setting: 'typischer Feldweg bei den Dorfweiden' }
    },
    {
      id: 'eilian-talfryn', name: 'Eilian Talfryn', sex: 'male', status: 'alive', title: 'Hoferbe', lineageRole: 'mainline',
      notes: 'Eilian ist Gareths Sohn und Hoferbe. Er wuchs mit Anwen Crewe, Cadoc Glyn, Taliesin Jernigan und Garan Blevins auf. Heute hilft er beim Viehtrieb, beim Zäuneflicken und beim Holzspalten. In Llysfaen kennt man ihn für seine Hilfsbereitschaft, seine Flöte und die Zwiegespräche mit seinen Ziegen. Anwen ist seine Jugendfreundin. Im Dorf wird auch über seine Zuneigung zu Tilly Brogar gesprochen.',
      appearance: { hairColor: 'kupferrot', eyeColor: 'olivgrün', clothing: 'braune Weste, helles Leinenhemd und ockerfarbenes Halstuch', look: 'kupferrote Locken und kurzer Kinnbart, runde Wangen und offenes Lächeln', setting: 'mit Hirtenstab vor einem steinernen Hof im Weideland' }
    },
    {
      id: 'enid-talfryn', name: 'Enid Talfryn', sex: 'female', birth: 1721, title: 'Apfelgarten und Kräuterbeete',
      notes: 'Enid kennt für jede Apfelsorte den richtigen Lagerplatz. Die kleinsten, stark duftenden Früchte lässt sie für die Küche am längsten hängen.',
      appearance: { hairColor: 'warmes Braun', eyeColor: 'grün', clothing: 'leichtes rostfarbenes Wollkleid und Leinen', look: 'seitlich geflochtenes Haar, schmale helle Wangen, versonnenes Lächeln', setting: 'Apfelgarten mit weich umrissener Steinmauer' }
    },
    {
      id: 'llewyn-talfryn', name: 'Llewyn Talfryn', sex: 'male', birth: 1724,
      notes: 'Llewyn geht mit Gareth an den Zaun, wenn eine Koppel abgesteckt wird. Sein Vater muss oft mitten auf dem Weg stehen bleiben, weil Llewyn noch wissen will, wo die alte Grenze verlief.',
      sourceCorrections: { lineageRole: ['mainline'] },
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'grüngrau', clothing: 'schlichtes feldgrünes Wams', look: 'jugendlich rundes Kinn, abstehende Haarsträhne, fragender Ausdruck', setting: 'Pfad zum Ziehbrunnen im Tageslicht' }
    },
    {
      id: 'lowri-talfryn', name: 'Lowri Talfryn', sex: 'female', birth: 1731,
      notes: 'Lowri hört den Wacholderhasen zuerst, wenn er durchs trockene Laub läuft. Sie kennt die Stellen, an denen er unter der Hecke durchschlüpft.',
      appearance: { hairColor: 'braun', eyeColor: 'haselgrün', clothing: 'lehmrotes Kinderwams über hellem Hemd', look: 'runde Kinderwangen, kurze seitlich geflochtene Zöpfe, erwartungsvoller Blick', setting: 'ruhiger Hausgarten mit Holzzaun' }
    },
    {
      id: 'rhunell-talfryn', name: 'Rhunell Talfryn', sex: 'female', birth: 1727,
      notes: 'Rhunell bindet die Kräuter zum Trocknen an den Balken. Für die Küchenbündel nimmt sie einen anderen Knoten als für die, die zum Markt gehen.',
      appearance: { hairColor: 'haselnussbraun', eyeColor: 'grün', clothing: 'schlichte hellblaue Kinderwolltunika', look: 'schmale Brauen, wellige bis schulterlange Frisur und ein konzentriertes Lächeln', setting: 'gedeckte Gartenbank neben dem Haus' }
    },
    {
      id: 'ithel-talfryn', name: 'Ithel Talfryn', sex: 'male', birth: 1730,
      notes: 'Ithel setzt sich beim Abwaschen auf die niedrige Steinmauer und zählt die heimkehrenden Schafe. Ab und zu merkt er vor den Erwachsenen, dass eines fehlt.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'grün', clothing: 'graues Kinderleinen mit ockergelber Weste', look: 'rosige runde Wangen, stufiges Stirnhaar, nachdenklicher Blick', setting: 'ruhiger Innenhof mit niedriger Steinwand' }
    },
    {
      id: 'rhydra-talfryn', name: 'Rhydra Talfryn', sex: 'female', birth: 1738,
      notes: 'Rhydra will ans Fenster gehoben werden, sobald draußen die Stalltür aufgeht. Dann kann sie die Tiere auf dem Hof hören.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'grün', clothing: 'hochgeschlossenes moosgrünes Kleinkinderkleid aus weicher Wolle', look: 'kleine Locken, volle Kinderwangen, ruhiger neugieriger Blick', setting: 'sanftes Fensterlicht in einer schlichten Hauskammer' }
    },
    {
      id: 'amaeth-talfryn', name: 'Amaeth Talfryn', sex: 'male', birth: 1730,
      notes: 'Amaeth darf morgens das Tor für seinen Vater aufhalten. Anschließend sucht er am Wegrand nach den glatten Steinen, die beim Schnippen am weitesten springen.',
      appearance: { hairColor: 'zimtbraun', eyeColor: 'haselgrün', clothing: 'schlichtes braunes Kinderwams', look: 'weicher Lockenansatz, sommersprossige Nase, strahlende Augen', setting: 'Hofdurchgang mit unscharfem Garten dahinter' }
    },
    {
      id: 'eilwen-talfryn', name: 'Eilwen Talfryn', sex: 'female', birth: 1733,
      notes: 'Eilwen hört gern beim Ausbessern der Weidekörbe zu. Aus den biegsamen Resten flicht sie kleine Ringe und versteckt sie in den Mauerritzen.',
      appearance: { hairColor: 'rotbraun', eyeColor: 'haselgrün', clothing: 'warmgelbes Leinengewand', look: 'zwei kleine gebundene Zöpfe, gerade Stirn, neugierige Mimik', setting: 'graue Steinwand mit leiser Begrünung' }
    },
    {
      id: 'gethli-talfryn', name: 'Gethli Talfryn', sex: 'male', birth: 1735,
      notes: 'Gethli wartet auf der Scheunenschwelle auf seinen Vater Tegarin. Das kleinste der neuen Schafe hat schon auf seine Stimme hören gelernt.',
      appearance: { hairColor: 'braun', eyeColor: 'haselgrün', clothing: 'einfache hellgraue Kinderweste und Leinenhemd', look: 'gerundete Nase, glattes kurzes Haar, vorsichtiges Lächeln', setting: 'Scheunenschwelle mit Tageslicht' }
    }
  ],
  unions: [
    { person: 'cadfael-talfryn', partner: { birth: 1640, death: 1713 }, start: 1666, children: ['bledri-talfryn', 'gwynerth-talfryn', 'idruna-talfryn'], continuingChild: 'bledri-talfryn' },
    { person: 'geraun-talfryn', partner: { birth: 1650, death: 1719 }, start: 1676, children: ['dewryn-talfryn'], continuingChild: 'dewryn-talfryn' },
    { person: 'bledri-talfryn', partner: { birth: 1667, death: 1733 }, start: 1693, children: ['gareth-talfryn', 'elisedd-talfryn', 'gwennan-talfryn'], continuingChild: 'gareth-talfryn' },
    { person: 'gwynerth-talfryn', partner: { birth: 1673, death: 1732 }, start: 1700, children: ['tegarin-talfryn', 'maelyth-talfryn'], continuingChild: 'tegarin-talfryn' },
    { person: 'idruna-talfryn', partner: { birth: 1673, death: 1735 }, start: 1702, children: [], marriedAway: true },
    { person: 'dewryn-talfryn', partner: { birth: 1678, death: 1736 }, start: 1704, children: ['maedwyn-talfryn', 'sioned-talfryn', 'neddan-talfryn'] },
    { person: 'gareth-talfryn', partner: { status: 'alive' }, children: ['enid-talfryn', 'llewyn-talfryn', 'lowri-talfryn'] },
    { person: 'elisedd-talfryn', partner: { birth: 1698, status: 'alive' }, start: 1726, children: ['rhunell-talfryn', 'ithel-talfryn', 'rhydra-talfryn'] },
    { person: 'gwennan-talfryn', partner: { birth: 1702 }, start: 1731, children: [], marriedAway: true },
    { person: 'tegarin-talfryn', partner: { birth: 1702, status: 'alive' }, start: 1729, children: ['amaeth-talfryn', 'eilwen-talfryn', 'gethli-talfryn'] },
    { person: 'maelyth-talfryn', partner: { birth: 1704 }, start: 1734, children: [], marriedAway: true },
    { person: 'sioned-talfryn', partner: { birth: 1708 }, start: 1735, children: [], marriedAway: true }
  ]
});
