const almanachEntry = id => `../AleriaAlmanach/AleriaAlmanach.html?entry=${encodeURIComponent(id)}`;
const treeImage = path => path ? `../Stammbäume/${path}` : '';

export function createHandwerksfamilienHouseContent(family, {
  overview, history, holdings, work, values, relations, lines, members, workshops, illustration
}) {
  const { id, title: name, emblem, houseProfile } = family.document;
  const { county, barony, seat, liegeHouseId, liegeHouseName, regionEmblems } = houseProfile;
  const figures = members.map(({ personId, role }) => {
    const person = family.persons.find(candidate => candidate.id === personId);
    if (!person) throw new Error(`Unbekannte Person ${personId} in ${id}.`);
    return {
      id: person.id, familyId: id, name: person.name, role, image: treeImage(person.portrait),
      silhouette: person.sex, description: [person.birth && `Geboren ${person.birth}`, person.death && `Gestorben ${person.death}`].filter(Boolean).join(' · ')
    };
  });
  return {
    id, name, type: 'Bürgerliches Haus', page: 'kleinehaeuser.html', county,
    liege: liegeHouseName, parentHouseId: liegeHouseId,
    territoryId: 'grafschaft-celtigerns-wacht', territoryName: county,
    territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
    registerPage: true, prepared: false, showMotto: false, omitMilitaryProfile: true,
    contentVersion: '20261208-handwerksfamilien-v1', biographySourceRevision: 1,
    biographyIntroTitle: 'Familie und Handwerk', biographyHistoryTitle: 'Die überlieferten Familienlinien',
    biographySummary: { overview, history, character: values, customs: work, holdings, relations },
    hierarchy: [
      ['Sammlung', 'Familien Häuser und Clans', 'familien-hauser-und-clans'],
      ['Kontinent', 'Estryll', 'estryll'], ['Königreich', 'Cenyr', 'cenyr'],
      ['Grafschaft', county, 'celtigerns-wacht'], ['Baronie', barony, 'llamreis-ankunft'],
      ['Ort', seat, 'gwynthor'], ['Familie', name, id]
    ].map(([type, name, slug]) => ({ type, name, slug })),
    profile: { highestTitle: 'Bürgerlich', rank: 'Bürgerlich', houseType: 'Bürgerliches Haus', seat, liege: liegeHouseName },
    sectionTitles: { succession: '7. Familienlinien', court: '8. Werkstatt und Arbeit', historicalFigures: '11. Belegte Angehörige' },
    sections: {
      overview, history, holdings, values, succession: lines, court: work, conflictsAlliances: relations,
      familyTree: 'Der Stammbaum zeigt die namentlich überlieferten Familienangehörigen und die frühere Überlieferungslücke.'
    },
    images: {
      crest: treeImage(emblem), banner: treeImage(regionEmblems.county),
      scene: `../AleriaAlmanach/assets/gwynthor-handwerksfamilien/${illustration.path}`,
      sceneHref: almanachEntry(illustration.entry), sceneAlt: illustration.alt
    },
    figuresTitle: 'Angehörige und ihre Aufgaben', figuresMobileLayout: 'stacked',
    figures, heads: [], heirs: [], offices: [], allies: [], cadets: [],
    relatedRecords: workshops.map(({ id, title, text }) => ({ title, text, icon: treeImage(emblem), link: almanachEntry(id) })),
    trivia: []
  };
}
