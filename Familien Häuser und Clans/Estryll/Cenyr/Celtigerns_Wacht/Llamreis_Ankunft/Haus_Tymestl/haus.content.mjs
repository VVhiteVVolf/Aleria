import { HOUSE_TYMESTL_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-tymestl-family.js';

const { document, persons } = HOUSE_TYMESTL_FAMILY;
const { id: familyId, title: houseName, emblem, motto: sourceMotto, houseProfile } = document;
const motto = sourceMotto.replace(/^„(.+)“$/u, '$1');
const treeImage = path => `../Stammbäume/${path}`;
const liegeEmblem = treeImage('assets/images/houses/Llamreis Ankunft/haus-saethwyr.png');
const territoryHref = '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Herrschaft der Saethwyr/Herrschaft der Saethwyr.html';

const overview = 'Haus Tymestl ist ein seefahrendes Ritterhaus im Dienst der Saethwyr. Sein befestigter Stammsitz mit eigenem Hafen liegt an der Küste bei Morfaen. Die Familie stellt Schiffskapitäne, Offiziere und Seekrieger und beteiligt sich am Schutz des Seehandels.';
const history = 'Seit rund 650 Jahren gehören die Tymestl zur Ritterschaft der Saethwyr. Über Generationen haben Angehörige des Hauses auf deren Schiffen seemännische und militärische Führungsaufgaben übernommen.';
const traditions = 'Die Kinder des Hauses lernen früh zu schwimmen und zu segeln.';
const knighthood = 'Die Tymestl sind für die Führung von Kriegsschiffen, ihre Erfahrung in der Seekriegsführung und den Enterkampf bekannt. Von ihrem Hafen aus sichern sie die umliegenden Gewässer, schützen Handelsschiffe und bekämpfen Seeräuberei.';
const holdings = [
  'Zum Stammsitz gehören der eigene Hafen und eine kleine Werft. Dort bauen die Tymestl vor allem kleinere Schiffe und übernehmen Wartung und Reparatur. Zwei Handelsschiffe fahren unter angestellten Kapitänen im regionalen Seehandel. Ein Lagerhaus in Morfaen ergänzt den Besitz.',
  'Die Erträge tragen zum Unterhalt des Stammsitzes bei. In Gwynthor nutzt die Familie seit Generationen einen kleinen Wohnflügel in der Burg der Saethwyr.'
];
const maritimeLife = 'Die Seefahrt prägt die Ausbildung und den Alltag der Familie. Auch als Betreiber von Handelsschiffen verstehen sich die Tymestl in erster Linie als Ritter und Seefahrer.';
const values = 'Die Tymestl gelten als temperamentvoll, selbstbewusst, abenteuerlustig und willensstark. Sie übernehmen Verantwortung für die Menschen, deren Schutz ihnen anvertraut ist.';
const relations = 'Haus Saethwyr ist der Lehnsherr der Tymestl. Viele Angehörige dienen unmittelbar auf seinen Schiffen.';
const heraldry = 'Das runde Wappen zeigt einen hellen Blitz über drei hellen Wellen auf dunkelblauem Grund. Ein silberner Flechtring umgibt das Zeichen.';

const memberRoles = {
  'person-68f33c0f': { role: 'Ritterherr', description: 'Rhydian führt das Haus Tymestl. Gwilym ist sein ältester im Stammbaum verzeichneter Sohn.' },
  'person-c684c01a': { role: 'Ritter', description: 'Gwilym ist ein Sohn Rhydians und der Vater Gethins. Der Stammbaum führt ihn in der Hauptlinie.' },
  'person-a0ba4c7d': { role: 'Ritter an Bord von Arian Saethwyrs Schiff', description: 'Gethin ist ein Sohn Gwilyms. Er dient auf dem Schiff der Kapitänin Arian Saethwyr.' }
};

const figures = persons.filter(person => person.familyRole === 'core' && person.birth).map(person => ({
  id: person.id, familyId, name: `${person.name} Tymestl`,
  role: person.title === '??' ? '' : person.title,
  image: person.portrait ? treeImage(person.portrait) : '',
  detail: `Geboren ${person.birth}`,
  description: `Geboren ${person.birth}.`,
  ...memberRoles[person.id]
}));
const head = figures.find(person => person.id === 'person-68f33c0f');

export const HOUSE_CONTENT = {
  id: familyId, aliases: ['haus-tymestl', 'house-tymestl'], name: houseName, type: 'Ritterhaus', page: 'kleinehaeuser.html',
  county: houseProfile.county, liege: houseProfile.liegeHouseName, parentHouseId: houseProfile.liegeHouseId,
  territoryId: 'herrschaft-saethwyr', territoryName: 'Herrschaft der Saethwyr', territoryHref,
  showMotto: true, registerPage: true, omitMilitaryProfile: true, familyTreeCompact: true,
  contentVersion: '20261208-tymestl-v2', biographySourceRevision: 1,
  biographyIntroTitle: 'Die Tymestl bei Morfaen', biographyHistoryTitle: 'Im Dienst der Saethwyr',
  biographySummary: {
    overview, history, character: values, customs: traditions, relations,
    holdings: 'Die Werft am Stammsitz, zwei regional eingesetzte Handelsschiffe und ein Lagerhaus in Morfaen tragen den Haushalt. In Gwynthor steht der Familie ein Wohnflügel in der Burg ihrer Lehnsherren zur Verfügung.',
    influence: ['Schiffsführung im Dienst der Saethwyr', 'Schutz der Küste und des Seehandels', 'Schiffsbau und Reparatur in der eigenen Werft'],
    trivia: [heraldry]
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: houseProfile.kingdom, slug: 'cenyr' },
    { type: 'Grafschaft', name: houseProfile.county, slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: houseProfile.barony, slug: 'llamreis-ankunft' },
    { type: 'Ort', name: houseProfile.seat, slug: 'morfaen' },
    { type: 'Haus', name: houseName, slug: familyId }
  ],
  profile: {
    highestTitle: 'Ritterherr', rank: 'Ritterherr', houseType: 'Ritterhaus', seat: 'Bei Morfaen',
    affiliation: 'Ritterschaft der Saethwyr', liege: houseProfile.liegeHouseName, motto,
    patron: '', knightingPatron: '', founding: '', milestoneOne: '', milestoneTwo: '', people: '', wealth: '',
    religion: '', patronDeities: '', origin: '', allies: '', enemies: ''
  },
  sectionTitles: { cultureReligion: '5. Seefahrerleben', historicalFigures: '11. Angehörige des Hauses' },
  sections: {
    overview, history, traditions, knighthood, holdings, cultureReligion: maritimeLife, conflictsAlliances: relations, values,
    court: 'Rhydian ist als Ritterherr und Oberhaupt verzeichnet. Der Stammbaum führt Gwilym in der Hauptlinie und nennt Gethins Dienst auf dem Schiff Arian Saethwyrs.',
    familyTree: 'Der Stammbaum setzt nach einem undatierten Zeitsprung mit dem Zweig Rhydians und einem weiteren überlieferten Familienzweig ein.',
    historicalFigures: 'Rhydian, Gwilym und Gethin sind in drei aufeinanderfolgenden Generationen namentlich überliefert. Die übrigen Vornamen der Angehörigen sind redaktionelle Entwürfe.'
  },
  images: {
    crest: treeImage(emblem), scene: head.image, sceneAlt: 'Rhydian Tymestl an Bord eines Schiffes',
    banner: 'Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Saethwyr/assets/herrschaftsbanner.png'
  },
  relatedRecords: [
    { title: 'Morfaen', icon: treeImage(houseProfile.regionEmblems.seat), text: 'Hafensiedlung nahe dem Stammsitz.', link: '../Karten/karte.html?map=cenyr-celtigerns-wacht&pin=mmfmwdec3k5q' },
    { title: 'Haus Saethwyr', icon: liegeEmblem, text: 'Lehnsherr der Tymestl.', link: '../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=haus-saethwyr' },
    { title: 'Arian Saethwyr', icon: treeImage('assets/images/portraits/haus-saethwyr/arian-saethwyr.jpg'), text: 'Kapitänin des Schiffes, auf dem Gethin Tymestl dient.', link: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-saethwyr&mode=view&person=arian-saethwyr' }
  ],
  allies: [{ name: 'Haus Saethwyr', detail: 'Lehnsherr des Hauses Tymestl', image: liegeEmblem, imageFormat: 'square' }],
  founder: null, headsTitle: 'Oberhaupt', headsNote: 'Beginn der Amtszeit unbekannt.', heads: [head],
  heirs: [], offices: [], figuresTitle: 'Familienangehörige', figuresMobileLayout: 'stacked', figures, cadets: [], trivia: [heraldry]
};
