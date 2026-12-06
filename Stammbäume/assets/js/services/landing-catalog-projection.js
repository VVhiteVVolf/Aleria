import { collectBiographyPreviews, pickBiographySample } from './dashboard-bio-preview.js';
import { collectHouseFacts } from './dashboard-facts.js';
import { selectRecentFamilies } from './landing-recent-families.js';
import { buildLocalTriviaBlurb, buildShortHouseProfile, pickTriviaSample } from './landing-trivia.js';

function buildHouseIdentity(record) {
  return {
    id: record.id,
    title: record.title,
    emblem: record.emblem || record.family?.document.emblem || record.family?.houses[0]?.emblem || ''
  };
}

function buildHousePreview(record) {
  return {
    ...buildHouseIdentity(record),
    blurb: buildLocalTriviaBlurb(record, collectHouseFacts(record)[0]?.text)
  };
}

function buildRecentFamilyPreviews(records, options) {
  return selectRecentFamilies(records, options).map(({ record, date, kind }) => {
    const profile = record.houseProfile || record.family?.document.houseProfile;
    const locality = profile?.seat || profile?.barony || profile?.county;
    const place = [...new Set([locality, profile?.kingdom])].filter(Boolean).join(' · ');
    return {
      ...buildHouseIdentity(record), date, kind,
      place: place || buildShortHouseProfile(profile),
      blurb: collectHouseFacts(record)[0]?.text || ''
    };
  });
}

export function buildLandingCatalog(records) {
  return {
    houses: records.filter(record => Number(record.personCount ?? record.family?.persons.length ?? 0) > 0)
      .map(buildHousePreview),
    recentFamilies: buildRecentFamilyPreviews(records),
    facts: records.flatMap(collectHouseFacts),
    biographies: collectBiographyPreviews(records).map(({ quote, quoteBy, ...preview }) => preview)
  };
}

export function sampleLocalLandingRecords(records, options) {
  return {
    houses: pickTriviaSample(records, { count: 4 }).map(buildHousePreview),
    recentFamilies: buildRecentFamilyPreviews(records, options),
    facts: records.flatMap(collectHouseFacts),
    biographies: pickBiographySample(records, { count: 3 })
  };
}
