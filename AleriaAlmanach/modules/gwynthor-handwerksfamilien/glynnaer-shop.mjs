import { buildGlynnaerCatalog } from './glynnaer-shop-catalog.mjs';
import { buildGlynnaerHierarchy, GLYNNAER_CREST, glynnaerPerson } from './glynnaer-shop-people.mjs';
import { handwerksfamilienPortrait } from './handwerksfamilien-character-content.mjs';

const title = 'Zur Grünen Sehne';
const entryId = 'glynnaer-gruene-sehne';
const assetRoot = 'glynnaer-shop/';
const paragraphs = (...texts) => texts.map(text => '<p>' + text + '</p>').join('');
const moduleLink = id => './AleriaAlmanach.html?entry=' + id;
const familyLink = '../Stammbäume/Stammbaum.html?family=haus-glynnaer&mode=view';
const bestiaryLink = '../Bestiarium/tiere/vieh/haustiere/hunde/ponter/index.html';
const familyDocument = {
  title: 'Familie Glynnaer', icon: GLYNNAER_CREST, text: 'Vier Linien aus Gwynthor.', link: familyLink
};

const siteLinks = [
  { title: 'Holzhof am Eschenrain', icon: GLYNNAER_CREST, text: 'Elgans Linie sortiert das Holz und schickt die Lieferungen zum Stadttor.', link: moduleLink('glynnaer-holzhof-eschenrain') },
  { title: 'Jagdhaus am Stillen Horst', icon: GLYNNAER_CREST, text: 'Rheons Linie führt Jagdhaus und Falkenhof.', link: moduleLink('glynnaer-jagdhaus-stiller-horst') },
  { title: 'Zum Dritten Funken', icon: '../Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Gofrann.png', text: 'Die Gofrann und Cadwyn stimmen fallweise Werkstattaufträge miteinander ab.', link: moduleLink('zum-dritten-funken') }
];

const premises = [
  { id: 'verkaufsraum', thread: 'verkauf', title: 'Verkaufsraum', people: ['eirwen', 'goron'],
    intro: 'Hinter der Ladentheke legt Eirwen die Abholscheine in eine Reihe. Goron blättert im Auftragsbuch. In der Auslage liegen fertige Sätze, und hinten hält ein Haken das noch unbesetzte Schild für eine Abholung frei.',
    hook: 'Eirwen fragt nach dem Namen auf dem Abholschein.' },
  { id: 'bogenwerkstatt', thread: 'bogenwerkstatt', title: 'Bogenwerkstatt', people: ['cadwyn', 'bedwyr', 'mared'],
    intro: 'Cadwyn und Bedwyr räumen einen freien Platz an der langen Werkbank. Eine Sitzbank steht neben der Tür, im Regal liegen beschriftete Aufträge. Der angekündigte Kunde ist schon vor dem vereinbarten Glockenschlag da.',
    hook: 'Bedwyr bietet einen Platz an und holt Cadwyn zum Maßgespräch.' },
  { id: 'pfeilwerkstatt', thread: 'pfeilwerkstatt', title: 'Pfeilwerkstatt', people: ['branoc', 'goron', 'ynyran'],
    intro: 'Branoc hat zwei fertig verschnürte Sätze zur Ausgabe gelegt. Goron vergleicht die kleinen Auftragszettel mit der Liste, während Ynyran im Nebenregal ein freies Fach sucht.',
    hook: 'Eine Ausgabe steht im Buch, aber auf dem zugehörigen Zettel fehlt der Name.' },
  { id: 'kontor', thread: 'kontor', title: 'Kontor', people: ['partner-cadwyn', 'partner-branoc'],
    intro: 'Das Fenster zum Marktplatz steht offen. In der Kasse liegt eine zugeordnete Anzahlung, neben dem Buch ein Brief zu einem verschobenen Fertigungstermin.',
    hook: 'Der Abholtermin muss neu vereinbart und im Buch vermerkt werden.' },
  { id: 'trockenlager', thread: 'lager', title: 'Trockenlager', people: ['rhydan'],
    intro: 'Rhydan kontrolliert den Lieferschein aus dem Eschenrain. Die schmalen Wege zwischen den Regalen sind frei, der Platz für die jüngste Fuhre ist bereits abgesteckt.',
    hook: 'Rhydan hält die Fuhre an, bis Menge und Lagerplatz feststehen.' },
  { id: 'lieferhof', thread: 'lieferhof', title: 'Lieferhof', people: ['rhydan'],
    intro: 'Ein Fuhrwerk wartet vor dem Seitentor. Der Ponter hebt den Kopf, als Rhydan mit dem Schlüssel in den Hof tritt. Die Ladefläche soll frei bleiben, solange die Lieferung geprüft wird.',
    hook: 'Rhydan ruft zum Tor und bittet um den Begleitzettel.', ponter: true },
  { id: 'wohnstube', thread: 'wohnstube', title: 'Wohnstube', people: ['cadwyn', 'partner-cadwyn', 'eirwen', 'bedwyr', 'rhydan', 'mared'],
    intro: 'Nach Ladenschluss sitzen die Angehörigen am Tisch im Obergeschoss. Wer nach dem Schließen des Seitentors kommt, klopft oben. Eine Kanne und ein freier Stuhl stehen für den Gast bereit.',
    hook: 'Aus der Diele ist ein leises Klopfen zu hören.' }
];

const serviceRows = [
  { id: 'massanfertigung', title: 'Maßanfertigung und Zierarbeit',
    description: 'Eirwen nimmt den Wunsch am Tresen auf. Cadwyn oder Branoc gehen bei einem Werkstatttermin Ausführung und Lieferumfang durch.',
    scope: 'Beratung und Entwurf für einen einzelnen Auftrag.', terms: 'Preis und Abholtermin werden vor der Annahme der Anfertigung festgehalten.' },
  { id: 'zustandspruefung', title: 'Zustandsprüfung',
    description: 'Die zuständige Werkstatt begutachtet das vorgelegte Stück und gibt einen kurzen Befund an die Theke zurück.',
    scope: 'Ein vorgelegtes Stück und eine Einschätzung zum weiteren Auftrag.', terms: 'Eine anschließende Arbeit erhält ein eigenes Angebot.' },
  { id: 'nachbesserung', title: 'Nachbesserung',
    description: 'An der Theke wird der offene Auftrag oder frühere Kauf zugeordnet. Werkstatt und Kundschaft besprechen die gewünschte Änderung.',
    scope: 'Eine abgestimmte Änderung an einem vorgelegten Stück.', terms: 'Umfang, Kosten und neue Übergabe werden im Auftragsbuch vermerkt.' },
  { id: 'reparatur', title: 'Reparatur und Erneuerung',
    description: 'Die Werkstatt prüft das Stück und bespricht mit der Kundschaft, ob sich eine Reparatur oder Erneuerung lohnt.',
    scope: 'Übernahme nach Befund und mit passender Werkstattzuordnung.', terms: 'Vor Beginn erhält die Kundschaft einen Kostenvoranschlag und einen Abholtermin.' }
];

function picture(asset, section, key, portrait = false) {
  return {
    image: asset(assetRoot + section + '/' + key), imageWidth: 34, imageTall: true,
    imageFit: portrait ? 'contain' : 'cover', imagePosition: portrait ? 'center top' : 'center'
  };
}

function buildServices(asset, sign) {
  return {
    headerIcon: sign,
    title: 'Maßanfertigung, Prüfung und Reparatur',
    introduction: '<p>Die Ladentheke ist die gemeinsame Annahme. Eirwen trägt besondere Wünsche, vorhandene Aufträge und geplante Abholungen ins Buch ein.</p>',
    services: serviceRows.map(({ id, title, description, scope, terms }) => ({
      title, icon: asset(assetRoot + 'services/' + id), description: paragraphs(description),
      clients: 'Kundschaft der Grünen Sehne', scope, terms
    })),
    process: '<ol><li>Auftrag oder Stück an der Theke vorstellen.</li><li>Umfang, Preis und Termin mit der zuständigen Werkstatt abstimmen.</li><li>Fertiges Stück nach Eintrag im Auftragsbuch abholen.</li></ol>',
    conditions: '<p>Die Werkstatt bestätigt größere Arbeiten, sobald Umfang und Material geklärt sind.</p>',
    footer: 'Zur Grünen Sehne · Marktviertel Gwynthor'
  };
}

function buildShopBiography(asset, sign) {
  return {
    crestImage: sign, portraitFormat: 'portrait',
    biographyTitle: 'Zwei Werkstätten unter einem Dach',
    biographyText: paragraphs('Im Marktviertel teilen sich zwei Linien der Glynnaer Theke, Bücher und Lieferhof. Cadwyn und sein Sohn Bedwyr arbeiten an der Bogenbank. Branoc führt die Pfeilwerkstatt. Eirwen nimmt Aufträge für beide Werkstätten entgegen.',
      'Die Ware aus Glynnaer-Händen liegt gleich neben gewöhnlichem Zubehör. Für eine besondere Arbeit nimmt die Theke einen Termin auf und holt die Werkstatt hinzu.'),
    abilitiesTitle: 'Wofür die Werkstatt steht',
    abilities: [
      { title: 'Gleichmäßige Ausführung', icon: asset(assetRoot + 'icons/gleichmass'), detail: 'Ein fertiger Satz wird vor der Ausgabe auf Vollständigkeit geprüft.' },
      { title: 'Verlässliche Zusagen', icon: asset(assetRoot + 'icons/zusagen'), detail: 'Preis und Termin gehören ins Auftragsbuch. Änderungen werden früh zur Theke gemeldet.' },
      { title: 'Eigener Holzbezug', icon: asset(assetRoot + 'icons/holzbezug'), detail: 'Elgans Linie liefert ausgewähltes Holz vom Eschenrain an den Hof.' }
    ],
    historyTitle: 'Aus Ceredans Lieferbuch',
    historyText: paragraphs('Ceredan wurde als zuverlässiger Zulieferer der Stadtwerkstätten bekannt. Zwei seiner Kinder bauten im Marktviertel eine gemeinsame Auslage auf. Elgan führt die Arbeit mit dem Holz fort. Rheon unterhält das Jagdhaus am Stillen Horst.'),
    worksTitle: 'An der Theke',
    works: ['Serienware, fertige Sätze und Zubehör', 'Aufträge für ein einzelnes Stück', 'Prüfung, Nachbesserung und Reparatur'],
    connectionsTitle: 'Werkstätten und Wege',
    connections: siteLinks.map(site => ({ name: site.title, detail: site.text, image: site.icon, imageFormat: 'square' })),
    documentsTitle: 'Familie und Orte', documents: [familyDocument, ...siteLinks],
    footer: 'Haus Glynnaer · Zur Grünen Sehne'
  };
}

function buildOwnerBiography(sign) {
  const owner = glynnaerPerson('cadwyn');
  return {
    crestImage: sign, biographyTitle: owner.name,
    biographyText: paragraphs('Cadwyn führt die Grüne Sehne mit seinem Bruder Branoc. Er übernimmt die Bogenwerkstatt, legt die Reihenfolge der größeren Aufträge fest und bleibt bei einer Abnahme oft selbst an der Bank.',
      'Cadwyns Wort an der Theke gilt erst, nachdem er mit der zuständigen Werkstatt gesprochen hat. Sein Sohn Bedwyr begleitet größere Aufträge. Eirwen hält die Theke und Rhydan den Lieferhof zusammen.'),
    historyTitle: 'In Ceredans Werkstatt',
    historyText: paragraphs('Aus der väterlichen Zulieferung kannte Cadwyn die Marktwege und die Wartezeiten der anderen Werkstätten. In Gwynthor baute er gemeinsam mit Branoc einen Betrieb auf, in dem jeder Auftrag eine zuständige Hand hat.'),
    abilitiesTitle: 'Cadwyn bei der Arbeit',
    abilities: [
      { title: 'Geduld', icon: '../IconOrdner/Big Traits/Trait_patient.png', detail: 'Nimmt sich für die erste Besprechung ebenso viel Zeit wie für die spätere Abnahme.' },
      { title: 'Fleiß', icon: '../IconOrdner/Big Traits/Trait_diligent.png', detail: 'Prüft die offenen Aufträge vor Beginn des nächsten Markttags.' },
      { title: 'Verlässlichkeit', icon: '../IconOrdner/Big Traits/Trait_honest.png', detail: 'Nennt einen neuen Termin, sobald sich ein Auftrag verschiebt.' }
    ],
    documentsTitle: 'Die Familie', documents: [
      { ...familyDocument, link: familyLink + '&person=' + owner.id }
    ],
    footer: 'Cadwyn Glynnaer · Marktviertel Gwynthor'
  };
}

function buildScene(scene, asset) {
  const cast = scene.people.map(key => glynnaerPerson(key).worldPersonId);
  return {
    schemaVersion: 1, pageTitle: scene.title, commentThreadKey: 'glynnaer-sehne-' + scene.thread,
    sessionPage: true, sessionCast: cast, ...picture(asset, 'scenes', scene.id),
    sessionIntro: paragraphs(scene.intro) + (scene.ponter ? '<p><a href="' + bestiaryLink + '">Ponter im Bestiarium</a></p>' : ''),
    sessionHint: scene.hook, sessionEmptyTitle: scene.title, sessionEmptyText: scene.hook,
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

export function buildGlynnaerShop(asset) {
  const sign = asset(assetRoot + 'ladenschild', GLYNNAER_CREST);
  const cover = asset(assetRoot + 'scenes/aussenansicht', sign);
  const stats = [
    ['Standort', 'Gwynthor-Stadt · Marktviertel'], ['Inhaber', glynnaerPerson('cadwyn').name],
    ['Gewerbe', 'Pfeil- und Bogenwerkstatt'], ['Auslage', 'Cenyrische Serienware, Zubehör und Einzelstücke'],
    ['Wohnsitz', 'Familie Glynnaer · Obergeschoss am Markt']
  ];
  return {
    id: entryId, title, subtitle: 'Pfeil- und Bogenmacherei der Glynnaer',
    type: 'Handwerksbetrieb', category: 'Gwynthor · Geschäfte', image: cover, previewImage: cover, symbol: sign,
    icon: '◆', stamp: 'GWYNTHOR · HAUS GLYNNAER', schemaVersion: 1, multipage: true,
    appendCommentsPage: false, enablePageComments: true, sessionCast: [],
    pages: [
      {
        schemaVersion: 1, pageTitle: title, commentThreadKey: 'glynnaer-sehne-uebersicht',
        ...picture(asset, 'scenes', 'aussenansicht'), stats,
        description: paragraphs('Ein grün bemaltes Schild hängt über der schmalen Ladenfront am Markt. Hinter der Theke gehen zwei Türen in die Werkstätten. Über dem Seitentor liegen die Fenster der Wohnräume.',
          'Die Glynnaer führen gewöhnliche Bögen, Pfeilsätze und Zubehör sowie vier einzeln ausgeführte Bögen. Eirwen führt die gemeinsame Annahme. Cadwyn leitet die Bogenwerkstatt, Branoc die Pfeilwerkstatt.',
          'Zum Familienbesitz im Bannkreis gehören der <a href="' + siteLinks[0].link + '">Holzhof am Eschenrain</a> und das <a href="' + siteLinks[1].link + '">Jagdhaus am Stillen Horst</a>.')
      },
      {
        schemaVersion: 1, pageTitle: 'Die Grüne Sehne · Laden und Werkstatt', commentThreadKey: 'glynnaer-sehne-ladenbio',
        guildPage: true, ...picture(asset, 'portraits', 'ladenbio', true), stats, guild: buildShopBiography(asset, sign)
      },
      {
        schemaVersion: 1, pageTitle: 'Cadwyn Glynnaer', commentThreadKey: 'glynnaer-sehne-cadwyn',
        biographyPage: true, image: handwerksfamilienPortrait('cadwyn-glynnaer'),
        imageWidth: 34, imageTall: true, imageFit: 'contain', imagePosition: 'center top',
        stats: [
          ['Geboren', glynnaerPerson('cadwyn').birth + ' · 56 Jahre im Jahr 1740'],
          ['Betrieb', title], ['Aufgabe', 'Inhaber und Werkstattleitung']
        ],
        biography: buildOwnerBiography(sign)
      },
      {
        schemaVersion: 1, pageTitle: 'Betriebsordnung', commentThreadKey: 'glynnaer-sehne-betriebsordnung',
        hierarchyPage: true, hierarchy: buildGlynnaerHierarchy(asset, sign)
      },
      {
        schemaVersion: 1, pageTitle: 'Reguläres Sortiment', commentThreadKey: 'glynnaer-sehne-sortiment',
        tradeCatalogPage: true, tradeCatalog: buildGlynnaerCatalog(asset, sign)
      },
      {
        schemaVersion: 1, pageTitle: 'Vier Einzelbögen', commentThreadKey: 'glynnaer-sehne-einzelboegen',
        tradeCatalogPage: true, tradeCatalog: buildGlynnaerCatalog(asset, sign, true)
      },
      {
        schemaVersion: 1, pageTitle: 'Dienstleistungen', commentThreadKey: 'glynnaer-sehne-dienstleistungen',
        guildServicesPage: true, guildServices: buildServices(asset, sign)
      },
      ...premises.map(scene => buildScene(scene, asset))
    ]
  };
}
