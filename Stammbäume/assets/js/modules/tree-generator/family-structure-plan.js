import { ALERIA_CURRENT_YEAR, PLAUSIBLE_PARENT_AGE_AT_BIRTH } from '../../config/chronology.js';
import { normalizeGenerationParams } from './generation-policy.js';
import {
  AUTOMATIC_TEMPLATE_GENERATION_LIMITS,
  boundedInteger,
  numericYear,
  text
} from './automatic-template-records.js';
import { createTemplateRandom, randomInteger } from './template-random.js';

const EARLIEST_RANDOM_YEAR = 1600;
const LATEST_RANDOM_YEAR = 1650;
const DEFAULT_MARRIAGE_AGE = 26;
const UNKNOWN_YEAR = '????';
const DEFAULT_RATES = Object.freeze({ bastards: 1, warVictims: 12, affairs: 1, wards: 5 });

export function normalizeStructureOptions(values = {}) {
  const rawTimeJump = values.timeJump || {};
  const jumpMode = ['exact', 'unknown'].includes(rawTimeJump.mode) ? rawTimeJump.mode : 'random';
  const minimumMarriageAge = boundedInteger(
    values.minimumMarriageAge,
    DEFAULT_MARRIAGE_AGE,
    PLAUSIBLE_PARENT_AGE_AT_BIRTH.min,
    PLAUSIBLE_PARENT_AGE_AT_BIRTH.max
  );
  const params = normalizeGenerationParams({
    allowSpecialAging: false,
    autoCalculateDeath: true,
    ...values.params
  });
  return Object.freeze({
    mode: 'structure',
    templateId: 'structure',
    generationCount: text(values.generationCount)
      ? boundedInteger(values.generationCount, 2, 2, AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumGenerations)
      : null,
    leadingBranches: boundedInteger(values.leadingBranches, 2, 1, 8),
    siblingSpacing: boundedInteger(values.siblingSpacing, 2, 1, 6),
    minimumMarriageAge,
    allowBastards: values.allowBastards === true,
    allowWarVictims: values.allowWarVictims === true,
    allowAffairs: values.allowAffairs === true,
    allowSingles: values.allowSingles === true,
    allowWards: values.allowWards === true,
    singleLimit: boundedInteger(values.singleLimit, 3, 0, 12),
    rates: Object.freeze(Object.fromEntries(Object.entries(DEFAULT_RATES).map(([key, fallback]) => [
      key, boundedInteger(values.rates?.[key], fallback, 0, 100)
    ]))),
    seed: text(values.seed) || 'aleria-strukturstammbaum',
    params: Object.freeze({
      ...params,
      maxChildren: boundedInteger(values.params?.maxChildren, 4, 1, 30),
      childbearingAge: Math.max(minimumMarriageAge, Math.min(PLAUSIBLE_PARENT_AGE_AT_BIRTH.max, params.childbearingAge))
    }),
    timeJump: Object.freeze({
      mode: jumpMode,
      enabled: true,
      fromYear: text(rawTimeJump.fromYear),
      toYear: text(rawTimeJump.toYear),
      label: text(rawTimeJump.label) || 'Nicht einzeln überlieferte Generationen'
    })
  });
}

function founderChronology(family, currentYear) {
  const partnership = family?.partnerships?.find(item => item.id === family.lineage?.founderPartnershipId);
  if (!partnership) return { year: 0, validationMessage: '' };
  const marriage = numericYear(partnership.start);
  const founders = (family.persons || []).filter(person => partnership.participantIds.includes(person.id));
  let year = marriage ?? 0;
  for (const person of founders) {
    const birth = numericYear(person.birth);
    const death = numericYear(person.death);
    if ([birth, death, marriage].some(date => date !== null && (date < 1 || date > currentYear))) {
      return { year, validationMessage: `Die bekannten Gründungsdaten müssen zwischen Jahr 1 und ${currentYear} liegen.` };
    }
    if (birth !== null && death !== null && death < birth) {
      return { year, validationMessage: `Das Sterbejahr von „${person.name}“ liegt vor dem Geburtsjahr.` };
    }
    if (marriage !== null && ((birth !== null && birth > marriage) || (death !== null && death < marriage))) {
      return { year, validationMessage: `Das Jahr der Gründerehe liegt außerhalb der Lebensdaten von „${person.name}“.` };
    }
    if (marriage === null && birth !== null) year = Math.max(year, birth + DEFAULT_MARRIAGE_AGE);
  }
  return { year, validationMessage: '' };
}

function resolveTimeJump(family, options, currentYear) {
  const { mode, fromYear, toYear, label } = options.timeJump;
  const randomFn = createTemplateRandom(`${options.seed}:zeitsprung`);
  const founder = founderChronology(family, currentYear);
  const founderYear = founder.year;
  const earliestRandomYear = Math.max(EARLIEST_RANDOM_YEAR, founderYear + 1);
  const rolledYear = randomInteger(randomFn, Math.min(LATEST_RANDOM_YEAR, earliestRandomYear), LATEST_RANDOM_YEAR);
  const explicitEnd = numericYear(toYear);
  const explicitStart = numericYear(fromYear);
  const firstKnownYear = (mode === 'unknown' ? null : explicitEnd)
    ?? (mode === 'unknown' ? Math.max(rolledYear, founderYear + 1) : rolledYear);
  const start = explicitStart ?? (founderYear || null);
  let validationMessage = '';
  if (mode === 'exact' && (explicitEnd === null || explicitEnd < 1)) {
    validationMessage = 'Bitte das Jahr eintragen, in dem die überlieferte Linie wieder einsetzt.';
  } else if (mode === 'random' && earliestRandomYear > LATEST_RANDOM_YEAR) {
    validationMessage = 'Nach den Gründerdaten bleibt zwischen 1600 und 1650 kein mögliches Zufallsjahr.';
  } else if (mode === 'random' && explicitEnd !== null && (explicitEnd < EARLIEST_RANDOM_YEAR || explicitEnd > LATEST_RANDOM_YEAR)) {
    validationMessage = 'Das Zufallsjahr muss zwischen 1600 und 1650 liegen. Für andere Jahre die genaue Eingabe wählen.';
  } else if (firstKnownYear > currentYear) {
    validationMessage = `Die überlieferte Linie muss spätestens im Jahr ${currentYear} einsetzen.`;
  } else if (mode !== 'unknown' && start !== null && (start < 1 || start < founderYear || start >= firstKnownYear)) {
    validationMessage = 'Der Zeitsprung muss frühestens in der Gründergeneration beginnen und vor der ersten belegten Generation enden.';
  }
  return {
    firstKnownYear,
    validationMessage: founder.validationMessage || validationMessage,
    dates: Object.freeze({
      fromYear: mode === 'unknown' || start === null ? UNKNOWN_YEAR : String(start),
      toYear: mode === 'unknown' ? UNKNOWN_YEAR : String(firstKnownYear),
      years: mode === 'unknown' || start === null ? 0 : firstKnownYear - start,
      label
    })
  };
}

export function getStructureGenerationPlan(baseFamily, rawOptions = {}, requestedYear = ALERIA_CURRENT_YEAR) {
  const options = normalizeStructureOptions(rawOptions);
  const currentYear = boundedInteger(requestedYear, ALERIA_CURRENT_YEAR, 1, ALERIA_CURRENT_YEAR);
  const { firstKnownYear, dates, validationMessage: timeJumpError } = resolveTimeJump(baseFamily, options, currentYear);
  const minimumChildren = Math.max(1, options.params.minChildren);
  const openingMinimum = Math.max(minimumChildren, options.leadingBranches);
  const openingSpan = (openingMinimum - 1) * options.siblingSpacing;
  const branchSpan = ((options.leadingBranches - 1) + (minimumChildren - 1)) * options.siblingSpacing;
  const chronologicalMaximum = 2 + Math.max(0, Math.floor(
    (currentYear - firstKnownYear - branchSpan) / options.params.childbearingAge
  ));
  const capacityMaximum = 2 + Math.max(0, Math.floor(
    (AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumPersons - 2 - 2 * openingMinimum)
    / (2 * options.leadingBranches * minimumChildren)
  ));
  const maximumGenerations = Math.min(
    AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumGenerations,
    chronologicalMaximum,
    capacityMaximum,
    options.params.childbearingAge + (minimumChildren - 1) * options.siblingSpacing > PLAUSIBLE_PARENT_AGE_AT_BIRTH.max
      ? 2 : AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumGenerations
  );
  const validationMessage = timeJumpError
    || (minimumChildren > options.params.maxChildren
      ? 'Die Mindestzahl der Geschwister darf die Höchstzahl nicht überschreiten.'
      : '')
    || (options.leadingBranches > options.params.maxChildren
      ? 'Die Höchstzahl der Geschwister muss die gewählten führenden Zweige aufnehmen können.'
      : '')
    || (firstKnownYear + openingSpan > currentYear
      ? `Für die erste Geschwistergruppe bleibt bis ${currentYear} zu wenig Zeit.`
      : '');
  return Object.freeze({
    firstKnownYear,
    currentYear,
    minimumGenerations: 2,
    maximumGenerations,
    generationCount: options.generationCount ?? maximumGenerations,
    minimumChildren,
    openingMinimum,
    dates,
    validationMessage
  });
}
