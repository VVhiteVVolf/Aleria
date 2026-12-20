// The dossier and the short biography share one family record and one set of media.
const houses = '../Stammbäume/assets/images/houses/Llamreis Ankunft';
const villages = { Carregfael: 'mmgyd2ynfs7m', Mwyncairn: 'mmgyck3rytyl' };
const countyMap = 'cenyr-celtigerns-wacht';
const cityMap = countyMap + '-llamrais-ankunft-gwynthor-bannkreis';
const hierarchy = [
  ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'],
  ['Kontinent', 'Estryll', 'estryll'], ['Königreich', 'Cenyr', 'cenyr'],
  ['Grafschaft', 'Celtigerns Wacht', 'celtigerns-wacht'],
  ['Baronie', 'Llamreis Ankunft', 'llamreis-ankunft']
];

function familyRelation(person, family) {
  const parentage = family.parentages.find(row => row.childId === person.id);
  if (!parentage || parentage.type === 'claimed') return '';
  const parents = parentage.parentIds.map(id => family.persons.find(p => p.id === id))
    .filter(parent => !parent.name.startsWith('Unbekannt'));
  if (!parents.length) return '';
  return (person.sex === 'female' ? 'Tochter' : 'Sohn') + ' von ' + parents.map(parent => parent.name).join(' und ');
}

function personCard(person, family) {
  const relation = familyRelation(person, family);
  const life = person.death ? `${person.birth}–${person.death}` : `Geboren ${person.birth}`;
  return {
    id: person.id, familyId: family.document.id, name: person.name, role: person.title || relation,
    detail: life, description: [life + '.', person.title && relation && relation + '.', person.notes].filter(Boolean).join(' '),
    image: '../Stammbäume/' + person.portrait
  };
}

function seats(family, icon, content) {
  const { seat, secondarySeats: [other] } = family.document.houseProfile;
  const cityEstate = seat === 'Gwynthor' && other;
  const link = (map, pin) => `../Karten/karte.html?map=${map}&pin=${pin}`;
  const home = {
    icon, title: cityEstate ? 'Stadtanwesen in Gwynthor' : seat + ' auf der Karte',
    text: content.location, link: link(cityEstate ? cityMap : countyMap, family.extensions.seatPinId)
  };
  if (!other) return [home];
  const secondary = content.secondaryLocation || {
    title: other, text: 'Der alte Stammsitz der Familie.', pin: villages[other]
  };
  if (!secondary.pin) throw new Error('Fehlender Kartenpunkt für ' + other);
  return [home, {
    icon, title: secondary.title, text: secondary.text,
    link: link(other === 'Gwynthor' ? cityMap : countyMap, secondary.pin)
  }];
}

export function createGafyrHouseContent(family, content) {
  const { id, title: name, motto, emblem } = family.document;
  const members = family.persons.filter(person => person.portrait);
  const head = members.find(person => person.lineageRole === 'head');
  const knight = members.find(person => person.id === content.warrior.id);
  const crest = '../Stammbäume/' + emblem;
  const slug = id.slice('haus-'.length);
  const scene = houses + '/Ritterliche/' + name.slice(5) + '/' + slug + '-ritter-v1.png';
  const { seat } = family.document.houseProfile;
  const relatedRecords = seats(family, crest, content);
  const links = relatedRecords.map(({ title, link }) => ({ label: title, href: link }));
  const rank = 'Einfache Ritterfamilie';
  return {
    id, name, type: 'Ritterhaus', page: 'kleinehaeuser.html', aliases: [family.extensions.sourceDocumentId],
    county: 'Celtigerns Wacht', liege: 'Haus Gafyr', parentHouseId: 'haus-gafyr',
    territoryId: 'herrschaft-gafyr', territoryName: 'Herrschaft der Gafyr',
    territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Herrschaft der Gafyr/Herrschaft der Gafyr.html',
    registerPage: true, prepared: false, showMotto: true, omitMilitaryProfile: true, familyTreeCompact: true,
    contentVersion: `20261220-gafyr-v${family.extensions.sourceRevision}`, biographySourceRevision: 1,
    hierarchy: [...hierarchy, ['Ort', seat, seat.toLowerCase()], ['Haus', name, id]].map(([type, name, slug]) => ({ type, name, slug })),
    profile: {
      rank, highestTitle: rank, houseType: 'Ritterhaus', motto, quoteAuthor: '',
      affiliation: 'Ritterschaft der Gafyr', liege: 'Haus Gafyr', patron: '—', knightingPatron: '—',
      seat, founding: 'Ritterdienst seit etwa ' + family.timeJumps[0].fromYear,
      people: 'Cenyri', religion: 'Alerische Kirche', patronDeities: '', allies: 'Haus Gafyr', enemies: '—',
      ...content.profile
    },
    biographyIntroTitle: content.subtitle, biographyHistoryTitle: content.historyTitle,
    biographySummary: content.biographySummary,
    sectionTitles: {
      traditions: content.traditionsTitle, holdings: content.holdingsTitle,
      court: '8. Hausführung und Familienzweige', historicalFigures: '11. Angehörige des Hauses'
    },
    sections: content.sections, trivia: content.trivia,
    images: {
      crest, scene, sceneAlt: knight.name + ' in der Hausrüstung', sceneHref: '#krieger',
      banner: '../Familien Häuser und Clans/Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Gafyr/assets/herrschaftsbanner.png'
    },
    warriorGallery: {
      title: 'Hausrüstung · ' + name,
      entries: [{ name: knight.name, image: scene, description: content.warrior.description, links }]
    },
    founder: null, headsTitle: 'Oberhaupt', headsNote: content.headsNote, heads: [personCard(head, family)],
    currentHead: head.name, heirs: members.filter(person => person.id === content.heirId).map(person => personCard(person, family)),
    offices: [], cadets: [],
    allies: [{ name: 'Haus Gafyr', detail: 'Lehnsherr', image: houses + '/haus-gafyr.png', imageFormat: 'square' }],
    figuresTitle: name, figuresMobileLayout: 'stacked',
    figures: members.map(person => personCard(person, family)), relatedRecords
  };
}
