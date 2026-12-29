// Herkunft, Verfügbarkeit und Frachtroute sind getrennte Aussagen.
// IDs verweisen auf die Akten dieses Handelsbuchs. Entwürfe haben weder feste
// Lieferanten noch gebuchten Warenbestand und werden nicht als Zufuhr gezählt.
const tirnara = 'tirnara-veltrane';
const cellar = 'weisenfluh-keller';
const shipment = (id, origin, detail, actor, route) =>
  ({ id, origin, detail, actor, route, kind: 'Einfuhr belegt' });
const used = (id, detail, actor) =>
  ({ id, detail, actor, kind: 'Herkunft offen', origin: 'In Gwynthor verarbeitet oder angeboten' });
const proposed = (id, origin, detail) =>
  ({ id, origin, detail, kind: 'Mögliche Einfuhr' });

export const foreignGoods = [
  shipment('seide', 'Tirnara über Lothir',
    'Über die Veltrane erreicht feine Seide die Raves. In der Schneiderei wird daraus das Kleid „Aprikosenlicht“. Für „Rosenseide“ schneiden die Schneiderinnen purpurfarbene Bahnen zu.', 'raves', tirnara),
  shipment('brokat', 'Tirnara über Lothir',
    'Tiberian Raves stimmt die Stoffbestellungen in Tirnara ab. Die schweren gemusterten Ballen kommen mit den südlichen Tuchen zur Göttlichen Eleganz.', 'raves', tirnara),
  shipment('tabak', 'Tirnara',
    'Gaston bestellt über die Klingende Münze Abendblatt und Dunkelblatt in versiegelten Beuteln zu 25 Gramm. Die handgerollten Zigarren verkauft das Haus einzeln.', 'gestiefelte-muschi', 'tirnara-tabak'),
  shipment('rosinen', 'Weisenfluh',
    'Die Küche der Vann verarbeitet die getrockneten Trauben im gewürzten Früchtebrot. In den Vorratskammern lagern auch andere Trockenfrüchte.', 'vann', cellar),
  shipment('honig', 'Weisenfluh',
    'In der Letzten Rast kommt heller Blütenhonig aus Weisenfluh auf den Tisch. Daneben bieten die Imker des Bannkreises eigenen Honig an.', 'vann', cellar),
  shipment('wein', 'Weisenfluh',
    'Die Keller führen rote Weinlaub-Weine der Jahrgänge 1728 und 1734 sowie Weißwein und Champagnia von Weissmann. Die genaue Schiffsladung ist unbekannt.', 'lachende-nixe', cellar),
  shipment('obst', 'Weisenfluh',
    'Die Vann kaufen getrocknete Beeren und ausgewählte Trockenfrüchte. Vor dem Servieren weicht die Küche einen Teil der Früchte für den Honigquark ein.', 'vann', cellar),
  shipment('bier', 'Brauerzunft Teyrngarch · Sitz in Aberon',
    'Hellwacht, Hopfgold und Sonnenglanz erreichen die Letzte Rast über den Brauereiverbund. Die Braustätte der einzelnen Fässer ist offen.', 'vann', 'zunftgetraenke'),
  shipment('pferde', 'Partnerhof der Gilde Rhosmeres Rösser',
    'Die Tirashan-Stute Mondzisel kam vom Partnerhof zur Gwynthorer Niederlassung. Der Herkunftsort des einzelnen Tiers lässt sich aus seiner Rasse nicht bestimmen.', 'rhosmeres-roesser', 'rhosmeres-roesser'),
  {
    id: 'wein', key: 'brevanor-weine', kind: 'Restbestand', origin: 'Brevanor · Bielle und Desele',
    detail: 'Helviane bewahrt gerettete Flaschen aus den Familienkellern auf. Dazu gehören Tour Rouge, Réserve du Chevalier, Tour Blanche, Cuvée d’Argent und Rose de Brevanor. Für diese Jahrgänge gibt es keinen Nachschub.',
    actor: 'gestiefelte-muschi'
  },
  {
    id: 'brand', kind: 'Restbestand', origin: 'Bun na h-Aibhne · Sept Cneacail',
    detail: 'Alasdairs privater Whisky wurde 1715 nach zehn Jahren Fassreife abgefüllt. Im Letzten Heller sind vier alte Flaschen verzeichnet. Alasdair schenkt ihn nur glasweise aus.',
    actor: 'letzter-heller'
  },
  {
    id: 'olivenoel', kind: 'Früherer Handel', origin: 'Tirnara · Haus Veltrane',
    detail: 'Matteo handelte in Gwynthor mit Öl in Krügen. Die Veltrane führen Olivenöl weiterhin im Fernhandel. Wie oft es heute am Gwynthorer Kai ankommt, ist offen.',
    actor: 'veltrane', route: tirnara
  },
  {
    id: 'gewuerze', kind: 'Früherer Handel', origin: 'Tirnara · Haus Veltrane',
    detail: 'Im ersten Geschäft der Raves standen Gewürzdosen neben dem Öl. Einzelne Sorten oder heutige Liefermengen führt die Familienchronik nicht auf.',
    actor: 'raves', route: tirnara
  },
  used('zimt', 'Die Melog würzen ihre Apfeltaschen mit Zimt. In der Letzten Rast kommt er in die Tarte. Wer die Rinde einführt, ist offen.', 'melog'),
  used('muskat', 'Die Vann reiben Muskat in Früchtebrot und Brotpudding. Das Gewürz ist in der Küche belegt, sein Lieferweg noch unbekannt.', 'vann'),
  used('mandeln', 'Die Backstube verwendet Mandeln für feines Konfekt und Festgebäck. Ob ganze Kerne oder vorbereitete Ware eintreffen, bleibt offen.', 'melog'),
  used('zucker', 'Die Konditorei der Melog benötigt neben heimischem Honig auch Zucker für ihre feinen Backwaren und Hochzeitstorten.', 'melog'),
  used('perlen', 'Die Goldene Fassung führt Süßwasserperlen. Die Raves verarbeiten Perlen als Kleiderschmuck. Für beide Betriebe fehlen die Namen der Lieferanten.', 'ffals'),
  used('bernstein', 'In der Goldenen Fassung ist Bernstein als Schmuckmaterial verzeichnet. Die Küste, von der er stammt, ist noch unbekannt.', 'ffals'),
  used('edelsteine', 'Jade, Lapislazuli und Türkis gehören zum Sortiment des Arkaneums. Die einzelnen Fundorte sind offen. Daneben gibt es Edelsteinminen in der Grafschaft.', 'lothaire'),
  proposed('pfeffer', 'Gewürzhandel über See', 'Ganze schwarze Körner in versiegelten Säcken könnten vom Kai zu Gewürzkrämern, Küchen und Fleischern gelangen. Kleine Portionen wären für Wirte interessant.'),
  proposed('safran', 'Kleine, wertvolle Seefracht', 'Safranfäden eignen sich für den Handel in versiegelten Dosen. Hofküchen und Zuckerbäcker wären mögliche Käufer für Festtafeln.'),
  proposed('nelken', 'Trockene Gewürzfracht', 'Getrocknete Blütenknospen könnten mit anderen Gewürzen in den Hafen kommen. Käufer wären Gewürzweinhändler und Feinbäcker.'),
  proposed('ingwer', 'Frische und getrocknete Wurzeln', 'Die schnelleren Schiffe könnten frische Wurzeln bringen. Getrocknete Scheiben wären für längere Lagerung und den Weiterverkauf ins Binnenland geeignet.'),
  proposed('zitrus', 'Saisonale Küstenfahrt', 'Orangen und Zitronen müssten in flachen Kisten rasch vom Kai auf den Markt gelangen. Für längere Reisen kämen eingelegte Schalen infrage.'),
  proposed('datteln', 'Süße Trockenfrüchte', 'Gepresste Datteln in kleinen Körben könnten als Reiseproviant über den Hafen an Krämer und Herbergen gehen.'),
  proposed('feigen', 'Handelsstraße nach Rhosmere', 'Die Speisekarte des Roten Drachen bei Morddwr nennt getrocknete Feigen. Ein Weiterverkauf an Gwynthorer Backstuben wäre denkbar.'),
  proposed('pistazien', 'Nüsse und Backzutaten', 'Ungeschälte Pistazien könnten von den Speichern am Hafen in kleinen Losen an Konditoreien und die Küchen wohlhabender Häuser gehen.'),
  proposed('weihrauch', 'Harze für Kirchen und Tempel', 'Helle Harztränen könnten über den Hafen zu kirchlichen Einkäufern gelangen. Kleine Beutel ließen sich nach Reinheit und Korngröße handeln.'),
  proposed('myrrhe', 'Duftstoffe und Räucherwerk', 'Dunkle Harzstücke könnten zusammen mit Weihrauch eintreffen. Duftmischer und Tempeldiener wären mögliche Abnehmer.'),
  proposed('indigo', 'Farbstoff für Tuchwerkstätten', 'Fest gepresste Farbkuchen könnten in trockenen Kisten über See kommen. Färber könnten daraus tiefblaue Tuche für die Schneidereien fertigen.'),
  proposed('farbholz', 'Rotes Holz für Färber', 'Die Händler könnten kurze Scheite als gut stapelbare Fracht einführen. Färber würden vor Ort Späne für rote Farbsude abschaben.'),
  proposed('korallen', 'Schmuck aus fernen Küstengewässern', 'Kleine rote Korallenäste ließen sich geschützt in Wolle verpacken. Juweliere könnten sie zu Perlen und Einlagen verarbeiten.'),
  proposed('porzellan', 'Zerbrechliches Tafelgeschirr', 'Mit Stroh gepolsterte Kisten könnten über See zu den Kontoren kommen. Ganze Services wären vor allem für adelige Haushalte und wohlhabende Kaufleute interessant.')
];