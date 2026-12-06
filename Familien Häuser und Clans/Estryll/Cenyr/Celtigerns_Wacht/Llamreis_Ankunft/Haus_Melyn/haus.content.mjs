import { HOUSE_MELYN_FAMILY as family } from '../../../../../../Stammbäume/assets/js/data/house-melyn-family.js';

const name = family.document.title;
const liege = family.document.houseProfile.liegeHouseName;
const houseImage = image => image.startsWith('assets/') ? `../Stammbäume/${image}` : image;
const crest = houseImage(family.document.emblem);
const portrait = id => family.persons.find(person => person.id === id);
const figureCard = id => {
  const person = portrait(id);
  return {
    id: person.id,
    familyId: family.document.id,
    name: person.name,
    role: person.title,
    image: houseImage(person.portrait),
    description: person.notes
  };
};

const overview = 'Die Melyn sind eine Bürgerfamilie aus Gwynthor. Mehrere Angehörige arbeiten am Hafen oder fahren zur See. Andere verdienen ihren Unterhalt mit Seilerei, Segelmacherei und dem Handel mit Tuch.';
const history = [
  'Die frühesten Generationen sind nur lückenhaft überliefert. Heddwyn Melyn fertigte Tauwerk für Gwynthorer Schiffer, Eleri verkaufte Bindfäden und kürzere Seile auf dem Markt. Ihr Sohn Deiniol wurde Segelmacher. Heddwyns jüngerer Bruder Maredudd fuhr zur See.',
  'Auch Deiniols Bruder Neddwyn ist Matrose. Eirwen fuhr ebenfalls zur See, ebenso ihre Söhne Edern und Iestyn. In Maredudds Zweig haben mehrere Generationen ihr Auskommen an Bord gefunden.',
  'Iorath Melyn reiste am 9. Lichtkehr 1740 mit Raban nach Llysfaen, um Schriftstücke abzugeben. Am Folgetag meldeten beide ihre sichere Rückkehr.'
].join('\n\n');
const work = 'Anest dreht Tauwerk für Gwynthorer Schiffer und verkauft kürzere Seile auf dem Markt. Ihr Bruder Bledri arbeitet als Segelmacher. Rhiannon, Ioraths Frau, flickt Netze für die Fischer am Gwynthorer Kai.';
const connection = 'Anest Melyn heiratete 1723 den Küfer Tegid Hyfryd. Ihre Kinder Meilyr und Efa sind im Stammbaum der Hyfryd eingetragen.';
const heraldry = 'Das Wappen zeigt eine goldene Tauwerkschlaufe auf tiefem Blaugrün. Ein Eichenring fasst das Bild ein.';

export const HOUSE_CONTENT = {
  id: 'haus-melyn',
  name,
  type: 'Bürgerliches Haus',
  page: 'kleinehaeuser.html',
  county: 'Celtigerns Wacht',
  liege,
  territoryId: 'grafschaft-celtigerns-wacht',
  territoryName: 'Celtigerns Wacht',
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  extinct: false,
  showMotto: false,
  registerPage: true,
  prepared: false,
  contentVersion: '20261206-melyn-v1',
  biographySourceRevision: 1,
  biographyIntroTitle: 'Über die Familie',
  biographyHistoryTitle: 'Hafenhandwerk und Küstenfahrt',
  biographySummary: {
    overview,
    history: 'Heddwyn fertigte Tauwerk und Eleri handelte auf dem Markt. Aus den Zweigen von Maredudd und Neddwyn fuhren mehrere Generationen zur See.',
    holdings: work,
    customs: connection,
    trivia: [heraldry]
  },
  hierarchy: [
    ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'],
    ['Kontinent', 'Estryll', 'estryll'],
    ['Königreich', 'Cenyr', 'cenyr'],
    ['Grafschaft', 'Celtigerns Wacht', 'celtigerns-wacht'],
    ['Baronie', 'Llamreis Ankunft', 'llamreis-ankunft'],
    ['Ort', 'Gwynthor', 'gwynthor'],
    ['Familie', name, family.document.id]
  ].map(([type, name, slug]) => ({ type, name, slug })),
  profile: {
    highestTitle: 'Bürgerlich',
    rank: 'Bürgerlich',
    houseType: 'Bürgerfamilie aus Gwynthor',
    seat: 'Gwynthor',
    affiliation: 'Llamreis Ankunft · Celtigerns Wacht',
    liege,
    founding: ''
  },
  omitMilitaryProfile: true,
  familyTreeCompact: true,
  sectionTitles: {
    holdings: '4. Hafenhandwerk',
    conflictsAlliances: '6. Verbindung zu den Hyfryd',
    historicalFigures: '11. Angehörige der Familie'
  },
  sections: {
    overview,
    history,
    holdings: work,
    conflictsAlliances: connection,
    familyTree: 'Der Stammbaum zeigt die Zweige um Heddwyn und Maredudd. Der Eheverweis bei Anest führt zur Familie Hyfryd.'
  },
  images: {
    crest,
    scene: houseImage(portrait('neddwyn-melyn').portrait),
    sceneAlt: 'Neddwyn Melyn mit Tauwerk auf einem Küstenschiff',
    banner: '../Stammbäume/assets/images/regions/celtigerns-wacht.png'
  },
  founder: null,
  heads: [],
  heirs: [],
  offices: [],
  cadets: [],
  figuresTitle: 'Angehörige der Melyn',
  figures: ['neddwyn-melyn', 'iorath-melyn', 'anest-melyn'].map(figureCard),
  figuresMobileLayout: 'stacked',
  allies: [],
  relatedRecords: [{
    icon: houseImage(family.houses.find(house => house.id === 'house-hyfryd').emblem),
    title: 'Familie Hyfryd',
    text: 'Anests Ehe und ihre Nachkommen im Stammbaum der Hyfryd.',
    link: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-hyfryd&mode=view&person=anest-melyn'
  }],
  trivia: [heraldry]
};
