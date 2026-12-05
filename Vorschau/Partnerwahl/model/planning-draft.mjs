import { MATCHMAKER_RELATIONSHIPS } from './matchmaker-policy.mjs';
import { isPlanningFamilyId, normalizeHousePlan } from './house-plans.mjs';

const relationshipIds = new Set(MATCHMAKER_RELATIONSHIPS.map(({ id }) => id));
const symmetricTypes = new Set(['marriage', 'engagement', 'friendship', 'feud']);
const MAX_PROPOSAL_NOTE_LENGTH = 1200;

const objectValue = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
export const hasPlanningText = value => typeof value === 'string' && value.trim().length > 0;
export const emptyPlanningDraft = () => ({ version: 1, traitsByFamily: {}, proposals: [], housePlans: [] });

export function validPlanningProposal(proposal) {
  return objectValue(proposal) && hasPlanningText(proposal.subjectId) && hasPlanningText(proposal.candidateId)
    && proposal.subjectId !== proposal.candidateId && relationshipIds.has(proposal.relationshipType)
    && typeof proposal.note === 'string' && proposal.note.length <= MAX_PROPOSAL_NOTE_LENGTH;
}

export function matchmakerProposalId({ subjectId, candidateId, relationshipType }) {
  if (relationshipType === 'guardianship') return JSON.stringify(['ward', candidateId, subjectId]);
  const people = [subjectId, candidateId];
  if (symmetricTypes.has(relationshipType)) people.sort();
  return JSON.stringify([relationshipType, ...people]);
}

export function normalizePlanningDraft(draft) {
  if (draft?.version !== 1 || !objectValue(draft.traitsByFamily) || !Array.isArray(draft.proposals)
    || !Object.entries(draft.traitsByFamily).every(([id, traits]) => isPlanningFamilyId(id)
      && Array.isArray(traits) && traits.every(hasPlanningText))
    || !draft.proposals.every(proposal => validPlanningProposal(proposal) && proposal.id === matchmakerProposalId(proposal))
    || (draft.housePlans !== undefined && !Array.isArray(draft.housePlans))) {
    throw new Error('Das gespeicherte Planungsformat ist ungültig.');
  }
  const housePlans = (draft.housePlans || []).map(normalizeHousePlan);
  if (new Set(housePlans.map(plan => plan.id)).size !== housePlans.length) {
    throw new Error('Die Planung enthält doppelte Kennungen für Hausentwürfe.');
  }
  return { ...draft, housePlans };
}

function missingEntries(current, incoming) {
  const ids = new Set(current.map(entry => entry.id));
  return incoming.filter(entry => {
    if (ids.has(entry.id)) return false;
    ids.add(entry.id);
    return true;
  });
}

function draftCounts({ proposals, housePlans, traitsByFamily }) {
  const traitLists = Object.values(traitsByFamily);
  return {
    proposals: proposals.length,
    housePlans: housePlans.length,
    families: traitLists.length,
    traits: traitLists.reduce((total, items) => total + items.length, 0)
  };
}

export function mergePlanningImport(current, incoming) {
  const proposals = missingEntries(current.proposals, incoming.proposals)
    .map(({ id, subjectId, candidateId, relationshipType, note }) => ({ id, subjectId, candidateId, relationshipType, note }));
  const housePlans = missingEntries(current.housePlans, incoming.housePlans);
  const traitsByFamily = {};
  const addedTraits = {};
  for (const [familyId, traits] of Object.entries(incoming.traitsByFamily)) {
    const existing = Object.hasOwn(current.traitsByFamily, familyId) ? current.traitsByFamily[familyId] : [];
    const known = new Set(existing);
    const additions = [...new Set(traits.map(trait => trait.trim()))].filter(trait => !known.has(trait));
    if (!additions.length) continue;
    traitsByFamily[familyId] = [...existing, ...additions];
    addedTraits[familyId] = additions;
  }
  return {
    state: {
      ...current,
      proposals: [...current.proposals, ...proposals],
      housePlans: [...current.housePlans, ...housePlans],
      traitsByFamily: { ...current.traitsByFamily, ...traitsByFamily }
    },
    counts: draftCounts(incoming),
    added: draftCounts({ proposals, housePlans, traitsByFamily: addedTraits })
  };
}
