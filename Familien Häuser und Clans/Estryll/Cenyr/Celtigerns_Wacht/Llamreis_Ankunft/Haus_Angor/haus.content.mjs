import { HOUSE_ANGOR_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-angor-family.js';

const { document, persons } = HOUSE_ANGOR_FAMILY;
const { id: familyId, title: houseName, emblem, motto: sourceMotto, houseProfile } = document;
const motto = sourceMotto.replace(/^„(.+)“$/u, '$1');
const treeImage = path => `../Stammbäume/${path}`;
const liegeEmblem = treeImage('assets/images/houses/Llamreis Ankunft/haus-saethwyr.png');
const territoryHref = '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Herrschaft der Saethwyr/Herrschaft der Saethwyr.html';

const overview = 'Haus Angor ist ein bürgerliches Haus aus Gwynthor. Seit rund 900 Jahren stellen die Angor Seeleute und Waffenknechte für Haus Saethwyr. Heute lebt Sir Kynwrig Angor mit seiner Enkelin Kreirwy in Caer Gwaunhir, wo er das Amt des Lehenswarts auf Lebenszeit ausübt.';
const history = [
  'Ritterfürst Huw Saethwyr ernannte seinen langjährigen Freund Sir Kynwrig zum Hauptmann von Caer Gwaunhir. Daraufhin zog Kynwrig mit seinen drei Söhnen aus Gwynthor dorthin. Huw wollte ihn später zum Ritterherrn erheben und damit den erblichen Ritterstand der Angor begründen.',
  'Im Krieg gegen Ceitheach starben Kynwrigs Söhne Kynan, Maelgon und Keredig. Nach ihrem Tod lehnte Kynwrig die Erhebung ab. Als das Amt des Lehenswarts frei wurde, ernannte Huw ihn auf Lebenszeit. Haus Angor blieb bürgerlich.'
];
const traditions = 'Über Generationen fuhren die Angor auf Schiffen der Saethwyr und übernahmen dort Verantwortung als Seeleute und Waffenknechte. Verdiente Angehörige der Familie erhielten persönlich den Ritterschlag.';
const inheritance = 'In Cenyr können auch Frauen erben. Kynwrig hielt an der verbreiteten Tradition fest, das Familienerbe an einen Sohn weiterzugeben. Nach dem Tod seiner Söhne zog er Kreirwy daher als Erbin nicht in Betracht.';
const values = [
  'Die Angor gelten als standhaft, pflichtbewusst, genügsam und loyal gegenüber den Saethwyr. Ihr Ansehen beruht auf dem Dienst vieler Generationen.',
  'Kreirwy möchte den Familiennamen bewahren. Sie zieht eine Ehe mit einem Bürgerlichen in Betracht, der den Namen Angor annehmen würde. Kynwrig wünscht seiner Enkelin vor allem ein erfülltes Leben und überlässt ihr die Entscheidung.'
];
const relations = 'Die Angor dienen Haus Saethwyr zur See und in Caer Gwaunhir. Kynwrigs Ernennung zum Lehenswart knüpft an seine Dienste als Hauptmann und seine langjährige Freundschaft mit Huw Saethwyr an.';
const heraldry = 'Das runde Wappen zeigt einen goldenen Anker mit Tau über drei goldenen Wellen auf dunkelgrünem Grund.';

const memberDescriptions = {
  'person-14a9a7cd': 'Oberhaupt des Hauses und Lehenswart von Caer Gwaunhir auf Lebenszeit. Kynwrig war zuvor Hauptmann der Burg.',
  'person-8ddf06d0': 'Kynwrigs ältester im Stammbaum verzeichneter Sohn und der Vater Kreirwys. Er fiel im Krieg gegen Ceitheach.',
  'person-a5fe0e74': 'Sohn Kynwrigs, im Stammbaum als Waffenknecht und Steuermann verzeichnet. Er fiel im Krieg gegen Ceitheach.',
  'person-dc9580ae': 'Kynwrigs jüngster im Stammbaum verzeichneter Sohn. Er fiel im Krieg gegen Ceitheach.',
  'person-0b23a242': 'Tochter Kynans und Enkelin Kynwrigs. Kreirwy ist die einzige verbliebene Nachfahrin des Hauses.'
};

const figures = persons.filter(person => Object.hasOwn(memberDescriptions, person.id)).map(person => ({
  id: person.id, familyId, name: `${person.name} Angor`, role: person.title || 'Nachfahrin des Hauses',
  image: person.portrait ? treeImage(person.portrait) : '',
  detail: `Geboren ${person.birth}`,
  description: memberDescriptions[person.id]
}));
const head = figures.find(person => person.id === 'person-14a9a7cd');

export const HOUSE_CONTENT = {
  id: familyId, aliases: ['haus-angor', 'house-angor'], name: houseName, type: 'Bürgerliches Haus', page: 'kleinehaeuser.html',
  county: houseProfile.county, liege: houseProfile.liegeHouseName, parentHouseId: houseProfile.liegeHouseId,
  territoryId: 'herrschaft-saethwyr', territoryName: 'Herrschaft der Saethwyr', territoryHref,
  showMotto: true, registerPage: true, omitMilitaryProfile: true, familyTreeCompact: true,
  contentVersion: '20261208-angor-v2', biographySourceRevision: 1,
  biographyIntroTitle: 'Die Angor in Caer Gwaunhir', biographyHistoryTitle: 'Vom Schiffsdienst zum Lehenswart',
  biographySummary: {
    overview, history: history.join('\n\n'), character: values.join('\n\n'), customs: traditions, relations,
    influence: ['Seefahrt im Dienst der Saethwyr', 'Lehenswart von Caer Gwaunhir auf Lebenszeit'], trivia: [heraldry]
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: houseProfile.kingdom, slug: 'cenyr' },
    { type: 'Grafschaft', name: houseProfile.county, slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: houseProfile.barony, slug: 'llamreis-ankunft' },
    { type: 'Ort', name: houseProfile.seat, slug: 'caer-gwaunhir' },
    { type: 'Haus', name: houseName, slug: familyId }
  ],
  profile: {
    highestTitle: 'Bürgerliches Haus', rank: 'Bürgerliches Haus', houseType: 'Bürgerliches Haus',
    seat: houseProfile.seat, origin: 'Gwynthor', affiliation: 'Dienst für Haus Saethwyr', liege: houseProfile.liegeHouseName, motto,
    patron: '', knightingPatron: '', founding: '', milestoneOne: '', milestoneTwo: '', people: '', wealth: '',
    religion: '', patronDeities: '', allies: '', enemies: ''
  },
  sectionTitles: { cultureReligion: '5. Erbtradition', historicalFigures: '11. Angehörige des Hauses' },
  sections: {
    overview, history, traditions, cultureReligion: inheritance, conflictsAlliances: relations, values,
    holdings: 'Die Familie stammt aus Gwynthor. Seit Kynwrigs Ernennung zum Hauptmann liegt ihr Wohnsitz in Caer Gwaunhir.',
    court: 'Sir Kynwrig ist Oberhaupt der Angor. Nach seiner Zeit als Hauptmann übertrug Huw Saethwyr ihm das Amt des Lehenswarts von Caer Gwaunhir auf Lebenszeit.',
    familyTree: 'Auf das unbekannte Gründerpaar folgt eine Überlieferungslücke. Die jüngere Linie führt von Kynwrig über seine drei Söhne zu Kreirwy, der Tochter Kynans.',
    historicalFigures: 'Überliefert sind Bildnisse von Sir Kynwrig, seinen drei Söhnen sowie seiner Enkelin Kreirwy.'
  },
  images: {
    crest: treeImage(emblem), scene: head.image, sceneAlt: 'Sir Kynwrig Angor, Lehenswart von Caer Gwaunhir',
    banner: 'Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Saethwyr/assets/herrschaftsbanner.png'
  },
  relatedRecords: [
    { title: 'Caer Gwaunhir', icon: treeImage(houseProfile.regionEmblems.seat), text: 'Wohnsitz der Angor und Amtssitz Kynwrigs.', link: '../Karten/karte.html?map=cenyr-celtigerns-wacht&pin=mmfmyoeqsehn' },
    { title: 'Gwynthor', icon: treeImage('assets/images/regions/gwynthor.png'), text: 'Herkunftsort des Hauses Angor.', link: '../Orte/grossstadt.html?id=gwynthor' },
    { title: 'Haus Saethwyr', icon: liegeEmblem, text: 'Lehnsherr der Angor.', link: '../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=haus-saethwyr' }
  ],
  allies: [{ name: 'Haus Saethwyr', detail: 'Lehnsherr des Hauses Angor', image: liegeEmblem, imageFormat: 'square' }],
  founder: null, headsTitle: 'Oberhaupt', headsNote: 'Beginn des Lehenswartamts unbekannt.', heads: [head],
  heirs: [], offices: [], figuresTitle: 'Familienangehörige', figuresMobileLayout: 'stacked', figures, cadets: [], trivia: [heraldry]
};
