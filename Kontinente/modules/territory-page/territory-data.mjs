// The territorial parent can differ from the personal liege of a family.
function domainRuler(territory, context) {
  const { id, name, type, parentId, house, familyId, crest, seat, coRulers } = territory;
  const parent = context.territoriesById.get(parentId);
  return { id, name, type, parentId, house, familyId, crest, seat, coRulers,
    parentHouse: parent?.house, parentType: parent?.type, parentSeat: parent?.seat,
    houseHref: familyId ? context.houseHref?.(territory) : '' };
}

// Regions own their selection, texts, heraldry and councils; this module owns
// their common data shape for the shared territory UI.
export function createTerritoryData(source, context, data = globalThis.ALERIA_HERRSCHAFT_DATA) {
  const { map: defaultMap, placesById, territoriesById, countyPath, sharedCouncilGroups = new Map() } = context;
  const map = source.map || defaultMap;
  const heraldry = territoriesById.get(source.id);
  if (!heraldry) throw new Error(`Unbekannte Herrschaft: ${source.id}`);
  const familySections = source.families.map(section => data.familySection(
    section.title, section.houses.map(house => data.family(house.name, house)), section,
  ));
  const councilGroups = source.councilGroups.map(group => {
    if (!group.shared) return data.personGroup(group.title, group.members);
    if (!sharedCouncilGroups.has(group.shared)) throw new Error(`Unbekannter gemeinsamer Rat: ${group.shared}`);
    return sharedCouncilGroups.get(group.shared);
  });
  const domains = source.domains.map(domain => {
    const territory = territoriesById.get(domain.territoryId);
    if (!territory) throw new Error(`Unbekanntes Gebiet: ${domain.territoryId}`);
    return {
      ...domain, ruler: domainRuler(territory, context),
      crestSrc: territory.banner, crestAlt: territory.bannerAlt || `Banner ${domain.title}`,
      href: domain.href || (domain.page ? countyPath + domain.page : ''),
      sections: domain.sections.map(section => ({
        title: section.title,
        places: section.placeIds.map(id => {
          if (!placesById.has(id)) throw new Error(`Unbekannter Ort: ${id}`);
          return placesById.get(id);
        }),
      })),
    };
  });
  return {
    meta: { id: source.id, title: `${source.title} - Aleria`, type: source.type, status: 'Entwurf', template: 'herrschaft' },
    name: source.title, hierarchy: source.hierarchy,
    canonicalPath: source.hierarchy.map(entry => entry.name).join(' > '),
    view: {
      familyTreePage: data.familyTreePage, familySections, councilGroups,
      vassalGroups: source.vassalGroups, administration: data.administration(),
      geography: { map, domains, ruler: domainRuler(heraldry, context), ...(source.territoryLinks?.length ? {
        links: source.territoryLinks.map(id => {
          const territory = territoriesById.get(id);
          if (!territory) throw new Error(`Unbekannte untergeordnete Herrschaft: ${id}`);
          return { id, title: territory.name, href: territory.href,
            imageSrc: territory.banner || territory.crest,
            imageAlt: territory.banner ? territory.bannerAlt || `Banner ${territory.name}` : `Wappen ${territory.house}`,
            bannerSrc: territory.banner || '',
            crestSrc: territory.crest || '',
            crestAlt: territory.crest ? `Wappen ${territory.house}` : '',
            familyId: territory.familyId || '',
            houseHref: territory.familyId ? context.houseHref?.(territory) || '' : '',
            house: territory.house, seat: territory.seat };
        }),
      } : {}) },
      article: {
        id: source.id, title: source.title, shortTitle: source.shortTitle,
        crestSrc: source.crestSrc || heraldry.banner, crestAlt: source.crestAlt || heraldry.bannerAlt || `Banner ${heraldry.name}`,
        kicker: source.kicker, parentHref: source.parentHref, parentLabel: source.parentLabel,
        councilNote: source.councilNote, map, infobox: source.infobox,
        copy: source.copy, historySections: source.historySections, cultureSections: source.cultureSections, floraSections: source.floraSections,
      },
    },
  };
}
