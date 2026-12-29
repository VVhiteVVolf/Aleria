import {syncRiders} from '../generated/battlefield/field-metric.js';
import { crossingLength } from '../scene-elements/scene-element-traversal.js';
import { forcedExposure, resolveFieldMovement } from './battlefield-reactions.js';
import { nextChannelProgress } from '../generated/combat/combat-action-targeting.js';
import { areaPolicy, checkAreaSelection } from '../generated/battlefield/field-targets.js';
import { HttpsError } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import { getActiveCombatEncounter } from '../generated/combat/combat-encounter-model.js';
import { deriveSceneItems, sceneItemEvents } from '../generated/scene-items/scene-items-model.js';
import { configureField, fieldActor, fieldFromHistory, assignRoster, isDirector, applyItemChanges } from '../generated/battlefield/field-state.js';
import {firstFixture,arrival} from '../generated/battlefield/field-fixtures.js';
import { beginFieldTurn } from '../generated/battlefield/field-turn.js';
import { fieldRoll, checkItemReach } from '../generated/battlefield/field-actions.js';
import { finishAction } from '../generated/battlefield/field-surfaces.js';
import { nextMechanicalCommentOrderKey } from './mechanical-comment-order.js';

function validate(run) {
  try { return run(); }
  catch (error) {
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('failed-precondition', error.message);
  }
}

export function encounterField(auth, history, input, roster, entryId) {
  if (!input && !history.some(c => c.battlefield)) return null;
  const active = getActiveCombatEncounter(history);
  const old = fieldFromHistory(history, active);
  if (!active && old) for (const token of old.tokens) delete token.opportunity;
  if (!input) return old?.enabled ? validate(() => assignRoster(old, roster)) : null;
  if (!isDirector(auth.token?.aleriaRole)) throw new HttpsError('permission-denied', 'Nur die Spielleitung bearbeitet die Kampfkarte.');
  if (!entryId.includes('::session:')) throw new HttpsError('invalid-argument', 'Wähle eine interaktive Szene.');
  return validate(() => configureField(input, old, roster, deriveSceneItems(history)));
}

// A layout correction is its own GM event. It never closes a fight or reapplies its start bonuses.
export function saveFieldLayout({ transaction, commentRef, entryId, auth, history, allHistory, metadata, now }) {
  const active = getActiveCombatEncounter(history);
  if ((metadata.encounterId || '') !== (active?.encounterId || '')) throw new HttpsError('failed-precondition', 'Die Kampfliste hat sich geändert.');
  const battlefield = encounterField(auth, history, metadata.battlefield, active?.participants.values(), entryId);
  if (!metadata.battlefield || !battlefield) throw new HttpsError('invalid-argument', 'Die Karte fehlt.');
  transaction.create(commentRef, {
    entryId, battlefield, charName: 'Spielleitung', characterId: '', narrator: true,
    text: battlefield.enabled ? 'Kampfkarte aktualisiert.' : 'Kampfkarte deaktiviert.',
    commentMode: 'battlefield', commentKind: 'battlefield', commentSegments: null,
    serverValidatedMechanics: true, mechanicalAudit: true, createdBy: auth.uid, createdByRole: auth.token.aleriaRole,
    orderKey: nextMechanicalCommentOrderKey(allHistory, null, now), createdAtClient: now, activityAtClient: now,
    activityAt: FieldValue.serverTimestamp(), schemaVersion: 3, ts: FieldValue.serverTimestamp()
  });
}

export function fieldMoveDescriptors(metadata, encounter, normalizePersistence) {
  const result = new Map();
  for (const s of metadata.commentSegments || []) {
    if (!s.battlefieldOrder) continue;
    const id = fieldActor(s, metadata.characterId);
    const participant = encounter?.participants.get(id);
    if (!participant || participant.status !== 'active' || !String(s.text || '').trim() || s.narrator ||
        s.combatAction && s.combatAction.actorId !== id || ![s.characterId, s.sceneActorId].includes(id)) {
      throw new HttpsError('failed-precondition', 'Der Kartenauftrag gehört zu keiner aktiven Figur dieses Abschnitts.');
    }
    result.set(id, { role: 'movement', actorId: id, persistence: normalizePersistence(participant.persistence, id) });
  }
  return result;
}

// A stationary companion can share sight without spending a reaction. Read
// their current profile only on a party map, using the confirmed roster.
export function partySightDescriptors(history,encounter,actors,normalizePersistence){
  if(!encounter||!actors.size)return [];
  const saved=history.findLast(c=>c.battlefield&&c.serverValidatedMechanics&&!c.importedHistoricalMechanics)?.battlefield;
  if(!saved?.enabled||saved.fog!=='party')return [];
  const groups=new Set([...actors.keys()].map(id=>encounter.participants.get(id)?.partyId));
  const observers=[];
  for(const {actorId,partyId,status,persistence} of encounter.participants.values()){
    if(!partyId||partyId==='neutral'||!groups.has(partyId)||actors.has(actorId)||status!=='active'||!persistence)continue;
    observers.push({actorId,role:'observer',persistence:normalizePersistence(persistence,actorId)});
  }
  return observers;
}

export function fieldTransaction({ history, encounter, metadata, profileFor, states, entries = [], entryFields = [], onStop }) {
  const map = fieldFromHistory(history, encounter);
  const segments = metadata.commentSegments;
  if (!map?.enabled || !encounter) {
    if (segments.some(s => s.battlefieldOrder)) throw new HttpsError('failed-precondition', 'Die Kampfkarte ist nicht mehr aktiv.');
    if (!map?.enabled || !segments.some(s => s.inventoryUse?.source === 'scene')) return null;
  }
  // Only a combat entry that this same transaction resolves and pays for
  // can extend movement. Draft fields on speech or movement alone grant nothing.
  const paid = new Map(entries.filter(e => e.primary).map(e => [e.index, e]));
  syncRiders(map,profileFor);
  const turn = beginFieldTurn(map, segments, metadata.characterId, profileFor, (segment, index, id) => {
    const entry = paid.get(index);
    if (!entry || entry.submitted.actorId !== id) return '';
    return segment.combatAction?.profileActionId || entry.submitted.profileActionId;
  });
  let group = [], exposure;
  return {
    map,
    advance: (index, beforeMove) => validate(() => turn.advance(index, beforeMove)),
    stopped:turn.stopped,
    async advanceWithReactions(index, beforeMove, ctx) {
      try {
        for (const step of turn.orders(index,beforeMove)) {
          const length = Math.min(firstFixture(map,step.move.path),crossingLength(entryFields,step.move.from,step.move.path,step.move.id,encounter));
          if (length < Infinity) step.interrupt(length);
          await resolveFieldMovement(ctx,step);
          arrival(map,step.move);
          if (step.move.stopped) onStop?.(step.move, states.get(step.move.id)?.current !== 0);
        }
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw new HttpsError('failed-precondition',error.message);
      }
    },
    pickup: (actorId,itemId,actor,entry,use,definitions) => validate(() => checkItemReach(map,actorId,itemId,{
      actor,entry,history,encounter,definitions,operation:use?.operation,paymentResource:use?.paymentResource
    })),
    roll(actor, target, segment, sources, ids) {
      return validate(() => {
        if (!group.length) {
          const duration = Number(actor.selectedAction?.channelComments) || 0;
          const preparing = duration > 1 && nextChannelProgress(actor,duration) < duration;
          const planned = preparing && areaPolicy(actor.selectedAction) ? segment.combatAction?.targetIds : null;
          if (preparing && (ids.length !== 1 || planned && (!Array.isArray(planned) || planned[0] !== ids[0])))
            throw Error('Die Vorbereitung benötigt einen gemeinsamen Zielbereich und genau einen Beitrag.');
          exposure = checkAreaSelection(map, actor, segment.battlefieldOrder, planned || ids);
        }
        return fieldRoll(map, actor, target, segment, sources, ids, states, exposure, turn.approach(actor.characterId));
      });
    },
    hit(info, action, resolution, segment, last, ctx) {
      group.push({ info, action, resolution, order: segment.battlefieldOrder });
      if (last || resolution.actionType === 'channeling') {
        const index = segments.indexOf(segment);
        const hiddenStop = (from,path,id)=>crossingLength(entryFields,from,path,id,encounter);
        for (const move of finishAction(map,group,hiddenStop)) {
          if (move.stopped) turn.stopped.add(move.id);
          forcedExposure(ctx,map,move);
          arrival(map,move);
          if (move.stopped) onStop?.({...move,index}, states.get(move.id)?.current !== 0);
          turn.movements.push({...move,index});
        }
        for (const hit of group) applyItemChanges(map, sceneItemEvents({ combatResolution: hit.resolution }));
        group = [];
      }
    },
    finish(stored) {
      validate(() => turn.finish());
      syncRiders(map,profileFor);
      for (const segment of stored) {
        const event = segment.inventoryUse?.sceneItemEvent;
        if (event) applyItemChanges(map, [event]);
      }
      return { battlefield: map, battlefieldMoves: turn.movements };
    }
  };
}
