export const GLYN_DRAFT = Object.freeze({
  description: 'Meurig Glyn führt einen der ältesten Höfe von Llysfaen. Zum Hof gehören zwei große Getreidefelder, Gemüsebeete und Vieh. Sein Sohn Cadoc ist der Erbe. Die übrigen Zweige und Lebensjahre sind genealogische Entwürfe.',
  head: 'meurig-glyn',
  roots: ['fadwy-glyn', 'owena-glyn'],
  sourceFathers: { 'cadoc-glyn': 'meurig-glyn' },
  people: [
    {
      id: 'fadwy-glyn', name: 'Fadwy Glyn', sex: 'male', birth: 1647, death: 1717,
      notes: 'Fadwy kannte die sumpfigen Stellen am unteren Feld und zog nach jeder langen Regenzeit die Abflüsse nach.',
      appearance: { hairColor: 'weiß', eyeColor: 'grün', clothing: 'dunkler Wollrock und altes Leinenhemd', look: 'wettergegerbtes rundes Gesicht, kurz gekämmtes weißes Haar, stoischer Blick', setting: 'Alte Hofmauer am unteren Feld' }
    },
    {
      id: 'owena-glyn', name: 'Owena Glyn', sex: 'female', birth: 1651, death: 1734, lineageRole: 'mainline',
      notes: 'Owena hielt ihren Zweig am Hof und bestimmte lange, welche Säcke für das kommende Saatjahr zurückgelegt wurden.',
      appearance: { hairColor: 'weiß', eyeColor: 'grün', clothing: 'dunkelgrüne Hoftracht mit cremefarbenem Kragen', look: 'schmales energisches Gesicht und hoch gebundene weiße Haare, klare Augen', setting: 'Seitentür zum Getreidespeicher' }
    },
    {
      id: 'maelfan-glyn', name: 'Maelfan Glyn', sex: 'male', birth: 1675, death: 1720,
      notes: 'Maelfan war auf eigenen und fremden Feldern als zuverlässiger Pflüger bekannt. Er zog mit in den Großen Krieg und kam 1720 ums Leben.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'schlichter ockerbrauner Reisewams', look: 'breite gerade Nase, eng anliegendes braunes Haar, gelassene ernste Miene', setting: 'Windstiller Unterstand am Feldrand' }
    },
    {
      id: 'avella-glyn', name: 'Avella Glyn', sex: 'female', birth: 1681, death: 1739,
      notes: 'Avella heiratete fort. Wenn ihr Herkunftshof gutes Saatgut übrig hatte, tauschte sie es gegen Gemüse ihrer neuen Hofstelle.',
      appearance: { hairColor: 'grau', eyeColor: 'grün', clothing: 'warmes dunkles Wolltuch über Leinen', look: 'hohe Schläfen, zusammengenommene graue Zöpfe, mildes Lächeln', setting: 'Heller Eingang zum Kornboden' }
    },
    {
      id: 'teyrin-glyn', name: 'Teyrin Glyn', sex: 'male', birth: 1687, death: 1720,
      notes: 'Teyrin zog mit in den Großen Krieg und starb 1720. Vor seinem Aufbruch hatte er sich um den Zaun der Schweineweide gekümmert.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'abgetragener dunkler Wollrock mit braunem Tuch', look: 'strenger oberer Brauenbogen, schmaler Bart, ruhiger hoher Stirnansatz', setting: 'Ländlicher Bretterverschlag neben Weiden' }
    },
    {
      id: 'iorfael-glyn', name: 'Iorfael Glyn', sex: 'male', birth: 1678, death: 1735, lineageRole: 'mainline',
      notes: 'Iorfael lernte von Owena, die Saat für beide Felder rechtzeitig zu sichern. Er führte das Hofbuch, bevor Meurig den Betrieb übernahm.',
      appearance: { hairColor: 'grau', eyeColor: 'grün', clothing: 'dunkler neutraler Wollrock mit flachem Kragen', look: 'kräftiger Nasenrücken, seitlich gescheiteltes graues Haar, nüchtern aber wach', setting: 'Alte Stube mit der Balkentür zum Hof' }
    },
    {
      id: 'eirwen-glyn', name: 'Eirwen Glyn', sex: 'female', birth: 1681,
      notes: 'Eirwen lebt nach ihrer Heirat auf einer anderen Hofstelle. Bei ihren Besuchen fragt sie zuerst nach dem Zustand der Gässel und Zäune.',
      appearance: { hairColor: 'grau', eyeColor: 'braun', clothing: 'tiefbraune Wollschulter und cremefarbenes Tuch', look: 'breites fein gealtertes Gesicht, hoher loser grauer Knoten, aufmerksamer schräger Blick', setting: 'Alter Holzzaun an einem Nachbarhof' }
    },
    {
      id: 'lleowen-glyn', name: 'Lleowen Glyn', sex: 'female', birth: 1684,
      notes: 'Lleowen blieb auf dem Hof. Sie ordnet die Gemüsebeete und hält im Winter Saatgut für mehrere Haushalte getrennt trocken.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'gedeckte grüne und elfenbeinfarbene bäuerliche Wollschichten', look: 'rundes freundliches Gesicht, dunkles braunes Haar im lockeren geflochtenen Kranz, offene bestimmte Miene', setting: 'Holzzaun am Hofgarten' }
    },
    {
      id: 'meurig-glyn', name: 'Meurig Glyn', sex: 'male', status: 'alive', title: 'Hofbesitzer', lineageRole: 'head',
      notes: 'Meurig fordert auf seinem Hof viel und entlohnt seine Leute großzügig. Eine schwere Verletzung verhinderte, dass er als Milwr in den Krieg gegen Ceitheach zog. Sein alter Rivale Iestin Blevins stichelt deswegen bis heute. Meurig wünscht sich eine Ehe seines Sohnes Cadoc mit Anwen Crewe, um die benachbarten Höfe zu verbinden.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'graubraun', clothing: 'braune Weste über hellem Leinen und braune Arbeitshandschuhe', look: 'weit zurückweichender Haaransatz, kurzer Vollbart und kräftige Brauen, prüfender Blick', setting: 'Wirtschaftshof der Glyn bei den Viehweiden' },
      sourceCorrections: {
        birth: ['1705'],
        notes: ['Als Besitzer von Hof Glyn im Llysfaener Gewerbeverzeichnis und durch seinen Aushang zur Arbeitersuche belegt. Seine hier eingetragenen Lebensjahre und Verwandtschaften sind Entwurf.']
      }
    },
    {
      id: 'cadoc-glyn', name: 'Cadoc Glyn', sex: 'male', status: 'alive', title: 'Hoferbe', lineageRole: 'mainline',
      notes: 'Cadoc ist Meurigs Sohn und Erbe. Er arbeitet früh auf dem Feld, trägt schwere Getreidesäcke und lenkt störrische Ochsen mit ruhiger Stimme. Anwen Crewe kennt er seit der Kindheit. Er liebt sie und würde sie auch ohne den Vorteil für die Höfe heiraten.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'braun', clothing: 'ärmelloses helles Leinen, braunes Halstuch und Hosenträger, runder Blattanhänger', look: 'kurzes Haar, Bartschatten, breiter kräftiger Körperbau und freundliches Lächeln', setting: 'Wirtschaftshof der Glyn' }
    },
    {
      id: 'ceryna-glyn', name: 'Ceryna Glyn', sex: 'female', birth: 1708,
      notes: 'Ceryna heiratete fort. Sie schickt Meurig im Herbst Nachricht über den Zustand der Feldwege an ihrem neuen Wohnort.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'weinbrauner Wollrock mit beigem Halstuch', look: 'glattes dunkelbraunes Haar seitlich zusammengebunden, hohe Wangenknochen, ruhige offene Miene', setting: 'Lehmsteinwand unter einem schlichten Vordach' }
    },
    {
      id: 'rheithor-glyn', name: 'Rheithor Glyn', sex: 'male', birth: 1710,
      notes: 'Rheithor hält Stall und Viehtränken instand. In einer Nacht mit Frost geht er zuerst zu den jüngsten Tieren der Herde.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'ockerbraune Bauernweste und Naturleinen', look: 'braunes kurz geschnittenes Haar, hohe breite Wangenknochen, still beobachtender Ausdruck', setting: 'Wettergegerbte Bretter einer gedeckten Scheune' }
    },
    {
      id: 'heddan-glyn', name: 'Heddan Glyn', sex: 'male', birth: 1713,
      notes: 'Heddan ist ledig. Er teilt seine Arbeit zwischen Getreidefeld und Schafweide auf und bringt neue Knechte in die Arbeitsgänge ein.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'abgetragenes dunkelgrünes Oberhemd', look: 'kastanienbraune lockige Haare, langes kantiges Gesicht, stiller halb fragender Blick', setting: 'Verhangener Morgen am Feldrand' }
    },
    {
      id: 'selyf-glyn', name: 'Selyf Glyn', sex: 'male', birth: 1717,
      notes: 'Selyf geht auf den beiden großen Feldern die Pflugfurchen nach. Er liest an den Schollen ab, wo sich nach dem Regen das Wasser hält.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'wollener schieferbrauner Kittel', look: 'grobe braune Locken, schmale Oberlippe, ruhiger konzentrierter Gesichtsausdruck', setting: 'Weg zwischen den Feldhecken' }
    },
    {
      id: 'eridwen-glyn', name: 'Eridwen Glyn', sex: 'female', birth: 1702,
      notes: 'Seit ihrer Heirat lebt Eridwen auf einer anderen Hofstelle. Sie schickt ihrer Familie Neuigkeiten aus dem Dorf, sobald der erste Sack ihres Korns gemahlen ist.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'warmes braunes Wolltuch mit geflicktem Saum', look: 'langes Gesicht mit runden Lidern, glattes braunes Haar unter schlichtem Tuch, freundlicher ruhiger Blick', setting: 'Eingang zum Mühlenhof' }
    },
    {
      id: 'aethon-glyn', name: 'Aethon Glyn', sex: 'male', birth: 1704,
      notes: 'Aethon führt Maelfans Zweig fort. Er kümmert sich mit seiner Familie um einen Teil der Schafe und hilft zur Ernte drüben am Haupthof.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'grober waldbrauner Bauernrock', look: 'breites sanftes Gesicht, dichtes braunes Haar und kurzer Bart, unaufgeregte Mimik', setting: 'Schafweide aus Sicht eines offenen Holzstalls' }
    },
    {
      id: 'elenor-glyn', name: 'Elenor Glyn', sex: 'female', birth: 1712,
      notes: 'Elenor lebt seit ihrer Heirat fort vom Hof. Sie überließ Tegryn die Arbeit an den Beeten, bevor sie den Haushalt wechselte.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'dunkelroter schlichter Wollkittel mit naturfarbenem Schultertuch', look: 'weiche Wangen, dunkelbraunes Haar mit halber Hochsteckfrisur, ernsthaftes sanftes Auftreten', setting: 'Bauernhaustür im bedeckten Tageslicht' }
    },
    {
      id: 'tegryn-glyn', name: 'Tegryn Glyn', sex: 'female', birth: 1714,
      notes: 'Tegryn hilft ihrer Mutter Lleowen im Gemüsegarten. Sie merkt sich, welche Stücke Erde in trockenen Wochen trotzdem feucht bleiben.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'olivgrünes Wolloberteil und schlichtes Leinen', look: 'eckige Wangenlinie, braune mittellange Haare, kleine unaufdringliche Steckfrisur, konzentrierter Blick', setting: 'Niedrige Mauer am Gemüsegarten' }
    },
    {
      id: 'cynred-glyn', name: 'Cynred Glyn', sex: 'male', birth: 1723,
      notes: 'Cynred kennt die jungen Rinder nach ihrem Gang. Zwischen den Feldern hütet er sie auf den schmalen Triften.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'dunkelbraune Arbeitsweste mit schieferfarbenem Wolltuch', look: 'junger ovaler Kopf, unregelmäßig brauner Pony, etwas ungeduldige, ruhige Miene', setting: 'Schmaler Weidepfad zwischen Hecken' }
    },
    {
      id: 'madlen-glyn', name: 'Madlen Glyn', sex: 'female', birth: 1732,
      notes: 'Madlen ist Meurigs Tochter. Die Namen der Hofschafe merkt sie sich schneller als ihre Abzeichen.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'dunkelgrüner Kinderkittel mit Leinenkragen', look: 'jugendlich rundes Gesicht, brauner halblanger Zopf, lebendige freundliche Augen', setting: 'Schlichte Holztüren am Viehstall' },
      sourceCorrections: { notes: ['Madlen ist Meurigs ältestes Kind. Die Namen der Hofschafe merkt sie sich schneller als ihre Abzeichen.'] }
    },
    {
      id: 'brennor-glyn', name: 'Brennor Glyn', sex: 'male', birth: 1736,
      notes: 'Brennor weiß, welche Bank auf dem Hof den ersten warmen Sonnenfleck bekommt.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'schlichter brauner Kinderkittel', look: 'rundes junges Kindergesicht, kurz gelocktes braunes Haar, warm wacher Blick', setting: 'Fensterlicht in der Hofstube' }
    },
    {
      id: 'ionaith-glyn', name: 'Ionaith Glyn', sex: 'female', birth: 1739,
      notes: 'Ionaith ist Meurigs jüngstes Kind.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'weiches ungefärbtes Leinentuch', look: 'rundes Babygesicht mit feinem braunem Haar, sanft aufmerksame Augen', setting: 'Helles Stück Wand in der Kinderstube' }
    },
    {
      id: 'aelwyn-glyn', name: 'Aelwyn Glyn', sex: 'female', birth: 1737,
      notes: 'Aelwyn ist Rheithors ältere Tochter. Sie sieht den Jüngeren im Stall gern bei der Arbeit zu.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'einfacher rostbrauner Kinderrock', look: 'kleines rundes Kindergesicht, dunkler Bob und vorsichtige neugierige Augen', setting: 'Fensternische zum Wirtschaftshof' }
    },
    {
      id: 'ceirwen-glyn', name: 'Ceirwen Glyn', sex: 'female', birth: 1739,
      notes: 'Ceirwen ist Aelwyns jüngere Schwester.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'leichtes cremefarbenes Leinen und ein braunes Wolltuch', look: 'kleines Babygesicht und sehr feines braunes Haar, rund und wach', setting: 'Ruhige Stube mit warmem Fensterlicht' }
    },
    {
      id: 'neirin-glyn', name: 'Neirin Glyn', sex: 'male', birth: 1731,
      notes: 'Neirin begleitet Aethon zur Schafweide. Wenn er hört, dass die Älteren Hilfe brauchen, holt er seine Geschwister zusammen.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'ländlicher schieferblauer Kinderwams', look: 'länglich jugendliches Gesicht mit braunem Bürstenschnitt, gerader freundlicher Blick', setting: 'Heller offener Unterstand an der Weide' }
    },
    {
      id: 'temryn-glyn', name: 'Temryn Glyn', sex: 'male', birth: 1734,
      notes: 'Temryn kennt die Trittsteine am Bach und zeigt Helwen den kürzesten Weg zurück zum Haus.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'schlichter olivbrauner Kinderkittel', look: 'braune wellige Kurzhaarfrisur, runde Wangen, frech neugieriger Blick', setting: 'Niedriger Weidezaun mit weichem Tageslicht' }
    },
    {
      id: 'helwen-glyn', name: 'Helwen Glyn', sex: 'female', birth: 1737,
      notes: 'Helwen begleitet die Geschwister gern ein kurzes Stück zur Weide.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'hellbraunes Kinderkleid aus dicker Wolle', look: 'kleines rundes Kindergesicht, biegsame braune Locken, still freundliche Augen', setting: 'Haustür im sanften Morgenlicht' }
    }
  ],
  unions: [
    { person: 'fadwy-glyn', start: 1674, children: ['maelfan-glyn', 'avella-glyn', 'teyrin-glyn'], continuingChild: 'maelfan-glyn', ended: true },
    { person: 'owena-glyn', start: 1677, children: ['iorfael-glyn', 'eirwen-glyn', 'lleowen-glyn'], continuingChild: 'iorfael-glyn', ended: true },
    { person: 'maelfan-glyn', start: 1701, children: ['eridwen-glyn', 'aethon-glyn'], continuingChild: 'aethon-glyn', ended: true },
    { person: 'avella-glyn', start: 1707, children: [], marriedAway: true, ended: true },
    { person: 'iorfael-glyn', start: 1704, children: ['meurig-glyn', 'ceryna-glyn', 'rheithor-glyn', 'heddan-glyn', 'selyf-glyn'], continuingChild: 'meurig-glyn', ended: true },
    { person: 'eirwen-glyn', start: 1707, children: [], marriedAway: true },
    { person: 'lleowen-glyn', partner: { birth: 1683 }, start: 1710, children: ['elenor-glyn', 'tegryn-glyn', 'cynred-glyn'] },
    { person: 'meurig-glyn', partner: { birth: 1703 }, start: 1731, children: ['madlen-glyn', 'brennor-glyn', 'ionaith-glyn'] },
    { person: 'ceryna-glyn', start: 1734, children: [], marriedAway: true },
    { person: 'rheithor-glyn', partner: { birth: 1708 }, start: 1736, children: ['aelwyn-glyn', 'ceirwen-glyn'] },
    { person: 'eridwen-glyn', start: 1728, children: [], marriedAway: true },
    { person: 'aethon-glyn', partner: { birth: 1703 }, start: 1730, children: ['neirin-glyn', 'temryn-glyn', 'helwen-glyn'] },
    { person: 'elenor-glyn', start: 1738, children: [], marriedAway: true }
  ]
});
