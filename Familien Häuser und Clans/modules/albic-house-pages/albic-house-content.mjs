import { AISLEARNEACH_HOUSE_FAMILIES } from '../../../Stammbäume/assets/js/data/aislearneach-house-families.js';
import { BLAITHNEACH_HOUSE_FAMILIES } from '../../../Stammbäume/assets/js/data/blaithneach-house-families.js';
import { CEITHEACH_HOUSE_FAMILIES } from '../../../Stammbäume/assets/js/data/ceitheach-house-families.js';
import { DUNFAL_HOUSE_FAMILIES } from '../../../Stammbäume/assets/js/data/dunfal-house-families.js';
import { withReviewedAlbicPlacement } from '../../../Stammbäume/assets/js/modules/albic-territories/family-placements.js';
import { withDunfalPortraitUpgrade } from '../../../Stammbäume/assets/js/data/dunfal-portrait-upgrade.js';
import { createPreparedHouseContent } from '../house-content/prepared-house-content.mjs';
import { applyReviewedHouseContent } from '../house-content/reviewed-house-content.mjs';
import { preparedHouseSlug } from '../house-content/prepared-house-facts.mjs';
import { applyAlbicHousePeople } from './albic-house-people.mjs';
import { getAlbicHouseTerritory } from './albic-house-territories.mjs';

const families = new Map([
  ...AISLEARNEACH_HOUSE_FAMILIES, ...BLAITHNEACH_HOUSE_FAMILIES,
  ...CEITHEACH_HOUSE_FAMILIES, ...DUNFAL_HOUSE_FAMILIES,
].map(family => [family.document.id, withReviewedAlbicPlacement(withDunfalPortraitUpgrade(family))]));

// The October biographies and later counterpart corrections already use up to
// revision 8. The biography-only upgrade keeps their entity boundaries intact.
const biographyEdition = 9;

const chapterTopics = [
  [/übersicht|stellung|familie und ort/i, 'overview'],
  [/geschichte|herkunft|ursprung|gründung|überlieferung/i, 'history'],
  [/tradition|bräuche|hausleben|beruf|\bfest\b|feldgang|heirat|eiarach|trivia/i, 'traditions'],
  [/tiarnatum|ritter|kampf|rüstung/i, 'knighthood'],
  [/besitz|wirtschaft|lebensgrundlage|pferdezucht|handel|stammsitz|sitz/i, 'holdings'],
  [/kultur|religion|glaube/i, 'cultureReligion'],
  [/konflikt|allianz|bündnis|verbindung|bindung/i, 'conflictsAlliances'],
  [/werte|motto/i, 'values'],
  [/erbfolge|nachfolge|erbe/i, 'succession'],
  [/führung|hof/i, 'court'],
];

function houseChapters(sections) {
  const chapters = {};
  for (const { title, paragraphs } of sections) {
    const key = chapterTopics.find(([topic]) => topic.test(title))?.[1] || 'history';
    const prose = paragraphs.filter(paragraph => paragraph.trim()).join('\n\n');
    if (prose) chapters[key] = [chapters[key], prose].filter(Boolean).join('\n\n');
  }
  return chapters;
}

const introductoryParagraph = prose => prose?.split('\n\n')[0] || '';

function describeHistoricalPlacement(content, profile) {
  const district = profile.county ? ` der Oberherrschaft ${profile.county}` : '';
  const seat = profile.seat ? ` Als Sitz ist ${profile.seat} belegt.` : '';
  const bond = content.liege ? ` Die belegte Lehensbindung galt ${content.liege}.` : '';
  return `${content.name} ist im historischen Register${district} verzeichnet.${seat}${bond}`;
}

export function createAlbicHouseContent(familyId, editorial) {
  const family = families.get(familyId);
  if (!family) throw new Error(`Albische Familienakte fehlt: ${familyId}`);
  const { document, extensions } = family;
  const profile = document.houseProfile;
  const seed = extensions.houseBiographyModule;
  const territory = getAlbicHouseTerritory(familyId, profile);
  const sept = familyId.startsWith('sept-');
  const record = { id: familyId, title: document.title, type: sept ? 'commoner' : 'clan', family };
  const reference = editorial.image || extensions.warriorReference;
  const image = reference ? `../Stammbäume/${reference}` : '';
  const content = createPreparedHouseContent({ record, territory, image, contentVersion: 'albic-house-pages-20261207' });
  const chapters = houseChapters(editorial.sections);
  const historical = profile.kingdom === 'Ceitheach' || content.extinct || territory.expelled;
  const canonicalOverview = historical ? describeHistoricalPlacement(content, profile)
    : content.sections.overview.replace('in der Grafschaft ', 'in der Oberherrschaft ');
  chapters.overview = [canonicalOverview, chapters.overview].filter(Boolean).join('\n\n');

  applyReviewedHouseContent(content, {
    record, sections: chapters, prepared: editorial.prepared === true,
    biographySummary: {
      overview: editorial.summary || seed?.house?.biographyText || introductoryParagraph(chapters.overview),
      history: introductoryParagraph(chapters.history) || seed?.house?.historyText || '',
      customs: introductoryParagraph(chapters.traditions),
      holdings: introductoryParagraph(chapters.holdings),
      culture: introductoryParagraph(chapters.cultureReligion),
      character: introductoryParagraph(chapters.values),
      relations: introductoryParagraph(chapters.conflictsAlliances),
    },
  });

  const territoryHierarchy = territory.hierarchy.filter(entry => entry.type !== 'Sammlung');
  const seat = profile.seat;
  const district = profile.barony;
  const hasLordship = territoryHierarchy.some(entry => entry.type === 'Herrschaft' || entry.name === district);
  content.hierarchy = [
    content.hierarchy[0], ...territoryHierarchy,
    ...(district && !hasLordship && !/^(?:Ausgestorbene|Erloschene) /i.test(district)
      ? [{ type: 'Herrschaft', name: district, slug: preparedHouseSlug(district) }] : []),
    ...(seat && !territoryHierarchy.some(entry => entry.name === seat)
      ? [{ type: 'Sitz', name: seat, slug: preparedHouseSlug(seat) }] : []),
    { type: sept ? 'Sept' : 'Clan', name: document.title, slug: familyId },
  ];
  content.type = sept ? 'Bürgerliches Haus' : 'Clan';
  content.biographySourceRevision = Math.max(content.biographySourceRevision, biographyEdition);
  content.countyLabel = 'Oberherrschaft';
  content.profile.houseType = content.extinct ? 'Erloschene Familie' : sept ? 'Bürgerliches Sept' : 'Clan';
  content.biographyIntroTitle = sept ? 'Über das Sept' : 'Über den Clan';
  content.familyTreeCompact = true;
  content.headsTitle = sept ? 'Septoberhaupt' : 'Oberhaupt';
  if (editorial.motto) {
    content.profile.motto = editorial.motto;
    content.showMotto = true;
  }
  if (editorial.imageAlt) content.images.sceneAlt = editorial.imageAlt;
  content.cadets = [...new Map(family.cadetBranches.filter(branch => branch.linkType === 'cadet-house'
    && families.has(branch.targetFamilyId) && branch.emblem).map(branch => [branch.targetFamilyId, {
    id: branch.targetFamilyId, name: branch.name, image: `../Stammbäume/${branch.emblem}`,
  }])).values()];
  if (territory.expelled) {
    content.sections.succession = chapters.succession || 'Die Familie ist ausgestoßen. Die überlieferten Angehörigen sind in der Familienakte erfasst.';
  }
  applyAlbicHousePeople(content, family, editorial, chapters, territory.expelled);
  return content;
}
