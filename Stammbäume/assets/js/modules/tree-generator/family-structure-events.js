import { PLAUSIBLE_PARENT_AGE_AT_BIRTH } from '../../config/chronology.js';
import { createMarriage, createParentages } from '../../data/family-record-builders.js';
import { AUTOMATIC_TEMPLATE_GENERATION_LIMITS, numericYear } from './automatic-template-records.js';
import { randomChance, randomInteger } from './template-random.js';

const GREAT_WAR_YEAR = 1720;
const WARD_AGE = 6;

function roomForPerson({ family }) {
  return family.persons.length < AUTOMATIC_TEMPLATE_GENERATION_LIMITS.maximumPersons;
}

function householdEventYear({ options, plan, randomFn }, household, { startOffset = 0, forBirth = false } = {}) {
  const { person, partner, partnership } = household;
  const begin = Number(partnership.start) + startOffset;
  const ageLimit = forBirth ? PLAUSIBLE_PARENT_AGE_AT_BIRTH.max : Infinity;
  const end = Math.min(plan.currentYear, numericYear(person.death) ?? plan.currentYear,
    numericYear(partner.death) ?? plan.currentYear,
    Number(person.birth) + Math.min(ageLimit, options.params.childbearingAge + 6));
  return begin <= end ? randomInteger(randomFn, begin, end) : null;
}

function addBastard(draft, household) {
  const { options, randomFn, addPerson, reserveLife } = draft;
  if (!options.allowBastards || !roomForPerson(draft)
    || !randomChance(randomFn, options.rates.bastards / 100)) return;
  const birthYear = householdEventYear(draft, household, { forBirth: true });
  if (birthYear === null) return;
  const { person, depth } = household;
  const child = addPerson({ depth: depth + 1, birthYear, familyRole: 'bastard' });
  reserveLife(person, birthYear);
  draft.family.parentages.push(...createParentages([child.id], [person.id], '', {
    legitimacy: 'illegitimate',
    certainty: 'probable'
  }));
}

function addWard(draft, household) {
  const { options, randomFn, family, addPerson, reserveLife } = draft;
  if (!options.allowWards || !roomForPerson(draft)
    || !randomChance(randomFn, options.rates.wards / 100)) return;
  const start = householdEventYear(draft, household, { startOffset: WARD_AGE });
  if (start === null) return;
  const { person, partner, partnership, depth } = household;
  const child = addPerson({ depth: depth + 1, birthYear: start - WARD_AGE, familyRole: 'ward' });
  reserveLife(person, start);
  reserveLife(partner, start);
  family.parentages.push(...createParentages([child.id], partnership.participantIds, partnership.id, {
    type: 'foster',
    extensions: { fosterageYear: String(start) }
  }));
}

function addAffair(draft, household) {
  const { options, randomFn, family, addPerson, reserveLife, nextId } = draft;
  if (!options.allowAffairs || !roomForPerson(draft)
    || !randomChance(randomFn, options.rates.affairs / 100)) return;
  const year = householdEventYear(draft, household, { startOffset: 1 });
  if (year === null) return;
  const { person, depth } = household;
  const partner = addPerson({
    depth,
    birthYear: year - options.minimumMarriageAge,
    familyRole: 'affair',
    sex: person.sex === 'male' ? 'female' : 'male'
  });
  reserveLife(person, year);
  reserveLife(partner, year);
  family.partnerships.push(createMarriage(nextId('partnership', depth), person.id, partner.id, {
    type: 'affair',
    status: 'secret',
    visibility: 'secret',
    start: String(year)
  }));
}

function addWarVictims(draft) {
  const { options, plan, corePeople, requiredThrough, randomFn } = draft;
  if (!options.allowWarVictims || plan.currentYear < GREAT_WAR_YEAR) return;
  corePeople.forEach(person => {
    const birth = numericYear(person.birth);
    const death = numericYear(person.death);
    if (birth === null || birth + 18 > GREAT_WAR_YEAR || birth + 55 < GREAT_WAR_YEAR
      || (death !== null && death < GREAT_WAR_YEAR) || requiredThrough.get(person.id) > GREAT_WAR_YEAR
      || !randomChance(randomFn, options.rates.warVictims / 100)) return;
    person.death = String(GREAT_WAR_YEAR);
    person.status = 'dead';
    person.tags.push('Im Großen Krieg gefallen');
    person.extensions.fallenInGreatWar = true;
  });
}

export function applyStructureEvents(draft, couplesWithChildren, marriageHouseholds) {
  couplesWithChildren.forEach(household => {
    addBastard(draft, household);
    addWard(draft, household);
  });
  marriageHouseholds.forEach(household => addAffair(draft, household));
  addWarVictims(draft);
}
