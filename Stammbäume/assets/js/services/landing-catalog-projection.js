import { createFamilyGraph } from '../domain/family-graph.js';
import { collectBiographyPreviews, pickBiographySample } from './dashboard-bio-preview.js';
import { collectGlobalFacts, collectHouseFacts, pickFactSample } from './dashboard-facts.js';
import { buildLocalTriviaBlurb, buildShortHouseProfile, pickTriviaSample } from './landing-trivia.js';

function generationCountFor(record) {
  if (!record.family) return 0;
  try {
    return createFamilyGraph(record.family).getGenerationCount();
  } catch {
    return 0;
  }
}

function buildHousePreview(record) {
  const generationCount = generationCountFor(record);
  return {
    id: record.id,
    title: record.title,
    emblem: record.emblem || record.family?.document.emblem || record.family?.houses[0]?.emblem || '',
    personCount: Number(record.personCount ?? record.family?.persons.length ?? 0),
    generationCount,
    profileSummary: buildShortHouseProfile(record.houseProfile || record.family?.document.houseProfile),
    blurb: buildLocalTriviaBlurb(record, { generationCount })
  };
}

export function buildLandingCatalog(records) {
  return {
    houses: records.filter(record => Number(record.personCount ?? record.family?.persons.length ?? 0) > 0)
      .map(buildHousePreview),
    facts: records.flatMap(collectHouseFacts).concat(collectGlobalFacts(records)),
    biographies: collectBiographyPreviews(records).map(({ quote, quoteBy, ...preview }) => preview)
  };
}

export function sampleLocalLandingRecords(records) {
  return {
    houses: pickTriviaSample(records, { count: 4 }).map(buildHousePreview),
    facts: pickFactSample(records, { count: 6 }),
    biographies: pickBiographySample(records, { count: 3 })
  };
}
