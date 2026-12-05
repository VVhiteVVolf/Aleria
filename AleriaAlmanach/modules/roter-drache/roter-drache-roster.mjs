const venue = 'Zum Roten Drachen';
const penderyn = 'Penderyn Destillerie & Brauereigilde';
const drakenschluck = 'Drakenschluck-Söldner';
const imgur = key => `https://i.imgur.com/${key}.png`;
const postimg = (key, file = 'image.png') => `https://i.postimg.cc/${key}/${file}`;
const artwork = (key, variant) => `/AleriaAlmanach/assets/roter-drache/figuren/${key}-${variant}-v1.webp`;

function withLocalArtwork(profile) {
  const { key, portrait: sourcePortrait, avatar } = profile;
  const sourceAvatar = avatar && avatar !== sourcePortrait ? avatar : '';
  const portrait = artwork(key, 'portraet');
  return { ...profile, portrait, avatar: sourceAvatar ? artwork(key, 'avatar') : portrait,
    ...(sourcePortrait ? { sourcePortrait } : {}), ...(sourceAvatar ? { sourceAvatar } : {}) };
}

const person = (key, name, role, group, portrait, bio, details = {}) => ({
  key, id: `roter-drache-${key}`, name, role, group, portrait, avatar: portrait, bio,
  existing: Boolean(details.id), ...details
});

export const DRACHE_PEOPLE = [
  person('egan', 'Egan Gochwyr', 'Wirtsherr und Schankvogt', 'Gochwyr', imgur('ECoZULm'),
    'Egan stammt aus einer Fischerfamilie in Morddwr. Als Bogenschütze und Kundschafter der Gafyr wurde er im Krieg gegen Ceitheach schwer verwundet. Mit seiner Abfindung und der Hilfe seiner Familie gründete er die Schenke Zum Roten Geißbock. Heute führt er den Roten Drachen, empfängt Gäste und vertritt das Haus gegenüber Pachtgeber und Gilde.',
    { id: 'sV3WumbptfbvSoVf6PAA', avatar: imgur('FvgfwKF'), age: 57, gender: 'männlich', origin: 'Morddwr', clan: 'Hausleitung', family: 'Maireads Ehemann. Vater von Bryn, Cadfan und Eira. Owains jüngerer Bruder.' }),
  person('mairead', 'Mairead Gochwyr', 'Wirtin und Leiterin des Innenbetriebs', 'Gochwyr', imgur('CttMIx0'),
    'Mairead, geborene Llyryn, hielt während Egans Kriegsdienst die Familie zusammen. Sie leitet heute Küche, Vorräte, Belegung und Hauspersonal. Ist Egan unterwegs, führt sie auch den Gastbetrieb.',
    { id: '87PtbbgKtQE2hsZcagbV', avatar: imgur('JKSHboa'), age: 54, gender: 'weiblich', aliases: ['Mairead Llyryn'], clan: 'Hausleitung', family: 'Egans Ehefrau. Mutter von Bryn, Cadfan und Eira.' }),
  person('bryn', 'Bryn Gochwyr', 'Brauergeselle', 'Gochwyr', imgur('gUqdRNt'),
    'Egans ältester Sohn arbeitet im Brau- und Destillierhaus unter Mael Ynllym. Er lernt Herstellung, Lagerung und Qualitätsprüfung, damit die Familie den Betrieb später aus eigener Kraft weiterführen kann.',
    { age: 32, gender: 'männlich', clan: 'Bryns Linie', family: 'Rhiannons Ehemann und Aluns Vater.' }),
  person('rhiannon', 'Rhiannon Gochwyr', 'Vorratsverwalterin', 'Gochwyr', imgur('fW3E1Wh'),
    'Rhiannon, geborene Mered, beschafft und lagert Lebensmittel, Rohstoffe und Trockenwaren. Für Liefermengen, Kosten und Abgaben gleicht sie ihre Vorratslisten mit Gethin Cyfrifs Büchern ab.',
    { gender: 'weiblich', aliases: ['Rhiannon Mered'], clan: 'Bryns Linie', family: 'Bryns Ehefrau und Aluns Mutter.' }),
  person('alun', 'Alun Gochwyr', 'Kind der Wirtsfamilie', 'Gochwyr', imgur('SAZeKYt'),
    'Alun wächst zwischen Hof und Schankstube auf. Ab und zu hilft er bei einem kleinen Handgriff. Feste Aufgaben hat er noch keine.',
    { age: 6, gender: 'männlich', clan: 'Bryns Linie', family: 'Sohn von Bryn und Rhiannon.' }),
  person('cadfan', 'Cadfan Gochwyr', 'Brauergeselle', 'Gochwyr', imgur('jbp2gKR'),
    'Cadfan arbeitet mit seinem Bruder Bryn unter Mael Ynllym. Er hilft beim Maischen, überwacht Gärung und Brennvorgänge und kümmert sich um das Fasslager.',
    { age: 28, gender: 'männlich', clan: 'Cadfans Linie', family: 'Catrins Ehemann und Dafydds Vater.' }),
  person('catrin', 'Catrin Gochwyr', 'Tavernenköchin', 'Gochwyr', imgur('bpbvKjZ'),
    'Catrin, geborene Talan, führt den Herd, plant die Mahlzeiten und teilt die Arbeit in der Küche ein. Sie sorgt dafür, dass Reisende am Morgen genauso zuverlässig eine warme Schüssel erhalten wie die Wache am Ende ihrer Schicht.',
    { gender: 'weiblich', aliases: ['Catrin Talan'], clan: 'Cadfans Linie', family: 'Cadfans Ehefrau und Dafydds Mutter.' }),
  person('dafydd', 'Dafydd Gochwyr', 'Kind der Wirtsfamilie', 'Gochwyr', imgur('0kptFpd'),
    'Dafydd wird im Haus „Bubi“ gerufen. Wenn Caradog vorbeikommt, fragt er ihn am liebsten nach Schwert und Rüstung.',
    { age: 3, gender: 'männlich', aliases: ['Bubi'], clan: 'Cadfans Linie', family: 'Sohn von Cadfan und Catrin.' }),
  person('eira', 'Eira Gochwyr', 'Kammerverwalterin', 'Gochwyr', imgur('WpjQmCd'),
    'Eira weist die Zimmer zu, führt die Belegung und hält Bettzeug und Wäsche bereit. Schäden an Riegeln, Betten und Kammern meldet sie an die Hausleitung.',
    { id: 'mgmmdQJY0FWLYvZ1goVs', avatar: imgur('pmvCxr7'), age: 24, gender: 'weiblich', clan: 'Hausleitung', family: 'Tochter von Egan und Mairead.' }),
  person('owain', 'Owain Gochwyr', 'Stallherr und Gerätemeister', 'Gochwyr', imgur('hZOCWUg'),
    'Owain verantwortet Pferde, Anspannungen und Geräte. Im Werksschuppen repariert er Wagen und Werkzeug. Zusammen mit Iolo und der Hofhilfe hält er Zufahrt und Stall für die nächste Fuhre bereit.',
    { age: 60, gender: 'männlich', clan: 'Owains Linie', family: 'Egans älterer Bruder. Vater von Iolo und Nia.' }),
  person('iolo', 'Iolo Gochwyr', 'Stallknecht', 'Gochwyr', imgur('hvjmZZY'),
    'Iolo füttert und versorgt die Pferde, reinigt die Boxen und spannt die Gespanne an. Bei Fuhrten oder Reparaturen hilft er seinem Vater im Hof und in der Werkstatt.',
    { age: 22, gender: 'männlich', clan: 'Owains Linie', family: 'Owains Sohn und Nias Bruder.' }),
  person('nia', 'Nia Gochwyr', 'Schankmaid', 'Gochwyr', imgur('HguKU9Y'),
    'Nia empfängt Bestellungen, versorgt die Tische und hilft am Tresen. Wenn in der Küche Arbeit liegen bleibt, springt sie bei den Vorbereitungen ein.',
    { id: 'YwxG9YkeHojIUnKpWi5S', avatar: imgur('it6wfuf'), age: 18, gender: 'weiblich', clan: 'Owains Linie', family: 'Owains Tochter und Iolos Schwester.' }),
  person('mael', 'Mael Ynllym', 'Brau- und Destilliermeister', 'Penderyn', imgur('B301zMJ'),
    'Mael entstammt dem niederen Rittergeschlecht der Ynllym in Mathragon. Die Penderyn haben ihn zur fachlichen Leitung ans Brau- und Brennhaus entsandt. Er achtet auf Rezepturen und Qualität und bildet Bryn und Cadfan aus. Nach Abschluss der Ausbildung kehrt er nach Mathragon zurück.',
    { gender: 'männlich', origin: 'Mathragon', faction: penderyn }),
  person('idwal', 'Idwal', 'Brauergeselle der Penderyn', 'Penderyn', imgur('yQty5nb'),
    'Idwal kam mit Mael aus Mathragon. Er schürt die Feuer, kontrolliert die Gärbottiche und sammelt Erfahrung für seinen Meisterbrief. Eines Tages möchte er eine eigene Penderyn-Destillerie in einem Land eröffnen, in dem das Gildenzeichen noch fehlt.',
    { gender: 'männlich', age: 31, ageSource: 'editorial', origin: 'Mathragon', faction: penderyn }),
  person('robyn', 'Robyn', 'Brauergeselle der Penderyn', 'Penderyn', imgur('h7jaiu2'),
    'Robyns Familie hält in Mathragon eine kleine Schankstube. Hier lernt er Produktion, Lagerung und Qualitätsprüfung, damit er den Familienbetrieb später mit Penderyn-Siegel führen kann. Der Lärm seiner Heimat fehlt ihm im Brauhaus.',
    { gender: 'männlich', origin: 'Mathragon', faction: penderyn }),
  person('gethin', 'Gethin Cyfrif', 'Hofmeier und Gildenverwalter', 'Penderyn', imgur('Oc9qyY7'),
    'Der Schreiber aus Mathragon diente zuvor in Bragwhislyn. Am Roten Drachen führt er die Bücher über Lieferverträge, Vorräte, Produktion und Abgaben. Seine Frau und seine erwachsenen Kinder leben weiterhin in der Hauptstadt.',
    { gender: 'männlich', origin: 'Mathragon', faction: penderyn }),
  person('caradog', 'Caradog Creithiog', 'Unteroffizier der Drakenschluck-Söldner', 'Drakenschluck', imgur('5WZ4SxO'),
    'Caradog stammt aus einer Bragwhislyner Brauerfamilie. Er führt den stationierten Posten und koordiniert Wachen, Lieferbegleitung und den Schutz des Brennhauses. Bei Dafydds Fragen nach seiner Rüstung nimmt selbst der wortkarge Unteroffizier sich Zeit.',
    { avatar: imgur('iKKVNwm'), gender: 'männlich', origin: 'Bragwhislyn', faction: drakenschluck }),
  person('haldor', 'Haldor Hnakkrbeyr', 'Soldknecht der Drakenschluck-Söldner', 'Drakenschluck', imgur('HRy0SQk'),
    'Haldor wuchs in einer Fischerfamilie in Bjoernsfurt auf und suchte sein Auskommen als Söldner. Unter Caradog übernimmt er Nachtposten, Hofwachen und die Sicherung von Lieferungen. Wenn er genug Sold gespart hat, möchte er einen eigenen Betrieb oder das Boot seines Vaters kaufen.',
    { avatar: imgur('SIsOzgY'), gender: 'männlich', culture: 'Aldrimarer', aliases: ['Haldor von Aldrimar'], origin: 'Bjoernsfurt · Aldrimar', faction: drakenschluck }),
  person('mared', 'Mared Swynol', 'Soldknechtin der Drakenschluck-Söldner', 'Drakenschluck', imgur('t3EdzK8'),
    'Mared kennt die Penderyn-Betriebe aus ihrer Kindheit in Bragwhislyn. Sie wollte selbst über ihren Weg entscheiden und trat den Drakenschluck-Söldnern bei. Am Roten Drachen kontrolliert sie die Zugänge und begleitet Transporte unter Caradogs Führung.',
    { avatar: imgur('gx7UWMR'), gender: 'weiblich', origin: 'Bragwhislyn', faction: drakenschluck }),
  person('arion', 'Arion Hundt zu Falkengrund', 'Fahrender Ritter', 'Stammgäste', postimg('8cQL9kfV', '9c78cded-c1d9-479a-937a-379998950aa7.png'),
    'Der Ritter aus Aldingen zog nach dem Untergang von Falkengrund als Fahrender durch Lothir und Estryll. Seit zwei Wintern findet er im Roten Drachen einen festen Anlaufpunkt. Benjamin begleitet ihn als Knappe und lernt bei ihm, was einen Ritter im Dienst ausmacht.',
    { id: 'gtFWOieVj64YehNR5Rpv', avatar: imgur('LGmOVYD'), gender: 'männlich', aliases: ['Aarion von Hundt zu Falkengrund'], origin: 'Aldingen · Lothir' }),
  person('benjamin', 'Benjamin', 'Fahrender Knappe', 'Stammgäste', postimg('d08FGwPD', '2d69e597-6c51-4fde-9dd5-977421ce4ac4.png'),
    'Benjamin Kurz wuchs in Ewigensee auf und schlug sich später mit Diebstählen durch. Als er Arion die Börse stehlen wollte, bot ihm der Ritter eine Ausbildung an. Heute pflegt Benjamin Pferd und Ausrüstung und begleitet seinen Herrn auf den Reisen durch Cenyr.',
    { id: 'mOmrmO7kZW8seVwRIIDu', avatar: imgur('NRfTlDW'), gender: 'männlich', aliases: ['Benjamin Kurz', 'Benny'], origin: 'Ewigensee · Weisenfluh' }),
  person('alard', 'Alard', 'Jäger aus der Region', 'Stammgäste', postimg('5249pc08'),
    'Alard bringt dem Roten Drachen Wildbret und bleibt zuweilen über Nacht. Bei den Gafyr gibt es keinen Eintrag als Forstjäger. Die Geschichten über seine Kontakte zu Banden oder Gilden hat er weder bestätigt noch ausgeräumt.',
    { id: 'BNxhA7jpBQMpTuvjY2Iv', avatar: imgur('eKpgx5o'), gender: 'männlich' }),
  person('cadwaladr', 'Cadwaladr Brynach', 'Konstabler und Ermittler', 'Stammgäste', postimg('gkTGWgHR', '73043d1c-5e9b-4751-816e-94e58c58caab.png'),
    'Cadwaladr sammelt im Auftrag der Gafyr Aussagen und Spuren zu den Schwarzen Zitteraalen. Am Tresen hört er aufmerksam zu. In seiner Kammer ordnet er Zeugenaussagen und Schadensprotokolle für den wöchentlichen Bericht an den Kriegswart.',
    { gender: 'männlich', faction: 'Haus Gafyr' }),
  person('hotemra', 'Hotemra', 'Aufspürer der Schwarzfische', 'Stammgäste', postimg('BQxRhN7R'),
    'Hotemra stammt aus Kemetara und dient als Aufspürer der Schwarzfische. Zwischen Morddwr und Bronfelen übernimmt er kleinere Aufträge, solange deren Verhandlungen mit der Grafschaft laufen. Im Roten Drachen beobachtet er den Verkehr auf der Straße und hört auf Neuigkeiten.',
    { gender: 'männlich', origin: 'Kemetara', faction: 'Schwarzfische' }),
  person('goron', 'Goron', 'Kriegsveteran und Stammgast', 'Stammgäste', postimg('mrDLfK01'),
    'Goron diente im Krieg gegen Ceitheach in der Infanterie der Gafyr und verlor dort ein Bein. Egan rettete ihn und beschäftigte ihn später als Wachmann. Seit die Drakenschluck-Söldner den Posten übernehmen, sitzt Goron meist am Tresen und erzählt von den Männern, die nicht heimkehrten.',
    { gender: 'männlich' }),
  person('tegan', 'Tegan', 'Küchenhilfe', 'Hauspersonal', '',
    'Tegan setzt früh die Brühe an, putzt Wurzeln und stellt die Portionen für die Morgengäste bereit. Bei voller Stube hält sie Catrin den Herd frei und bringt Nachschub aus Rhiannons Vorratskammer.',
    { gender: 'weiblich', authored: true }),
  person('irfon', 'Irfon', 'Schankknecht', 'Hauspersonal', '',
    'Irfon holt die vollen Krüge vom Tresen, räumt die Tische ab und merkt sich die Plätze der Stammgäste. Wenn Nia gleichzeitig in Küche und Schankraum gebraucht wird, übernimmt er die Bestellungen an den hinteren Tischen.',
    { gender: 'männlich', authored: true }),
  person('sioned', 'Sioned', 'Zimmer- und Wäschedienst', 'Hauspersonal', '',
    'Sioned bezieht unter Eiras Aufsicht die Betten, bringt Waschwasser und legt trockenes Leinen bereit. Klemmende Riegel oder nasse Matratzen meldet sie beim ersten Rundgang.',
    { gender: 'weiblich', authored: true }),
  person('gwilym', 'Gwilym', 'Fuhr- und Fassknecht', 'Hauspersonal', '',
    'Gwilym nimmt unter Owains Aufsicht die Fuhrwerke im Hof an, hilft beim Umladen und fährt leere Fässer zum Fassboden. Ware für das Brennhaus übergibt er dem Braudienst mit dem zugehörigen Lieferschein.',
    { gender: 'männlich', authored: true })
].map(profile => ({ faction: venue, ...withLocalArtwork(profile) }));

export const DRACHE_PEOPLE_BY_KEY = Object.fromEntries(DRACHE_PEOPLE.map(person => [person.key, person]));

export const DRACHE_ANIMALS = [
  { key: 'glut', name: 'Glut', role: 'Wachhund · Trywydd', portrait: imgur('tOO8ZYF'),
    bio: 'Glut liegt häufig am Kamin und behält von dort die Tür im Blick. Ungewohnte Geräusche meldet er, noch bevor jemand aus dem Hof ins Haus tritt.' },
  { key: 'funke', name: 'Funke', role: 'Hauskatze · Cenyric', portrait: imgur('TRbG8l9'),
    bio: 'Funke streift durch Schankraum, Speicher und Keller. In den Vorratskammern, im Stall und im Brauhaus hält sie Mäuse von den Beständen fern.' }
].map(withLocalArtwork);

export const DRACHE_DEPARTMENTS = [
  { id: 'leitung', label: 'Hausleitung', levels: [
    ['Inhaber und Außenvertretung', 'egan'], ['Innenbetrieb und Stellvertretung', 'mairead'],
    ['Kaufmännische Gildenaufsicht und Abgaben', 'gethin']
  ] },
  { id: 'ausschank', label: 'Ausschank', levels: [
    ['Ausschank und Gastfrieden', 'egan'], ['Schankstube und Tischdienst', 'nia', 'irfon']
  ] },
  { id: 'kueche', label: 'Küche & Vorräte', levels: [
    ['Innenbetrieb', 'mairead'], ['Küchenführung und Bestandsverwaltung', 'catrin', 'rhiannon'], ['Herdhilfe', 'tegan']
  ] },
  { id: 'herberge', label: 'Zimmer & Wäsche', levels: [
    ['Kammerverwaltung', 'eira'], ['Zimmerdienst und Wäsche', 'sioned']
  ] },
  { id: 'brauhaus', label: 'Brau- & Brennhaus', levels: [
    ['Fachliche Leitung der Penderyn', 'mael'], ['Entsandte Penderyn-Gesellen', 'idwal', 'robyn'],
    ['Brauergesellen der Familie in Ausbildung', 'bryn', 'cadfan']
  ] },
  { id: 'hof', label: 'Hof & Stall', levels: [
    ['Stall, Geräte und Werkstatt', 'owain'], ['Stalldienst und Lieferhilfe', 'iolo', 'gwilym']
  ] },
  { id: 'wache', label: 'Wache', levels: [
    ['Stationierter Unteroffizier', 'caradog'], ['Wachen und Begleitung', 'haldor', 'mared']
  ] }
];
