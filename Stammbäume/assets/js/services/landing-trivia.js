import { formatHouseProfile, isHouseProfileEmpty } from '../domain/house-profile.js';

export function sampleLandingEntries(entries, count = entries.length, randomFn = Math.random) {
  const pool = [...entries];
  const sample = [];
  while (pool.length && sample.length < count) {
    const index = Math.floor(randomFn() * pool.length);
    sample.push(pool.splice(Math.max(0, Math.min(index, pool.length - 1)), 1)[0]);
  }
  return sample;
}

export function pickTriviaSample(records, { count = 4, randomFn = Math.random } = {}) {
  const candidates = (Array.isArray(records) ? records : [])
    .filter(record => Number(record.personCount ?? record.family?.persons.length ?? 0) > 0);
  return sampleLandingEntries(candidates, count, randomFn);
}

export function buildShortHouseProfile(houseProfile) {
  if (!houseProfile || isHouseProfileEmpty(houseProfile)) return '';
  return formatHouseProfile(houseProfile, ' · ');
}

export function buildLocalTriviaBlurb(record, factText = '') {
  return factText || buildShortHouseProfile(record?.houseProfile || record?.family?.document.houseProfile);
}
