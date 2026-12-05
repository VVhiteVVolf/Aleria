import { isExclusiveActivePartnership } from '../../../Stammbäume/assets/js/modules/relationships/exclusive-partnership-policy.js';
import { getHouseRank } from '../../../Stammbäume/assets/js/domain/house-profile.js';
import {
  MATCHMAKER_RELATIONSHIPS,
  canParticipate,
  describePartnershipForMatchmaker,
  fitsKnownSlotYears,
  getCurrentAge,
  hasKnightTitle,
  isHiddenMatchmakerPerson,
  isNamedMatchmakerPerson,
  isRomanticMatch,
  oppositePartnerSex,
  summarizePartnerships
} from './matchmaker-policy.mjs';

export { MATCHMAKER_RELATIONSHIPS };

const relationshipTypes = new Set(MATCHMAKER_RELATIONSHIPS.map(({ id }) => id));
const knownParentageTypes = new Set(['biological', 'adoptive']);
const birthHouseRoles = new Set(['core', 'ward-away', 'bastard']);
const ancestryDepth = 8;
const locationKeys = ['kingdom', 'county', 'barony', 'seat'];
const locationReasons = ['Gleiches Königreich', 'Gleiche Grafschaft', 'Gleiche Baronie'];
const compareText = new Intl.Collator('de', { numeric: true }).compare;
const noListedPartnership = summarizePartnerships([]);

function familyEntry(record, traitsForFamily) {
  const { family } = record;
  const id = record.id || family.document.id;
  const title = record.title || family.document.title;
  const profile = record.houseProfile || family.document.houseProfile || {};
  const location = Object.freeze(Object.fromEntries(locationKeys.map(key => [key, String(profile[key] || '').trim()])));
  const folderPath = Object.freeze([...(record.folderPath || family.extensions?.registry?.folderPath || [])]);
  const traits = [...new Map(traitsForFamily(record).filter(trait => trait?.id && trait.label).map(trait => [trait.id, { ...trait }])).values()];
  const rank = getHouseRank(record.rankId || profile.rankId);
  return {
    id, title, family, location, folderPath, traits,
    houseId: family.lineage?.houseId || '', houseRankId: rank.id === 'unknown' ? '' : rank.id,
    locationLabel: folderPath.join(' / ') || locationKeys.map(key => location[key]).filter(Boolean).join(' / ')
  };
}

function identityAliases(entries) {
  const aliases = new Map();
  for (const { family } of entries) {
    for (const person of family.persons) {
      const { worldPersonId, extensions } = person;
      if (!worldPersonId || !Array.isArray(extensions?.legacyWorldPersonIds)) continue;
      for (const formerId of extensions.legacyWorldPersonIds) {
        if (!formerId || formerId === worldPersonId) continue;
        const previous = aliases.get(formerId);
        aliases.set(formerId, previous === undefined || previous === worldPersonId ? worldPersonId : null);
      }
    }
  }
  return aliases;
}

function personKey(entry, person, aliases) {
  const { worldPersonId } = person;
  if (!worldPersonId) return `${entry.id}:${person.id}`;
  if (!aliases.has(worldPersonId)) return worldPersonId;
  const visited = new Set([worldPersonId]);
  let id = worldPersonId;
  while (aliases.has(id)) {
    const canonical = aliases.get(id);
    if (!canonical || visited.has(canonical)) return worldPersonId;
    id = canonical;
    visited.add(id);
  }
  return id;
}

function appearanceRank(entry, person, age) {
  return Number(Boolean(person.houseId && entry.houseId === person.houseId)) * 4
    + Number(birthHouseRoles.has(person.familyRole)) * 2
    + Number(age !== null);
}

function appendValue(map, key, value) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

function collectFamilyFacts(entry, { aliases, appearances, hiddenPeople, parentIdsByPerson, partnershipsByPerson, wards }) {
  const { family } = entry;
  const rawPeople = new Map(family.persons.map(person => [person.id, person]));
  const canonicalIds = new Map(family.persons.map(person => [person.id, personKey(entry, person, aliases)]));
  const childrenByPartnership = new Map();
  const houseLinkIds = new Set();

  for (const person of family.persons) {
    const id = canonicalIds.get(person.id);
    const age = getCurrentAge(person);
    const rank = appearanceRank(entry, person, age);
    const prior = appearances.get(id);
    const usesCanonicalId = person.worldPersonId === id;
    if (!prior || rank > prior.rank || rank === prior.rank && (
      usesCanonicalId && !prior.usesCanonicalId || usesCanonicalId === prior.usesCanonicalId && compareText(entry.id, prior.entry.id) < 0
    )) {
      appearances.set(id, { person, entry, age, rank, usesCanonicalId });
    }
    if (isHiddenMatchmakerPerson(person)) hiddenPeople.add(id);
    if (['ward', 'ward-away'].includes(person.familyRole)) wards.add(id);
  }

  for (const branch of family.cadetBranches || []) {
    if (branch.parentPartnershipId && branch.visibility !== 'secret' && branch.visibility !== 'restricted') houseLinkIds.add(branch.parentPartnershipId);
    if (branch.linkType === 'ward-away' && canonicalIds.has(branch.parentPersonId)) wards.add(canonicalIds.get(branch.parentPersonId));
  }

  for (const parentage of family.parentages || []) {
    const childId = canonicalIds.get(parentage.childId);
    if (!childId) continue;
    if (parentage.type === 'foster') wards.add(childId);
    if (knownParentageTypes.has(parentage.type) && !parentage.extensions?.timeJumpId) {
      const parentIds = parentIdsByPerson.get(childId) || new Set();
      for (const localId of parentage.parentIds || []) {
        const parentId = canonicalIds.get(localId);
        if (parentId && parentId !== childId) parentIds.add(parentId);
      }
      parentIdsByPerson.set(childId, parentIds);
    }
    if (parentage.partnershipId && parentage.visibility !== 'secret' && parentage.visibility !== 'restricted' && !parentage.extensions?.timeJumpId) {
      appendValue(childrenByPartnership, parentage.partnershipId, rawPeople.get(parentage.childId));
    }
  }

  for (const partnership of family.partnerships || []) {
    const active = isExclusiveActivePartnership(partnership);
    if (partnership.participantIds?.length !== 2) continue;
    const members = partnership.participantIds;
    const children = childrenByPartnership.get(partnership.id) || [];
    const hasHouseLink = houseLinkIds.has(partnership.id);
    for (const [position, localId] of members.entries()) {
      const id = canonicalIds.get(localId);
      if (!id) continue;
      const other = members[1 - position];
      const description = describePartnershipForMatchmaker(family, partnership, rawPeople.get(other), children, hasHouseLink);
      if (!description) continue;
      const key = partnership.extensions?.crossFamilyRelationship?.linkId
        || [canonicalIds.get(other) || `${entry.id}:${other}`, partnership.type, active, partnership.start].join(':');
      appendValue(partnershipsByPerson, id, { ...description, key });
    }
  }
}

function projectPerson(id, { person, entry, age }, { status, statusLabel, placeholder }) {
  const { id: familyId, title: familyTitle, houseId, location, folderPath, houseRankId, locationLabel } = entry;
  return Object.freeze({
    id, personId: person.id, familyId, familyTitle, name: person.name, title: person.title || '',
    age, birth: person.birth || '', sex: person.sex || 'unknown',
    portrait: person.portrait || '', portraitPlaceholder: person.portraitPlaceholder || '', status, statusLabel, placeholder,
    location, folderPath, locationLabel, houseRankId, homeHouseId: person.houseId || houseId,
    birthHouseId: birthHouseRoles.has(person.familyRole) ? person.houseId || '' : '',
    hasKnightTitle: hasKnightTitle(person)
  });
}

function ancestorDistances(personId, parentIdsByPerson) {
  const distances = new Map([[personId, 0]]);
  for (const [id, depth] of distances) {
    if (depth >= ancestryDepth) continue;
    for (const parentId of parentIdsByPerson.get(id) || []) {
      if (!distances.has(parentId)) distances.set(parentId, depth + 1);
    }
  }
  return distances;
}

function closeKin(firstId, secondId, firstAncestors, secondAncestors) {
  if (firstAncestors.has(secondId) || secondAncestors.has(firstId)) return true;
  for (const [ancestorId, firstDepth] of firstAncestors) {
    const otherDepth = secondAncestors.get(ancestorId);
    if (otherDepth && firstDepth + otherDepth <= 4) return true;
  }
  return false;
}

function mergePartnershipFacts(partnerships) {
  const severity = ['separated', 'widowed', 'placeholder', 'partnered', 'private'];
  const byKey = new Map();
  for (const partnership of partnerships) {
    const previous = byKey.get(partnership.key);
    if (previous?.kind === 'placeholder' && partnership.kind === 'placeholder') {
      byKey.set(partnership.key, {
        ...previous,
        explicitlyReplaceable: previous.explicitlyReplaceable && partnership.explicitlyReplaceable,
        hasChildren: previous.hasChildren || partnership.hasChildren,
        hasHouseLink: previous.hasHouseLink || partnership.hasHouseLink,
        requiredYears: [...previous.requiredYears, ...partnership.requiredYears]
      });
    } else if (!previous || severity.indexOf(partnership.kind) > severity.indexOf(previous.kind)) {
      byKey.set(partnership.key, partnership);
    }
  }
  return [...byKey.values()];
}

export function createMatchmakerIndex(records, { familyTraits = () => [] } = {}) {
  const entries = records.filter(record => record?.family?.document && Array.isArray(record.family.persons))
    .map(record => familyEntry(record, familyTraits));
  const facts = {
    aliases: identityAliases(entries), appearances: new Map(), hiddenPeople: new Set(), parentIdsByPerson: new Map(),
    partnershipsByPerson: new Map(), wards: new Set()
  };
  entries.forEach(entry => collectFamilyFacts(entry, facts));
  const peopleByFamily = new Map();
  const people = new Map();
  const slotHistory = new Map();

  for (const [id, appearance] of facts.appearances) {
    if (facts.hiddenPeople.has(id) || !isNamedMatchmakerPerson(appearance.person) || appearance.age === null) continue;
    const partnershipFacts = facts.partnershipsByPerson.get(id);
    const partnership = partnershipFacts ? summarizePartnerships(mergePartnershipFacts(partnershipFacts)) : noListedPartnership;
    const person = projectPerson(id, appearance, partnership);
    people.set(id, person);
    if (partnership.slots.length) slotHistory.set(id, partnership.slots);
    appendValue(peopleByFamily, person.familyId, person);
  }

  const families = entries.map(({ family, ...entry }) => Object.freeze({
    ...entry,
    traits: Object.freeze(entry.traits),
    people: Object.freeze((peopleByFamily.get(entry.id) || []).sort((a, b) => compareText(a.name, b.name) || compareText(a.id, b.id)))
  })).sort((a, b) => compareText(a.title, b.title) || compareText(a.id, b.id));
  const familyById = new Map(families.map(family => [family.id, family]));
  const entriesById = new Map(entries.map(entry => [entry.id, entry]));
  const planningPeopleByFamily = new Map();
  const ancestryByPerson = new Map();

  function planningPeopleForFamily(familyId) {
    if (planningPeopleByFamily.has(familyId)) return planningPeopleByFamily.get(familyId);
    const entry = entriesById.get(familyId);
    if (!entry) return [];
    const references = new Map();
    for (const person of entry.family.persons) {
      const id = personKey(entry, person, facts.aliases);
      if (facts.hiddenPeople.has(id) || !isNamedMatchmakerPerson(person)) continue;
      const age = getCurrentAge(person);
      const rank = appearanceRank(entry, person, age);
      if (references.get(id)?.rank >= rank) continue;
      references.set(id, { person, age, rank });
    }
    const choices = Object.freeze([...references].map(([id, { person, age }]) => Object.freeze({
      ...projectPerson(id, { person, entry, age }, {}),
      houseLineMember: birthHouseRoles.has(person.familyRole)
    })).sort((a, b) => compareText(a.name, b.name) || compareText(a.id, b.id)));
    planningPeopleByFamily.set(familyId, choices);
    return choices;
  }

  function eligible(person, relationshipType, subject = false) {
    return canParticipate(person, relationshipType, { subject, hasWardPlacement: facts.wards.has(person.id) });
  }

  function ancestry(personId) {
    let ancestors = ancestryByPerson.get(personId);
    if (!ancestors) {
      ancestors = ancestorDistances(personId, facts.parentIdsByPerson);
      ancestryByPerson.set(personId, ancestors);
    }
    return ancestors;
  }

  function candidatesFor(subject, relationshipType) {
    const romantic = isRomanticMatch(relationshipType);
    const partnerSex = romantic ? oppositePartnerSex(subject.sex) : null;
    if (romantic && partnerSex === null) return [];
    const ownAncestors = romantic ? ancestry(subject.id) : null;
    const subjectSlots = slotHistory.get(subject.id);
    return [...people.values()].filter(candidate => {
      if (candidate.id === subject.id || (romantic && candidate.sex !== partnerSex)) return false;
      if (!eligible(candidate, relationshipType)) return false;
      const sameHouse = candidate.familyId === subject.familyId || (subject.homeHouseId && subject.homeHouseId === candidate.homeHouseId);
      if (relationshipType === 'feud' && sameHouse) return false;
      if (relationshipType === 'ward' && facts.parentIdsByPerson.get(candidate.id)?.has(subject.id)) return false;
      if (relationshipType === 'guardianship' && facts.parentIdsByPerson.get(subject.id)?.has(candidate.id)) return false;
      if (!romantic) return true;
      if (subject.birthHouseId && subject.birthHouseId === candidate.birthHouseId) return false;
      const candidateSlots = slotHistory.get(candidate.id);
      if ((subjectSlots && !fitsKnownSlotYears(candidate, subjectSlots))
        || (candidateSlots && !fitsKnownSlotYears(subject, candidateSlots))) return false;
      return !closeKin(subject.id, candidate.id, ownAncestors, ancestry(candidate.id));
    });
  }

  return Object.freeze({ families: Object.freeze(families), people, familyById, eligible, candidatesFor, planningPeopleForFamily });
}

export function matchmakerSubjects(index, { familyId, relationshipType = 'marriage' } = {}) {
  if (!relationshipTypes.has(relationshipType)) return [];
  const people = familyId ? index.familyById.get(familyId)?.people || [] : [...index.people.values()];
  return people.filter(person => index.eligible(person, relationshipType, true));
}

function locationKey(value) {
  return value.trim().normalize('NFC').toLocaleLowerCase('de');
}

function commonPath(first, second) {
  return first.length > 0 && first.length === second.length
    && first.every((part, index) => locationKey(part) === locationKey(second[index]));
}

function geography(first, second) {
  const firstPath = first.folderPath;
  const secondPath = second.folderPath;
  const hasTownPaths = firstPath.length >= 4 && secondPath.length >= 4;
  if (hasTownPaths && commonPath(firstPath, secondPath)) return ['Gleicher Wohnort', 250];
  if (hasTownPaths && Math.max(firstPath.length, secondPath.length) > 4
    && commonPath(firstPath.slice(0, 4), secondPath.slice(0, 4))) return ['Gleicher Bannkreis', 200];

  let level = -1;
  for (const [position, key] of locationKeys.entries()) {
    const firstValue = first.location[key];
    const secondValue = second.location[key];
    if (!firstValue || !secondValue || locationKey(firstValue) !== locationKey(secondValue)) break;
    level = position;
  }
  if (level === 3 && !hasTownPaths) return ['Gleicher Wohnort', 250];
  if (level === 3) level = 2;
  return level < 0 ? null : [locationReasons[level], (level + 1) * 50];
}

function sharedTraits(first, second) {
  if (!first.traits.length || !second.traits.length) return [];
  const otherIds = new Set(second.traits.map(trait => trait.id));
  return first.traits.filter(trait => otherIds.has(trait.id)).sort((a, b) => compareText(a.label, b.label)).slice(0, 3);
}

function familyReasons(subject, candidate, origin, item) {
  const reasons = [];
  const add = (label, points) => reasons.push({ label, points });
  const place = geography(subject, candidate);
  if (place) add(...place);
  for (const trait of sharedTraits(origin, item)) add(`Gemeinsames Hausmerkmal · ${trait.label}`, 12);
  if (candidate.houseRankId && candidate.houseRankId === subject.houseRankId) add('Gleicher Hausrang', 2);
  return reasons;
}

function scoreCandidate(subject, candidate, relationshipType, sharedReasons) {
  const reasons = sharedReasons.map(reason => ({ ...reason }));
  const add = (label, points) => reasons.push({ label, points });

  if (isRomanticMatch(relationshipType)) {
    add(candidate.statusLabel, ['single', 'placeholder'].includes(candidate.status) ? 5 : 3);
    if (subject.placeholder) add('Partnerplatz der Ausgangsperson offen', 0);
    if (subject.placeholder?.hasChildren || candidate.placeholder?.hasChildren) add('Zugehörige Kinder sind bereits verzeichnet', 0);
    if (subject.placeholder?.hasHouseLink || candidate.placeholder?.hasHouseLink) add('Eine zugehörige Hausverknüpfung ist bereits verzeichnet', 0);
    if (Math.abs(subject.age - candidate.age) <= 10) add('Ähnliches Alter', 4);
  } else if (relationshipType === 'knighting') {
    add('Belegter Rittertitel', 5);
  } else if (relationshipType === 'ward' || relationshipType === 'guardianship') {
    add(relationshipType === 'ward' ? 'Minderjährig, ohne verzeichnete Vormundschaft' : 'Erwachsene Bezugsperson', 5);
  } else if (relationshipType === 'feud') {
    add('Unterschiedliche Häuser', 5);
  }

  return { candidate, score: reasons.reduce((sum, reason) => sum + reason.points, 0), reasons };
}

export function rankMatchmakerCandidates(index, { subjectId, relationshipType = 'marriage' } = {}) {
  const subject = index.people.get(subjectId);
  if (!subject || !relationshipTypes.has(relationshipType) || !index.eligible(subject, relationshipType, true)) return [];
  const origin = index.familyById.get(subject.familyId);
  const familyComparisons = new Map();
  return index.candidatesFor(subject, relationshipType)
    .map(candidate => {
      // The projected location identifies the family appearance, including duplicate records of one family ID.
      if (!familyComparisons.has(candidate.location)) {
        familyComparisons.set(candidate.location, familyReasons(subject, candidate, origin, index.familyById.get(candidate.familyId)));
      }
      return scoreCandidate(subject, candidate, relationshipType, familyComparisons.get(candidate.location));
    })
    .sort((a, b) => b.score - a.score || compareText(a.candidate.name, b.candidate.name)
      || compareText(a.candidate.familyTitle, b.candidate.familyTitle) || compareText(a.candidate.id, b.candidate.id));
}
