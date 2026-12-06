import { HOUSE_HYFRYD_FAMILY as family } from '../../../../../../Stammbäume/assets/js/data/house-hyfryd-family.js';
import { HYFRYD_PEOPLE } from '../../../../../../Stammbäume/assets/js/data/hyfryd-people.js';
import { resolvePortraitSource } from '../../../../../../Stammbäume/assets/js/config/portrait-placeholders.js';

const kanzleiHref = '../AleriaAlmanach/AleriaAlmanach.html?entry=gwynthor-kanzlei-hyfryd';
const waisenhausHref = '../AleriaAlmanach/AleriaAlmanach.html?entry=gwynthor-waisenhaus-rhoslyn-draig';
const modlenOriginHref = '../Stammb%C3%A4ume/Stammbaum.html?family=haus-tlawd&mode=view&person=modlen-tlawd';
const treeImage = source => source && !/^(?:[a-z]+:|\/|\.\.\/)/i.test(source) ? `../Stammbäume/${source}` : source;
const crest = treeImage(family.document.emblem);
const crestDescription = 'Das Wappen zeigt auf Nachtblau ein offenes Buch mit rotem Siegel. Ein schlichter Holzring fasst das Bild ein.';

const overview = 'Die Hyfryd sind eine kleine Bürgerfamilie aus Gwynthor. In ihrer Kanzlei helfen sie Bürgerinnen und Bürgern, die einen Streit vor Gericht austragen oder ein Anliegen am gräflichen Hof vorbringen müssen. Andere Angehörige haben ihr Auskommen im Handwerk oder leben in eigenen Haushalten.';
const history = [
  'Caradog Hyfryd und Eirian Celyn heirateten 1665. Sie sind das älteste namentlich erfasste Ehepaar der Familie. Von ihren Söhnen Iorwerth und Emyr gehen die beiden jüngeren Familienzweige aus.',
  'Iorwerth lernte Grelod Liebkind 1689 auf dem Gwynthorer Markt kennen. Sie stammte aus Roriksheim in Aldrimar und war als Grenzgesandte tätig. Iorwerth und Grelod heirateten 1692. Ihre Ehe blieb kinderlos.',
  'Von 1693 bis 1728 hatte Iorwerth mit Grelods Einverständnis eine private Beziehung zur Tuchverkäuferin Alys Pridd. Ihr Sohn Tegid wurde 1695 geboren, ihre Tochter Nerys 1701. Beide wurden später legitimiert.',
  'Iorwerth arbeitete sich im Gwynthorer Waisenhaus bis zum Amt des Hausvorstehers hoch. Nach seinem Tod im Jahr 1738 wurde Grelod zur Vorsteherin des Rhoslyn-Draig-Hauses gewählt.',
].join('\n\n');
const work = 'Gwenan Hyfryd leitet die Kanzlei als Rechtsgelehrte und bringt Anliegen am gräflichen Hof vor. Ihr Vater Emyr und ihr Bruder Rhidian vertreten Bürger als Fürsprecher vor Gericht.';
const values = 'Wer die Kanzlei aufsucht, schildert zuerst den Ablauf. Die Hyfryd halten auseinander, was jemand selbst erlebt hat, was Urkunden zeigen und was noch durch Zeugen geklärt werden kann.';
const familyLife = [
  'Emyr Hyfryd heiratete 1697 die Bardin Modlen Tlawd. Ihre Tochter Gwenan heiratete 1724 in die Familie des Buchhändlers Sion Trefran ein und führt weiterhin die Kanzlei in Gwynthor. Rhidian und die Schneiderin Delyth Glas heirateten 1729. Ihre vier Kinder heißen Ioan, Mabli, Elis und Bethan.',
  'Elin ging mit ihrer Heirat in einen eigenen Haushalt und arbeitet als Tuchweberin. Ihre jüngere Schwester Morfudd tritt als Bardin in Gwynthor auf.',
  'Tegid ist Küfer. Er und Anest Melyn haben zwei Kinder, Meilyr und Efa. Seine Schwester Nerys arbeitet als Fährfrau. Ihr Mann Celyn Mabog heiratete in die Hyfryd ein. Ihre Tochter heißt Mair.',
].join('\n\n');
const holdings = 'Die Kanzlei ist die Lebensgrundlage eines Teils der Familie. Andere Angehörige verdienen ihren Unterhalt unter anderem mit Webarbeit, Schneiderei, Küferei, Fährdienst oder Auftritten.';

const personCard = person => ({
  id: person.id,
  familyId: family.document.id,
  name: person.name,
  role: person.title,
  image: treeImage(resolvePortraitSource(person)),
  detail: [person.birth ? `Geboren ${person.birth}` : '', person.death ? `Verstorben ${person.death}` : ''].filter(Boolean).join(' · '),
  description: person.description,
});

const { gwenan, emyr, rhidian, modlen } = HYFRYD_PEOPLE;
const familyName = family.document.title;
const liege = family.document.houseProfile.liegeHouseName;

export const HOUSE_CONTENT = {
  id: family.document.id,
  name: familyName,
  type: 'Bürgerliches Haus',
  page: 'kleinehaeuser.html',
  county: 'Celtigerns Wacht',
  liege,
  territoryId: 'grafschaft-celtigerns-wacht',
  territoryName: 'Celtigerns Wacht',
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  parentHouseId: '',
  extinct: false,
  showMotto: false,
  registerPage: true,
  prepared: false,
  contentVersion: '20261206-hyfryd-v5',
  biographySourceRevision: 5,
  biographyPreviousDefaultFingerprints: ['3584:abe0764f:d5032e91', '4593:4a4b8871:d47b7ed3', '4917:7e89bf2:2386c430', '4917:3b3b99b1:1985f2d3'],
  biographyIntroTitle: 'Über die Familie',
  biographyHistoryTitle: 'Iorwerth, Alys und Grelod',
  biographySummary: {
    overview,
    history,
    character: work,
    customs: familyLife,
    holdings,
    trivia: [crestDescription],
  },
  hierarchy: [
    ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'],
    ['Kontinent', 'Estryll', 'estryll'],
    ['Königreich', 'Cenyr', 'cenyr'],
    ['Grafschaft', 'Celtigerns Wacht', 'celtigerns-wacht'],
    ['Baronie', 'Llamreis Ankunft', 'llamreis-ankunft'],
    ['Ort', 'Gwynthor', 'gwynthor'],
    ['Familie', familyName, family.document.id],
  ].map(([type, name, slug]) => ({ type, name, slug })),
  profile: {
    highestTitle: 'Bürgerlich',
    rank: 'Bürgerlich',
    houseType: 'Bürgerliche Familie von Rechtsgelehrten und Fürsprechern',
    motto: '',
    seat: 'Gwynthor',
    affiliation: 'Llamreis Ankunft · Celtigerns Wacht',
    liege,
    patron: '',
    knightingPatron: '',
    founding: 'Nicht überliefert',
    milestoneOne: 'Iorwerth wird Vorsteher des Gwynthorer Waisenhauses',
    milestoneTwo: 'Grelod wird nach Iorwerths Tod zur Vorsteherin gewählt',
    people: 'Cenyri · Grelod stammt aus Aldrimar',
    wealth: '',
    religion: '',
    patronDeities: '',
    origin: 'Gwynthor',
    allies: '',
    enemies: '',
  },
  omitMilitaryProfile: true,
  familyTreeCompact: true,
  sectionTitles: {
    traditions: '3. Ausbildung in der Familie',
    holdings: '4. Kanzlei und Lebensgrundlage',
    cultureReligion: '5. Herkunft',
    conflictsAlliances: '6. Beziehungen in der Stadt',
    values: '7. Arbeitsweise',
    court: '8. Familienleben',
    historicalFigures: '11. Die Angehörigen der Familie',
  },
  sections: {
    overview,
    history,
    traditions: 'Modlen brachte ihrer Tochter Morfudd das Singen und Lautenspiel bei. Morfudd schreibt eigene Strophen über Begegnungen und Begebenheiten in Gwynthor.',
    holdings: [holdings, work],
    cultureReligion: 'Die Hyfryd kommen aus Gwynthor. Grelod wuchs in Roriksheim in Aldrimar auf und kam als Grenzgesandte nach Cenyr.',
    conflictsAlliances: 'Die Kanzlei arbeitet für Bürger, die sich an das Gericht oder den gräflichen Hof wenden. Über Iorwerth und Grelod ist die Familie mit dem Rhoslyn-Draig-Haus verbunden. Das Waisenhaus gehört dem Haus Draig.',
    values,
    court: familyLife,
    familyTree: 'Ein Zeitsprung markiert die nicht einzeln überlieferten Generationen vor Caradog und Eirian. Der Stammbaum führt von ihren Söhnen Iorwerth und Emyr zu deren jeweiligen Kindern und Enkeln. Gwenans Wegheirat verweist zu Trefran.',
    historicalFigures: 'Die Karten führen zu den Personen im Stammbaum.',
  },
  images: {
    crest,
    scene: treeImage(gwenan.portrait),
    sceneHref: kanzleiHref,
    sceneAlt: 'Gwenan Hyfryd · Kanzlei Hyfryd öffnen',
    banner: '../Stammbäume/assets/images/regions/celtigerns-wacht.png',
  },
  founder: null,
  heads: [],
  heirs: [],
  offices: [gwenan, emyr, rhidian].map(personCard),
  officesTitle: 'Die Kanzlei Hyfryd',
  cadets: [],
  figuresTitle: familyName,
  figures: Object.values(HYFRYD_PEOPLE).map(personCard),
  figuresMobileLayout: 'stacked',
  allies: [],
  relatedRecords: [
    { icon: crest, title: 'Kanzlei Hyfryd', text: 'Fürsprache in Gwynthor und eine Szene für das erste Gespräch.', link: kanzleiHref },
    { icon: '../AleriaAlmanach/assets/gwynthor-waisenhaus/cover.webp', title: 'Rhoslyn-Draig-Haus', text: 'Das Gwynthorer Waisenhaus, das Grelod Liebkind leitet.', link: waisenhausHref },
    { icon: treeImage(modlen.portrait), title: 'Modlen Tlawd', text: 'Ihre Herkunftsfamilie und ihre künstlerische Laufbahn.', link: modlenOriginHref },
  ],
  trivia: [crestDescription],
};
