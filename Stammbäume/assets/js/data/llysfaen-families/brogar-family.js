export const BROGAR_DRAFT = Object.freeze({
  description: 'Malwyn Brogar ist der Wirt der Weißen Drachin in Llysfaen. Seine Frau Marve, geborene Crewe, führt die Küche. Ihre Töchter Tilly und Nadya arbeiten im Ausschank, und nach dem Hauptandrang spielt Nadya Laute. Daneben gehören zum Haus zwei Seitenzweige mit eigenen Haushalten.',
  head: 'malwyn-brogar',
  roots: ['dafrel-brogar', 'tewrys-brogar'],
  people: [
    {
      id: 'dafrel-brogar', name: 'Dafrel Brogar', sex: 'male', birth: 1648, death: 1723, lineageRole: 'mainline',
      notes: 'Dafrel konnte aus einem geborstenen Henkel noch einen Haken für die Küchenwand machen. Er schrieb Dinge, die zu reparieren waren, mit Kohle an die Kellertür.',
      appearance: { hairColor: 'graubraun', eyeColor: 'braun', clothing: 'dunkelgrüne schlichte Wollweste und helles Leinenhemd', look: 'älterer Mann mit breitem gutmütigem Gesicht, kurzen graubraunen Haaren und struppigem Bart', setting: 'stille kühle Vorratsstube' }
    },
    {
      id: 'tewrys-brogar', name: 'Tewrys Brogar', sex: 'male', birth: 1651, death: 1717,
      notes: 'Dafrels Bruder arbeitete mit Holz. Er setzte lose Dielen wieder ein und kennzeichnete die guten Reststücke mit einem schrägen Kohlestrich.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'dunkle schlichte Wolljacke mit aufgekrempelten Ärmeln', look: '66-jähriger Mann mit schmalem Gesicht und glatt zurückgelegtem grauem Haar', setting: 'gedeckte Holzwerkstatt im weichen Tageslicht' }
    },
    {
      id: 'rhoswyne-brogar', name: 'Rhoswyne Brogar', sex: 'female', birth: 1679,
      notes: 'Malwyns ältere Schwester heiratete in ein anderes Haus. Wenn sie in der Drachin einkehrt, hört sie ihrer Nichte Nadya gern bei den alten Liedern zu.',
      appearance: { hairColor: 'graubraun', eyeColor: 'braun', clothing: 'warmes graubraunes Wollkleid mit hellgrünem Untertuch', look: '61-jährige Frau mit geradem Rücken, breitem tief gebundenem Zopf und lachenden Augen', setting: 'ruhiges Fenster eines älteren ländlichen Hauses' }
    },
    {
      id: 'malwyn-brogar', name: 'Malwyn Brogar', sex: 'male', birth: 1683, title: 'Wirt der Weißen Drachin', lineageRole: 'head',
      notes: 'Malwyn besitzt die Weiße Drachin. Mit seinem lauten Lachen und bissigen Humor schlichtet er manchen Streit zwischen den Höfen, und Brinthan Argall sucht abends oft seinen Rat. Durch seine Ehe mit Marve ist er Uriens Schwager und Anwens Onkel. Wer seine Nichte schlechtredet, bekommt bei ihm keinen Nachschank. Im Erzähleinstieg der Ortsakte steht auch die Namensform Maldwyn.',
      sourceCorrections: {
        notes: ['Malwyn führt die Weiße Drachin mit seiner Frau Marve. Im Fließtext der Ortsakte erscheint sein Name auch als Maldwyn. Beide unterzeichnen einen Aushang zur Unterstützung des Stalljungen Bobi.']
      },
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'braun', clothing: 'rotbraune Schankweste über hellem Leinenhemd, dunkelblauer Gürtel und Arbeitsschürze', look: 'stämmiger Wirt mit breiten Schultern, zurückgestrichenem Haar, kräftigem dunklem Vollbart und einem breiten, verschmitzten Lachen', setting: 'Gastraum der Weißen Drachin mit dunklem Holz und warmem Licht' }
    },
    {
      id: 'marve-brogar', name: 'Marve Brogar', sex: 'female', birth: 1684, familyRole: 'married', title: 'Köchin und Hausherrin der Weißen Drachin',
      notes: 'Marve Brogar, geborene Crewe, ist Uriens Schwester und Anwens Tante. Sie führt die Küche der Weißen Drachin, wo sie nach den Rezepten ihrer Mutter, Großmutter und der Bäuerinnen ihrer Familie kocht. Wenn Anwen über der Hofarbeit das Essen vergisst, steht mitunter ein dampfender Teller vor ihrer Tür.',
      sourceCorrections: {
        notes: ['Marve führt die Weiße Drachin gemeinsam mit Malwyn. Im gemeinsamen Aushang zur Pferdesuche bietet sie den Helfern ein stilles Wort an.']
      },
      appearance: { hairColor: 'kupferrot', eyeColor: 'braun', clothing: 'ockerfarbenes Schnürmieder über heller Arbeitsbluse und rotbrauner Rock', look: 'kräftige Frau mit rundem, warmem Gesicht, schulterlangem kupferrotem Haar und einem offenen Lächeln', setting: 'Küche der Weißen Drachin mit ruhigem warmem Licht' }
    },
    {
      id: 'elwryn-brogar', name: 'Elwryn Brogar', sex: 'male', birth: 1686, death: 1720,
      notes: 'Malwyns Bruder zog mit einem Aufgebot in den Großen Krieg und fiel 1720. Im Gasthof erinnerte man sich an seine Vorliebe für leise Erzählungen nach Schankschluss.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'grün', clothing: 'gedeckte gesteppte Aufgebotskleidung und gedecktes Halstuch', look: '34-jähriger Mann mit klarer hoher Stirn, kurzem Seitenscheitel und stiller Miene', setting: 'schlichter Lagerunterstand' }
    },
    {
      id: 'madren-brogar', name: 'Madren Brogar', sex: 'male', birth: 1688,
      notes: 'Madren hält die Vorräte für seinen eigenen Haushalt. Die beste Wurst hängt er an einen niedrigen Haken für Gäste, die erst nach Einbruch der Dunkelheit kommen.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'braun', clothing: 'wollene rostbraune Alltagsjacke und ungefärbtes Leinen', look: '52-jähriger Mann mit dunkelbraunem, an den Seiten grauem Haar, langem Gesicht und knappem Lächeln', setting: 'hölzerne Vorratsstube mit weichem Fensterlicht' }
    },
    {
      id: 'thallwyn-brogar', name: 'Thallwyn Brogar', sex: 'male', birth: 1678,
      notes: 'Der älteste Sohn Tewrys führt einen eigenen Haushalt. Er achtet darauf, dass Hausgerät aus Holz vor dem Winter ausgebessert ist.',
      appearance: { hairColor: 'graubraun', eyeColor: 'bernstein', clothing: 'schlichte schiefergraue Arbeitsweste mit hellem Hemdkragen', look: '62-jähriger Mann mit längeren graubraunen Haaren, tiefen Wangen und gelassener Haltung', setting: 'Schuppenfenster mit ruhigem Holzgrund' }
    },
    {
      id: 'delyran-brogar', name: 'Delyran Brogar', sex: 'male', birth: 1682, death: 1720,
      notes: 'Tewrys jüngerer Sohn zog in den Großen Krieg und fiel 1720. In seinen Briefen fragte er vor allem nach den kleinen Alltagsdingen seines Sohnes.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'bernstein', clothing: 'schlichter Lederüberwurf über dunklem Steppstoff', look: '38-jähriger Mann mit kurzer krauser Frisur und aufmerksamer ernster Miene', setting: 'dunkler Lagerunterstand mit gedämpftem Licht' }
    },
    {
      id: 'tilly-brogar', name: 'Tilly Brogar', sex: 'female', birth: 1712, title: 'Schankmaid',
      notes: 'Tilly ist die erstgeborene Tochter von Malwyn und Marve und arbeitet in der Weißen Drachin im Ausschank. Sie kennt die Stammgäste gut genug, um zu merken, wer einen Scherz verträgt und wer Ruhe braucht. Ihre Cousine Anwen ist zugleich ihre enge Freundin.',
      sourceCorrections: {
        notes: ['Tilly arbeitet in der Weißen Drachin im Ausschank. Die Ortsakte nennt sie namentlich als Schankmaid. Ihre Einordnung als ältere der beiden Töchter ergibt sich aus der Musikerrolle ihrer Schwester.']
      },
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'blau', clothing: 'helle Leinenbluse mit Puffärmeln, braunes Schnürmieder und Arbeitsschürze', look: 'junge Wirtstochter mit hoch gebundenem kastanienbraunem Pferdeschwanz, blauen Augen und einem lebhaften Lächeln', setting: 'warme Schankstube der Weißen Drachin' }
    },
    {
      id: 'nadya-brogar', name: 'Nadya Brogar', sex: 'female', birth: 1716, title: 'Schankmaid und Musikerin',
      notes: 'Nadya ist die jüngere Tochter von Malwyn und Marve und bedient in der Weißen Drachin. Wenn der Hauptandrang vorüber ist, zieht sie sich mit ihrer Laute an den Kamin, auf das Podest oder in eine ruhige Ecke des Gastraums zurück. Ihre Lieder sind meist alt und leise. In einem Aushang der Brogar wird eines ihrer Lieder angeboten.',
      sourceCorrections: {
        notes: ['Im Aushang der Brogar wird ein Lied von Nadya angeboten. Sie ist wahrscheinlich die jüngere, musizierende Tochter aus der Ortsakte. Diese Zuordnung ist als Entwurf übernommen.']
      },
      appearance: { hairColor: 'kupferrot', eyeColor: 'bernsteinbraun', clothing: 'moosgrünes Schnürkleid über heller Leinenbluse und schlichter Ledergürtel', look: 'junge Frau mit offenem langem kupferrotem Haar, weichem Gesicht und ruhiger Mimik, mit ihrer Laute', setting: 'vor dem Fachwerk der Weißen Drachin' }
    },
    {
      id: 'rhywan-brogar', name: 'Rhywan Brogar', sex: 'male', birth: 1715,
      notes: 'Der älteste Sohn Madrens hilft beim Holen schwerer Fässer. Mit seinem jüngeren Bruder macht er sich einen Spaß daraus, die Fuhren vor Einbruch der Dämmerung zurückzubringen.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'braune Wollschulterweste, schlichte Hofkleidung', look: '25-jähriger Mann mit dichtem braunem Haar und jungen eher rundlichen Zügen', setting: 'ruhige Kellertür an einem Wirtschaftsgebäude' }
    },
    {
      id: 'eirona-brogar', name: 'Eirona Brogar', sex: 'female', birth: 1718,
      notes: 'Eirona zählt die verteilten Leinenstücke nach jeder Wäsche durch. Bei Streit um ihre Reihenfolge beginnt sie lieber noch einmal von vorne.',
      watchDuty: 'In der Ortswache von Llysfaen übernimmt sie häufig die Schicht am Tor. Sie merkt sich die Gesichter der Fuhrleute und weiß, wer beim nächsten Besuch noch ein Paket in der Drachin abzuholen hat.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'haselbraun', clothing: 'helldunkel gestuftes Leinen und kühles graues Wolltuch', look: '22-jährige Frau mit dunklen lose gesteckten Locken und rundlichem Gesicht, sanft und entschieden', setting: 'ruhiger heller Hofabschluss unter einem Abhang' }
    },
    {
      id: 'cynfae-brogar', name: 'Cynfae Brogar', sex: 'female', birth: 1721,
      notes: 'Cynfae hört Nadya beim Musizieren zu und merkt sich die Melodien. Wenn sie die Nachbarskinder betreut, singt sie ihnen die leisen Stücke vor.',
      appearance: { hairColor: 'braun', eyeColor: 'bernstein', clothing: 'dunkelgrüne Wolle über warmem Leinen ohne Schmuck', look: '19-jährige Frau mit glattem braunem Haar, schmalem Gesicht und zurückhaltendem Lächeln', setting: 'warm getönter Vorraum des Hauses' }
    },
    {
      id: 'aldric-brogar', name: 'Aldric Brogar', sex: 'male', birth: 1725,
      notes: 'Aldric hilft Rhywan bei kurzen Fuhren und mag es, nach der Arbeit beim Essen die Geschichten der Erwachsenen mitzuhören.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'schlichter moosbrauner Wollrock in Jugendgröße', look: '15-jähriger Junge mit kurzer widerspenstiger Frisur und breiten jungen Wangen', setting: 'ruhiger geschlossener Hofeingang' }
    },
    {
      id: 'nellin-brogar', name: 'Nellin Brogar', sex: 'female', birth: 1726,
      notes: 'Nellin bringt ihrer Schwester saubere Handtücher aus der Truhe. Sie schreibt sich die Zahl der Stücke auf die Wachstafel, wenn sie sichergehen will.',
      appearance: { hairColor: 'hellbraun', eyeColor: 'bernstein', clothing: 'schlichtes graubraunes Mädchenkleid und helles Halstuch', look: '14-jähriges Mädchen mit runden jungen Wangen und zwei praxistauglichen Zöpfen', setting: 'heller warmer Vorraum mit Leinenkorb im Hintergrund' }
    },
    {
      id: 'gwesela-brogar', name: 'Gwesela Brogar', sex: 'female', birth: 1713,
      notes: 'Elwryns Tochter heiratete in einen anderen Haushalt. Bei den Treffen mit ihrem Bruder Dairn sprechen beide bisweilen von den Erinnerungen an ihren Vater.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'grün', clothing: 'gedeckt braunrotes Kleid und schlichtes cremefarbenes Tuch', look: '27-jährige Frau mit feinen länglichen Zügen und dunklem fest gestecktem Haar', setting: 'ruhiger Vorraum am neuen Wohnort' }
    },
    {
      id: 'dairn-brogar', name: 'Dairn Brogar', sex: 'male', birth: 1716,
      notes: 'Dairn hilft den älteren Hausangehörigen. Von seinem Vater bewahrt er einen Brief, dessen Faltstellen längst weich geworden sind.',
      appearance: { hairColor: 'braun', eyeColor: 'grün', clothing: 'dunkelblauer Wollmantel und schlichte Leinenmanschetten', look: '24-jähriger Mann mit gerader Nase, kurzem welligem Haar und abwägendem freundlichem Ausdruck', setting: 'stille Holzstube mit zurückhaltendem Fensterlicht' }
    },
    {
      id: 'glenys-brogar', name: 'Glenys Brogar', sex: 'female', birth: 1707,
      notes: 'Thallwyns ältere Tochter lebt seit ihrer Heirat in einem anderen Haushalt. Ihr Vater erkennt ihre Briefe am sorgfältig umgelegten unteren Rand.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'braun', clothing: 'schlichte feste Wolle in dunklem Grün und helles Tuch', look: '33-jährige Frau mit dunkler zurückgebundener Flechtfrisur, kurzer Nase und feinem Lächeln', setting: 'ruhiges Zimmer an ihrem neuen Wohnort' }
    },
    {
      id: 'cyner-brogar', name: 'Cyner Brogar', sex: 'male', birth: 1711,
      notes: 'Cyner bessert Fassreifen und gebrochene Deckel aus. Er lebt mit seiner Frau und dem kleinen Caldran in einem eigenen Hausstand.',
      appearance: { hairColor: 'braun', eyeColor: 'bernstein', clothing: 'schlichter brauner Arbeitsrock und leinenfarbenes Hemd', look: '29-jähriger Mann mit kantigem Kinn, kürzerem Haar und aufmerksamem Blick', setting: 'bei weichem Licht in einer ländlichen Werkstatt' }
    },
    {
      id: 'olwenna-brogar', name: 'Olwenna Brogar', sex: 'female', birth: 1713,
      notes: 'Olwenna heiratete ebenfalls in einen anderen Haushalt. Bei Besuchen prüft sie zusammen mit ihrer Schwester gern, was von der neuen Ernte schon eingelagert ist.',
      appearance: { hairColor: 'braun', eyeColor: 'haselbraun', clothing: 'ungefärbtes Leinen unter dunkelrotem Wolltuch', look: '27-jährige Frau mit lose zusammengebundenem braunem Haar, breiten Wangenknochen und gefasstem Blick', setting: 'Vorraum eines Wirtschaftshauses am neuen Wohnort' }
    },
    {
      id: 'caldran-brogar', name: 'Caldran Brogar', sex: 'male', birth: 1738,
      notes: 'Cyners kleiner Sohn hört gern zu, wenn die Erwachsenen in der Werkstatt reden. Er lernt gerade, die Namen der eigenen Verwandten auszusprechen.',
      appearance: { hairColor: 'braun', eyeColor: 'braun', clothing: 'schlichtes weiches Leinen und warmer Wollüberwurf', look: 'zweijähriges Kind mit kleinem braunen Schopf und neugierigen Augen', setting: 'warme ruhige Wohnstube' }
    },
    {
      id: 'dyddren-brogar', name: 'Dyddren Brogar', sex: 'male', birth: 1710,
      notes: 'Delyrans Sohn verwahrt die Briefe seines Vaters in einer kleinen Lade. Er übernimmt Laufwege für beide Haushalte und führt unterwegs eine Liste der Besorgungen.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'bernstein', clothing: 'schlichtes festes Leinen und brauner Mantel mit unauffälligen Verschlüssen', look: '30-jähriger Mann mit krausem dunklem Haar, schmaleren Gesichtszügen und verlässlicher ruhiger Haltung', setting: 'gedeckter schlichter Innenraum am Hof' }
    }
  ],
  unions: [
    { person: 'dafrel-brogar', partner: { birth: 1649, death: 1729 }, start: 1675, children: ['rhoswyne-brogar', 'malwyn-brogar', 'elwryn-brogar', 'madren-brogar'], continuingChild: 'malwyn-brogar', ended: true },
    { person: 'tewrys-brogar', partner: { birth: 1651, death: 1719 }, start: 1677, children: ['thallwyn-brogar', 'delyran-brogar'], continuingChild: 'thallwyn-brogar', ended: true },
    { person: 'rhoswyne-brogar', partner: { birth: 1679 }, start: 1706, children: [], marriedAway: true },
    { person: 'malwyn-brogar', partner: 'marve-brogar', start: 1710, children: ['tilly-brogar', 'nadya-brogar'] },
    { person: 'elwryn-brogar', partner: { birth: 1686 }, start: 1712, children: ['gwesela-brogar', 'dairn-brogar'], ended: true },
    { person: 'madren-brogar', partner: { birth: 1688 }, start: 1714, children: ['rhywan-brogar', 'eirona-brogar', 'cynfae-brogar', 'aldric-brogar', 'nellin-brogar'] },
    { person: 'thallwyn-brogar', partner: { birth: 1679 }, start: 1705, children: ['glenys-brogar', 'cyner-brogar', 'olwenna-brogar'], continuingChild: 'cyner-brogar' },
    { person: 'delyran-brogar', partner: { birth: 1682 }, start: 1708, children: ['dyddren-brogar'], ended: true },
    { person: 'gwesela-brogar', partner: { birth: 1713 }, start: 1739, children: [], marriedAway: true },
    { person: 'glenys-brogar', partner: { birth: 1706 }, start: 1734, children: [], marriedAway: true },
    { person: 'cyner-brogar', partner: { birth: 1711 }, start: 1737, children: ['caldran-brogar'] },
    { person: 'olwenna-brogar', partner: { birth: 1712 }, start: 1739, children: [], marriedAway: true }
  ]
});
