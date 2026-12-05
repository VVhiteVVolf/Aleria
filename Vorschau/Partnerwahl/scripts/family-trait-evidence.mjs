import { isPersonRecordedDead } from '../../../Stammbäume/assets/js/domain/person-life-state.js';
import { HOUSE_TERMS, OCCUPATION_TERMS } from './family-trait-vocabulary.mjs';

const contextualFields = new Set([
  'houseType', 'wealth', 'affiliation', 'holdings', 'traditions', 'knighthood',
  'overview', 'court', 'biography', 'family',
]);
const householdSections = ['holdings', 'traditions', 'knighthood', 'overview', 'cultureReligion', 'succession', 'values', 'court'];
const publicProfileFields = ['houseType', 'wealth', 'affiliation', 'religion', 'patronDeities', 'fleet'];
const speculativeOrHistorical = /\b(?:nicht|kein(?:e|en|em|er|es)?|ohne|offen|unbekannt|unbelegt|ungeklärt|vielleicht|einst|ehemalig\w*|früher(?:e|en)?|historisch\w*|vormals|vertraulich|geheim\w*|vermut\w*|gerücht\w*|Entwurf|vorläufig|erwäg\w*|geplant|vorgesehen)\b/iu;
const thirdParty = /^(?:(?:deren|ihre|seine)\s+(?:Verbündete\w*|Gegner\w*|Nachbarn?\w*)|(?:der|die|das)\s+(?:Gegner\w*|Nachbarn?\w*|Verbündete\w*|Lehnsherr\w*|Dienstherr\w*)|im Dienst eines fremden Hauses)\b/iu;
const genericKnighthood = /^(?:das cenyrische Rittertum hat seine Wurzeln|bei der Aufnahme wird der Knappe|er schwört auf jeden der Neun Göttlichen)/iu;
const unsettledOccupation = /\b(?:geplant|Entwurf|vermutlich|möglich(?:e|er)?|Ruhestand|Wegverheiratet|Kandidat\w*|Anwärter\w*)\b|\?/iu;
const anonymousName = /^(?:unbekannt|unbenannt|namenlos|nicht benannt|noch offen|platzhalter|niemand)/iu;

function literalTerm(term) {
  return term.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

const patterns = HOUSE_TERMS.map(([id, terms, fields]) => ({
  id,
  fields: fields ? new Set(fields) : contextualFields,
  pattern: new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${terms.map(literalTerm).join('|')})(?:s|en|er|n|e)?(?![\\p{L}\\p{N}])`, 'iu',
  ),
}));
const occupationPatterns = Object.entries(OCCUPATION_TERMS).map(([id, roles]) => [id, new RegExp(
  `^(?:${roles.join('|')})(?![\\p{L}\\p{N}])`, 'iu',
)]);
const branchTraits = new Map([
  ['cadet-house', 'cadet-branches'],
  ['migration-offshoot', 'migration-branches'],
  ['ward-away', 'wardship-tradition'],
]);

function statements(value, field) {
  return String(value || '').normalize('NFC').replace(/<[^>]*>/gu, ' ').split(/(?<=[.!?;])\s+|\n/u)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence && !speculativeOrHistorical.test(sentence) && !thirdParty.test(sentence)
      && (field !== 'knighthood' || !genericKnighthood.test(sentence)));
}

function contextualTraits(value, field) {
  const known = statements(value, field);
  return patterns.filter(rule => rule.fields.has(field) && known.some(sentence => rule.pattern.test(sentence)))
    .map(rule => rule.id);
}

function isPublic(subject) {
  if (!subject) return false;
  const meta = subject.extensions || {};
  return !(subject.visibility && subject.visibility !== 'public') && !(meta.visibility && meta.visibility !== 'public')
    && !subject.hidden && !subject.secret && !meta.secret && !meta.hidden && !meta.localOnly
    && !meta.preparedPlaceholder && !meta.placeholderNumber && !meta.lagaSkeletonPlaceholder
    && !meta.cenyrBranchDraft && !meta.draftRelative;
}

function familyOccupations(family) {
  const homeHouse = family?.lineage?.houseId;
  if (!homeHouse || family.extensions?.blankFamily) return [];
  const titles = (family.persons || []).filter(person => person.houseId === homeHouse
    && ['core', 'founder'].includes(person.familyRole) && person.status === 'alive' && !isPersonRecordedDead(person)
    && /\p{L}/u.test(person.name || '') && !anonymousName.test(person.name.trim()) && isPublic(person))
    .flatMap(person => String(person.title || '').normalize('NFC').split(/[·,;|/]/u).map(role => role.trim()))
    .filter(role => role && !speculativeOrHistorical.test(role) && !unsettledOccupation.test(role));
  return occupationPatterns.filter(([, pattern]) => titles.some(title => pattern.test(title))).map(([id]) => id);
}

function familyLineages(record, listedFamilies) {
  const family = record.family;
  if (!listedFamilies || !family?.lineage?.houseId || family.extensions?.blankFamily) return [];
  return (family.cadetBranches || []).filter(branch => isPublic(branch) && branch.targetFamilyId !== record.id
    && listedFamilies.has(branch.targetFamilyId) && branchTraits.has(branch.linkType)
    && /\p{L}/u.test(branch.name || '') && !anonymousName.test(branch.name.trim())
    && !unsettledOccupation.test(branch.name))
    .map(branch => branchTraits.get(branch.linkType));
}

export function collectFamilyTraitEvidence({ record, page, prepared, listedFamilies }) {
  const found = new Map();
  const insert = (traits, field) => {
    for (const id of traits) if (!found.has(id)) found.set(id, field);
  };
  const profile = page?.profile || {};
  const wealth = String(profile.wealth || '').trim();
  const religion = String(profile.religion || '').trim();
  if (/^(?:(?:sehr|außerordentlich)\s+)?(?:wohlhabend|reich|hoch)(?:\s*[-–·;,]|$)/iu.test(wealth)) insert(['wealthy'], 'wealth');
  if (/^(?:mittelmäßig|mittel|respektabel)(?:\s*[-–·;,]|$)/iu.test(wealth)) insert(['comfortable-means'], 'wealth');
  if (/^(?:niedrig|gering|bescheiden)(?:\s*[-–·;,]|$)/iu.test(wealth)) insert(['modest-means'], 'wealth');
  if (/^im wiederaufbau(?:\s*[-–·;,]|$)/iu.test(wealth)) insert(['economic-rebuilding'], 'wealth');
  if (/^(?:die\s+)?alerische kirche(?:\s*[-–·;,]|$)/iu.test(religion)) insert(['alerian-church'], 'religion');
  if (/^alter pantheon(?:\s*[-–·;,]|$)/iu.test(religion)) insert(['old-pantheon'], 'religion');
  if (/^\d+\s+(?:Schiffe|Schlachtschiffe|Handelsschiffe)\b/iu.test(String(profile.fleet || '').trim())) insert(['fleet'], 'fleet');
  for (const field of publicProfileFields) insert(contextualTraits(profile[field], field), field);
  if (!prepared) {
    for (const field of householdSections) insert(contextualTraits(page?.sections?.[field], field), field);
  }
  const bio = record.family?.extensions?.houseBiographyModule?.house;
  if (bio) {
    insert(contextualTraits(bio.biographyText, 'biography'), 'biography');
    for (const section of bio.extraSections || []) {
      if (section.title === 'Besitz und Lebensgrundlage') insert(contextualTraits(section.text, 'biography'), 'biography');
    }
  }
  insert(contextualTraits(record.family?.document?.description, 'family'), 'family');
  insert(familyLineages(record, listedFamilies), 'lineage');
  insert(familyOccupations(record.family), 'occupations');
  return [...found];
}
