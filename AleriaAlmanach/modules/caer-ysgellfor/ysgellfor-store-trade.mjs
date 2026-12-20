import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';

const art = './assets/caer-ysgellfor/goods';
const localImage = (id, version = 1) => `${art}/kraemerladen-${id}-v${version}.webp`;
const standards = [
  ['seil', 'Gepäck und Lasten binden'],
  ['lampenoel', 'Vorrat für eine vorhandene Öllampe'],
  ['nadel-faden', 'Stoff und Packbeutel flicken', 'flickzeug'],
  ['feuerstein-stahl', 'Ein Feuer an einer Raststelle entzünden'],
  ['fackel', 'Licht für ein kurzes Wegstück'],
  ['trinkschlauch-klein', 'Wasser für unterwegs abfüllen'],
  ['tonbecher', 'Zum Trinken an der Raststelle'],
  ['talgkerze', 'Licht in Kammer und Zelt'],
  ['leinentasche', 'Kleinen Einkauf oder Proviant tragen'],
  ['seife', 'Zum Waschen unterwegs', 'flickzeug'],
  ['leinenband', 'Rollen und Bündel zusammenbinden', 'flickzeug'],
  ['lederflicken', 'Schuh oder Ledertasche ausbessern', 'flickzeug'],
  ['holzkamm', 'Für die Morgenwäsche', 'flickzeug']
];

const localGoods = [
  { id: 'taschenwachstuch', title: 'Kleines Wachstuch', category: 'reisebedarf', definitionCategory: 'werkzeuge', imageVersion: 3,
    price: '2,5 Kupfertaler', unit: 'Ein Tuch · etwa einen halben Schritt im Quadrat', use: 'Brief oder Proviant einwickeln',
    description: 'Ein kleines Stück gewachstes Leinen mit gesäumten Kanten für einen Brief, einen Beutel oder ein Stück Wegbrot. Der Wachsüberzug hält Spritzwasser ab.' },
  { id: 'hartbrot', title: 'Hartbrot für den Weg', category: 'proviant', definitionCategory: 'speisen', imageVersion: 3,
    price: '35 Pfennig', unit: 'Vier kleine Stücke im Leinenstreifen', use: 'Als Wegzehrung',
    description: 'Dichtes, trocken ausgebackenes Getreidebrot mit kräftiger Kruste. Die Stücke werden für den Weg in Leinen eingeschlagen.' },
  { id: 'doerrobst', title: 'Dörrobst im Leinenbeutel', category: 'proviant', definitionCategory: 'speisen', imageVersion: 3,
    price: '55 Pfennig', unit: 'Ein kleiner Beutel', use: 'Für die nächste Rast',
    description: 'Getrocknete Apfelringe und dunkle Dörrpflaumen. Rhufan füllt eine Handvoll aus dem trockenen Vorrat in einen kleinen Leinenbeutel.' },
  { id: 'rauchfleischbuendel', title: 'Räucherfleisch im Reisebündel', category: 'proviant', definitionCategory: 'speisen', imageVersion: 3,
    price: '1,5 Kupfertaler', unit: 'Ein kleines Bündel geschnittenes Rindfleisch', use: 'Als Wegzehrung',
    description: 'Dünne Scheiben gepökelten und geräucherten Rindfleischs, trocken in schlichtes Papier gebunden. Eine kleine herzhafte Zugabe zum mitgebrachten Brot.' },
  { id: 'haferbeutel', title: 'Hafer im Reisebeutel', category: 'proviant', definitionCategory: 'speisen', imageVersion: 3,
    price: '45 Pfennig', unit: 'Ein kleiner Leinenbeutel trockener Haferkörner', use: 'Zum Kochen',
    description: 'Trockener Hafer für einen kleinen Topf Grütze. Der leere Leinenbeutel lässt sich wiederverwenden.' },
  { id: 'trockenerbsen', title: 'Getrocknete Erbsen', category: 'proviant', definitionCategory: 'speisen',
    price: '40 Pfennig', unit: 'Ein kleiner Beutel für einen Topf', use: 'Für die Rast mit Kochfeuer',
    description: 'Rhufan füllt trockene Erbsen von den umliegenden Höfen ab. Mit Wasser und einer Prise Salz werden sie im Reisetopf weich gekocht.' },
  { id: 'hartkaese', title: 'Hartkäse für die Reise', category: 'proviant', definitionCategory: 'speisen',
    price: '80 Pfennig', unit: 'Ein Keil im Leinenstreifen', use: 'Zu Hartbrot oder Dörrobst',
    description: 'Ein Stück kräftiger, lange gereifter Hofkäse. Die trockene Rinde hält den Keil im Reisebeutel länger frisch.' },
  { id: 'topfhonig', title: 'Honig im Tontopf', category: 'proviant', definitionCategory: 'speisen',
    price: '1,4 Kupfertaler', unit: 'Ein kleiner verschlossener Tontopf', use: 'Zum Süßen von Brei und Aufguss',
    description: 'Ein kleiner Topf fester Blütenhonig mit einem Wachstuch über der Öffnung. Anwen verkauft ihn samt Topf.' },
  { id: 'saubere-leinenbinde', title: 'Saubere Leinenbinde', category: 'flickzeug', definitionCategory: 'werkzeuge',
    price: '50 Pfennig', unit: 'Ein sauberer gerollter Leinenstreifen', use: 'Als trockener Stoffstreifen auf Reisen',
    description: 'Ein ausgewaschener, trocken gerollter Streifen aus schlichtem Leinen. Tegan hält die Rollen in einer eigenen verschlossenen Kiste.' },
  { id: 'lederschnur', title: 'Lederschnur', category: 'flickzeug', definitionCategory: 'werkzeuge',
    price: '35 Pfennig', unit: 'Zwei kurze Lederriemen', use: 'Schnürung ersetzen oder einen Beutel binden',
    description: 'Zwei schmale Riemen aus weichem Leder, zugeschnitten für einen Schuh oder einen kleinen Reisebeutel.' },
  { id: 'talgdose', title: 'Lederfett in der Dose', category: 'flickzeug', definitionCategory: 'werkzeuge',
    price: '75 Pfennig', unit: 'Eine kleine Dose mit Deckel', use: 'Trockene Stiefel und Riemen pflegen',
    description: 'Eine kleine Dose festen Lederfetts aus Talg. Reisende nehmen etwas davon auf ein Tuch und reiben damit spröde Stiefel ein.' }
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

function standardGood([id, use, category = 'reisebedarf']) {
  const canonicalKey = `standard:gemischtwarenhandler:${id}`;
  const standard = STANDARD_ITEMS.find(item => item.id === canonicalKey);
  if (!standard) throw new Error(`Standardware für Maesrens Reisebedarf fehlt: ${canonicalKey}`);
  return {
    ...standardItemToTradeItem(standard, { defaults: appearance, idPrefix: 'ysgellfor-kraemerladen' }),
    category,
    definitionCategory: standard.category,
    features: [],
    usageTags: [use],
    origin: 'Handelsware aus Gwynthor'
  };
}

function localGood({ id, title, category, definitionCategory, price, unit, use, description, imageVersion }) {
  return {
    ...appearance,
    ...fixedTradePrice(price),
    id,
    title,
    category,
    definitionCategory,
    subtitle: category === 'proviant' ? 'Haltbarer Proviant' : category === 'flickzeug' ? 'Flickzeug und Pflege' : 'Reiseausrüstung',
    unit,
    image: localImage(id, imageVersion),
    description: `<p>${description}</p>`,
    usageTags: [use],
    origin: 'Bezahlter Einkauf bei regionalen Höfen und Händlern'
  };
}

export function ysgellforTravelBread() {
  return localGood(localGoods.find(good => good.id === 'hartbrot'));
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
      headerIcon: localImage('taschenwachstuch', 3),
      allLabel: 'Ganzes Sortiment',
      searchPlaceholder: 'Ware suchen …',
      categories: [
        { id: 'reisebedarf', label: 'Reisebedarf' },
        { id: 'flickzeug', label: 'Flickzeug und Pflege' },
        { id: 'proviant', label: 'Haltbarer Proviant' }
      ],
      noteTitle: 'Nachschub für den Weg',
      noteText: 'Anwen verkauft Reisebedarf, Flickzeug und trockene Vorräte in kleinen Mengen. Rhufan füllt Getreide und Erbsen für die nächste Rast in Beutel ab.',
      items: [...standards.map(standardGood), ...localGoods.map(localGood)]
    }
  }];
}
