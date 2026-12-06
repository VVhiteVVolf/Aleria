import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';
import { locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { parsePrice } from '../item-register/item-register-money.js';
import { HORSE_CATALOG_DEFAULTS } from '../trade-catalog/horse-catalog-items.mjs';
import { CAERTHWYN_ASSETS, CAERTHWYN_MODULE_ID, CAERTHWYN_SIGN, paragraphs } from './caerthwyn-layout.mjs';

const portraitVersions = { gullfaxi: 2, morgan: 3, windric: 2, milchschnitte: 2 };

const registers = [
  {
    group: 'Pflege',
    title: 'Pflegetiere',
    threadKey: 'pferdeakten',
    subtitle: 'Pferde in der Obhut des Gestüts',
    noteTitle: 'Pflege und Verbleib',
    noteText: 'Der Eintrag jedes Pferdes hält fest, ob es auf dem Hof bleibt oder für eine Abgabe infrage kommt.'
  },
  {
    group: 'Nachzucht',
    title: 'Nachzucht',
    threadKey: 'nachzucht',
    subtitle: 'Pferde aus eigener Zucht',
    noteTitle: 'Vorstellung nach Absprache',
    noteText: 'Das Gestüt stellt ein Pferd nach Vereinbarung vor. Die Spannen sind Richtwerte der Hofakte.'
  }
];

const horseProfiles = {
  gullfaxi: {
    sex: 'Hengst',
    description: 'Der alte Tirashan trägt das Brandzeichen seines Clans und Narben aus dem Krieg. Heute steht er oft ruhig am Weidezaun und begleitet Sath gelegentlich ein Stück hinaus.',
    traits: [['Temperament', 'Ruhig'], ['Kennzeichen', 'Clanbrandzeichen und alte Narben']],
    origin: 'Aus den Clans von Ceitheach. Nach dem Krieg nahm Sath den verletzten Hengst auf und pflegte ihn.',
    suitability: ['Einst Kriegs- und Marschpferd', 'Ruhestand am Hof'],
    handover: 'Gullfaxi bleibt in der Obhut des Gestüts.'
  },
  morgan: {
    description: 'Morgan verlor ein Auge im Krieg gegen Ceitheach. Mehrere verheilte Narben zeichnen den Rhyfel. Er ist heute ruhig, wachsam und gesundheitlich stabil.',
    traits: [['Temperament', 'Ruhig und wachsam'], ['Kennzeichen', 'Ein fehlendes Auge, mehrere verheilte Narben']],
    origin: 'Nach dem Krieg gegen Ceitheach erschöpft und verletzt aufgefunden. Sath nahm das Pferd auf und baute es behutsam wieder auf.',
    suitability: ['Vertraute Führung', 'Ruhige Umgebung'],
    handover: 'Morgan bleibt auf dem Hof. Sath hat die bisherigen Kaufgesuche abgewiesen.'
  },
  windric: {
    sex: 'Hengst',
    description: 'Der reinrassige Brycing ist Owains ehemaliges Streitross. Windric hat sich nach einer schweren Verwundung erholt und ist der Vater vieler Pferde des Gestüts.',
    traits: [['Temperament', 'Verlässlich'], ['Zucht', 'Vater mehrerer Linien der Caerthwyn']],
    origin: 'Ehemaliges Reitpferd von Sir Owain Draig und Bruderpferd von Cynric. Sath übernahm Windrics Pflege nach dem Krieg in Mathragon.',
    suitability: ['Ruhestand am Hof', 'Erfahrener Zuchthengst'],
    handover: 'Windric bleibt beim Gestüt. Sir Owain trägt seine Versorgung und besucht ihn weiterhin.'
  },
  milchschnitte: {
    description: 'Der Hest ist kräftig und ungewöhnlich standfest. Eine große verheilte Narbe an der Flanke erinnert an den Überfall, bei dem er seinen früheren Reiter verlor.',
    traits: [['Körperbau', 'Kräftig und standfest'], ['Temperament', 'Verlässlich und gelassen bei Lärm'], ['Kennzeichen', 'Große Narbe an der Flanke']],
    origin: 'Vermutlich das frühere Pferd eines Söldners aus Aldrimar. Idwal holte nach einem Überfall Hilfe. Das Gestüt nahm den verletzten Hest auf.',
    suitability: ['Ruhige und verlässliche Haltung', 'Erfahrene Bezugsperson'],
    handover: 'Das Gestüt prüft die künftige Haltung sorgfältig. Bisherige Gesuche für harten Dienst wurden abgelehnt.'
  },
  brandlauf: {
    sex: 'Hengst',
    description: 'Brandlauf vereint die Kraft und Standfestigkeit des Brycing mit der feinen Reitbarkeit und Anmut des Ceffyl. Der junge Hengst ist aufmerksam, tatkräftig und zielgerichtet.',
    traits: [['Körperbau', 'Kräftig und standfest'], ['Fellzeichnung', 'Fast schwarz mit kupferfarbenen Strähnen und Partien'],
      ['Temperament', 'Aufmerksam und zielgerichtet'], ['Reitbarkeit', 'Fein']],
    origin: 'Gezielte Hochblutzucht des Gestüts Caerthwyn.',
    suitability: ['Feine Reitbarkeit', 'Ritterdienst nach Eignung'],
    handover: 'Sath entscheidet nach der Vorstellung. Laut Hofakte sind Söldner, „fahrendes Gesindel“ und unbekannte Ritter von der Auswahl ausgeschlossen.',
    priceSourceNote: 'Die Tabelle der Hofakte nennt Kupfer. Der Begleittext nennt für das Startgebot Taler.'
  },
  faelon: {
    sex: 'männlich',
    description: 'Faelon ist zurückhaltend und wählerisch. Er zeigt ein ausgeprägtes Ceffyl-Wesen und duldet Nähe erst, wenn ihm die Person zusagt.',
    traits: [['Fellzeichnung', 'Honigfarben mit cremeblonder Mähne und dunklen Unterschenkeln'],
      ['Temperament', 'Leise, distanziert und wählerisch'], ['Umgang', 'Lässt Nähe nur selektiv zu'], ['Verwandtschaft', 'Halbbruder von Brandlauf']],
    origin: 'Gezielte Hochblutzucht des Gestüts Caerthwyn.',
    suitability: ['Geduldige Reiter', 'Feste Bezugsperson nach Kennenlernen'],
    handover: 'Faelon wird einem Interessenten zuerst vorgestellt. Seine Reaktion auf die mögliche Bezugsperson ist für die Abgabe entscheidend.'
  },
  tharion: {
    sex: 'Hengst',
    description: 'Der kräftige Kronhest ist dominant, ungeduldig und voller Tatendrang. Tharion braucht eine klare Aufgabe und konsequente Führung.',
    traits: [['Körperbau', 'Kräftig und standfest'], ['Fellzeichnung', 'Schwarzes Fell mit voller schwarzer Mähne'],
      ['Temperament', 'Dominant und leicht ungeduldig'], ['Führung', 'Konsequent, mit regelmäßiger Arbeit']],
    origin: 'Kronhest aus der Zucht der Caerthwyn. Die Kreuzung wird in Aldrimar geschätzt.',
    suitability: ['Front und Durchbruch', 'Sehr kundige Reiter'],
    handover: 'Tharion wird unter kundiger Führung vorgestellt. Der Hof bespricht den vorgesehenen Einsatz vor der Abgabe.'
  },
  branneth: {
    sex: 'Stute',
    description: 'Branneth bewegt sich leicht und spielerisch. Im Gelände ist sie wach, flink und präzise. Auf Druck reagiert sie mit Verweigerung.',
    traits: [['Fellzeichnung', 'Dunkelolivfarben mit langer waldgrüner Mähne'],
      ['Bewegung', 'Leicht, wendig und ausdauernd im Wald'], ['Temperament', 'Aufmerksam, selbstbewusst und eigenwillig']],
    origin: 'Waldzucht des Gestüts Caerthwyn. Die Hofakte führt diese Kreuzung unter dem Namen „Kronforst“.',
    suitability: ['Bewaldetes Gelände', 'Geduldige Reiter'],
    handover: 'Bei der Vorstellung zeigt sich, ob der Interessent Branneth aufmerksam und mit Geduld führen kann.'
  },
  uchel: {
    sex: 'Stute',
    description: 'Uchel trägt den Beinamen „Die Fürstin“. Ihr kontrastreiches Fell und ihre ruhige Anmut fallen auf. Im Umgang hält sie Abstand, bis sie Nähe zulässt.',
    traits: [['Erscheinung', 'Cremefarbenes Fell, schwarze Mähne und dunkle Beine'], ['Temperament', 'Distanziert'], ['Bestimmung', 'Ritterliches Reitross']],
    origin: 'Hochblut aus der Zucht der Caerthwyn.',
    suitability: ['Reitross für eine Ritterin oder einen Ritter'],
    handover: 'Sath prüft persönlich, ob Pferd und Reiter zueinander passen. Uchel ist als Reitpferd vorgesehen.',
    priceSourceNote: 'Die Tabelle der Hofakte nennt Kupfer. Der Begleittext nennt für den Mindestbetrag Taler.'
  },
  kratzer: {
    description: 'Kratzer ist ein kräftiges Gebrauchspferd. Bei ruhigem Umgang arbeitet er zuverlässig. Wer ihn drängt, bekommt seinen Eigensinn zu spüren.',
    traits: [['Körperbau', 'Kräftig'], ['Fellzeichnung', 'Grauolives Fell und struppige dunkle Mähne'], ['Temperament', 'Stur, bei ruhiger Führung verlässlich']],
    origin: 'Mischling aus dem Bestand der Caerthwyn.',
    suitability: ['Lasten tragen', 'Einfache Dienste'],
    handover: 'Interessenten können Kratzer bei einer Vorführung kennenlernen und seine Eignung für die vorgesehene Arbeit prüfen.'
  }
};

function priceFields(horse, priceSourceNote) {
  if (!horse.price) return { priceTitle: 'Verbleib', priceNote: '' };
  const price = parsePrice(horse.price);
  if (!price) throw new Error(`Ungültiger Richtwert in der Hofakte für ${horse.name}.`);
  const format = copper => copper.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return {
    priceMin: format(price.minCopper),
    priceMax: price.maxCopper === price.minCopper ? '' : format(price.maxCopper),
    currencyCode: 'KT',
    currencyLabel: 'Kupfertaler',
    currencyIcon: '◈',
    priceNote: [`Richtwert der Hofakte ${horse.price}.`, priceSourceNote, 'Der Kaufpreis wird bei der Vorstellung vereinbart.'].filter(Boolean).join(' ')
  };
}

function buildHorseCatalogItem(horse) {
  const profile = horseProfiles[horse.id];
  if (!profile) throw new Error(`Pferdeakte für ${horse.name} fehlt.`);
  const age = Number.isInteger(horse.ageYears) ? `${horse.ageYears} Jahre` : '';
  const lineage = horse.lineage;
  const eligibilityLink = horse.price ? ` ${locationSceneLink(CAERTHWYN_MODULE_ID, 'hauptstall', 'Kauf anfragen')}` : '';
  const facts = [
    ['Alter', age],
    ['Geschlecht', profile.sex],
    ['Zuchtart', horse.breedingType],
    ['Abstammung', lineage],
    ...profile.traits
  ];
  return {
    ...HORSE_CATALOG_DEFAULTS,
    ...priceFields(horse, profile.priceSourceNote),
    id: horse.id,
    category: 'pferde',
    title: horse.name,
    subtitle: [age, profile.sex, horse.breedingType].filter(Boolean).join(' · '),
    definitionKind: 'unique',
    canonicalKey: `${CAERTHWYN_MODULE_ID}:${horse.id}`,
    badge: horse.group === 'Pflege' ? 'Pflegetier' : 'Einmaliges Pferd',
    tags: ['Pferd', horse.group === 'Pflege' ? 'Hofbestand' : 'Unikat', horse.breedingType],
    image: `${CAERTHWYN_ASSETS}/horses/${horse.id}-v${portraitVersions[horse.id] ?? 1}.png`,
    description: paragraphs([profile.description]),
    features: facts.filter(([, value]) => value).map(([label, value]) => ({ icon: '*', text: `${label} · ${value}` })),
    origin: [lineage && escapeHtml(lineage), escapeHtml(profile.origin)].filter(Boolean).join(' · '),
    usageTags: [...profile.suitability],
    status: 'unavailable',
    unavailableLabel: horse.status,
    conditions: escapeHtml(profile.handover) + eligibilityLink
  };
}

export function buildCaerthwynHorseGoods(horses) {
  return registers.map(({ group, title, threadKey, subtitle, noteTitle, noteText }) => ({
    pageTitle: title,
    commentThreadKey: threadKey,
    tradeCatalogPage: true,
    tradeCatalog: {
      title: `Gestüt Caerthwyn · ${title}`,
      subtitle,
      headerIcon: CAERTHWYN_SIGN,
      noteTitle,
      noteText,
      categories: [{ id: 'pferde', label: title }],
      allLabel: 'Alle Einträge',
      searchPlaceholder: 'Name, Pferdetyp oder Abstammung suchen …',
      items: horses.filter(horse => horse.group === group).map(buildHorseCatalogItem)
    }
  }));
}
