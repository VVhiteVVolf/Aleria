import { HOUSE_BRYNFAEL_FAMILY as family } from '../../../../../../Stammbäume/assets/js/data/house-brynfael-family.js';
import { GLYNMOR_HOUSE } from '../../../../../../Stammbäume/assets/js/data/brynfael-glynmor-marriage.js';

const { id, title, emblem, houseProfile } = family.document;
const crest = `../Stammbäume/${emblem}`;
const overview = 'Die Brynfael sind ein kleines bürgerliches Waffenknechthaus in Gwynthor. Sie unterstehen unmittelbar dem Haus Draig. Brynmor und sein Sohn Gethin tragen den schwarzen Drachen auf der Brust. Wer am Stadttor einem Brynfael im roten Mantel begegnet, hat es dagegen mit den Cochllamwyr zu tun.';
const history = 'Die Namen des Gründerpaares sind verloren. Nach einer Lücke in der Überlieferung treten drei Brüder hervor. Der älteste, Cledwyn, fiel 1720 als Waffenknecht der Draig im Großen Krieg. Sein Bruder Brynmor führt die Familie. Der jüngste Bruder Meilyr ist Kammerdiener bei den Draig. Seit dem Tod seiner Frau im Jahr 1734 ist er Witwer. Sein einziger Sohn Aled dient in der Stadtwache.';
const arms = 'Auf tiefem Petrol steckt ein Speer mit der Schneide schräg im Erdreich. Eine Ranke windet sich um den hölzernen Schaft und trägt elfenbeinfarbene Blüten. Auf dem stumpfen Ende sitzt ein kupferoranger Schmetterling. Ein goldenes Flechtband umschließt das runde Wappen.';
const service = 'Edric, Brynmors ältester Sohn, teilt als Leutnant der Cochllamwyr die Wachen am Tor ein. Seine Schwester Mabli und sein Vetter Aled tragen ebenfalls den roten Mantel der Stadtwache. Im Hause Draig arbeiten außer Meilyr auch Brynmors Frau und die jüngste Tochter Nia. Mutter und Tochter dienen dort als Zofen.';
const marriage = 'Im Jahr 1738 heiratete Edric Ffraid Glynmor, die Tochter von Emlyn und Eleri. Ffraids Bruder Ilar gehört ebenfalls zur Gwynthorer Stadtwache. Mit ihrer Tochter Eira, geboren 1739, beginnt die jüngste Generation der Brynfael.';
const household = 'Edric hat eine Angewohnheit, die auch seiner Familie vertraut ist. Widersprechen sich zwei Berichte, lässt er sich von jedem erzählen, welchen Weg er genommen hat. Oft braucht er nur zu fragen, an welchem Brunnen sie abgebogen sind. Dann hebt er eine Braue und wartet.';

const details = {
  'cledwyn-brynfael': 'Ältester der drei Brüder. Er fiel 1720 im Großen Krieg.',
  'brynmor-brynfael': 'Vater von Edric, Mabli, Gethin und Nia. Gethin folgte ihm in den Waffendienst.',
  'meilyr-brynfael': 'Brynmors jüngerer Bruder und Vater von Aled. Er verlor seine Frau 1734.',
  'edric-brynfael': 'Er teilt die Wachen am Stadttor ein und berichtet seinem Hauptmann.',
  'person-8615e1f2': 'Schwester von Ilar Glynmor. Seit 1738 mit Edric verheiratet und Mutter von Eira.',
  'aled-brynfael': 'Meilyrs einziger Sohn. Mit Edric und Mabli verbindet ihn der Dienst in der Stadtwache.',
  'mabli-brynfael': 'Edrics jüngere Schwester. Sie trägt den roten Mantel der Cochllamwyr.',
  'gethin-brynfael': 'Der jüngere Sohn von Brynmor steht im Waffendienst der Draig.',
  'nia-brynfael': 'Als jüngste der vier Geschwister arbeitet Nia wie ihre Mutter im Haushalt der Draig.',
  'eira-brynfael': 'Tochter von Edric und Ffraid, geboren 1739.'
};

const figures = family.persons.filter(person => person.portrait).map(person => ({
  id: person.id, familyId: id, name: person.name,
  role: person.title || (person.familyRole === 'married' ? 'Familie Glynmor' : 'Tochter von Edric und Ffraid'),
  detail: person.death ? `${person.birth}–${person.death}` : `Geboren ${person.birth}`,
  image: person.portrait.startsWith('/') ? `..${person.portrait}` : `../Stammbäume/${person.portrait}`,
  description: details[person.id]
}));
const head = figures.find(person => person.id === 'brynmor-brynfael');
const edric = figures.find(person => person.id === 'edric-brynfael');
const watch = figures.filter(person => person.role.includes('Cochllamwyr'));

export const HOUSE_CONTENT = {
  id, name: title, type: 'Bürgerliches Haus', page: 'kleinehaeuser.html',
  county: houseProfile.county, liege: houseProfile.liegeHouseName, parentHouseId: houseProfile.liegeHouseId,
  territoryId: 'grafschaft-celtigerns-wacht', territoryName: houseProfile.county,
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  extinct: false, showMotto: false, registerPage: true, prepared: false,
  contentVersion: '20261228-brynfael-v1', biographySourceRevision: 2,
  biographyPreviousDefaultFingerprints: ['4002:f86d60f4:5b462dba'],
  biographyIntroTitle: 'Die Brynfael von Gwynthor', biographyHistoryTitle: 'Drei Brüder',
  biographySummary: { overview, history, character: arms, customs: service, relations: marriage },
  hierarchy: [
    ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'],
    ['Kontinent', 'Estryll', 'estryll'], ['Königreich', 'Cenyr', 'cenyr'],
    ['Grafschaft', houseProfile.county, 'celtigerns-wacht'],
    ['Baronie', houseProfile.barony, 'llamreis-ankunft'], ['Ort', houseProfile.seat, 'gwynthor'],
    ['Haus', title, id]
  ].map(([type, name, slug]) => ({ type, name, slug })),
  profile: {
    highestTitle: 'Bürgerlich', rank: 'Bürgerlich', houseType: 'Waffenknechthaus',
    motto: '', quoteAuthor: '', affiliation: '', patron: '', knightingPatron: '', people: '', wealth: '',
    religion: '', patronDeities: '', cadetBranches: '', allies: '', enemies: '', troopStrength: '', tiarna: '', kerns: '', fleet: '',
    seat: houseProfile.seat, liege: houseProfile.liegeHouseName, origin: 'Gwynthor',
    founding: 'Nicht überliefert', milestoneOne: '1720 · Cledwyn fällt im Großen Krieg',
    milestoneTwo: '1738 · Heirat von Edric und Ffraid Glynmor'
  },
  omitMilitaryProfile: true, familyTreeCompact: true,
  sectionTitles: { traditions: '3. Am Tor von Gwynthor', cultureReligion: '5. Familienmerkmale', values: '7. Das Wappen', holdings: '4. Dienst in Burg und Stadt', conflictsAlliances: '6. Die Verbindung mit den Glynmor',
    court: '8. Familie und Wachdienst', historicalFigures: '11. Die Angehörigen des Hauses' },
  sections: {
    overview, history, values: arms, knighthood: service, traditions: household,
    holdings: service,
    cultureReligion: 'In den beiden Zweigen der Familie fallen das orangefarbene Haar und die blaugrauen Augen auf. Schon bei der kleinen Eira sind beide Züge zu erkennen.',
    conflictsAlliances: marriage, succession: 'Brynmor ist das Oberhaupt der Familie. Eine Nachfolge ist noch nicht bestimmt.',
    court: 'Am Stadttor entscheidet Edric, wer die nächste Wache übernimmt. Besondere Vorkommnisse meldet er seinem Hauptmann.',
    familyTree: 'Von Brynmor und seiner Frau stammen Edric, Mabli, Gethin und Nia ab. Der zweite Zweig führt über Meilyr zu Aled.',
    historicalFigures: 'Von Cledwyn, Brynmor und Meilyr bis zu Eira reicht die namentlich bekannte Familie.'
  },
  images: { crest, scene: edric.image, sceneAlt: `${edric.name} · ${edric.role}`,
    sceneHref: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-brynfael&mode=view&person=edric-brynfael',
    banner: '../Stammbäume/assets/images/regions/celtigerns-wacht.png' },
  illustrationCategory: 'Edric Brynfael im Tordienst',
  founder: null, heads: [head], headsTitle: 'Familienoberhaupt', headsNote: 'Brynmors Zweig führt über Edric bis zu Eira.',
  heirs: [], offices: watch, officesTitle: 'Bei der Stadtwache von Gwynthor',
  currentHead: head.name, firstHeir: '', cadets: [], allies: [],
  figuresTitle: 'Die Familie Brynfael', figuresMobileLayout: 'stacked', figures,
  relatedRecords: [
    { title: 'Haus Draig', text: 'Lehnsherr der Brynfael in Gwynthor.',
      link: '../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=haus-draig', icon: '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-draig.png' },
    { title: 'Familie Glynmor', text: 'Ffraids Eltern und Geschwister.',
      link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=glynmor', icon: `../Stammbäume/${GLYNMOR_HOUSE.emblem}` }
  ],
  trivia: ['Auf dem Wappen sitzt der Schmetterling am stumpfen Ende des Speers.', 'Eiras Onkel Ilar und ihr Vater Edric dienen beide in der Stadtwache.']
};
