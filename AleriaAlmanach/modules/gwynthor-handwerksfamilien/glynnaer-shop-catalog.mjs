import { reviewTradePrice } from '../economy-pricing/price-review-model.mjs';
import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';

const standardByType = new Map(
  STANDARD_ITEMS.filter(item => item.canonicalKey.startsWith('standard:waffen-rustungen:'))
    .map(item => [item.canonicalKey.split(':').at(-1), item])
);

const regularGroups = [
  { id: 'boegen', label: 'Bögen', unit: '1 Stück', rows: [
    { id: 'kurzbogen', title: 'Cenyrischer Kurzbogen', standard: 'kurzbogen', detail: 'Ein kompakter, schlichter Bogen mit hellem Griff und gleichmäßiger Holztönung.' },
    { id: 'langbogen', title: 'Cenyrischer Langbogen', standard: 'langbogen', detail: 'Ein hoher, schlanker Bogen mit ruhiger Holzmaserung und schlichter Lederfassung.' },
    { id: 'jagdbogen', title: 'Cenyrischer Jagdbogen', price: 320, detail: 'Das dunkle Holz und der unauffällige Griff geben diesem Jagdbogen sein zurückhaltendes Aussehen.' },
    { id: 'kriegsbogen', title: 'Cenyrischer Kriegsbogen', price: 680, detail: 'Kräftig gezeichnete Wurfarme und ein breiter dunkler Griff kennzeichnen dieses Serienmodell.' },
    { id: 'reiterbogen', title: 'Cenyrischer Reiterbogen', price: 410, detail: 'Eine gedrungene Silhouette mit deutlich zurückgezogenen Enden und einem schlichten braunen Griff.' },
    { id: 'flachbogen', title: 'Cenyrischer Flachbogen', price: 340, detail: 'Breite, ruhig geschwungene Wurfarme lassen die Maserung des hellen Holzes zur Geltung kommen.' },
    { id: 'feldbogen', title: 'Cenyrischer Feldbogen', price: 280, detail: 'Ein unaufdringlicher Bogen mit heller Griffwicklung für die gewöhnliche Auslage.' },
    { id: 'turnierbogen', title: 'Cenyrischer Turnierbogen', price: 530, detail: 'Ein fein geschliffener Serienbogen mit schmaler farbiger Markierung am Griff.' }
  ] },
  { id: 'armbrueste', label: 'Armbrüste', unit: '1 Stück', rows: [
    { id: 'einfache-armbrust', title: 'Einfache cenyrische Armbrust', standard: 'armbrust', detail: 'Schlichte Holzoberfläche und zurückhaltende Beschläge prägen dieses gewöhnliche Modell.' },
    { id: 'jagdarmbrust', title: 'Cenyrische Jagdarmbrust', price: 570, detail: 'Kompakte Ausführung mit kastanienbrauner Oberfläche und matten Beschlägen.' },
    { id: 'schwere-armbrust', title: 'Schwere cenyrische Armbrust', standard: 'schwere-armbrust', detail: 'Das schwere Serienmodell fällt durch seinen kräftigen Umriss und den breiten Holzschaft auf.' }
  ] },
  { id: 'zwillen', label: 'Zwillen', unit: '1 Stück', rows: [
    { id: 'taschenzwille', title: 'Cenyrische Taschenzwille', price: 20, detail: 'Ein kleines Alltagsstück aus hellem Holz mit einer schlichten Griffoberfläche.' },
    { id: 'feldzwille', title: 'Cenyrische Feldzwille', price: 34, detail: 'Ein eigenständiges Serienmodell mit dunkel gebeiztem, breiter gezeichnetem Griff.' }
  ] },
  { id: 'pfeile', label: 'Pfeile', unit: 'Satz zu 10 Pfeilen', rows: [
    { id: 'gebrauchspfeile', title: 'Gebrauchspfeile', price: 18, detail: 'Zehn gleichmäßig sortierte Pfeile mit schlichter heller Befiederung.' },
    { id: 'uebungspfeile', title: 'Übungspfeile', price: 14, detail: 'Zehn gewöhnliche Pfeile für die Scheibe mit auffälligen weißen Federn.' },
    { id: 'jagdpfeile', title: 'Jagdpfeile', price: 25, detail: 'Zehn Pfeile mit dunkler Befiederung, in einem festen Leinenband zusammengefasst.' },
    { id: 'turnierpfeile', title: 'Turnierpfeile', price: 31, detail: 'Zehn einheitlich ausgezeichnete Pfeile mit einem farbigen Ring im Bereich der Befiederung.' }
  ] },
  { id: 'bestandteile', label: 'Schäfte, Spitzen und Geschosse', rows: [
    { id: 'pfeilkopfsammlung', title: 'Pfeilkopfsammlung', unit: '1 Sammlung mit 4 Teilen', price: 17, detail: 'Eine kleine Schachtel mit je einem stumpfen, einem blattförmigen, einem rautenförmigen und einem schmalen Pfeilkopf.' },
    { id: 'pfeilschaefte', title: 'Einfache Pfeilschäfte', unit: 'Bündel zu 10 Schäften', price: 8, detail: 'Zehn helle Schäfte, sauber gebündelt und für die Ausgabe zusammengezählt.' },
    { id: 'armbrustbolzen', title: 'Armbrustbolzen', unit: 'Satz zu 10 Bolzen', price: 25, detail: 'Zehn gleichmäßig sortierte Bolzen im gepackten Satz.' },
    { id: 'schleudersteine', title: 'Schleudersteine', unit: 'Beutel mit 12 Steinen', price: 5, detail: 'Ein Leinensäckchen mit zwölf ausgewählten runden Kieseln.' }
  ] },
  { id: 'koecher', label: 'Köcher', unit: '1 Stück', rows: [
    { id: 'hueftkoecher', title: 'Hüftköcher', price: 42, detail: 'Ein schlichter Lederköcher mit breiter Schlaufe und dunklem unteren Abschluss.' },
    { id: 'rueckenkoecher', title: 'Rückenköcher', price: 55, detail: 'Ein länglicher Köcher mit Trageriemen und mattbrauner Oberfläche.' },
    { id: 'reisekoecher', title: 'Reiseköcher mit Abdeckung', price: 78, detail: 'Ein geschlossener Lederköcher mit übergreifender Klappe für Tage auf der Straße.' }
  ] },
  { id: 'befiederungen', label: 'Befiederungen', unit: 'Bündel zu 12 Federn', rows: [
    { id: 'rabenfeder', title: 'Rabenfeder', price: 9, detail: 'Dunkle Federn mit leicht bläulichem Schimmer, nach Farbe sortiert.' },
    { id: 'blaufeder', title: 'Blaufeder', price: 12, detail: 'Blaugraue Federn vom Blaufeder-Huhn in einem einheitlichen Bündel.' },
    { id: 'gaensefeder', title: 'Gänsefeder', price: 7, detail: 'Schlichte, helle Gänsefedern aus dem gewöhnlichen Vorrat.' },
    { id: 'goldfeder', title: 'Goldfeder', price: 13, detail: 'Warm goldbraune Federn aus dem örtlichen Geflügelhandel.' },
    { id: 'moorgluckenfeder', title: 'Uanric-Moorgluckenfeder', price: 11, detail: 'Zurückhaltend gesprenkelte Federn der Uanric-Moorglucke.' },
    { id: 'hofschimmerfeder', title: 'Hofschimmerfeder', price: 12, detail: 'Helle Federn mit dunkleren Spitzen vom Hofschimmer.' }
  ] },
  { id: 'zubehoer', label: 'Zubehör', unit: '1 Stück', rows: [
    { id: 'sehnenetui', title: 'Sehnenetui', price: 12, detail: 'Ein schmales, gefüttertes Lederetui mit einfacher Schlaufe.' },
    { id: 'armschutz', title: 'Armschutz', price: 29, detail: 'Ein matter Lederschutz mit dunkel eingesäumter Kante und schlichten Riemen.' },
    { id: 'fingerschutz', title: 'Fingerschutz', price: 14, detail: 'Ein alltägliches, kleines Lederstück aus der Zubehörschublade.' },
    { id: 'bogenhuelle', title: 'Bogenhülle', price: 34, detail: 'Eine lang gezogene Hülle aus dichtem Leinen mit einem abgesetzten Abschluss.' },
    { id: 'sehnenwachs', title: 'Sehnenwachs', unit: '1 Dose', price: 6, detail: 'Eine flache, eng schließende Dose mit einem Stück Wachs.' },
    { id: 'zielscheibe', title: 'Tragbare Zielscheibe', price: 45, detail: 'Eine runde Scheibe aus geflochtenem Stroh mit schmalen gemalten Ringen.' }
  ] }
];

const specialGroups = [{ id: 'einzelboegen', label: 'Einzelbögen', unit: '1 Einzelstück', rows: [
  { id: 'eibenkrone', title: 'Eibenkrone', price: 1070, detail: 'Ein dunkler Langbogen mit mattem Gold und einem feinen Blattkranz um den Griff.' },
  { id: 'falkenwacht', title: 'Falkenwacht', price: 870, detail: 'Ein kompakter Reiterbogen in Kastanienbraun mit kleinen Messingfalken an den Abschlüssen.' },
  { id: 'daemmerfaehrte', title: 'Dämmerfährte', price: 940, detail: 'Ein schlanker, fast schwarzer Jagdbogen mit dünnen silbernen Linien und einem dunklen Griff.' },
  { id: 'eschenlied', title: 'Eschenlied', price: 890, detail: 'Ein heller Flachbogen mit bernsteinfarbenen Einlagen und einer dezenten Flechtbordüre.' }
] }];

function catalogItem(row, group, asset, unique) {
  const standard = row.standard && standardByType.get(row.standard);
  if (row.standard && !standard) throw new Error('Unbekannter Glynnaer-Standard ' + row.standard);
  const canonicalKey = standard?.canonicalKey || 'glynnaer:' + row.id;
  const price = standard?.priceRange.minCopper ?? row.price;
  const maxPrice = standard?.priceRange.maxCopper ?? price;
  const unit = row.unit || group.unit;
  const standardImage = standard?.image?.startsWith('/AleriaAlmanach/') ? standard.image : '';
  return {
    id: canonicalKey, canonicalKey, definitionKind: unique ? 'unique' : 'regular',
    title: row.title, category: group.id, subtitle: group.label,
    badge: unique ? 'Einzelstück' : 'Cenyrisches Sortiment', status: 'available',
    image: asset('glynnaer-shop/items/' + row.id, standardImage),
    imageFit: 'contain', imageFormat: 'square', imagePosition: 'center', imageHeight: 300,
    descriptionTitle: 'Ausführung', description: '<p>' + row.detail + '</p>',
    originTitle: 'Werkstatt und Bezug', origin: 'Zur Grünen Sehne · Marktviertel Gwynthor',
    featuresTitle: 'Verkaufseinheit', features: [{ icon: '◈', text: unit }],
    usageTitle: 'Warengruppe', usageTags: [group.label], tags: [group.label],
    currencyCode: 'KT', currencyLabel: 'Kupfertaler', currencyIcon: '◈',
    priceTitle: 'Werkstattpreis', priceMin: String(price), priceMax: maxPrice !== price ? String(maxPrice) : '',
    unit, priceNote: 'Der Preis gilt für die beschriebene Verkaufseinheit.',
    conditionsTitle: 'Ausgabe', conditions: unique
      ? 'Ein gezeigtes Stück. Eirwen nimmt die Bestellung an und vereinbart die Übergabe.'
      : 'Verkauf und Bestellannahme im Laden. Bei besonderem Bedarf hilft Eirwen bei der Auswahl.',
    attributes: structuredClone(standard?.attributes || [])
  };
}

export function buildGlynnaerCatalog(asset, crest, unique = false) {
  const groups = unique ? specialGroups : regularGroups;
  return {
    headerIcon: crest, title: unique ? 'Vier Einzelbögen' : 'Güterregister',
    subtitle: unique ? 'Aus der Grünen Sehne · einzeln ausgeführte Stücke' : 'Cenyrisches Sortiment · Zur Grünen Sehne',
    categories: groups.map(({ id, label }) => ({ id, label })), allLabel: 'Alle Artikel',
    filterLabel: 'Das Sortiment', searchPlaceholder: 'Artikel oder Warengruppe suchen …',
    noteIcon: '◈', noteTitle: unique ? 'Ein Stück pro Karte' : 'Ware am Tresen',
    noteText: unique
      ? 'Die vier gezeigten Bögen stehen jeweils einzeln zur Abgabe. Ausführung und Zeitpunkt der Übergabe werden am Tresen besprochen.'
      : 'Bögen, Zubehör, Sätze und Bündel werden in der jeweils angegebenen Verkaufseinheit ausgegeben.',
    items: groups.flatMap(group => group.rows.map(row => catalogItem(row, group, asset, unique)))
      .map(item => reviewTradePrice(item, 'glynnaer-gruene-sehne'))
  };
}
