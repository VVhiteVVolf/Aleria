import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';

const art = './assets/caer-ysgellfor';
const goodImage = (id, version = 2) => `${art}/goods/${id}-v${version}.webp`;
const serviceImage = id => `${art}/services/${id}-v1.webp`;

const innGoods = [
  {
    id: 'wurzeleintopf', title: 'Wurzeleintopf mit Brot', category: 'speisen', imageVersion: 3,
    price: '85 Pfennig', unit: 'Eine Schüssel und eine Scheibe Brot', usage: 'In der Schankstube',
    description: 'Ein dicker Eintopf aus Gerste, Lauch und Wurzeln der Saison. Dazu gibt es eine Scheibe dunkles Brot.'
  },
  {
    id: 'kaese-brotzeit', title: 'Brotzeit mit Hofkäse', category: 'speisen', imageVersion: 3,
    price: '65 Pfennig', unit: 'Zwei Brotscheiben, Käse und eingelegtes Gemüse', usage: 'Auch auf dem Hof',
    description: 'Kräftiges Brot, fester Hofkäse und eine Kleinigkeit aus dem Einlegtöpfchen. Die Brotzeit lässt sich auch auf dem Hof essen.'
  },
  {
    id: 'raeucherproviant', title: 'Wegbrot mit Räucherfleisch', category: 'speisen', imageVersion: 3,
    price: '1,2 Kupfertaler', unit: 'Ein Bündel in einfachem Packleinen', usage: 'Zum Mitnehmen',
    description: 'Dunkles Brot und eine Handvoll Scheiben Räucherfleisch für die nächste Etappe. Sioned bindet beides zum Mitnehmen in Leinen ein.'
  },
  {
    id: 'apfelmost', title: 'Süßer Apfelmost', category: 'getraenke', imageVersion: 3,
    price: '40 Pfennig', unit: 'Ein Becher · 0,25 l', usage: 'Am Tresen',
    description: 'Trüber, unvergorener Apfelmost aus regionalen Äpfeln, nach Pressung und Vorrat ausgeschenkt.'
  },
  {
    id: 'apfel-haferkuchen', title: 'Apfel-Haferkuchen', category: 'speisen', imageVersion: 1,
    price: '35 Pfennig', unit: 'Ein Stück', usage: 'Zum Aufguss oder mit auf den Weg',
    description: 'Ein Stück Haferkuchen mit Apfelspalten. Aderys schneidet es vom Blech und wickelt es auf Wunsch zum Mitnehmen ein.'
  }
];

const innStandardGoods = [
  { id: 'duennes-bier', imageVersion: 3, origin: 'Bei Fuhrleuten zugekaufter gewöhnlicher Ausschank.', conditions: 'Nach Fassvorrat.' },
  { id: 'hafergruetze', usage: 'Zum Frühstück' },
  { id: 'blutwurst-kraut', usage: 'Warm aus der Küche' },
  { id: 'bohneneintopf', usage: 'Warm aus der Küche' },
  { id: 'bauernbrot', usage: 'Als Beilage oder Brotzeit' },
  { id: 'fruehstuecksteller', usage: 'Zum Frühstück' },
  { id: 'teigtaschen', usage: 'Warm aus der Küche' },
  { id: 'starkbier', conditions: 'Nach Fassvorrat.' },
  { id: 'apfelwein', conditions: 'Nach Fassvorrat.' },
  { id: 'kraeuteraufguss', usage: 'Heiß am Tisch' }
];

const smithGoods = [
  {
    id: 'eisennaegel', title: 'Handgeschmiedete Eisennägel', category: 'beschlaege',
    price: '40 Pfennig', unit: 'Ein Bund zu zehn Nägeln',
    description: 'Vierkantnägel mit flachen Köpfen für Reparaturen an Brettern, Kisten und einfachem Hofgerät.'
  },
  {
    id: 'bandscharnier', title: 'Eisernes Bandscharnier', category: 'beschlaege',
    price: '1,4 Kupfertaler', unit: 'Ein Scharnier mit Stift',
    description: 'Ein schmales, geschmiedetes Scharnier für einen Truhendeckel oder eine leichte Hoftür. Die Befestigung wird zum Holz des Kunden gewählt.'
  },
  {
    id: 'kesselhaken', title: 'Schlichter Kesselhaken', category: 'beschlaege',
    price: '95 Pfennig', unit: 'Ein S-förmiger Haken',
    description: 'Ein kräftiger Eisenhaken für die Aufhängung eines gewöhnlichen Kochkessels.'
  },
  {
    id: 'hufeisen', title: 'Eisernes Hufeisen', category: 'fahrzeug-und-stall',
    price: '1,2 Kupfertaler', unit: 'Ein loses Hufeisen in gängiger Größe',
    description: 'Ein schlichtes Arbeitshufeisen für ein Zug- oder Reitpferd. Für einen passenden Beschlag begutachtet Mabon zuerst das Tier.'
  },
  {
    id: 'radreif', title: 'Eiserner Radreif', category: 'fahrzeug-und-stall',
    price: '4,5 Kupfertaler', unit: 'Ein loser Radreifen für ein gewöhnliches Wagenrad',
    description: 'Ein flacher Eisenreif für ein hölzernes Wagenrad. Die Werkstatt prüft vor dem Kauf, welche der vorrätigen Größen passt.'
  }
];

const innServices = [
  {
    id: 'schlafbett', title: 'Ein Bett in der Gästekammer',
    description: 'Ein Bett mit frischem Leinen, Wolldecke und Zugang zu gemeinsamem Waschwasser.',
    scope: 'Eine Person · eine Nacht',
    terms: '90 Pfennig · geteilte Kammer, Mahlzeiten gesondert'
  },
  {
    id: 'gastkammer', title: 'Die ganze Gästekammer',
    description: 'Eine schlichte Kammer mit zwei Betten, einem Waschkrug und einer abschließbaren Tür.',
    scope: 'Ganze Kammer · bis zu zwei Personen · eine Nacht',
    terms: '2,3 Kupfertaler · wenn beide Betten frei sind, Mahlzeiten gesondert'
  },
  {
    id: 'pferdestall', title: 'Ein Pferd im Gästestall',
    description: 'Ifan weist einen Standplatz zu und übernimmt Wasser, Heu und Einstreu für die Nacht.',
    scope: 'Ein Pferd · eine Nacht',
    terms: '1 Kupfertaler · nach freiem Standplatz'
  }
];

const smithServices = [
  {
    id: 'hufbeschlag', title: 'Ein Pferd beschlagen',
    description: 'Mabon begutachtet zuerst den Huf und nennt den Preis für passende Eisen und Arbeit.',
    scope: 'Ein gewöhnliches Eisen einschließlich Anbringen',
    terms: 'Ab 2 Kupfertalern · Hufeisen für die beschriebene Leistung enthalten'
  },
  {
    id: 'wagenbeschlag', title: 'Wagenbeschlag ausbessern',
    description: 'Mabon und Celyn prüfen das Rad oder den Beschlag gemeinsam und vereinbaren, was vor der Weiterfahrt instand gesetzt werden kann.',
    scope: 'Eine kleine Reparatur an Radreifen oder Wagenbeschlag',
    terms: 'Ab 2,5 Kupfertalern · neue Reife und größere Holzarbeiten nach Angebot'
  },
  {
    id: 'geraetereparatur', title: 'Hofgerät ausbessern',
    description: 'Die Werkstatt nimmt ein beschädigtes Arbeitsgerät an und prüft Schaft, Verbindung und Eisen auf eine wirtschaftliche Reparatur.',
    scope: 'Ein Gerät · eine kleine Reparatur',
    terms: 'Ab 80 Pfennig · neues Eisen und größere Schaftarbeiten nach Angebot'
  }
];

const itemAppearance = Object.freeze({
  status: 'available',
  imageFit: 'contain',
  imagePosition: 'center',
  imageFormat: 'square',
  imageHeight: 290,
  descriptionTitle: 'Zum Angebot',
  originTitle: 'Herkunft',
  usageTitle: 'Ausgabe',
  priceTitle: 'Preis',
  priceFill: 25,
  conditionsTitle: 'Verfügbarkeit'
});

function tradeItem({ id, title, category, price, unit, description, usage, imageVersion }, { subtitle, origin, conditions, definitionCategory }) {
  return {
    ...itemAppearance,
    ...fixedTradePrice(price),
    id,
    title,
    category,
    definitionCategory,
    subtitle,
    unit,
    description: `<p>${description}</p>`,
    image: goodImage(id, imageVersion),
    usageTags: [usage || 'Abholung in der Werkstatt'],
    origin,
    conditions,
    priceOptions: [],
    attributes: []
  };
}

function innStandardGood({ id, imageVersion = 1, usage = 'Am Tresen', origin, conditions = 'Nach Tagesvorrat.' }) {
  const standard = STANDARD_ITEMS.find(item => item.id === `standard:taverne:${id}`);
  if (!standard) throw new Error(`Standardangebot der Ährengarbe fehlt: ${id}`);
  return {
    ...standardItemToTradeItem(standard, { defaults: itemAppearance, idPrefix: 'ysgellfor' }),
    image: goodImage(id, imageVersion),
    features: [],
    usageTags: [usage],
    origin: origin || (standard.category === 'getraenke'
      ? 'Ausschank aus regionalem Einkauf.'
      : 'In der Ährengarbe aus regionalen Einkäufen zubereitet.'),
    conditions
  };
}

export function goodsPage(key, pageTitle, subtitle, headerIcon, categories, noteTitle, noteText, items) {
  return {
    schemaVersion: 1,
    commentThreadKey: `${key}-gueter`,
    pageTitle,
    tradeCatalogPage: true,
    tradeCatalog: {
      headerIcon,
      title: pageTitle,
      subtitle,
      allLabel: 'Ganzes Angebot',
      searchPlaceholder: 'Im Angebot suchen …',
      categories,
      noteTitle,
      noteText,
      items
    }
  };
}

export function servicesPage(key, pageTitle, introduction, records, process, conditions) {
  return {
    schemaVersion: 1,
    commentThreadKey: `${key}-dienste`,
    pageTitle,
    guildServicesPage: true,
    guildServices: {
      title: pageTitle,
      introduction: `<p>${introduction}</p>`,
      services: records.map(({ id, title, description, icon = serviceImage(id), scope, terms }) => ({
        title, description: `<p>${description}</p>`, icon, scope, terms
      })),
      process: `<p>${process}</p>`,
      conditions: `<p>${conditions}</p>`
    }
  };
}

export function buildYsgellforHerbergeTradePages() {
  const items = innGoods.map(good => tradeItem(good, {
    subtitle: good.category === 'getraenke' ? 'Ausschank' : 'Hausküche',
    definitionCategory: good.category,
    origin: 'Eigenes Sortiment der Ährengarbe aus bezahltem regionalem Einkauf.',
    conditions: 'Ausgabe nach Tagesvorrat.'
  }));
  return [
    goodsPage('herberge', 'Speis und Trank', 'Hauskarte der Ährengarbe', goodImage('wurzeleintopf', 3),
      [{ id: 'speisen', label: 'Vom Herd und für den Weg' }, { id: 'getraenke', label: 'Ausschank' }],
      'Aus der Küche der Gwenithen',
      'Zum Frühstück gibt es Grütze oder Eier mit Speck. Sioned richtet Brotzeit und Wegzehrung her und kocht warme Gerichte nach Tagesvorrat. Rhunedd schenkt am Tresen aus.',
      [...items, ...innStandardGoods.map(innStandardGood)]),
    servicesPage('herberge', 'Bett, Kammer und Pferdestall',
      'Rhunedd trägt die Übernachtungen ins Hausbuch ein. Llinos richtet Betten und Waschkrug. Ifan nimmt die Pferde im kleinen Gästehof an.',
      innServices,
      'Rhunedd vergibt eines der beiden Betten oder, wenn beide frei sind, die ganze Kammer. Wer einen Wagen mitbringt, fragt Ifan nach einem freien Platz am Hof.',
      'Der Preis gilt bis zum nächsten Morgen. Eine weitere Nacht wird am Tresen vereinbart. Mahlzeiten werden aus der Hauskarte bestellt.')
  ];
}

export function buildYsgellforSchmiedeTradePages() {
  const items = smithGoods.map(good => tradeItem(good, {
    subtitle: 'Alltagsware aus der Schmiede',
    definitionCategory: 'werkzeuge',
    origin: 'Kleinserie aus der Werkstatt von Mabon und Celyn.',
    conditions: 'Nach Werkstattvorrat. Anpassung und Einbau werden am Werkstück vereinbart.'
  }));
  return [
    goodsPage('schmiede', 'Eisenwaren für Hof und Straße', 'Schmiede & Stellmacherei', goodImage('hufeisen'),
      [{ id: 'beschlaege', label: 'Beschläge und Hofbedarf' }, { id: 'fahrzeug-und-stall', label: 'Wagen und Stall' }],
      'Was die Werkstatt vorrätig hält',
      'Nägel, Beschläge und häufig gebrauchte Größen liegen zur Abholung bereit. Aufmaß und Reparaturen vereinbaren Mabon und Celyn bei der Annahme.',
      items),
    servicesPage('schmiede', 'Beschlag und Reparaturen',
      'Mabon nimmt Eisenarbeiten an, Celyn prüft bei Wagen und Hofgerät auch die Holzteile.',
      smithServices,
      'Die Werkstatt vereinbart Umfang, Preis und Abholung, sobald Tier, Wagen oder Gerät begutachtet sind.',
      'Die Einstiegspreise gelten für die jeweils beschriebene kleine Arbeit. Weiterer Material- und Arbeitsaufwand wird vor der Ausführung vereinbart.')
  ];
}
