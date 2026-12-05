import { createRecordId } from '../../../Stammbäume/assets/js/domain/family-schema.js';
import { isPlanningFamilyId, normalizeHousePlan, validateHousePlanParticipants } from './house-plans.mjs';
import {
  emptyPlanningDraft, hasPlanningText, matchmakerProposalId,
  mergePlanningImport, normalizePlanningDraft, validPlanningProposal
} from './planning-draft.mjs';

export { matchmakerProposalId };
export const MATCHMAKER_STORAGE_KEY = 'aleria.partnerwahl.v1';

function browserStorage() {
  try { return globalThis.localStorage; }
  catch { return undefined; }
}

export function createMatchmakerPlanningStore({ storage = browserStorage() } = {}) {
  let memory = emptyPlanningDraft();
  let memoryOnly = !storage;

  function current() {
    if (memoryOnly) return memory;
    try {
      const saved = storage.getItem(MATCHMAKER_STORAGE_KEY);
      memory = saved ? normalizePlanningDraft(JSON.parse(saved)) : emptyPlanningDraft();
    } catch {
      // Keep any unreadable saved draft intact. New edits remain in this tab.
      memoryOnly = true;
    }
    return memory;
  }

  function result(ok, message = '') {
    return { ok, state: structuredClone(memory), persisted: !memoryOnly, message };
  }

  function commit(draft) {
    memory = draft;
    if (!memoryOnly) {
      try { storage.setItem(MATCHMAKER_STORAGE_KEY, JSON.stringify(draft)); }
      catch { memoryOnly = true; }
    }
    return result(true, memoryOnly ? 'Die Planung bleibt in dieser geöffneten Ansicht.' : '');
  }

  function stageImport(incoming) {
    const draft = current();
    try { return { ok: true, message: '', ...mergePlanningImport(draft, normalizePlanningDraft(incoming)) }; }
    catch (error) { return { ok: false, message: error.message }; }
  }

  return {
    getState: () => structuredClone(current()),

    setFamilyTraits(familyId, ids) {
      const draft = current();
      if (!isPlanningFamilyId(familyId) || !Array.isArray(ids) || !ids.every(hasPlanningText)) {
        return result(false, 'Bitte wähle eine Familie und gültige Merkmale.');
      }
      const traits = [...new Set(ids.map(id => id.trim()))];
      const traitsByFamily = { ...draft.traitsByFamily };
      if (traits.length) traitsByFamily[familyId] = traits;
      else delete traitsByFamily[familyId];
      return commit({ ...draft, traitsByFamily });
    },

    saveProposal({ subjectId, candidateId, relationshipType, note = '' } = {}) {
      const draft = current();
      const entry = { subjectId, candidateId, relationshipType, note };
      if (!validPlanningProposal(entry)) return result(false, 'Bitte prüfe die Personen und die Länge der Notiz.');
      const proposal = { ...entry, note: note.trim(), id: matchmakerProposalId(entry) };
      const proposals = [proposal, ...draft.proposals.filter(item => item.id !== proposal.id)];
      return commit({ ...draft, proposals });
    },

    removeProposal(id) {
      const draft = current();
      return commit({ ...draft, proposals: draft.proposals.filter(item => item.id !== id) });
    },

    saveHousePlan(input, { index, previousId = input?.id } = {}) {
      const draft = current();
      if (previousId && !draft.housePlans.some(plan => plan.id === previousId)) {
        return result(false, 'Der ausgewählte Hausentwurf ist nicht mehr vorhanden.');
      }
      const id = previousId || createRecordId('house-plan', draft.housePlans.map(plan => plan.id));
      let plan;
      try {
        plan = normalizeHousePlan({ ...input, id });
        validateHousePlanParticipants(plan, index);
      } catch (error) {
        return result(false, error.message);
      }
      const housePlans = previousId ? draft.housePlans.map(item => item.id === id ? plan : item) : [plan, ...draft.housePlans];
      return commit({ ...draft, housePlans });
    },

    removeHousePlan(id) {
      const draft = current();
      const housePlans = draft.housePlans.filter(plan => plan.id !== id);
      return housePlans.length === draft.housePlans.length ? result(true) : commit({ ...draft, housePlans });
    },

    previewImport(incoming) {
      const { ok, message, counts, added } = stageImport(incoming);
      return ok ? { ok, message, counts, added } : { ok, message };
    },

    importDraft(incoming) {
      const { ok, message, state, counts, added } = stageImport(incoming);
      if (!ok) return result(false, message);
      const changed = added.proposals || added.housePlans || added.traits;
      return { ...(changed ? commit(state) : result(true)), counts, added };
    }
  };
}
