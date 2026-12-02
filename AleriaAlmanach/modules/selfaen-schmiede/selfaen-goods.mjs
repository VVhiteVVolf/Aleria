import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';
import { paragraphs, SELFAEN_ART, SELFAEN_WORKSHOP_EMBLEM } from './selfaen-details.mjs';

const categories = [
  { id: 'altar-und-raum', label: 'Altar und Kirchenraum' },
  { id: 'andacht-und-zeichen', label: 'Andacht und Weihezeichen' },
  { id: 'beschlaege', label: 'Beschläge und Eisenwaren' },
  { id: 'waffen', label: 'Standardwaffen' },
  { id: 'ruestungen', label: 'Standardrüstungen' }
];

export const SELFAEN_GOODS = [
  {
    id: 'altarleuchter', title: 'Eiserner Altarleuchter', category: 'altar-und-raum', price: '38 Kupfertaler', unit: 'Ein Leuchter',
    use: 'Altar und Seitenkapelle', material: 'Geschwärztes Schmiedeeisen mit breiter Wachsplatte',
    description: 'Der Leuchter steht auf einem breiten, achteckigen Sockel und bleibt auch auf einem schmalen Sims standfest. Die weite Platte lässt sich zum Reinigen abnehmen.',
    condition: 'Gewöhnliche Ausführung für eine Kerze. Kerze und Paarbestellung werden gesondert berechnet.'
  },
  {
    id: 'rauchfass', title: 'Kirchliches Rauchfass', category: 'altar-und-raum', price: '112 Kupfertaler', unit: 'Ein Rauchfass mit Ketten und Haken',
    use: 'Räucherwerk in der Liturgie', material: 'Bronzegehäuse mit durchbrochenem Deckel und drei Trageketten',
    description: 'Das Schälchen lässt sich zum Säubern herausnehmen. Der Deckel hebt sich an einem eigenen Zug, damit die Hand beim Nachlegen Abstand zum heißen Gefäß hält.',
    condition: 'Passende Kohle und Räucherwerk bringt der Auftraggeber mit. Einzelne Kettenglieder können später ausgetauscht werden.'
  },
  {
    id: 'kelch', title: 'Schlichter Altarkelch', category: 'altar-und-raum', price: '75 Kupfertaler', unit: 'Ein Kelch',
    use: 'Altardienst', material: 'Versilberter Kelch mit schwerem Fuß und glatter Trinkschale',
    description: 'Der schmale Griff über dem Fuß lässt Platz für zwei Finger. Eurig prüft den Übergang zur Schale, damit sich bei der Reinigung an der Verbindung kein Rückstand sammelt.',
    condition: 'Maß, Versilberung und persönliche Gravur können bei Bestellung vereinbart werden.'
  },
  {
    id: 'patene', title: 'Patene für den Altardienst', category: 'altar-und-raum', price: '45 Kupfertaler', unit: 'Eine flache Patene',
    use: 'Schale für das Brot im Altardienst', material: 'Versilberte Kupferschale mit flachem, umgelegtem Rand',
    description: 'Die flache Schale wird am breiten Rand gehalten. Ihre Unterseite liegt eben auf dem Altartuch und die unvertiefte Mitte lässt sich leicht abwischen.',
    condition: 'Einzelstück in einfacher Größe. Soll die Patene zu einem vorhandenen Kelch passen, nimmt die Werkstatt zuerst dessen Maß.'
  },
  {
    id: 'ewiglichtampel', title: 'Ewiglichtampel', category: 'altar-und-raum', price: '88 Kupfertaler', unit: 'Eine Ampel mit Ölschale und Aufhängung',
    use: 'Aufgehängtes Andachtslicht', material: 'Schmiedeeiserner Reif mit herausnehmbarer Bronzeschale',
    description: 'Eine tiefere Schale fängt Tropfen und kleine Dochtreste auf. Der Reif hält sie waagerecht und lässt genug Platz, um das Licht zum Nachfüllen abzunehmen.',
    condition: 'Wandarm, Aufhängung am Bau, Docht und Öl werden nach Ort und Bedarf gesondert bestellt.'
  },
  {
    id: 'reise-reliquiar', title: 'Fassung für ein Reisereliquiar', category: 'andacht-und-zeichen', price: '145 Kupfertaler', unit: 'Eine leere Fassung',
    use: 'Sicherung eines vom Auftraggeber verwahrten Stückes', material: 'Handgroßes Gehäuse aus verzinntem Kupfer, mit Öse und Sicherungsstift',
    description: 'Die leere Fassung schützt empfindlichen Inhalt beim Tragen. Ihr Scharnier liegt verdeckt am Rücken und lässt sich bei der Instandsetzung von innen erreichen.',
    condition: 'Die Grundgröße ist handbreit. Innenmaß und Auskleidung können nach einer vom Auftraggeber gelieferten Vorlage angepasst werden.'
  },
  {
    id: 'weihezeichen', title: 'Geprägtes Weihezeichen', category: 'andacht-und-zeichen', price: '18 Kupfertaler', unit: 'Eine geprägte Metallmarke',
    use: 'Kennzeichnung von Geräten und Ausrüstung', material: 'Messingmarke mit geglätteten Kanten und einer gerollten Öse',
    description: 'Die Marke kennzeichnet ein Stück, das in ein Kirchenverzeichnis aufgenommen wird. Eine einfache Linie am Rand hält die Fläche für das bestätigte Zeichen oder eine laufende Nummer frei.',
    condition: 'Der Preis gilt für einen vorhandenen Stempel. Neue Matrizen werden nach Vorlage und bestätigtem Auftrag gesondert gefertigt.'
  },
  {
    id: 'beschlagset', title: 'Eiserner Beschlagsatz', category: 'beschlaege', price: '6 Kupfertaler', unit: 'Zwei Scharniere, zwei Eckbeschläge und vier Nägel',
    use: 'Truhe, Gerätekasten oder leichte Tür', material: 'Schmiedeeisen mit gestauchten Köpfen und flachen Bandenden',
    description: 'Die Scharniere und Eckbeschläge sind für oft geöffnete Truhen und Kisten gedacht. Eine einfache Wachsschicht schützt die Oberfläche bei gewöhnlichem Gebrauch.',
    condition: 'Für eine schwere Tür wählt die Werkstatt kräftigere Bänder und nimmt vorher die Maße auf.'
  }
];

const standardSlugs = ['dolch', 'kurzschwert', 'kettenruestung', 'brigantine'];
const localStandardArtwork = new Set(['kettenruestung', 'brigantine']);
const appearance = {
  status: 'available', imageFit: 'contain', imagePosition: 'center', imageHeight: 320,
  descriptionTitle: 'Ausführung und Gebrauch', usageTitle: 'Verwendung', priceTitle: 'Preis',
  originTitle: 'Herkunft', conditionsTitle: 'Bestellung und Abholung'
};

function goodsImage(slug) {
  return `${SELFAEN_ART}/goods/${slug}-v2.png`;
}

function workshopGood(good) {
  const isIronware = good.category === 'beschlaege';
  return {
    ...appearance,
    ...fixedTradePrice(good.price),
    id: `selfaen-${good.id}`, category: good.category,
    definitionCategory: isIronware ? 'werkzeuge' : 'sonstiges',
    title: good.title, subtitle: isIronware ? 'Eisenware' : 'Kirchliches Metallwerk',
    badge: 'Sêlfaen · Hausarbeit', unit: good.unit,
    image: goodsImage(good.id), imageFormat: 'square',
    description: paragraphs(good.description),
    featuresTitle: 'Werkstoff', features: [{ icon: '✦', text: good.material }],
    usageTags: [good.use], tags: [isIronware ? 'Eisenware' : 'Kirchliches Metallwerk'],
    origin: 'Gefertigt in der Kirchenschmiede Sêlfaen in Gwynthor.',
    priceNote: 'Der Preis gilt für das beschriebene Stück in der gezeigten Ausführung.',
    conditions: good.condition, attributes: [], priceOptions: []
  };
}

function standardGood(slug) {
  const item = STANDARD_ITEMS.find(candidate => candidate.id === `standard:waffen-rustungen:${slug}`);
  if (!item) throw new Error(`Standardware der Kirchenschmiede fehlt: ${slug}`);
  const row = standardItemToTradeItem(item, {
    idPrefix: 'selfaen-standard',
    defaults: {
      ...appearance, imageFormat: 'square', badge: 'Standardsortiment',
      conditions: 'Nach Werkstattvorrat. Termine für Änderungen und Anproben stehen im Dienstangebot.',
      origin: 'Gängige Ausführung aus geprüftem Bestand der Werkstatt.',
      priceNote: 'Die Standardpreise gelten für das jeweilige Stück. Sonderanfertigungen erhalten ein eigenes Angebot.'
    }
  });
  if (localStandardArtwork.has(slug)) row.image = goodsImage(`standard-${slug}`);
  return row;
}

export function buildSelfaenGoods() {
  return {
    headerIcon: SELFAEN_WORKSHOP_EMBLEM, title: 'Güterregister', subtitle: 'Kirchliches Metallwerk, Eisenwaren und Standardausrüstung',
    categories, allLabel: 'Alle Stücke', filterLabel: 'Das Sortiment', searchPlaceholder: 'Nach Gefäß, Beschlag oder Waffe suchen …',
    noteTitle: 'Ein Muster für den Auftrag',
    noteText: 'Die Karten zeigen gewöhnliche Ausführungen. Wenn neue Stücke zu vorhandenem Gerät passen müssen, bringt der Auftraggeber zuerst Maße, eine Zeichnung oder ein altes Gegenstück mit.',
    items: [...SELFAEN_GOODS.map(workshopGood), ...standardSlugs.map(standardGood)],
    footerCards: [
      { icon: '✦', title: 'Vorlage und Passform', text: 'Morys prüft bei Kirchenzeichen das bestätigte Muster. Maelion nimmt das Maß für Fassungen auf.' },
      { icon: '✦', title: 'Weitere Ausführungen', text: 'Das Dienstangebot führt Aufmaß, Reparaturen und Sonderanfertigungen für Kleriker im Waffendienst.' }
    ]
  };
}
