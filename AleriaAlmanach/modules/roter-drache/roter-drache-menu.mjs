import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { parsePrice } from '../item-register/item-register-money.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';
import { DRACHE_SIGN, dracheFoodImage } from './roter-drache-art.mjs';
import { DRAGON_FOOD_ART } from './roter-drache-food-art.mjs';

const defaults = {
  status: 'available', imageFit: 'contain', imagePosition: 'center', imageHeight: 310,
  descriptionTitle: 'Zubereitung & Geschmack', featuresTitle: 'Zur Bestellung', features: [],
  originTitle: 'Herkunft', usageTitle: 'Am Tisch', priceTitle: 'Preis & Portion', priceFill: 35,
  priceOptions: [], conditionsTitle: 'Verfügbarkeit', attributes: []
};
const standard = id => STANDARD_ITEMS.find(item => item.id === `standard:taverne:${id}`);
const clean = value => String(value || '').replace(/[\u200b-\u200d\ufeff]/g, '').trim();
const paragraphs = text => clean(text).split(/\n\s*\n/).map(part => `<p>${part.replaceAll('\n', '<br>')}</p>`).join('');
const cellar = new Set(['Einfacher Branntwein', 'Lokaler Kräuterschnaps', 'Kloster "Spiritus"']);
const houseDrink = {
  'Penderyn Whiskey': ['whisky-penderyn', 'Mit fruchtigen Noten von Apfel, Birne und Schneebeere über edlem Rauch. Das bernsteinfarbene Glas trägt den Namen des Hauses Penderyn.'],
  'Rhagorol Whiskey': ['whisky-rhagorol', 'Penderyn · Rhagorol beginnt mit Apfel und Stachelbeere. Lebhafte Säure und ein rauchiger Nachklang unterscheiden diese Abfüllung vom Hauptwhisky des Hauses.'],
  'Goldschuppen Bier': ['bier-goldschuppen'],
  'Drachenblut Bier': ['bier-drachenblut'],
  'Brandhorn Bier': ['bier-brandhorn']
};

const menus = [
  ['knechtfrass', 'Ein Hausmenü', 'Eine Schale Eintopf, ein Brot und Dünnbier.', 'Eine warme Schale für den frühen Aufbruch oder den Hunger nach der Arbeit. Das Brot nimmt den letzten Löffel Brühe auf.'],
  ['kurgrunden-teller', 'Ein Hausmenü', 'Geröstetes Fleisch, Käse, zwei Brote und Starkbier.', 'Das kräftige Menü trägt den Namen der Kurgrunden. Das Fleisch kommt vom Feuer und wird mit dem Käse auf einer gemeinsamen Platte gereicht.'],
  ['bardenmahl', 'Ein Hausmenü', 'Teigtaschen, eine Käseplatte, Apfelwein und getrocknete Feigen.', 'Kraut, Pilze oder Käse füllen die Teigtaschen, je nachdem, was heute in der Küche bereitsteht. Die Feigen kommen mit der Käseplatte an den Tisch.']
];

function priceFields(value) {
  const parsed = parsePrice(clean(value));
  if (!parsed) throw new Error(`Ungültiger Preis des Roten Drachen: ${value}`);
  const money = amount => amount.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return {
    ...fixedTradePrice(`${money(parsed.minCopper)} Kupfertaler`),
    priceMax: parsed.minCopper === parsed.maxCopper ? '' : money(parsed.maxCopper)
  };
}

function oldOffer(row, index) {
  const { name, kind, description, price, portion } = row.values;
  const title = clean(name);
  const unit = clean(portion);
  const drink = houseDrink[title];
  const category = cellar.has(title) ? 'schnaps' : row.category;
  const conditions = title === 'Feuer am Spieß'
    ? 'Nach erfolgreicher Jagd und bei angekündigtem Spießfeuer. Nur solange der Rehrücken reicht.'
    : title === 'Gebackenes Huhn' ? 'Saisonal und nach Lieferung.' : 'Nach Tagesvorrat.';
  return {
    ...defaults, ...priceFields(price), id: drink?.[0] || `drache-bestand-${String(index + 1).padStart(2, '0')}`,
    category, title, subtitle: clean(kind), unit, image: DRAGON_FOOD_ART[row.image] || row.image, imageFormat: row.imageFormat,
    badge: row.category === 'besonderes-menu' ? clean(kind) : '',
    tags: [clean(kind)], features: [{ text: clean(description) }],
    description: paragraphs(drink?.[1] || row.details || description),
    origin: title === 'Brandhorn Bier' ? 'Gochwyr · Zum Roten Drachen · in Zusammenarbeit mit Penderyn'
      : drink ? 'Penderyn-Destillerie · Königreich Cenyr' : 'Zum Roten Drachen · Llamreis Ankunft',
    usageTags: [unit], conditions
  };
}

function classicOffer([id, unit, composition, detail]) {
  const item = standardItemToTradeItem(standard(id), { defaults, idPrefix: 'klassisch' });
  return {
    ...item, category: 'klassische-menus', image: dracheFoodImage(id), imageFormat: 'square',
    unit, badge: 'Klassisches Menü', description: paragraphs(detail), features: [{ text: composition }],
    origin: 'Hausküche des Roten Drachen · Llamreis Ankunft', usageTags: [unit], conditions: 'Nach Tagesvorrat.'
  };
}

export function buildDracheMenu(goodsTable) {
  const existing = goodsTable.tables.flatMap(table => table.rows).map(oldOffer);
  const dumplings = standardItemToTradeItem(standard('teigtaschen'), { defaults, idPrefix: 'standard' });
  const food = {
    ...dumplings, category: 'speisen', image: DRAGON_FOOD_ART[dumplings.image] || dumplings.image,
    imageFormat: 'square', subtitle: 'Speise', unit: 'Pro Teller',
    features: [{ text: 'Mit Kraut, Pilzen oder Käse gefüllt.' }], tags: ['Einfache Hausküche'],
    origin: 'Hausküche des Roten Drachen · Llamreis Ankunft', usageTags: ['Pro Teller'], conditions: 'Die Füllung richtet sich nach dem Tagesvorrat.'
  };
  const drinksStart = existing.findIndex(item => item.category === 'getranke');
  existing.splice(drinksStart, 0, food, ...menus.map(classicOffer));
  return {
    headerIcon: DRACHE_SIGN, title: 'Güterregister', subtitle: 'Speis und Trunk · Zum Roten Drachen',
    categories: [
      { id: 'klassische-menus', label: 'Klassische Menüs' }, { id: 'speisen', label: 'Standardspeisen' },
      { id: 'getranke', label: 'Standardgetränke' }, { id: 'schnaps', label: 'Hochprozentiges' },
      { id: 'besonderes-menu', label: 'Hauseigene Speisen' }, { id: 'besonderes-menu2', label: 'Penderyn & Hausbier' }
    ],
    allLabel: 'Alle Angebote', filterLabel: 'Catrins Hauskarte', searchPlaceholder: 'Speise, Getränk oder Zutat suchen …',
    noteIcon: '♨', noteTitle: 'Aus Morddwr und vom eigenen Herd',
    noteText: 'Wild, Fisch und Gemüse kommen nach Fang, Jagd und Lieferung aus der Region. Catrin nennt die verfügbaren Portionen; am Tresen gibt es frisch gezapftes Brandhorn.',
    items: existing,
    footerCards: [
      { icon: '✦', title: 'Klassische Menüs', text: 'Knechtfraß, Kurgrunden Teller und Bardenmahl vereinen Speise und Trunk in einer Bestellung.' },
      { icon: '♨', title: 'Wenn der Spieß sich dreht', text: 'Feuer am Spieß gibt es nach erfolgreicher Jagd. Süße Rast und die anderen Hausgerichte stehen nach Tagesvorrat auf der Karte.' },
      { icon: '◈', title: 'Das Brandhorn', text: 'Das rauchige Wacholderbier bewahrt das Rezept der Gochwyr aus der Zeit des Roten Geißbocks.' }
    ]
  };
}
