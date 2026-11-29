import { MAESREN_FAMILY, MAESREN_LOCAL_PERSONS } from '../../../../../../Stammbäume/assets/js/data/caer-ysgellfor/maesren-family.js';

const { document, extensions } = MAESREN_FAMILY;
const { biographyText, historyText, works } = extensions.houseBiographyModule.house;
const paragraph = text => text.replace(/^<p>|<\/p>$/gu, '');
const overview = paragraph(biographyText);
const history = paragraph(historyText);
const work = works.join(' ');
const shop = '../AleriaAlmanach/AleriaAlmanach.html?entry=caer-ysgellfor-kraemerladen';
const [owner, ...staff] = MAESREN_LOCAL_PERSONS.map(person => ({
  id: person.id, familyId: document.id, name: person.name, role: person.title,
  detail: `${1740 - Number(person.birth)} Jahre`, description: person.notes, image: person.portrait,
}));

export const HOUSE_CONTENT = {
  id: 'haus-maesren', name: document.title, type: 'Bürgerliches Haus', page: 'kleinehaeuser.html',
  county: 'Celtigerns Wacht', liege: '', territoryId: 'grafschaft-celtigerns-wacht', territoryName: 'Celtigerns Wacht',
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  registerPage: true, prepared: false, contentVersion: '20261129-caer-maesren',
  biographyManagedExternally: true, showMotto: false, omitMilitaryProfile: true, familyTreeCompact: true,
  hierarchy: [
    ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'], ['Kontinent', 'Estryll', 'estryll'],
    ['Königreich', 'Cenyr', 'cenyr'], ['Grafschaft', 'Celtigerns Wacht', 'celtigerns-wacht'],
    ['Baronie', 'Llamreis Ankunft', 'llamreis-ankunft'], ['Ort', document.houseProfile.seat, 'caer-ysgellfor'],
    ['Familie', document.title, document.id],
  ].map(([type, name, slug]) => ({ type, name, slug })),
  biographySummary: { overview, history, holdings: work },
  profile: { highestTitle: 'Bürgerlich', rank: 'Bürgerlich', houseType: 'Familienbetrieb',
    seat: document.houseProfile.seat, people: 'Rheunwaith', origin: 'Bannkreis Gwynthor' },
  sections: { overview, history, holdings: work, knighthood: 'Die Maesren führen Maesrens Reisebedarf.',
    court: history, familyTree: 'Der Stammbaum zeigt die heutige Familie und kennzeichnet die ältere Abstammung als Entwurf.',
    historicalFigures: 'Anwen, Rhufan und Tegan arbeiten gemeinsam im Krämerladen.' },
  sectionTitles: { court: '8. Arbeit im Krämerladen', historicalFigures: '11. Angehörige der Familie' },
  images: {
    crest: `..${document.emblem}`, banner: '../Stammbäume/assets/images/regions/celtigerns-wacht.png',
    scene: '../AleriaAlmanach/assets/caer-ysgellfor/scenes/maesren-kraemerladen.webp',
    sceneAlt: 'Ladenstube von Maesrens Reisebedarf', sceneHref: shop,
  },
  founder: null, headsTitle: 'Leitung des Krämerladens', headsNote: owner.description, heads: [owner], heirs: [],
  officesTitle: 'Arbeiten im Krämerladen', offices: staff, cadets: [], allies: [],
  figuresTitle: document.title, figuresMobileLayout: 'stacked', figures: [owner, ...staff], trivia: [],
};
