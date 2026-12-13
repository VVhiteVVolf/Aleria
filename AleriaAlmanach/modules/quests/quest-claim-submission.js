import { isDefinitiveRejection } from '../core/callable-rejection.js';

// Keep an unanswered request per run and user, including its original revision.
// The server checks its receipt before testing the revision on a retry.
export function createQuestClaimSubmission(commit, makeId = () => crypto.randomUUID()) {
  const pending = new Map(), running = new Set();
  return async (run, uid) => {
    const key = JSON.stringify([uid, run.id]);
    if (running.has(key)) throw Error('Die Übergabe wird gerade geprüft.');
    const request = pending.get(key) || { action: 'claim', id: run.id, expectedRevision: run.revision, operationId: makeId() };
    pending.set(key, request);
    running.add(key);
    try {
      const result = await commit(request);
      pending.delete(key);
      return result;
    } catch (error) {
      if (isDefinitiveRejection(error)) pending.delete(key);
      throw error;
    } finally {
      running.delete(key);
    }
  };
}
