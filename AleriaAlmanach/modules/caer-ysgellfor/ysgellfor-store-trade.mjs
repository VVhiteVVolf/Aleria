import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';

const art = './assets/caer-ysgellfor/goods';
const localImage = id => `${art}/kraemerladen-${id}-v2.webp`;
const standards = [
  ['seil', 'Gepäck und Lasten binden'],
  ['lampenoel', 'Vorrat für eine vorhandene Öllampe'],
  ['nadel-faden', 'Stoff und Packbeutel flicken']
];

const localGoods = [
  { id: 'taschenwachstuch', title: 'Kleines Wachstuch', category: 'reisebedarf', definitionCategory: 'werkzeuge',
    price: '2,5 Kupfertaler', unit: 'Ein Tuch · etwa einen halben Schritt im Quadrat', use: 'Brief oder Proviant einwickeln',
    description: 'Ein kleines Stück gewachstes Leinen mit gesäumten Kanten für einen Brief, einen Beutel oder ein Stück Wegbrot. Der Wachsüberzug hält Spritzwasser ab.' },
  { id: 'hartbrot', title: 'Hartbrot für den Weg', category: 'proviant', definitionCategory: 'speisen',
    price: '35 Pfennig', unit: 'Vier kleine Stücke im Leinenstreifen', use: 'Als Wegzehrung',
    description: 'Dichtes, trocken ausgebackenes Getreidebrot mit kräftiger Kruste. Die Stücke werden für den Weg in Leinen eingeschlagen.' },
  { id: 'doerrobst', title: 'Dörrobst im Leinenbeutel', category: 'proviant', definitionCategory: 'speisen',
    price: '55 Pfennig', unit: 'Ein kleiner Beutel', use: 'Für die nächste Rast',
    description: 'Getrocknete Apfelringe und dunkle Dörrpflaumen. Rhufan füllt eine Handvoll aus dem trockenen Vorrat in einen kleinen Leinenbeutel.' },
  { id: 'rauchfleischbuendel', title: 'Räucherfleisch im Reisebündel', category: 'proviant', definitionCategory: 'speisen',
    price: '1,5 Kupfertaler', unit: 'Ein kleines Bündel geschnittenes Rindfleisch', use: 'Als Wegzehrung',
    description: 'Dünne Scheiben gepökelten und geräucherten Rindfleischs, trocken in schlichtes Papier gebunden. Eine kleine herzhafte Zugabe zum mitgebrachten Brot.' },
  { id: 'haferbeutel', title: 'Hafer im Reisebeutel', category: 'proviant', definitionCategory: 'speisen',
    price: '45 Pfennig', unit: 'Ein kleiner Leinenbeutel trockener Haferkörner', use: 'Zum Kochen',
    description: 'Trockener Hafer für einen kleinen Topf Grütze. Der leere Leinenbeutel lässt sich wiederverwenden.' }
];

const appearance = Object.freeze({
  status: 'available',
  imageFit: 'contain',
  imagePosition: 'center',
  imageFormat: 'square',
  imageHeight: 290,
  descriptionTitle: 'Beschreibung',
  originTitle: 'Bezug',
  usageTitle: 'Gebrauch',
  priceTitle: 'Preis',
  priceFill: 25,
  conditionsTitle: 'Verfügbarkeit',
  conditions: 'Reguläres Sortiment nach Ladenbestand.'
});

function standardGood([id, use]) {
  const canonicalKey = `standard:gemischtwarenhandler:${id}`;
  const standard = STANDARD_ITEMS.find(item => item.id === canonicalKey);
  if (!standard) throw new Error(`Standardware für Maesrens Reisebedarf fehlt: ${canonicalKey}`);
  return {
    ...standardItemToTradeItem(standard, { defaults: appearance, idPrefix: 'ysgellfor-kraemerladen' }),
    category: 'reisebedarf',
    definitionCategory: standard.category,
    features: [],
    usageTags: [use],
    origin: 'Handelsware aus Gwynthor'
  };
}

function localGood({ id, title, category, definitionCategory, price, unit, use, description }) {
  return {
    ...appearance,
    ...fixedTradePrice(price),
    id,
    title,
    category,
    definitionCategory,
    subtitle: category === 'proviant' ? 'Haltbarer Proviant' : 'Reiseausrüstung',
    unit,
    image: localImage(id),
    description: `<p>${description}</p>`,
    usageTags: [use],
    origin: 'Bezahlter Einkauf bei regionalen Höfen und Händlern'
  };
}

export function buildYsgellforStoreTradePages() {
  return [{
    schemaVersion: 1,
    commentThreadKey: 'kraemerladen-gueter',
    pageTitle: 'Reisebedarf und Proviant',
    tradeCatalogPage: true,
    tradeCatalog: {
      title: 'Reisebedarf und Proviant',
      subtitle: 'Maesrens Reisebedarf',
      headerIcon: localImage('taschenwachstuch'),
      allLabel: 'Ganzes Sortiment',
      searchPlaceholder: 'Ware suchen …',
      categories: [{ id: 'reisebedarf', label: 'Reisebedarf' }, { id: 'proviant', label: 'Haltbarer Proviant' }],
      noteTitle: 'Nachschub für den Weg',
      noteText: 'Anwen hält einige Ausrüstungsstücke und trockene Vorräte ganzjährig bereit. Sie verkauft sie in den angegebenen Mengen am Tresen.',
      items: [...standards.map(standardGood), ...localGoods.map(localGood)]
    }
  }];
}
