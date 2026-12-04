import { HOUSE_CLAWDD_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-clawdd-family.js';
import { CLAWDD_MEMBER_BIOGRAPHY_TEXT } from '../../../../../../shared/clawdd/member-biographies.mjs';

const family = HOUSE_CLAWDD_FAMILY;
const { id: familyId, title: houseName, emblem, houseProfile } = family.document;
const cityHref = '../Orte/grossstadt.html?id=gwynthor';
const cityEmblem = `../Stammbäume/${houseProfile.regionEmblems.seat}`;
const liegeEmblem = '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-saethwyr.png';
const warrior = 'Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Clawdd/assets/hausmotiv.webp';

const overview = 'Haus Clawdd ist ein cenyrisches Ritterhaus aus der Bauernsiedlung Llysfael. Heute lebt die Familie auf ihrem Anwesen in Gwynthor. Sie dient Haus Saethwyr und schützt dessen Siedlungen, Landstraßen und Besitzungen im Hinterland.';
const history = 'Der Hof bei Llysfael ist der ursprüngliche Stammsitz der Clawdd. Die Namen des Gründerpaars, das Gründungsjahr und der Zeitpunkt des Umzugs nach Gwynthor sind unbekannt. Die namentlich erfassten Generationen beginnen mit Rhodri, Meurig und Cynan.';
const traditions = 'Hauptleute in den beiden Landsiedlungen gehören zur Überlieferung des Hauses. Die Clawdd bilden Waffenknechte aus und übernehmen regelmäßig Verantwortung für die Verteidigung von Siedlungen und Verkehrswegen.';
const knighthood = 'Die Clawdd sind für den Umgang mit Speer und Schild und die Führung defensiver Verbände bekannt. Ihre Aufgaben reichen von der Sicherung der Landstraßen über den Schutz der Höfe bis zur Verteidigung der Bergbausiedlungen im Dienst der Saethwyr.';
const holdings = 'Der Hauptwohnsitz der Familie ist ihr Anwesen in Gwynthor. Eine Schmiede in Llysfael und der nahegelegene Familienhof sichern den Clawdd ein regelmäßiges Einkommen. Der Hof ist der alte Stammsitz, den die Familie auch nach dem Umzug behalten hat.';
const culture = 'Die Clawdd gehören den Cenyri und der Alerischen Kirche an. Ihre Verbundenheit mit Llysfael zeigt sich im Erhalt des Stammhofs und ihrer Verantwortung für die Siedlung.';
const relations = 'Haus Saethwyr ist der Lehnsherr der Clawdd. In dessen Auftrag stellen die Clawdd traditionell die Hauptleute der Bauernsiedlung Llysfael und der Bergbausiedlung Craithllyn. Eine gegenwärtige Fehde ist nicht überliefert.';
const values = 'Die Clawdd gelten als bodenständig, diszipliniert und heimatverbunden. Ihr Ansehen beruht auf dem Schutz der Menschen, die ihnen anvertraut sind, und auf der verlässlichen Erfüllung ihrer Pflichten.';
const heraldry = 'Das runde Wappen zeigt ein helles, gezinntes Tor und zwei gekreuzte Speere auf dunkelblauem Grund. Ein goldener Flechtring umgibt das Zeichen.';

function memberCard(person) {
  return {
    id: person.id, familyId, name: person.name,
    role: person.title || (person.sex === 'female' ? 'Tochter des Hauses' : 'Sohn des Hauses'),
    image: person.portrait ? `../Stammbäume/${person.portrait}` : '',
    detail: person.birth ? `Geboren ${person.birth}` : '',
    description: CLAWDD_MEMBER_BIOGRAPHY_TEXT[person.id]
  };
}

const members = family.persons.filter(person => Object.hasOwn(CLAWDD_MEMBER_BIOGRAPHY_TEXT, person.id))
  .sort((first, second) => Number(first.birth) - Number(second.birth));
const head = members.find(person => person.lineageRole === 'head');
const captain = members.find(person => person.id === 'person-01c63d0e');

export const HOUSE_CONTENT = {
  id: familyId, aliases: ['house-clawdd', 'clawdd'], name: houseName, type: 'Ritterhaus', page: 'kleinehaeuser.html',
  county: houseProfile.county, liege: houseProfile.liegeHouseName,
  territoryId: 'gwynthor', territoryName: 'Gwynthor', territoryHref: cityHref,
  showMotto: false, registerPage: true, omitMilitaryProfile: true, familyTreeCompact: true,
  contentVersion: '20261204-clawdd-v3', biographySourceRevision: 3,
  biographyIntroTitle: 'Die Clawdd in Gwynthor', biographyHistoryTitle: 'Herkunft in Llysfael',
  biographySummary: {
    overview, history,
    character: `${values} Rhodri ist der Ritterherr des Hauses.`,
    holdings: 'Die Schmiede in Llysfael und der nahe Stammhof bilden die wirtschaftliche Grundlage. Der Hauptwohnsitz liegt in Gwynthor.',
    customs: 'Die Familie stellt traditionell Hauptleute für Llysfael und Craithllyn. Speer, Schild und die Führung defensiver Verbände prägen ihren Ruf.',
    culture: 'Die Familie gehört den Cenyri und der Alerischen Kirche an.',
    relations: 'Haus Saethwyr ist ihr Lehnsherr. Meurig Clawdd ist als Hauptmann von Llysfael belegt.',
    trivia: [heraldry]
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: 'Cenyr', slug: 'cenyr' },
    { type: 'Grafschaft', name: 'Celtigerns Wacht', slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: 'Llamreis Ankunft', slug: 'llamreis-ankunft' },
    { type: 'Ort', name: 'Gwynthor', slug: 'gwynthor' },
    { type: 'Haus', name: houseName, slug: familyId }
  ],
  profile: {
    highestTitle: 'Ritterherr', rank: 'Ritterherr', houseType: 'Ritterhaus',
    seat: houseProfile.seat, affiliation: houseProfile.liegeHouseName, liege: houseProfile.liegeHouseName,
    origin: 'Llysfael', people: 'Cenyri', wealth: 'Beschaulich', religion: 'Alerische Kirche',
    founding: 'Jahr unbekannt', milestoneOne: 'Hauptwohnsitz nach Gwynthor verlegt', milestoneTwo: '',
    motto: '', patron: '', knightingPatron: '', patronDeities: '', allies: '', enemies: ''
  },
  sectionTitles: { traditions: '3. Traditionen und Rittertum', historicalFigures: '11. Angehörige des Hauses' },
  sections: {
    overview, history, traditions: [traditions, knighthood], holdings, cultureReligion: culture, conflictsAlliances: relations, values,
    court: [
      'Rhodri trägt den Titel Ritterherr. Meurig steht der Bauernsiedlung Llysfael als Hauptmann vor. Für Craithllyn ist Cynan als möglicher Amtsinhaber vermerkt.',
      'Der Stammbaum markiert Madog und den verstorbenen Cadell in der Hauptlinie. Ein erster Erbe ist in der Quelle nicht benannt.'
    ],
    familyTree: 'Auf das unbekannte Gründerpaar folgt ein Zeitsprung. Danach zeigt der Stammbaum die Linien um Rhodri, Meurig und Cynan sowie ihre nachfolgenden Generationen.',
    historicalFigures: [
      'Die Bildnisse zeigen die Clawdd vom Ritterherrn Rhodri bis zu Cadells jungem Sohn Idwal.',
      'Sieben Namen und die Geburtsjahre von Nerys, Anwen, Elinor und Idwal sind Ergänzungen zur gelieferten Familienakte. Die Eingeheirateten und das Gründerpaar bleiben namenlos.'
    ]
  },
  images: {
    crest: `../Stammbäume/${emblem}`,
    scene: warrior, sceneAlt: 'Ritter des Hauses Clawdd', banner: cityEmblem
  },
  relatedRecords: [
    { title: 'Gwynthor', icon: cityEmblem, text: 'Heutiger Wohnsitz des Hauses Clawdd.', link: cityHref },
    { title: 'Haus Saethwyr', icon: liegeEmblem, text: 'Lehnsherr des Hauses Clawdd.', link: '../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=haus-saethwyr' }
  ],
  allies: [{ name: 'Haus Saethwyr', detail: 'Lehnsherr des Hauses Clawdd', image: liegeEmblem, imageFormat: 'square' }],
  founder: null, headsTitle: 'Oberhaupt', headsNote: 'Beginn der Amtszeit unbekannt.', heads: [memberCard(head)],
  heirs: [], officesTitle: 'Belegtes Amt', offices: [memberCard(captain)],
  figuresTitle: 'Familienangehörige', figuresMobileLayout: 'stacked', figures: members.map(memberCard), cadets: [], trivia: [heraldry]
};
