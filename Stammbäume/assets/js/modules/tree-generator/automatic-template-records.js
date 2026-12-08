import { DEFAULT_LIFESPAN_YEARS } from '../../config/chronology.js';
import {
  AGING_KINDS,
  PLACEHOLDER_UNKNOWN,
  suggestDeathYear,
  suggestName
} from '../../domain/tree-generator-suggestions.js';
import { randomChance, randomInteger, randomItem, templateSeedToken } from './template-random.js';

export const AUTOMATIC_TEMPLATE_GENERATION_LIMITS = Object.freeze({
  minimumGenerations: 1,
  maximumGenerations: 10,
  maximumPersons: 240
});

const NORMAL_AGING_KINDS = Object.freeze(['priester', 'magier', 'druide']);

export function text(value) {
  return String(value ?? '').trim();
}

export function numericYear(value) {
  const normalized = text(value);
  return /^\d{1,4}$/.test(normalized) ? Number(normalized) : null;
}

export function boundedInteger(value, fallback, minimum, maximum) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(minimum, Math.min(maximum, Math.round(parsed)));
}

export function assertFreshFounderFamily(family) {
  const founderPartnership = family.partnerships.find(item => item.id === family.lineage.founderPartnershipId);
  if (!founderPartnership || founderPartnership.participantIds.length < 2) {
    throw new Error('Die automatische Vorlage benötigt zuerst ein vollständiges Gründerpaar.');
  }
  const founderIds = new Set(founderPartnership.participantIds.slice(0, 2));
  const containsOnlyFounders = family.persons.length === founderIds.size
    && family.persons.every(person => founderIds.has(person.id));
  if (
    !containsOnlyFounders
    || family.partnerships.length !== 1
    || family.parentages.length
    || family.cadetBranches.length
    || family.timeJumps.length
    || family.lineage.timeGap.enabled
  ) {
    throw new Error('Automatische Vorlagen sind nur für eine neue, noch unverzweigte Gründerfamilie verfügbar.');
  }
  return founderPartnership;
}

export function assertKnownYearsNotInFuture(family, currentYear) {
  const datedValues = [
    ...family.persons.flatMap(person => [person.birth, person.death]),
    ...family.partnerships.flatMap(partnership => [partnership.start, partnership.end])
  ];
  const futureYear = datedValues.map(numericYear).find(year => year !== null && year > currentYear);
  if (futureYear !== undefined) {
    throw new Error(`Das Jahr ${futureYear} liegt nach dem aktuellen Aleria-Jahr ${currentYear}.`);
  }
}

export function createIdFactory(family, seed) {
  const usedIds = new Set([
    ...family.persons.map(item => item.id),
    ...family.partnerships.map(item => item.id),
    ...family.parentages.map(item => item.id),
    ...family.timeJumps.map(item => item.id),
    ...family.houses.map(item => item.id),
    ...family.cadetBranches.map(item => item.id)
  ]);
  const counters = new Map();
  const token = templateSeedToken(seed);
  return function nextId(kind, generationIndex = 0) {
    const counterKey = `${kind}:${generationIndex}`;
    let counter = (counters.get(counterKey) || 0) + 1;
    let id = `template-${kind}-${token}-g${generationIndex}-${counter}`;
    while (usedIds.has(id)) {
      counter += 1;
      id = `template-${kind}-${token}-g${generationIndex}-${counter}`;
    }
    counters.set(counterKey, counter);
    usedIds.add(id);
    return id;
  };
}

function automaticName({ sex, generationIndex, usedNamesByGeneration, params, randomFn }) {
  if (!params.autoGenerateNames && params.usePlaceholders) return PLACEHOLDER_UNKNOWN;
  if (!usedNamesByGeneration.has(generationIndex)) usedNamesByGeneration.set(generationIndex, []);
  const usedNames = usedNamesByGeneration.get(generationIndex);
  let name = suggestName(sex, usedNames, randomFn);
  if (name === PLACEHOLDER_UNKNOWN && !params.usePlaceholders) {
    name = suggestName(sex, [], randomFn);
  }
  if (name !== PLACEHOLDER_UNKNOWN) usedNames.push(name);
  return name;
}

export function lifeForBirth(birthYear, params, agingKind, currentYear, randomFn) {
  if (!params.autoCalculateDeath) return { death: '', status: 'alive' };
  const suggested = numericYear(suggestDeathYear({
    birthYear,
    params: { lifespan: Number(params.lifespan) || DEFAULT_LIFESPAN_YEARS },
    agingKind,
    randomFn
  }));
  if (suggested === null || suggested > currentYear) return { death: '', status: 'alive' };
  return { death: String(Math.max(Number(birthYear) + 1, suggested)), status: 'dead' };
}

export function ensureAliveThrough(person, year, currentYear, randomFn, options = {}) {
  const deathYear = numericYear(person.death);
  if (deathYear === null || deathYear >= year) return;
  if (options.explicitDeathYears?.has(person.id)) {
    throw new Error(
      `Das eingetragene Sterbejahr ${deathYear} von „${person.name}“ liegt vor ${options.eventDescription || `dem erforderlichen Lebensereignis im Jahr ${year}`}.`
    );
  }
  const laterDeath = year + randomInteger(randomFn, 1, 24);
  if (laterDeath > currentYear) {
    person.death = '';
    person.status = 'alive';
  } else {
    person.death = String(laterDeath);
    person.status = 'dead';
  }
}

export function generatedPerson({
  id,
  family,
  generationIndex,
  birthYear,
  sex,
  familyRole,
  name,
  lineageRole = 'branch',
  params,
  template,
  currentYear,
  randomFn,
  usedNamesByGeneration
}) {
  const agingKind = params.allowSpecialAging && randomChance(randomFn, template.specialAgingChance)
    ? randomItem(randomFn, NORMAL_AGING_KINDS)
    : 'normal';
  const life = lifeForBirth(birthYear, params, agingKind, currentYear, randomFn);
  return {
    id,
    name: name ?? automaticName({ sex, generationIndex, usedNamesByGeneration, params, randomFn }),
    title: '',
    sex,
    status: life.status,
    birth: String(birthYear),
    death: life.death,
    portrait: '',
    portraitPlaceholder: 'auto',
    houseId: family.lineage.houseId || '',
    familyRole,
    lineageRole,
    tags: agingKind === 'normal' ? [] : [AGING_KINDS[agingKind].label.split(' (')[0]],
    notes: '',
    extensions: {}
  };
}

export function assertPersonBudget(family) {
  if (family.persons.length > AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumPersons) {
    throw new Error(`Die Vorlage würde mehr als ${AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumPersons} Personen erzeugen. Bitte weniger Generationen oder eine kleinere Vorlage wählen.`);
  }
}

export function assertGeneratedDates(family, currentYear) {
  const values = [
    ...family.persons.flatMap(person => [person.birth, person.death]),
    ...family.partnerships.flatMap(partnership => [partnership.start, partnership.end]),
    ...family.timeJumps.flatMap(timeJump => [timeJump.fromYear, timeJump.toYear])
  ];
  const futureYear = values.map(numericYear).find(year => year !== null && year > currentYear);
  if (futureYear !== undefined) {
    throw new Error(`Die automatische Vorlage hat fälschlich das zukünftige Jahr ${futureYear} erzeugt.`);
  }
}
