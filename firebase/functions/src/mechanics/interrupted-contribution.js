import { fieldActor } from '../generated/battlefield/field-state.js';
import { CREATURE_TURN_END_ID } from '../generated/combat/combat-creature-actions.js';

// Keep request indices stable during validation (including retries). Only the
// submitting browser needs the original indices to recover its unsent prose.
export function interruptedContribution(source, fallback) {
  const segments = source.slice();
  const removed = new Set(), anchors = new Set(), deferred = new Set();
  function stop(move, alive) {
    const { id, index } = move;
    for (let i = index; i < source.length; i++) {
      const segment = source[i];
      if (fieldActor(segment, fallback) !== id) continue;
      const action = segment.combatAction?.profileActionId || segment.combatResolution?.profileActionId;
      const pendingAction = action || segment.combatResolution || segment.skillResolution || segment.inventoryUse || segment.skillChallenge;
      if (i === index) {
        // A forced move belongs to an already resolved attack. Dash and
        // disengage have likewise been paid for before the path is walked.
        if (move.kind || ['combat:dash', 'combat:disengage'].includes(action)) continue;
        if (pendingAction) {
          anchors.add(i);
          deferred.add(i);
        }
        continue;
      }
      if (action === CREATURE_TURN_END_ID && alive && !segment.battlefieldOrder) continue;
      if (!pendingAction && !segment.battlefieldOrder && ['foreignvoice','twins','narrator'].includes(segment.kind)) continue;
      removed.add(i);
      if (action !== CREATURE_TURN_END_ID) deferred.add(i);
      // Neither the scene clock nor the ground/torch clock may tick here.
      segments[i] = { characterId:id, text:'', durationSeconds:0 };
    }
  }
  const skipped = i => removed.has(i) || anchors.has(i);
  const timed = list => removed.size ? list.map((s, i) => removed.has(i) ? segments[i] : s) : list;
  function finish(list, moves = []) {
    if (!moves.some(move => move.stopped)) return list;
    const published = [], positions = new Map();
    for (const [i, segment] of list.entries()) {
      if (removed.has(i)) continue;
      positions.set(i, published.length);
      if (anchors.has(i)) {
        // The movement has a receipt even if its attached spell or attack
        // never happened. Keep the receipt without leaking the intended text.
        const anchor = { kind:'action', commentKind:'action', mechanicMode:'normal', text:'Bewegung unterbrochen.' };
        for (const key of ['characterId','actorId','sceneActorId','charName','actorType','durationSeconds']) {
          if (segment[key] != null) anchor[key] = segment[key];
        }
        published.push(anchor);
      } else {
        published.push(segment);
      }
    }
    for (const move of moves) {
      move.index = positions.get(move.index);
      if (move.stopped && !move.kind) delete published[move.index].battlefieldOrder;
    }
    return published;
  }
  return { segments, stop, skipped, timed, finish, draftIndexes: () => [...deferred].sort((a,b) => a-b) };
}
