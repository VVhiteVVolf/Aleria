// Public records for Gwynthor. Materials in buys are operating inputs, not
// evidence of a particular supply contract. Only named cargo is indexed.
const almanach = '../AleriaAlmanach/';
const crests = '../Stammb%C3%A4ume/assets/images/houses/Llamreis%20Ankunft/';
const townCrests = `${crests}B%C3%BCrgerliche/Gwynthor/`;
const city = 'Gwynthor-Stadt';
const port = 'Hafen von Gwynthor';
const square = 'Marktplatz von Gwynthor';
const fortuna = 'Handelshof des Marktes der Fortuna';
const coin = 'Handelsposten der Klingenden Münze';

function house(id, image = `${crests}${id}.png`, large = false) {
  const page = large ? 'haus' : 'kleinehaeuser';
  return { href: `../Familien%20H%C3%A4user%20und%20Clans/${page}.html?haus=${id}`, image };
}

function entry(id, sign) {
  return {
    href: `${almanach}AleriaAlmanach.html?entry=${id}`,
    image: sign?.startsWith('../') ? sign : `${almanach}assets/${sign || 'gwynthor-sidebar-icons/' + id + '-v1.webp'}`
  };
}

const guildCrest = name => `../Fraktionen/assets/emblems/gilden/${name}.webp`;
const blue = entry('gwynthor-fortuna-interessenbuende', guildCrest('markt-der-fortuna'));
const red = entry('gwynthor-klingende-muenze-interessenbuende', guildCrest('klingende-muenze'));

const networks = [
  {
    id: 'markt-der-fortuna', name: 'Markt der Fortuna', kind: 'Gilde', role: 'Handelshof, Blaue Bank und Blaue Kompanie',
    sites: [fortuna, 'Fortuna-Hafen'], transports: ['werkzeug', 'hausrat'],
    detail: 'Sieben Interessenbünde besetzen den Neunerrat. Falto leitet die Blaue Bank, Nerva das örtliche Geleit. Brenn Vann ist Mitglied. Die Raves kooperieren im Stoffhandel, die Pendrwn beziehen regelmäßig Nachschub.',
    source: 'Handelshof · Neunerrat, verbundene Betriebe und Handelsbeziehungen',
    ...entry('gwynthor-handelshof-markt-der-fortuna', blue.image)
  },
  {
    id: 'klingende-muenze', name: 'Klingende Münze', kind: 'Gilde', role: 'Handelsposten, Rote Bank und Rote Kompanie',
    sites: [coin, port], sells: ['tabak'], produces: ['bier', 'brand'],
    detail: 'Fünf Interessenbünde teilen die acht Ratssitze. Die Rote Bank führt Konten, die Rote Kompanie stellt Geleit. Die Gilde betreibt die Klingende Krone. Ihre Händler vermitteln Tabak aus Tirnara. Die Gwregysdu führen ihre vier Speicher eigenständig.',
    source: 'Handelsposten · Achterrat, Mitgliedsbetriebe und Kompaniedienste',
    ...entry('gwynthor-handelsposten-klingende-muenze', red.image)
  },
  {
    id: 'mariels-gabe', logistics: true, name: 'Mariels Gabe', kind: 'Gilde', role: 'Ankünfte aus Weisenfluh und Tafel der Mutter',
    sites: ['Fortuna-Hafen', fortuna, 'Tafel der Mutter'],
    detail: 'Die Händler der Untergilde laufen mit Weisenfluher Waren den Fortuna-Hafen an. Die Tafel prüft genießbare Lebensmittelüberschüsse und bringt Körbe per Handwagen zu Bedürftigen und kirchlichen Stellen.',
    source: 'Handelshof der Fortuna · Tafel der Mutter, Annahme und Handwagendienst',
    ...entry('gwynthor-handelshof-markt-der-fortuna', guildCrest('mariels-gabe'))
  },
  {
    id: 'falto', logistics: true, name: 'Haus Falto', kind: 'Familie', role: 'Handelsflotte und Leitung der Blauen Bank',
    sites: [fortuna, 'Blaue Bank', 'Venalys'],
    detail: 'Das venalysische Handelshaus finanziert Fernhandel und wickelt Zahlungen ab. Eigene Schiffe laufen Gwynthor seit Generationen an. Falto hält zwei Sitze im Neunerrat.',
    source: 'Fortuna · Interessenbund Falto und Blaue Bank', ...blue
  },
  {
    id: 'nerva', name: 'Haus Nerva', kind: 'Familie', role: 'Schiffbau und Kommando der Blauen Kompanie',
    sites: [fortuna, 'Blaue Kompanie', 'Venalys'], produces: ['schiffe', 'metall'],
    detail: 'Die Nerva bringen Schiffbau, Metallhandwerk und militärische Seefahrt in den Neunerrat ein. Ihre Kommandantur schützt Ladungen und Geleite. Zwei Ratssitze vertreten den Bund.',
    source: 'Fortuna · Interessenbund Nerva und Kommandantur', ...blue
  },
  {
    id: 'falveri', logistics: true, name: 'Haus Falveri', kind: 'Familie', role: 'Seefracht, Kapital und Schutz am Kontor',
    sites: [coin, 'Venalys'],
    detail: 'Der örtliche Zweig vertritt Seeverbindungen und Beteiligungen auf zwei Ratssitzen. Ein Falveri führt die Kommandantur. Die Hafenlager der Gwregysdu pflegen Handelskontakte zum Haus.',
    source: 'Klingende Münze · Interessenbund Falveri und Hafenakte Gwregysdu', ...red
  },
  {
    id: 'ergalla', logistics: true, name: 'Haus Ergalla', kind: 'Familie', role: 'Seeverbindungen und Leitung der Roten Bank',
    sites: [coin, 'Rote Bank', 'Venalys'],
    detail: 'Ein Ergalla leitet die örtliche Bank. Zwei Sitze vertreten die Handels- und Bankinteressen des venalysischen Zweigs im Achterrat. Das Recht zur Münzprägung liegt bei den Loer.',
    source: 'Klingende Münze · Interessenbund Ergalla und Rote Bank', ...red
  },
  {
    id: 'tonnarth', name: 'Haus Tonnarth', kind: 'Familie', role: 'Örtliche Kaufmannschaft im Neunerrat',
    sites: [fortuna],
    detail: 'Im Rat vertreten die Tonnarth Warenbezug und Absatz in Stadt und Umland. Die Hausakte führt daneben den Dienst bei den Draig. Ein gemeinsamer Laden oder ein eigenes Handelsschiff ist bislang nicht belegt.',
    source: 'Fortuna · Interessenbund Tonnarth und Hausakte Tonnarth · Berufe', ...blue, image: townCrests + 'Tonnarth.png'
  },
  {
    id: 'veltrane', name: 'Haus Veltrane', kind: 'Familie', role: 'Fernhandel über Tirnara',
    sites: ['Tirnara', fortuna, 'Göttliche Eleganz'], transports: ['stoffe', 'seide', 'brokat'],
    detail: 'Tiberian Raves betreut die Stoffroute aus Tirnara zur Gwynthorer Schneiderei und den Kontakt zu Fortuna. Matteo Veltrane handelte auch mit Gewürzen und Olivenöl. Für diese beiden Waren sind heutige Lieferungen nach Gwynthor offen.',
    source: 'Handelshof der Fortuna · Auswärtige Verbindungen, Veltrane und Raves',
    ...entry('gwynthor-handelshof-markt-der-fortuna', blue.image)
  }
];

const freight = [
  {
    id: 'gwyllach', logistics: true, name: 'Haus Gwyllach', kind: 'Familie', role: 'Kutscher- und Fuhrmannszunft',
    sites: ['Anwesen der Gwyllach', 'Wagenplatz der Gwyllach', 'Vorstadt', port],
    detail: 'Rhovan Gwyllachs Familie baut und repariert Wagen. Am Wagenplatz vereinbaren Reisende Ziel, Gepäck und Abfahrt. Fuhrleute verkehren zwischen Hafen, Handelsstraßen, Grenzdörfern und Landgütern. Die einzelne Ladung wird je Fahrt vereinbart.',
    source: 'Haus Gwyllach · Fuhrwesen, Bannkreiskarte 151 und Vorstadt · Wagenplatz', ...house('haus-gwyllach')
  },
  {
    id: 'gwregysdu', logistics: true, name: 'Haus Gwregysdu', kind: 'Familie', role: 'Vier Lagerhäuser und Frachtvermittlung',
    sites: [coin, 'Lagerhäuser der Gwregysdu', port], transports: ['holz', 'felle', 'metall', 'erz'],
    detail: 'Bleddyn Gwregysdu und seine Söhne Cynan und Tudur lagern Holz, Felle und Pelze trocken, Erz und Metalle bodennah. Am Kaihof werden Sendungen gewogen und für den Weitertransport freigegeben. Bei Vertrieb im Auftrag gehört die Ware bis zum Verkauf dem Auftraggeber.',
    source: 'Die Lagerhäuser der Gwregysdu · Vier Lagerhäuser, Dienste und Vertrieb',
    ...entry('gwynthor-gwregysdu-lagerhaeuser', townCrests + 'Gwregysdu.png')
  },
  {
    id: 'aelmor', logistics: true, name: 'Haus Aelmor', kind: 'Familie', role: 'Handelsschiffe und Frachtkontor',
    sites: [fortuna, port], buys: ['holz'], produces: ['schiffe'], sells: ['schiffe'],
    detail: 'Oenrics Linie baut Handelsschiffe. Saithians Nachkommen leiten das Frachtkontor und beschaffen Bauholz und Schiffszubehör. Die Aelmor dienen den Saethwyr und haben einen Sitz im Neunerrat.',
    source: 'Haus Aelmor · Werft und Kontore, Fortuna · Interessenbund Aelmor',
    ...house('haus-aelmor', townCrests + 'Aelmor.png')
  },
  {
    id: 'gwlannor', logistics: true, name: 'Haus Gwlannor', kind: 'Familie', role: 'Werft, Lagerhallen und Handelsflotte',
    sites: [coin, port], produces: ['schiffe'], sells: ['schiffe'],
    detail: 'Saithor verantwortet Schiffbau und Fracht, Gwaedeth die Lagerhallen. Kyran baut Küsten- und Handelsschiffe. Das Haus vertritt die Werft und die Interessen der Saethwyr im Achterrat.',
    source: 'Haus Gwlannor · Werft und Handelsflotte, Klingende Münze · Interessenbünde',
    ...house('haus-gwlannor', townCrests + 'Gwlannor/gwlannor-emblem-v1.png')
  },
  {
    id: 'braglas', name: 'Haus Braglas', kind: 'Familie', role: 'Böttcherei und Transportgebinde',
    sites: [city, fortuna], buys: ['holz'], produces: ['faesser'], sells: ['faesser'],
    detail: 'Ifors und Iwrbans Linien fertigen Fässer und andere Gebinde für Versand und Lagerung. Die Böttcher vertreten ihr Gewerbe mit einem Sitz im Neunerrat.',
    source: 'Haus Braglas · Böttcherei und Fortuna · Interessenbund Braglas',
    ...house('haus-braglas', townCrests + 'Braglas.png')
  },
  {
    id: 'hwylbren', name: 'Haus Hwylbren', kind: 'Familie', role: 'Segelmacherei und Flottenausrüstung',
    sites: [city, 'Flotte der Saethwyr'], buys: ['stoffe'],
    detail: 'Die Hwylbren fertigen und flicken Segel, Flaggen und Banner. Das Haus rüstet die Flotte der Saethwyr aus und bildet Lehrlinge in der Werkstatt aus.',
    source: 'Haus Hwylbren · Familienhandwerk und Dienst bei den Saethwyr',
    ...house('haus-hwylbren', townCrests + 'Hwylbren/hwylbren-emblem-v2.png')
  },
  {
    id: 'melyn', name: 'Haus Melyn', kind: 'Familie', role: 'Tauwerk, Segel und Tuchhandel',
    sites: [port, square], produces: ['seile'], sells: ['seile', 'stoffe'],
    detail: 'Heddwyn fertigte Tauwerk für die Schiffer, Eleri verkaufte Bindfäden und kurze Seile am Markt. Zur Familie gehören bis heute Seeleute, Segelmacher und Tuchhändler.',
    source: 'Haus Melyn · Hafenarbeit, Seilerei und Handel', ...house('haus-melyn', townCrests + 'melyn.png')
  }
];

const nobleHouses = [
  {
    id: 'draig', name: 'Haus Draig', kind: 'Adel', role: 'Hafen- und Straßenzölle',
    sites: ['Gwynthor · Castell Draig', port, 'Owains Pferdehof', 'Dyfgraig-Hof'],
    detail: 'Am Hof von Graf Galahad Draig laufen Zoll und Verwaltung zusammen. Baron Meurig Draig verantwortet die Baronie. Eigene Betriebe werden getrennt geführt, etwa Sir Owains Pferdehof und der von Prinz Tudwal verwaltete Brauerhof.',
    source: 'Stadtakte Gwynthor · Verwaltung und Wirtschaft, Bannkreiskarte 048 und 141',
    ...house('haus-draig', undefined, true)
  },
  {
    id: 'gafyr', name: 'Haus Gafyr', kind: 'Adel', role: 'Ziegenhaltung, Wald und Bergbau im Norden',
    sites: ['Castell Gafyr', 'Nördliche Besitzungen der Gafyr'], sells: ['milch', 'holz', 'erz'],
    detail: 'Aus den Besitzungen nördlich der Stadt kommen Holz, Erz, Ziegenkäse, Fleisch und Wolle. Der Käse wird über die Herrschaft hinaus gehandelt. Die Erzmine der Tlawd ist ein eigener Vasallenbetrieb.',
    source: 'Haus Gafyr · Besitzungen und Wirtschaft', ...house('haus-gafyr', undefined, true)
  },
  {
    id: 'wyrm', name: 'Haus Wyrm', kind: 'Adel', role: 'Pferdezucht, Bergbau und Schiffsholz',
    sites: ['Castell Wyrm', 'Rhosmeres Rösser – Gwynthor'], sells: ['erz', 'metall', 'holz'],
    detail: 'Die Herrschaft stellt Erze, seltene Metalle und Holz für Bau, Feuerung und Werften bereit. Bei der Zucht von Kriegspferden arbeitet das Haus mit Rhosmeres Rössern zusammen. Halenrhyd und Loer dienen den Wyrm.',
    source: 'Haus Wyrm · Wirtschaft und Pferdezucht', ...house('haus-wyrm', undefined, true)
  },
  {
    id: 'saethwyr', name: 'Haus Saethwyr', kind: 'Adel', role: 'Küstenschutz, Salzfisch und Werften',
    sites: ['Castell Saethwyr', port], buys: ['stoffe', 'seile'], sells: ['fisch', 'schiffe'],
    detail: 'Die Küstensiedlungen handeln mit Salzfisch. Werften bauen Schiffe für Kaufleute, Fischer und Kriegseinsätze. Gwlannor und Aelmor vertreten den Schiffbau in verschiedenen Gilden. Hwylbren versorgt die Flotte mit Segeln und Flaggen.',
    source: 'Haus Saethwyr · Wirtschaft, Haus Hwylbren · Flottenausrüstung', ...house('haus-saethwyr', undefined, true)
  },
  {
    id: 'loer', name: 'Haus Loer', kind: 'Adel', role: 'Bergwerke, Edelsteinhandel und Münzprägung',
    sites: ['Anwesen der Loer', 'Craithglyn', coin, 'Der Sternenfang'], sells: ['edelsteine', 'metall'],
    detail: 'Die Loer beteiligen sich an den Edelsteinminen von Craithglyn. Sie liefern Metalle und Steine an die Aurdden und erhalten einen Ertragsanteil. Die Lizenz zur Münzprägung gilt allein für die Loer.',
    source: 'Haus Loer · Bergwerke und Klingende Münze · Aurdden und Loer', ...house('haus-loer')
  },
  {
    id: 'tlawd', name: 'Haus Tlawd', kind: 'Adel', role: 'Erzlieferant der Gofrann',
    sites: ['Castell Tlawd', 'Zum Dritten Funken'], produces: ['erz', 'waffen'], sells: ['erz'],
    detail: 'Das Haus hält einen bedeutenden Anteil am Dritten Funken und liefert der Schmiede den Großteil ihres Erzes. Die eigenen Schmiede rüsten die Ritter aus. Gethin und Bleddyn Gofrann führen die Werkstatt in der Innenstadt.',
    source: 'Haus Tlawd · Erzmine und Beteiligung an der Schmiede Gofrann', ...house('haus-tlawd')
  },
  {
    id: 'awenor', name: 'Haus Awenor', kind: 'Adel', role: 'Erz und Nachschub für die eigenen Truppen',
    sites: ['Castell Awenor', 'Minen nördlich von Gwynthor'], produces: ['erz', 'waffen', 'werkzeug'],
    detail: 'Die Minen liefern Erz für Werkzeuge, Waffen und Bauarbeiten. Die Schmieden versorgen vor allem die eigenen Kräfte, unter anderem im Norden bei Mwynfaen.',
    source: 'Haus Awenor · Bergwerke, Schmieden und Eigenversorgung', ...house('haus-awenor')
  },
  {
    id: 'eneiniog', name: 'Haus Eneiniog', kind: 'Adel', role: 'Minen und kirchliches Metallhandwerk',
    sites: ['Castell Eneiniog', 'Kirchenschmiede Sêlfaen'], produces: ['erz', 'metall', 'schmuck'],
    detail: 'Eigene Minen liefern Eisen, weitere Metalle und geringe Mengen Edelmetall. Zum Hausgut gehören Werkstätten und Schmuckschmieden. Die Sêlfaen stehen im Dienst der Eneiniog.',
    source: 'Haus Eneiniog · Bergbau und Dienst der Sêlfaen', ...house('haus-eneiniog')
  },
  {
    id: 'gostyn', name: 'Haus Gostyn', kind: 'Adel', role: 'Pacht aus Mühlen und Bäckereien',
    sites: ['Castell Gostyn'], buys: ['getreide'], produces: ['mehl', 'brot'],
    detail: 'Die Pächter der Mühlen verarbeiten Getreide zu Mehl, die Backstuben stellen Brot her. Das Haus bezieht Pacht. Ein fester Abnahmevertrag mit einer bestimmten Stadtbäckerei ist offen.',
    source: 'Castell Gostyn · Einkünfte aus Mühlen und Bäckereien', ...house('haus-gostyn')
  },
  {
    id: 'balchder', name: 'Haus Balchder', kind: 'Adel', role: 'Papier, Tinte und Buchbinderei',
    sites: ['Anwesen der Balchder'], produces: ['papier'],
    detail: 'Zu den gräflichen Verwaltungsaufgaben kommen Buchbinderei, Papier- und Tintenherstellung. Die Gilde Indigotraum liefert den Balchder die Farbstoffe für ihre Tinten.',
    source: 'Haus Balchder · Indigotraum, Bannkreiskarte 097 · Buchbinderei', ...house('haus-balchder')
  },
  {
    id: 'awenydd', name: 'Haus Awenydd', kind: 'Adel', role: 'Gestüt und Hofpachten',
    sites: ['Castell Awenydd'], produces: ['pferde'],
    detail: 'Derfel Awenydds Haus unterhält ein Gestüt und bezieht Pacht aus mehreren Höfen. Das Castell ist der Sitz des Hauses. Die Lage der Zucht und ein Verkaufsstall sind bislang offen.',
    source: 'Castell Awenydd · Versorgung und Einkünfte', ...house('haus-awenydd')
  },
  {
    id: 'gelyn', name: 'Haus Gelyn', kind: 'Adel', role: 'Bergwerke und Versorgung der Garnison',
    sites: [city, 'Twr Gwynthstorm'],
    detail: 'Die Gelyn sichern im Auftrag der Draig die Gebirgsregion. Die Minen und angeschlossenen Schmieden bei Twr Gwynthstorm dienen der Versorgung der dortigen Garnison.',
    source: 'Haus Gelyn · Besitz bei Twr Gwynthstorm', ...house('haus-gelyn')
  },
  {
    id: 'rhyddid', name: 'Haus Rhyddid', kind: 'Adel', role: 'Pachtflächen für Handel und Handwerk',
    sites: [city],
    detail: 'Die Rhyddid verpachten Grundstücke in Gwynthor an Händler, Handwerker und kleinere Betriebe. Welche einzelnen Geschäfte dort arbeiten, ist offen.',
    source: 'Haus Rhyddid · Grundbesitz und Gewerbepacht', ...house('haus-rhyddid')
  },
  {
    id: 'chwedonol', name: 'Haus Chwedonol', kind: 'Adel', role: 'Schiffswerft und Segelmachereien in Glastraeth',
    sites: [city, 'Glastraeth'],
    detail: 'Das Haus aus Gwynthor stellt Kapitäne für die Saethwyr. Seine Segelmachereien, Reepschlägereien und die von Drystan geleitete Werft liegen in Glastraeth.',
    source: 'Haus Chwedonol · Besitz in Glastraeth', ...house('haus-chwedlonol')
  },
  {
    id: 'carn', name: 'Haus Carn', kind: 'Adel', role: 'Geleit über Gebirgspässe',
    sites: [city, 'Passstraßen der Gafyr'],
    detail: 'Die Reiter der Gafyr sichern Handelsstraßen und begleiten Kaufleute im Gebirge. Für diesen Dienst züchten die Carn trittsichere Pferde.',
    source: 'Haus Carn · Reiterdienst, Geleit und Pferdezucht',
    ...house('haus-carn', entry('gwynthor-nordtor').image)
  }
];

const markets = [
  {
    id: 'marktstaende', name: 'Freie Marktstände', kind: 'Betrieb', role: 'Frischwaren am Markt',
    sites: [square], sells: ['gemuese', 'kraeuter', 'brot', 'milch', 'fisch'],
    detail: 'Unter Leinentüchern bieten die Händler Kohl, Wurzelgemüse und Kräuter an. Neben den Brettern mit Frischfisch stehen Stände für Brotlaibe und kleine Käsestücke. Über Preise wird vor Ort verhandelt.',
    source: 'Marktplatz · Der Markt, zwischen Gemüse und Fisch', ...entry('gwynthor-marktplatz')
  },
  {
    id: 'cadwal-wernig', name: 'Cadwal Wernig', kind: 'Betrieb', role: 'Tuch- und Kurzwarenstand',
    sites: [square], sells: ['stoffe'],
    detail: 'Cadwal verkauft Stoffe und kleine Nähutensilien für den täglichen Bedarf und zum Ausbessern von Kleidung.',
    source: 'Marktleute Gwynthors · Cadwal Wernig', ...entry('gwynthor-marktplatz')
  },
  {
    id: 'alrik-tannholt', name: 'Alrik Tannholt', kind: 'Betrieb', role: 'Körbe und Holzwaren',
    sites: [square], sells: ['hausrat'],
    detail: 'Alrik bietet Körbe, einfache Holzwaren und Hausrat zum Kochen und Aufbewahren an. Sein Stand richtet sich an die Haushalte der Stadt.',
    source: 'Marktleute Gwynthors · Alrik Tannholt', ...entry('gwynthor-marktplatz')
  },
  {
    id: 'mairwen-brennig', name: 'Mairwen Brennig', kind: 'Betrieb', role: 'Gemüse- und Kräuterstand',
    sites: [square], sells: ['gemuese', 'kraeuter'],
    detail: 'Mairwen verkauft frisches Gemüse, Kräuter und Trockenwaren für den täglichen Bedarf und berät bei der Auswahl.',
    source: 'Marktleute Gwynthors · Mairwen Brennig', ...entry('gwynthor-marktplatz')
  },
  {
    id: 'pendrwn', logistics: true, name: 'Haus Pendrwn', kind: 'Familie', role: 'Zum Vollen Korb und das Bestellgeschäft',
    sites: ['Zum Vollen Korb', fortuna], buys: ['hausrat', 'werkzeug'], sells: ['hausrat', 'werkzeug', 'salz', 'leder', 'seile'], transports: ['hausrat', 'werkzeug'],
    detail: 'Cadwgan und Idwal führen den Laden mit regelmäßigen Lieferungen über Fortuna. Mabli betreut die Kasse, Rhun nimmt Waren an und liefert aus. Lleueths Söhne Saithar und Maelban betreuen daneben Vorratseinkauf, Bestellungen und Fracht.',
    source: 'Zum Vollen Korb · Sortiment und Haus Pendrwn · Familienzweige', ...entry('gwynthor-zum-vollen-korb')
  },
  {
    id: 'gwernant', name: 'Familie Gwernant', kind: 'Familie', role: 'Leinen, Garn, Bänder und Kurzwaren',
    sites: [city], buys: ['stoffe'], sells: ['stoffe'],
    detail: 'Idwal Gwernant führt mit seiner Familie den Laden. Sein Bruder Emrys kümmert sich um Einkauf und Lieferwege. Catrin und Efa arbeiten daneben in der Göttlichen Eleganz.',
    source: 'Haus Gwernant · Familienladen und Wareneinkauf', ...house('haus-gwernant', townCrests + 'Gwernant/gwernant-emblem.png')
  },
  {
    id: 'fearnan', name: 'Familie Fearnan', kind: 'Familie', role: 'Fischfang an den Docks',
    sites: ['Hafenviertel', 'Heim der Fearnan'], produces: ['fisch'],
    detail: 'Eoghan Fearnan fährt zum Fischfang aus. Muireann verwaltet die Vorräte des Haushalts nahe den Docks. Eine feste Abnahme durch eine bestimmte Hafenkneipe ist offen.',
    source: 'Heim der Fearnan und Hausakte · Fischfang im Hafenviertel', ...entry('heim-der-fearnan', 'gwynthor-heime/fearnan/wappen.png')
  },
  {
    id: 'melog', name: 'Zum Honigtörtchen', kind: 'Betrieb', role: 'Backstube und Konditorei der Melog',
    sites: [city], buys: ['mehl', 'honig', 'obst', 'milch', 'mandeln', 'zucker', 'rosinen', 'zimt'], produces: ['brot'], sells: ['brot'],
    detail: 'Tewdwr Melog und seine Familie backen Landbrot, Roggen- und Haferlaibe sowie Gebäck mit Honig, Butter und Obst. Festtafeln und Hochzeitstorten werden auf Bestellung vorbereitet und nach Absprache geliefert.',
    source: 'Zum Honigtörtchen · Backwaren und Festaufträge', ...entry('zum-honigtoertchen')
  },
  {
    id: 'lothaire', name: 'Lothaires Arkaneum', kind: 'Betrieb', role: 'Kräutergarten, Labor und Arkanbedarf',
    sites: ['Stadtpark von Gwynthor'], produces: ['kraeuter'], buys: ['kraeuter'], sells: ['kraeuter', 'glas', 'wachs', 'edelsteine'],
    detail: 'Herluin Lothaire nutzt den Hinterhofgarten und die Funde dreier Beschaffer aus dem Umland. Das Sortiment umfasst Kamille, Salbei, Glasfläschchen, Bienenwachs und Schmucksteine vom Bergkristall bis zum Diamant.',
    source: 'Lothaires Arkaneum · Garten, Beschaffung und Güterregister', ...entry('lothaires-arkaneum', 'herluin-lothaire/module-art/ladenschild.png')
  },
  {
    id: 'halenrhyd', name: 'Familie Halenrhyd', kind: 'Familie', role: 'Zum Silberhalm, Rosszucht und Viehhandel',
    sites: ['Zum Silberhalm', 'Halenrhyd-Landgestüt', 'Halenrhyd-Futterhof', coin],
    buys: ['pferde', 'heu', 'getreide'], produces: ['pferde', 'fleisch'], sells: ['pferde', 'leder', 'fleisch'],
    detail: 'Gorweth und Eirfena führen Ankauf, Verkauf und Sattlerei in der Stadt. Bryndor und Melyssa ziehen die Pferde auf, Odrig und Rhaenna liefern Futter. Im Handelsposten laufen Verträge und Fuhren zusammen. Hufschmied und Fleischbetriebe liegen außerhalb des Kontors.',
    source: 'Zum Silberhalm · Familienbetriebe, Klingende Münze · Interessenbund Halenrhyd', ...entry('zum-silberhalm-halenrhyd', 'gwynthor-horse-studs/signs/halenrhyd-schild-v1.png')
  },
  {
    id: 'rhosmeres-roesser', name: 'Rhosmeres Rösser', kind: 'Gilde', role: 'Pferdehandel und Sattlerei',
    sites: ['Rhosmeres Rösser – Gwynthor', 'Marchwern-Gestüt'], buys: ['pferde'], sells: ['pferde', 'leder'],
    detail: 'Maelrig Caeffyn leitet die Niederlassung der Gilde, Kyria Aurdden führt Verwaltung und Finanzen. Die Marchwern liefern Pferde direkt an die Gilde. Mit den Wyrm arbeitet die Gilde bei der Kriegspferdezucht zusammen.',
    source: 'Rhosmeres Rösser · Standortleitung, Partner und Pferderegister', ...entry('rhosmeres-roesser-gwynthor', 'gwynthor-horse-studs/signs/rhosmere-schild-v1.png')
  },
  {
    id: 'ruddgraen', name: 'Zum Schiefen Nagel', kind: 'Betrieb', role: 'Gebrauchspferde der Ruddgraen',
    sites: [city, 'Ankaufshof der Ruddgraen'], buys: ['pferde'], sells: ['pferde'],
    detail: 'Brannoc und Edryssa Ruddgraen kaufen mit ihren Kindern Mischlinge von Bauern, Söldnern und Reisenden an. Sie prüfen Gang und Hufe vor dem Weiterverkauf. Der Stadtstall hat keine eigene Zucht.',
    source: 'Zum Schiefen Nagel · Ankaufshof und Pferderegister', ...entry('zum-schiefen-nagel-ruddgraen', 'gwynthor-horse-resale/signs/schiefer-nagel-schild-v1.png')
  }
];

const workshops = [
  {
    id: 'raves', name: 'Göttliche Eleganz', kind: 'Betrieb', role: 'Feinschneiderei der Raves',
    sites: ['Innenstadt', 'Tirnara'], buys: ['stoffe', 'seide', 'brokat', 'metall', 'perlen'], produces: ['kleidung'], sells: ['kleidung'],
    detail: 'Eleonora Cassia Raves führt die Schneiderei. Über Tiberian und die Veltrane erreichen Seiden und Brokate aus Tirnara die Werkstatt. Die feinen Beschläge und Fassungen liefern Gwynthorer Handwerker.',
    source: 'Göttliche Eleganz · Stoffroute, Werkstatt und Güterregister', ...entry('goettliche-eleganz', 'goettliche-eleganz/schild.png')
  },
  {
    id: 'gwniwr', name: 'Nadel & Faden', kind: 'Betrieb', role: 'Alltagskleidung der Gwniwr',
    sites: [city], buys: ['stoffe', 'wolle'], produces: ['kleidung'], sells: ['kleidung'],
    detail: 'Die Gwniwr nähen und ändern Kleidung aus Flachsleinen und Wolle. Die Kundschaft wählt Tuch, Farbe und Borte vor der Anprobe aus.',
    source: 'Nadel & Faden · Familienwerkstatt und Bekleidung', ...entry('nadel-und-faden-gwniwr', 'gwniwr/schild.png')
  },
  {
    id: 'maerllys', name: 'Haus Maerllys', kind: 'Familie', role: 'Naht & Siegel und Dienstkleidung',
    sites: ['Naht & Siegel', fortuna], buys: ['stoffe'], produces: ['kleidung'], sells: ['kleidung'],
    detail: 'Für Dienstkleidung und Livreen verarbeitet die Familie Leinen und Wolltuch. Geraint verantwortet den Zuschnitt der Herrenlivreen, Llio stimmt die Garnituren ab. Die Familie hält einen Sitz im Neunerrat.',
    source: 'Naht & Siegel · Werkstatt, Fortuna · Interessenbund Maerllys', ...entry('naht-und-siegel', 'maerllys/schild.png')
  },
  {
    id: 'gofrann', name: 'Zum Dritten Funken', kind: 'Betrieb', role: 'Waffen und Harnische der Gofrann',
    sites: ['Innenstadt', 'Zum Dritten Funken'], buys: ['erz'], produces: ['waffen'], sells: ['waffen'],
    detail: 'Gethin Gofrann führt das Haus, Bleddyn ist Waffenmeister, Mareda betreut den Verkauf. Aus dem Erz der Tlawd entstehen Waffen und Harnische für Ritter, Söldner und Gilden. Die Werkstatt nimmt auch Reparaturen an.',
    source: 'Zum Dritten Funken · Beteiligung der Tlawd, Waren und Reparaturen', ...entry('zum-dritten-funken', 'gofrann-schmiede/schild.png')
  },
  {
    id: 'coeddu', name: 'Coeddu-Auftragsschmiede', kind: 'Betrieb', role: 'Schwerter und Plattenharnische nach Maß',
    sites: [city, fortuna], buys: ['metall'], produces: ['waffen'], sells: ['waffen'],
    detail: 'Maelyrs Haushalt führt die Schmiede. Thalor nimmt mitgebrachte Stücke an und vermerkt Materiallieferungen für offene Aufträge. Die Coeddu vertreten das Metallhandwerk im Neunerrat.',
    source: 'Coeddu-Auftragsschmiede · Auftragsannahme, Fortuna · Interessenbund Coeddu', ...entry('coeddu-schmiede', 'coeddu-schmiede/schild.webp')
  },
  {
    id: 'selfaen', name: 'Kirchenschmiede Sêlfaen', kind: 'Betrieb', role: 'Altargerät und Ausrüstung für Kleriker',
    sites: [city], buys: ['metall'], produces: ['waffen'], sells: ['waffen'],
    detail: 'Maelion Sêlfaens Familie arbeitet im Dienst der Eneiniog. Sie fertigt Altarleuchter, Rauchfässer und Kelche, repariert Harnische und führt einfache Eisenwaren für den Alltag.',
    source: 'Kirchenschmiede Sêlfaen · Kirchenbedarf und Eisenwaren', ...entry('selfaen-schmiede', 'selfaen-schmiede/ladenschild-v1.webp')
  },
  {
    id: 'glynnaer', name: 'Familie Glynnaer', kind: 'Familie', role: 'Pfeil- und Bogenmacherei Zur Grünen Sehne',
    sites: ['Marktviertel', 'Zur Grünen Sehne', 'Holzhof am Eschenrain'], buys: ['holz'], transports: ['holz'], produces: ['waffen'], sells: ['waffen'],
    detail: 'Elgan Glynnaers Linie sortiert das Holz am Eschenrain und fährt es zum Lieferhof in der Stadt. Eirwen nimmt Aufträge für Pfeile und Bögen in der Grünen Sehne an. Der Bezug läuft innerhalb der Familie.',
    source: 'Zur Grünen Sehne · Eigener Holzbezug und Lieferhof', ...entry('glynnaer-gruene-sehne', 'gwynthor-handwerksfamilien/glynnaer-shop/ladenschild.webp')
  },
  {
    id: 'aurdden', name: 'Haus Aurdden', kind: 'Familie', role: 'Juwelier und Goldschmiede Der Sternenfang',
    sites: ['Der Sternenfang', coin], buys: ['gold', 'metall', 'edelsteine'], produces: ['schmuck'], sells: ['schmuck', 'edelsteine'],
    detail: 'Kyrwyn entwirft und führt, Thalan betreut Werkstatt und Edelsteine, Saithen verkauft und nimmt Sonderaufträge an. Die Loer liefern Rohmaterial gegen Ertragsbeteiligung. Beide Häuser halten je einen Sitz im Achterrat.',
    source: 'Der Sternenfang · Brüder Aurdden, Handelssteine und Loer-Beteiligung', ...entry('der-sternenfang-aurdden', 'loer-hofjuwelier/schild.png')
  },
  {
    id: 'ffals', name: 'Die goldene Fassung', kind: 'Betrieb', role: 'Schmuckhandel der Ffals',
    sites: [city], buys: ['schmuck'], sells: ['schmuck', 'bernstein', 'perlen'],
    detail: 'Alwyn Ffals führt das Geschäft und betreut den Einkauf. Zur gewöhnlichen Auswahl gehören Silberbandringe, schmale Goldringe und Granatschmuck. Die wechselnde Auswahl ist kein dauerhafter Lagerbestand.',
    source: 'Die goldene Fassung · Einkauf und gewöhnliches Juweliersortiment', ...entry('die-goldene-fassung', 'goldene-fassung/schild.png')
  },
  {
    id: 'glynmor', name: 'Kerzenmacherei Glynmor', kind: 'Betrieb', role: 'Gebrauchs-, Zier- und Festkerzen',
    sites: [city], buys: ['wachs'], sells: ['hausrat'],
    detail: 'Tudur Glynmor führt die Familienwerkstatt. Die Ziehwerkstatt nimmt Wachs und Dochte an und fertigt Kerzen für Bürger, Ritter und Adel. Große Aufträge werden nach Absprache ausgefahren.',
    source: 'Kerzenmacherei Glynmor · Wachsannahme, Dochte und Auslieferung', ...entry('gwynthor-kerzenmacherei-glynmor', 'glynmor/ladenschild-v1.webp')
  },
  {
    id: 'llethwyn-spielzeug', name: 'Bunte Stube', kind: 'Betrieb', role: 'Spielzeug der Llethwyn',
    sites: [city], buys: ['holz', 'stoffe', 'metall'],
    detail: 'Elidyrs Familienzweig verarbeitet Holz, Zinn und Stoff zu Spielfiguren und Spielzeug. Im Laden stehen unter anderem bemalte Holzpferde, Zinnwachen und Stofftiere.',
    source: 'Bunte Stube · Stoff, Holz und Zinn unter einem Dach', ...entry('llethwyn-bunte-stube', 'gwynthor-handwerksfamilien/llethwyn-toys/branding/schild.webp')
  },
  {
    id: 'llethwyn-instrumente', name: 'Zu den Drei Saiten', kind: 'Betrieb', role: 'Instrumentenwerkstatt der Llethwyn',
    sites: [city], buys: ['holz'],
    detail: 'Anarawd betreut besondere Bestellungen. Lleucu leitet Werkstatt und Abnahme. Zu den Instrumenten gehören Geigen, Lauten und Holzflöten. Gerallt Sgrechiwr stimmt gemeinsame Arbeiten und Lieferungen ab.',
    source: 'Zu den Drei Saiten · Verkauf, Reparatur und Werkstattverbindungen', ...entry('llethwyn-drei-saiten', 'gwynthor-handwerksfamilien/llethwyn-instruments/branding/schild.webp')
  },
  {
    id: 'craigddu', name: 'Haus Craigddu', kind: 'Familie', role: 'Bauhandwerk in Gwynthor',
    sites: [city], buys: ['stein', 'holz'],
    detail: 'Brenwyns und Cyrans Familienzweige arbeiten in der Baukunst. Die Stadt nutzt den Baustein des nahen Gebirges. Einzelne Lieferverträge der Craigddu sind offen.',
    source: 'Haus Craigddu · Baukunst und Stadtakte · Stadtbild und Architektur', ...house('craigddu', townCrests + 'Craigddu.png')
  }
];

const hospitality = [
  {
    id: 'teyrngarch', name: 'Haus Teyrngarch', kind: 'Familie', role: 'Zunftbiere aus dem Brauereinetz von Aberon',
    sites: ['Aberon', 'Celtigerns Letzte Rast', 'Die Krumme Kanne'], sells: ['bier'],
    detail: 'Lugh Teyrngarch führt das Haus, Gaenor ist der leitende Familienbrauer. Hopfgold und Hellwacht erreichen die Gwynthorer Schänken. Aus welcher Braustätte die einzelnen Fässer kommen, bleibt offen.',
    source: 'Teyrngarch · Brauorte und Eigenbiere, Letzte Rast und Krumme Kanne · Zunftbiere',
    ...entry('teyrngarch-brauerzunft', '../AleriaAlmanach/public/assets/brewer-guilds/teyrngarch-brauzeichen.png')
  },
  {
    id: 'penderyn', name: 'Haus Penderyn', kind: 'Familie', role: 'Brauer- und Destillierzunft',
    sites: ['Dyfgraig-Hof', 'Mathragon', 'Drakenburg'], buys: ['faesser', 'glas'], produces: ['bier', 'brand'], sells: ['bier', 'brand'],
    detail: 'Die Zunft produziert in Gwynthor und Mathragon und lagert in der Drakenburg. Sie führt Penderyn und Rhagorol sowie die Hausbiere Goldschuppen und Drachenblut. Am Dyfgraig-Hof beteiligt sich das Haus am Ausbau.',
    source: 'Penderyn · Produktionsstandorte und Sortiment, Bannkreiskarte 141',
    ...entry('penderyn-brauer-destillierzunft', '../AleriaAlmanach/public/assets/brewer-guilds/penderyn-brennzeichen.png')
  },
  {
    id: 'klingende-krone', name: 'Zur Klingenden Krone', kind: 'Betrieb', role: 'Brauerei und Destillerie der Klingenden Münze',
    sites: ['Marktviertel'], buys: ['getreide', 'holz', 'faesser'], produces: ['bier', 'brand'], sells: ['bier', 'brand'], transports: ['bier', 'brand'],
    detail: 'Finlay Cneacail leitet den Gildenbetrieb. Malz und Brennholz kommen über Gilde und Markt. Flusshell, Hügeldunkel und gereifter Whisky gehen in den Ausschank oder als Flaschen- und Fassware auf vereinbarte Lieferwege.',
    source: 'Zur Klingenden Krone · Gildenbezug, Brauhaus und Fassvertrieb', ...entry('gwynthor-zur-klingenden-krone')
  },
  {
    id: 'letzter-heller', name: 'Zum Letzten Heller', kind: 'Betrieb', role: 'Hafenschank und einfache Kammern',
    sites: ['Hafenviertel'], buys: ['brot', 'fleisch', 'bier'], sells: ['bier', 'brand', 'brot'],
    detail: 'Alasdair Cneacail führt den Heller unabhängig vom Betrieb seines Bruders Finlay. Zum gewöhnlichen Marktbezug kommen einzelne alte Bestände. Der gerettete Brand aus Bun na h-Aibhne kann nicht nachgeliefert werden.',
    source: 'Zum Letzten Heller · Marktbezug und geretteter Bestand', ...entry('gwynthor-zum-letzten-heller')
  },
  {
    id: 'vann', name: 'Celtigerns Letzte Rast', kind: 'Betrieb', role: 'Tafel und Herberge der Vann',
    sites: [city], buys: ['fisch', 'wild', 'milch', 'honig', 'wein', 'muskat', 'zimt', 'rosinen'], sells: ['wein', 'bier', 'brand'],
    detail: 'Brenn Vann führt die Herberge als Mitglied der Fortuna und Kunde der Blauen Bank. Owain prüft die Kellerbestellungen. Die Küche verarbeitet unter anderem Räucherforelle, Wild, Ziegenkäse und Honig.',
    source: 'Letzte Rast · Hauskarte und Familie Vann, Fortuna · Mitgliedsbetriebe', ...entry('celtigerns-letzte-rast', 'letzte-rast/references/schild.png')
  },
  {
    id: 'krumme-kanne', name: 'Die Krumme Kanne', kind: 'Betrieb', role: 'Veteranenschänke und Wildküche',
    sites: ['Östliches Hafenviertel'], buys: ['wild', 'gemuese', 'milch', 'bier'], sells: ['bier', 'brand'],
    detail: 'Aedan Dubhdarach verhandelt mit Lieferanten, Gorwyst nimmt Lieferungen an, Mair führt die Kasse. Zum Angebot von Aedan, Hrolf Svathamar und Merrik Trevoryn gehören Hirschbraten, Wildschweinkeule, Rüben mit Ziegenkäse und Zunftbiere.',
    source: 'Krumme Kanne · Einkauf und Hauskarte', ...entry('modul-1781474092957', 'krumme-kanne/references/kanne-schild.png')
  },
  {
    id: 'kleiner-durst', name: 'Zum Kleinen Durst', kind: 'Betrieb', role: 'Hafenkneipe der Rhwyd',
    sites: ['Docks von Gwynthor'], buys: ['fisch', 'getreide', 'gemuese', 'bier'], sells: ['bier', 'brand'],
    detail: 'Iorwerth Rhwyd übernimmt Einkauf und Ausschank, Efa führt die Kasse und behält die Vorräte im Blick. Die Küche bietet Fisch-Gerstentopf und Hering mit Wurzeln an. Am Tresen gibt es Dünnbier und Klosterbier.',
    source: 'Kleiner Durst · Schank, Einkauf und Speisen', ...entry('gwynthor-zum-kleinen-durst')
  },
  {
    id: 'lachende-nixe', name: 'Die Lachende Nixe', kind: 'Betrieb', role: 'Salons, Gastbetrieb und Weinkeller',
    sites: ['Südliches Hafenviertel'], buys: ['wein', 'bier', 'fisch', 'milch'], sells: ['wein', 'bier', 'brand'],
    detail: 'Albrecht Sonnenfels führt das Haus als Mitglied der Klingenden Münze. Die Küche verwendet Saibling und Frischkäse. Zum Ausschank gehören Weinlaub, Weissmann und Goldschuppen Bier.',
    source: 'Lachende Nixe · Speisen und Getränke, Klingende Münze · Mitglieder', ...entry('die-lachende-nixe', 'lachende-nixe/references/schild.png')
  },
  {
    id: 'gestiefelte-muschi', name: 'Die Gestiefelte Muschi', kind: 'Betrieb', role: 'Gesellschaftshaus und Importkeller',
    sites: [city], buys: ['tabak', 'wein', 'bier'], sells: ['tabak', 'wein', 'bier', 'brand'],
    detail: 'Helviane Desele führt das Haus. Kellermeister Gaston bestellt Fassware und stimmt die Lieferung von Pfeifentabak und Zigarren aus Tirnara mit Händlern der Klingenden Münze ab. Die alten Flaschen aus Bielle und Desele sind begrenzte Bestände.',
    source: 'Gestiefelte Muschi · Kellermeister, Tabak und Weinkarte', ...entry('gwynthor-gestiefelte-muschi', 'gestiefelte-muschi/schild-v2.png')
  }
];

const services = [
  {
    id: 'valerus', name: 'Die rote Klaue', kind: 'Betrieb', role: 'Pfandhaus und Münzwechsel der Valerus',
    sites: ['Marktviertel'], detail: 'Lucan Valerus betreut Darlehen und Verträge, Camilla bewertet und löst Pfänder aus. Das Pfandhaus gehört der Klingenden Münze an. Zur Verwahrung übergebene Stücke bleiben bis zur Freigabe gebunden.',
    source: 'Rote Klaue · Darlehen und Pfandfreigabe, Klingende Münze · Mitglieder', ...entry('gwynthor-die-rote-klaue', 'rote-klaue/ladenschild.png')
  },
  {
    id: 'branwydd', name: 'Zum langen Kamm', kind: 'Betrieb', role: 'Barbierstube der Brânwydd',
    sites: [square], buys: ['stoffe'],
    detail: 'Die Brânwydd bieten Rasur, Bartpflege und Hausbesuche an. Meinir liefert das feine Leinen. Eirlys verbindet die Stube am Markt mit Fuhrleuten aus ihrer Familie.',
    source: 'Zum langen Kamm · Leinen und Dienste, Haus Brânwydd · Fuhrleute', ...entry('branwydd-barbierstube', 'barbierstube-branwydd/ladenschild-v1.webp')
  },
  {
    id: 'fontani', name: 'Badehaus der Fontani', kind: 'Betrieb', role: 'Badebetrieb und Wäsche',
    sites: [city], buys: ['stoffe', 'kraeuter'],
    detail: 'Cassiano Lucius Fontani führt das Badehaus mit eigenem Brunnen. Wäsche und Badestuben brauchen frisches Leinen. Kräuterbäder gehören zum gesonderten Angebot.',
    source: 'Badehaus der Fontani · Versorgung, Wäscherei und Bäder', ...entry('gwynthor-badehaus-fontani')
  },
  {
    id: 'reine-ratte', name: 'Die Reine Ratte', kind: 'Betrieb', role: 'Zuberhaus am Hafen',
    sites: ['Hafenviertel'], buys: ['stoffe'],
    detail: 'Cadwren Brithog führt Haus und Kasse. Neben dem offenen Waschbereich gibt es drei gesonderte Stuben mit Badewasser und Leinen.',
    source: 'Die Reine Ratte · Waschsalon und Badestuben', ...entry('gwynthor-zuberhaus-reine-ratte', 'gwynthor-underworld/signs/reine-ratte-v1.png')
  },
  {
    id: 'federkiel', name: 'Federkiel', kind: 'Gilde', role: 'Zentralpost, Kurierstation und Druckerei',
    sites: ['Postzentrale', 'Schreibstube', 'Druckerei', 'Kurierstation', 'Postlager'], buys: ['papier'], transports: ['papier'],
    detail: 'Die Schreibstube nimmt Briefe auf. Die Druckerei liefert Aushänge, Begleitlisten und Wegzettel. Drei berittene Staffeln befördern die Post durch Stadt und Bannkreis und zu den nächsten Stationen.',
    source: 'Federkiel Gwynthor · Postzentrale, Schreibstube, Druckerei und Staffeln', ...entry('gwynthor-federkiel', guildCrest('federkiel-v2'))
  },
  {
    id: 'schwarzbote', name: 'Der Schwarzbote', kind: 'Gilde', role: 'Hauptredaktion für Celtigerns Wacht',
    sites: [city], buys: ['papier'],
    detail: 'Die Zentrale bündelt Meldungen der Grafschaft. Satz und Druck legen die Auflage fest, prüfen Papier und Druckschwärze und bereiten die Bögen für die Ausgabe vor.',
    source: 'Schwarzbote Gwynthor · Tagesredaktion, Satz, Druck und Archiv', ...entry('schwarzbote-gwynthor', guildCrest('schwarzbote'))
  },
  {
    id: 'falchdyn', name: 'Haus Falchdyn', kind: 'Familie', role: 'Herausgeber von Celtigerns Echo',
    sites: [city], buys: ['papier'],
    detail: 'Die Familie gibt Celtigerns Echo heraus und bildet Schreibende aus. Kleine Redaktionsstuben in den größeren Orten der Grafschaft arbeiten der Zeitung zu.',
    source: 'Haus Falchdyn · Celtigerns Echo und Redaktionsstuben', ...house('haus-falchdyn', townCrests + 'Falchdyn.png')
  },
  {
    id: 'theater', name: 'Gwynthorer Theater', kind: 'Betrieb', role: 'Bühne und Schauspielschule',
    sites: [city],
    detail: 'Elenid Awenfryn leitet das Theater mit seiner Schauspielschule. Lady Rhianna Draig fördert den Betrieb. Feste Lieferverträge für die Bühne sind in der Stadtakte offen.',
    source: 'Stadtakte Gwynthor · Händler und Etablissements, Theater', ...entry('gwynthorer-theater', 'gwynthor-theater/schild.png')
  }
];

export const actors = [...networks, ...freight, ...nobleHouses, ...markets, ...workshops, ...hospitality, ...services];
