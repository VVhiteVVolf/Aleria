import { calculateAge } from '../../../Stammbäume/assets/js/domain/person-presentation.js';
import { isPersonRecordedDead } from '../../../Stammbäume/assets/js/domain/person-life-state.js';
import {
  isExclusiveActivePartnership,
  isReplaceableRelationshipPlaceholder
} from '../../../Stammbäume/assets/js/modules/relationships/exclusive-partnership-policy.js';

const ADULT_AGE = 18;
const PARTNERSHIP_MINIMUM_AGE = Object.freeze({ marriage: 18, engagement: 26, union: ADULT_AGE });
const ANONYMOUS_NAME = /^(?:[?… .-]+|(?:unbekannt|unbenannt|namenlos)(?:e|er|en)?(?:[\s-]+.*)?)$/iu;
const ANONYMOUS_PARTNER = /^(?:[?… .-]+|(?:unbekannt|unbenannt|namenlos)(?:e|er|en)?\s+(?:ehefrau|ehemann|eheperson|ehepartner(?:in)?|partner(?:in)?|verlobte[rn]?|person)(?:\s*\d+)?)$/iu;
const KNIGHT_TITLE = /\b(?:[\p{L}-]*ritter(?:in|herr(?:in)?|fürst(?:in)?|vater|mutter|meister(?:in)?)?|knight(?:ess)?)\b/iu;
const PARTNERSHIP_STATUSES = {
  single: 'Ohne eingetragene Partnerschaft',
  placeholder: 'Partnerplatz offen',
  partnered: 'In einer Partnerschaft',
  widowed: 'Verwitwet',
  separated: 'Frühere Partnerschaft',
  unavailable: 'Verfügbarkeit offen'
};

export const MATCHMAKER_RELATIONSHIPS = Object.freeze([
  { id: 'marriage', label: 'Ehe', description: `Für eine Frau und einen Mann ab ${PARTNERSHIP_MINIMUM_AGE.marriage} Jahren mit offenem Partnerplatz oder ohne aktive Bindung.` },
  { id: 'engagement', label: 'Verlobung', description: `Für eine Frau und einen Mann ab ${PARTNERSHIP_MINIMUM_AGE.engagement} Jahren.` },
  { id: 'ward', label: 'Mündel aufnehmen', description: 'Geeignete minderjährige Mündel für eine erwachsene Bezugsperson.' },
  { id: 'guardianship', label: 'Vormundschaft finden', description: 'Erwachsene Bezugspersonen für ein Mündel.' },
  { id: 'knighting', label: 'Rittervaterschaft', description: 'Erwachsene Ritter oder Ritterinnen mit belegtem Rittertitel als mögliche Ausbilder.' },
  { id: 'friendship', label: 'Besondere Freundschaft', description: 'Erwachsene mit passenden Orten oder gemeinsamen Interessen.' },
  { id: 'feud', label: 'Fehde', description: 'Mögliche persönliche Konfliktparteien aus unterschiedlichen Häusern.' }
].map(Object.freeze));

export function isRomanticMatch(relationshipType) {
  return relationshipType === 'marriage' || relationshipType === 'engagement';
}

export function oppositePartnerSex(sex) {
  if (sex === 'female') return 'male';
  if (sex === 'male') return 'female';
  return null;
}

export function isHiddenMatchmakerPerson(person) {
  const { extensions = {} } = person;
  return Boolean(person.hidden || person.secret || extensions.hidden || extensions.secret
    || [person.visibility, extensions.visibility].some(visibility => visibility && visibility !== 'public'));
}

export function isNamedMatchmakerPerson(person) {
  const name = person?.name?.trim();
  return Boolean(name && !ANONYMOUS_NAME.test(name) && !person.extensions?.preparedPlaceholder
    && !person.extensions?.lagaSkeletonPlaceholder && !isReplaceableRelationshipPlaceholder(person));
}

export function getCurrentAge(person) {
  return person.status === 'alive' && !isPersonRecordedDead(person) ? calculateAge(person) : null;
}

export function hasKnightTitle(person) {
  return KNIGHT_TITLE.test(person.title || '');
}

function isAnonymousPartner(person, partnership, family) {
  if (!person || family.lineage?.founderPartnershipId === partnership.id || partnership.extensions?.crossFamilyRelationship?.linkId) return false;
  if (isReplaceableRelationshipPlaceholder(person)) return true;
  return person.familyRole === 'married' && !person.houseId && !person.portrait && !person.title
    && !person.birth && !person.death && !person.extensions?.biographyModule
    && !person.extensions?.existingCharacterId && ANONYMOUS_PARTNER.test(person.name || '');
}

export function describePartnershipForMatchmaker(family, partnership, partner, children, hasHouseLink) {
  if (!isExclusiveActivePartnership(partnership)) {
    if (!['marriage', 'engagement', 'union'].includes(partnership.type) || partnership.visibility === 'secret' || partnership.visibility === 'restricted') return null;
    return { kind: partnership.status === 'widowed' ? 'widowed' : 'separated' };
  }
  if (partnership.visibility === 'secret' || partnership.visibility === 'restricted' || partnership.status === 'secret') {
    return { kind: 'private' };
  }
  if (isPersonRecordedDead(partner)) return { kind: partnership.type === 'marriage' ? 'widowed' : 'separated' };
  if (!isAnonymousPartner(partner, partnership, family)) return { kind: 'partnered' };
  return {
    kind: 'placeholder',
    explicitlyReplaceable: isReplaceableRelationshipPlaceholder(partner),
    hasChildren: children.length > 0,
    hasHouseLink,
    requiredYears: [
      { year: partnership.start, minimumAge: PARTNERSHIP_MINIMUM_AGE[partnership.type] },
      ...children.map(person => ({ year: person?.birth, minimumAge: ADULT_AGE }))
    ].filter(({ year }) => /^\d{1,4}$/.test(String(year || '')))
  };
}

export function summarizePartnerships(partnerships) {
  const slots = partnerships.filter(partnership => partnership.kind === 'placeholder');
  const kinds = new Set(partnerships.map(partnership => partnership.kind));
  const status = ['partnered', 'private', 'placeholder', 'widowed', 'separated'].find(kind => kinds.has(kind)) || 'single';
  const publicStatus = status === 'private' ? 'unavailable' : status;
  const placeholder = publicStatus === 'placeholder' ? Object.freeze({
    count: slots.length,
    explicitlyReplaceable: slots.every(slot => slot.explicitlyReplaceable),
    hasChildren: slots.some(slot => slot.hasChildren),
    hasHouseLink: slots.some(slot => slot.hasHouseLink)
  }) : null;
  return { status: publicStatus, statusLabel: PARTNERSHIP_STATUSES[publicStatus], placeholder, slots };
}

export function canParticipate(person, relationshipType, { subject = false, hasWardPlacement = false } = {}) {
  if (person.age === null) return false;
  if (isRomanticMatch(relationshipType)) {
    return oppositePartnerSex(person.sex) !== null
      && person.age >= PARTNERSHIP_MINIMUM_AGE[relationshipType]
      && !['partnered', 'unavailable'].includes(person.status);
  }
  const minorRole = relationshipType === (subject ? 'guardianship' : 'ward');
  if (minorRole) return person.age < ADULT_AGE && !hasWardPlacement;
  if (person.age < ADULT_AGE) return false;
  return relationshipType !== 'knighting' || (subject ? !person.hasKnightTitle : person.hasKnightTitle);
}

export function fitsKnownSlotYears(candidate, slots) {
  return slots.every(slot => slot.requiredYears.every(({ year, minimumAge }) => (
    calculateAge({ birth: candidate.birth }, Number(year)) >= minimumAge
  )));
}
