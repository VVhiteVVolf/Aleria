import { PLAUSIBLE_PARENT_AGE_AT_BIRTH } from '../../config/chronology.js';
import { PORTRAIT_PLACEHOLDERS } from '../../config/portrait-placeholders.js';
import { resolveFamilyGenerationDepths } from '../../domain/family-generation-depth.js';
import { assertValidFamily } from '../../domain/family-schema.js';
import { createMarriage, createMarriedAwayBranch, createParentages } from '../../data/family-record-builders.js';
import {
  AUTOMATIC_TEMPLATE_GENERATION_LIMITS,
  assertFreshFounderFamily,
  assertGeneratedDates,
  assertKnownYearsNotInFuture,
  assertPersonBudget,
  createIdFactory,
  ensureAliveThrough,
  generatedPerson,
  numericYear
} from './automatic-template-records.js';
import { getFamilyTemplateDefinition } from './family-template-catalog.js';
import { applyStructureEvents } from './family-structure-events.js';
import { getStructureGenerationPlan } from './family-structure-plan.js';
import { createTemplateRandom, randomChance, randomInteger, randomItem, shuffled } from './template-random.js';

export const STRUCTURE_UNKNOWN_PARTNER = 'Unbekannter Partner';
const UNKNOWN_HOUSE = 'Unbekanntes Haus';
const NUMBERED_ROLES = Object.freeze({ core: 'Kernmitglied', ward: 'Mündel', bastard: 'Bastard' });
const BALANCED_TEMPLATE = getFamilyTemplateDefinition('balanced');

function createDraft(family, options, plan, randomFn) {
  const nextId = createIdFactory(family, options.seed);
  const requiredThrough = new Map();
  const corePeople = [];
  const roleCounts = new Map();
  const availableSiblings = Math.floor((AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumPersons - family.persons.length) / 2);
  const requiredSiblings = plan.openingMinimum
    + (plan.generationCount - 2) * options.leadingBranches * plan.minimumChildren;
  const siblingBudget = {
    available: availableSiblings,
    required: requiredSiblings
  };

  function addPerson({ depth, birthYear, familyRole, sex = randomItem(randomFn, ['male', 'female']) }) {
    let name = STRUCTURE_UNKNOWN_PARTNER;
    if (NUMBERED_ROLES[familyRole]) {
      const count = (roleCounts.get(familyRole) || 0) + 1;
      roleCounts.set(familyRole, count);
      name = NUMBERED_ROLES[familyRole] + String(count).padStart(3, '0');
    }
    const person = generatedPerson({
      id: nextId('person', depth),
      family,
      generationIndex: depth,
      birthYear,
      sex,
      familyRole,
      name,
      params: options.params,
      template: BALANCED_TEMPLATE,
      currentYear: plan.currentYear,
      randomFn
    });
    if (familyRole !== 'core') person.houseId = '';
    family.persons.push(person);
    if (familyRole === 'core') corePeople.push(person);
    return person;
  }

  function reserveLife(person, year) {
    ensureAliveThrough(person, year, plan.currentYear, randomFn);
    requiredThrough.set(person.id, Math.max(year, requiredThrough.get(person.id) || 0));
  }

  return {
    family, options, plan, randomFn, nextId, addPerson, reserveLife, requiredThrough, corePeople, siblingBudget
  };
}

function addSiblingGroup(draft, { firstBirthYear, latestBirthYear, depth, minimum }) {
  const { options, randomFn, addPerson, siblingBudget } = draft;
  siblingBudget.required -= minimum;
  const maximumByTime = Math.floor((latestBirthYear - firstBirthYear) / options.siblingSpacing) + 1;
  const maximum = Math.min(options.params.maxChildren, maximumByTime, siblingBudget.available - siblingBudget.required);
  if (maximum < minimum) throw new Error('Die Geschwistergruppe passt nicht in den gewählten Zeitraum.');
  const count = randomInteger(randomFn, minimum, maximum);
  siblingBudget.available -= count;
  const children = [];
  for (let index = 0; index < count; index += 1) {
    const previous = children.at(-1);
    const twin = previous && options.params.allowTwins && randomChance(randomFn, BALANCED_TEMPLATE.twinChance);
    const birthYear = previous ? Number(previous.birth) + (twin ? 0 : options.siblingSpacing) : firstBirthYear;
    const child = addPerson({ depth, birthYear, familyRole: 'core' });
    if (twin) child.tags.push(`Zwilling von ${previous.name}`);
    children.push(child);
  }
  return children;
}

function linkSiblingGroup(family, children, partnership, relationOptions) {
  family.parentages.push(...createParentages(
    children.map(child => child.id),
    partnership.participantIds,
    partnership.id,
    relationOptions
  ));
}

function selectContinuers(draft, children, count, depth) {
  const { options, plan } = draft;
  const remainingGenerations = plan.generationCount - depth;
  const latest = plan.currentYear - remainingGenerations * options.params.childbearingAge
    - (remainingGenerations ? (plan.minimumChildren - 1) * options.siblingSpacing : 0);
  const eligible = children.filter(child => Number(child.birth) <= latest);
  const preferred = [...eligible.filter(child => child.sex === 'male'), ...eligible.filter(child => child.sex !== 'male')];
  if (preferred.length < count) throw new Error('Für die gewählte Anzahl führender Zweige fehlen passende Nachkommen.');
  return preferred.slice(0, count);
}

function addMarriage(draft, person, depth, latestChildYear = null) {
  const { options, randomFn, family, nextId, addPerson, reserveLife } = draft;
  const birth = Number(person.birth);
  const maximumAgeDifference = latestChildYear === null
    ? 3
    : Math.min(3, birth + PLAUSIBLE_PARENT_AGE_AT_BIRTH.max - latestChildYear);
  const partner = addPerson({
    depth,
    birthYear: Math.max(1, birth - randomInteger(randomFn, 0, maximumAgeDifference)),
    familyRole: 'married',
    sex: person.sex === 'male' ? 'female' : 'male'
  });
  const year = birth + options.minimumMarriageAge;
  reserveLife(person, latestChildYear ?? year);
  reserveLife(partner, latestChildYear ?? year);
  const partnership = createMarriage(nextId('partnership', depth), person.id, partner.id, { start: String(year) });
  family.partnerships.push(partnership);
  return { person, partner, partnership, depth };
}

function markMarriageAway(draft, household) {
  const { family, nextId } = draft;
  const { person, partner, partnership, depth } = household;
  const houseId = nextId('unknown-house', depth);
  household.marriedAway = true;
  partner.houseId = houseId;
  family.houses.push({ id: houseId, name: UNKNOWN_HOUSE, emblem: PORTRAIT_PLACEHOLDERS.crest, status: 'unknown' });
  family.cadetBranches.push(createMarriedAwayBranch({
    id: nextId('married-away', depth),
    name: UNKNOWN_HOUSE,
    parentPartnershipId: partnership.id,
    houseId,
    targetFamilyId: 'haus-unbekannt',
    founded: partnership.start,
    extensions: { chartAlignBelowPartnership: true }
  }));
}

function addSideMarriages(draft, branchTails) {
  const { options, plan, randomFn } = draft;
  const possible = branchTails.filter(({ person }) => {
    const ageYear = Number(person.birth) + options.minimumMarriageAge;
    return ageYear <= plan.currentYear && ageYear <= (numericYear(person.death) ?? plan.currentYear);
  });
  const singleCount = options.allowSingles ? options.singleLimit : 0;
  const singles = new Set(shuffled(randomFn, possible).slice(0, singleCount).map(({ person }) => person.id));
  const households = [];
  for (const { person, depth } of possible) {
    if (singles.has(person.id)) continue;
    const household = addMarriage(draft, person, depth);
    if (person.sex === 'female' && person.lineageRole !== 'mainline') markMarriageAway(draft, household);
    households.push(household);
  }
  return households;
}

function updateMarriageStatus(households) {
  for (const { person, partner, partnership } of households) {
    const deaths = [numericYear(person.death), numericYear(partner.death)].filter(year => year !== null);
    if (!deaths.length) continue;
    partnership.end = String(Math.min(...deaths));
    partnership.status = deaths.length === 2 ? 'ended' : 'widowed';
  }
}

function generateLineage(draft, founderPartnership) {
  const { family, plan, options, nextId } = draft;
  const timeJumpId = nextId('time-jump', 1);
  const openingChildren = addSiblingGroup(draft, {
    firstBirthYear: plan.firstKnownYear,
    latestBirthYear: plan.currentYear,
    depth: 2,
    minimum: plan.openingMinimum
  });
  linkSiblingGroup(family, openingChildren, founderPartnership, {
    type: 'claimed',
    certainty: 'probable',
    notes: 'Nach dem Zeitsprung wieder belegte Linie.',
    extensions: { timeJumpId }
  });
  family.timeJumps.push({
    id: timeJumpId,
    parentPartnershipId: founderPartnership.id,
    childIds: openingChildren.map(person => person.id),
    ...plan.dates
  });

  const branchTails = [];
  const couplesWithChildren = [];
  const continuing = selectContinuers(draft, openingChildren, options.leadingBranches, 2);
  continuing[0].lineageRole = 'mainline';
  for (const person of openingChildren) {
    if (!continuing.includes(person) || plan.generationCount === 2) branchTails.push({ person, depth: 2 });
  }

  let branchHeads = continuing;
  for (let depth = 3; depth <= plan.generationCount; depth += 1) {
    branchHeads = branchHeads.map((person, branchIndex) => {
      const firstBirthYear = Number(person.birth) + options.params.childbearingAge;
      const latestBirthYear = Math.min(plan.currentYear, Number(person.birth) + PLAUSIBLE_PARENT_AGE_AT_BIRTH.max);
      const children = addSiblingGroup(draft, {
        firstBirthYear,
        latestBirthYear,
        depth,
        minimum: plan.minimumChildren
      });
      const household = addMarriage(draft, person, depth - 1, Number(children.at(-1).birth));
      linkSiblingGroup(family, children, household.partnership);
      couplesWithChildren.push(household);
      const [heir] = selectContinuers(draft, children, 1, depth);
      if (branchIndex === 0) heir.lineageRole = 'mainline';
      for (const child of children) {
        if (child !== heir || depth === plan.generationCount) branchTails.push({ person: child, depth });
      }
      return heir;
    });
  }
  return { branchTails, couplesWithChildren };
}

export function generateFamilyStructure(baseFamily, options, dependencies = {}) {
  const family = assertValidFamily(baseFamily).family;
  const founderPartnership = assertFreshFounderFamily(family);
  const plan = getStructureGenerationPlan(family, options, dependencies.currentYear);
  if (plan.validationMessage) throw new Error(plan.validationMessage);
  if (plan.generationCount > plan.maximumGenerations) {
    throw new Error(`Mit der gewählten Chronologie sind bis ${plan.currentYear} höchstens ${plan.maximumGenerations} Generationen möglich.`);
  }
  assertKnownYearsNotInFuture(family, plan.currentYear);
  const randomFn = dependencies.randomFn || createTemplateRandom(options.seed);
  const draft = createDraft(family, options, plan, randomFn);
  const { branchTails, couplesWithChildren } = generateLineage(draft, founderPartnership);
  const sideMarriages = addSideMarriages(draft, branchTails);
  const marriageHouseholds = [...couplesWithChildren, ...sideMarriages];
  applyStructureEvents(draft, couplesWithChildren, marriageHouseholds.filter(household => !household.marriedAway));
  updateMarriageStatus(marriageHouseholds);
  family.extensions = {
    ...family.extensions,
    generatorTemplate: {
      version: 2,
      templateId: 'structure',
      generationCount: plan.generationCount,
      seed: options.seed,
      currentYear: plan.currentYear
    }
  };
  assertPersonBudget(family);
  assertGeneratedDates(family, plan.currentYear);
  const validatedFamily = assertValidFamily(family).family;
  const depths = resolveFamilyGenerationDepths(validatedFamily);
  const actualCount = Math.max(...depths.values()) + 1;
  if (actualCount !== plan.generationCount) throw new Error('Die erzeugten Linien stimmen nicht mit der gewählten Generationenzahl überein.');
  const toYear = Math.max(...draft.corePeople.map(person => Number(person.birth)));
  return Object.freeze({
    family: validatedFamily,
    summary: Object.freeze({
      templateId: 'structure',
      templateLabel: 'Strukturentwurf',
      generationCount: actualCount,
      maximumGenerations: plan.maximumGenerations,
      leadingBranches: options.leadingBranches,
      personCount: validatedFamily.persons.length,
      partnershipCount: validatedFamily.partnerships.length,
      fromYear: String(plan.firstKnownYear),
      toYear: String(toYear),
      timeJumpEnabled: true,
      seed: options.seed
    })
  });
}
