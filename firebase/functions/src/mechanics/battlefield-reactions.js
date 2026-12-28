import {relocate} from '../generated/battlefield/field-geometry.js';
import {exposures} from '../generated/battlefield/field-hazards.js';
import {hazardReceipt} from './battlefield-exposure.js';
import { randomInt } from 'node:crypto';
import { sceneItemEvents } from '../generated/scene-items/scene-items-model.js';
import { applyItemChanges, fieldFromHistory } from '../generated/battlefield/field-state.js';
import { acceptsOpportunity, exitThreats, opportunityProfile, disengageReceipt } from '../generated/battlefield/field-opportunity.js';
import { fieldRoll } from '../generated/battlefield/field-actions.js';
import { revealAlongPath } from '../generated/battlefield/field-concealment.js';
import { updateSustainedLight } from '../generated/battlefield/field-light-actions.js';
import { availableMovement } from '../generated/battlefield/field-turn.js';
import { tokenFor } from '../generated/battlefield/field-geometry.js';
import { getDefaultActivationCosts, getPersistentCombatResources } from '../generated/combat/combat-action-economy.js';
import { applyCombatResolutionState } from '../generated/combat/combat-state-model.js';
import { validateCombatActorProfile } from '../generated/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../generated/combat/combat-resolution-service.js';
import { compactCombatResolutionForStorage } from './mechanical-resolution-storage.js';
import { ServerCombatDiceAdapter } from './server-combat-dice.js';

// Only previously confirmed instructions can spend someone else's reaction.
// No new reads after the first write, even on a path through several opponents.
export function reactionDescriptors(history, encounter, movers, normalizePersistence) {
  const result = new Map();
  if (!encounter || !movers.size) return result;
  const map = fieldFromHistory(history, encounter);
  for (const token of map?.enabled ? map.tokens : []) {
    if (!token.active || token.extra) continue;
    // Older free maps have no persisted mounted state. Read missing profiles once.
    if (!(map.movement==='free' && token.riding == null) &&
        ![...movers.keys()].some(id => acceptsOpportunity(token,id))) continue;
    const source = encounter.participants.get(token.id);
    if (!source?.persistence) continue;
    result.set(token.id,{ actorId:token.id, role:'opportunity', persistence:normalizePersistence(source.persistence,token.id) });
  }
  return result;
}

// Firestore may retry a transaction. The server owns every die, including its replay.
export function reactionDice(roll = sides => randomInt(1,sides+1)) {
  const rolls = new Map();
  return key => {
    let n=0;
    return new ServerCombatDiceAdapter(sides => {
      const id = key + '/' + n++ + '/' + sides;
      if (!rolls.has(id)) rolls.set(id,roll(sides));
      return rolls.get(id);
    });
  };
}

function attackProfile(profile) {
  const choice = opportunityProfile(profile);
  if (!choice?.action) return null;
  const costs = getDefaultActivationCosts('reaction');
  const action = { ...choice.action, activationType:'reaction', costs, spendAllRegularActions:false, followUpAttack:null };
  const attacker = { ...profile, weapon:choice.weapon, profileActionId:action.id, profileActionKind:'weapon',
    selectedAction:action, actionResolutionMode:'weapon-attack', attackModifier:action.attackModifier,
    damageModifier:action.damageModifier, resourceCosts:costs, actionCosts:costs };
  return validateCombatActorProfile(attacker).ready ? attacker : null;
}

function stageImpact(ctx, profile, receipt, isTarget) {
  const id = profile.characterId;
  const { persistence } = ctx.descriptors.get(id);
  if (!persistence.persistent) return;
  const state = ctx.states.get(id);
  const key = persistence.kind + ':' + persistence.recordId;
  const update = ctx.updates.get(key) || { record:ctx.records.get(key), entry:ctx.entries.get(key) };
  if (isTarget || receipt.actorHitPointSnapshot) update.hitPoints = state;
  const snapshot = isTarget ? receipt.targetResourceSnapshot : receipt.actorResourceSnapshot;
  // A spent reaction lives only in the scene. Do not rewrite the defender's sheet on a miss.
  if (snapshot && state?.resources && JSON.stringify(getPersistentCombatResources([],snapshot.before)) !==
      JSON.stringify(getPersistentCombatResources([],snapshot.after))) {
    update.resources = getPersistentCombatResources(update.record.combatProfile?.resources, state.resources);
  }
  if (isTarget ? receipt.targetInventorySnapshot : receipt.actorInventorySnapshot) {
    update.inventory = state.inventory;
    ctx.inventories.set(key,state.inventory);
  }
  if (update.hitPoints || update.inventory || update.resources) ctx.updates.set(key,update);
}

async function strike(ctx, step, exit) {
  const { map, move } = step;
  const attacker = attackProfile(ctx.profileFor(exit.id));
  if (!attacker) return;
  const target = ctx.profileFor(move.id);
  const key = [move.index,exit.step,exit.id,move.id].join('/');
  const projected = fieldRoll(map,attacker,target,{},[],[move.id],ctx.states);
  const service = new CombatResolutionService(ctx.dice(key));
  const result = await service.resolvePreparedAttack({ ...projected, description:'Gelegenheitsangriff' }, {
    opportunityAttack:true, skipChanneling:true, skipAmmunition:true, relationship:'enemy', encounter:ctx.encounter,
    distanceMeters:projected.distance, rulePeriods:ctx.periods, usedRuleFrequencyKeys:ctx.usedKeys(), sceneId:ctx.entryId
  });
  result.actorPersistence = ctx.encounter.participants.get(exit.id).persistence;
  result.targetPersistence = ctx.encounter.participants.get(move.id).persistence;
  result.opportunity = { from:exit.from, to:exit.to,step:exit.step };
  ctx.validateResult(result,attacker,target,'reaction/'+key);
  delete projected.info.from.concealed;
  updateSustainedLight(map,result);
  applyCombatResolutionState(ctx.states,result,ctx.sceneItems);
  applyItemChanges(map,sceneItemEvents({combatResolution:result}));
  stageImpact(ctx,attacker,result,false);
  stageImpact(ctx,target,result,true);
  (move.opportunities ||= []).push(compactCombatResolutionForStorage(result));
}

function applyExposure(ctx,move,contact){
  const target=ctx.profileFor(move.id);
  const receipt=hazardReceipt(target,contact,ctx.descriptors.get(move.id).persistence);
  (ctx.exposed??=new Set()).add(contact.key);
  applyCombatResolutionState(ctx.states,receipt);
  stageImpact(ctx,target,receipt,true);
  (move.exposures??=[]).push(receipt);
  return !!availableMovement(ctx.profileFor(move.id));
}

// Forced movement pays no movement points and never spends a defender's reaction.
export function forcedExposure(ctx,map,move){
  if(!ctx||!map.exposure)return;
  for(const event of exposures(map,move,ctx.profileFor(move.id),ctx.exposed)){
    if(!applyExposure(ctx,move,event))break;
  }
}

export async function resolveFieldMovement(ctx, step) {
  const { map, move, safe, token } = step;
  if (move.disengage) {
    move.disengageReceipt = disengageReceipt(ctx.profileFor(move.id));
    applyCombatResolutionState(ctx.states,move.disengageReceipt);
  }
  const charged=ctx.exposed??=new Set();
  const hazards=exposures(map,move,step.actor,charged);
  const exits = safe?[]:exitThreats(map,{...token,...move.from},move.path,id =>
    ctx.reactors.has(id) && acceptsOpportunity(tokenFor(map,id),move.id) ? ctx.profileFor(id) : null);
  const events=[...exits.filter(e=>e.ready),...hazards].sort((a,b)=>a.step-b.step);
  for (const exit of events) {
    if(exit.damageType){
      if(!applyExposure(ctx,move,exit)){step.interrupt(exit.step+1);return}
      continue;
    }
    relocate(token,exit.from);
    revealAlongPath(map,move.id,move.path.slice(0,exit.step));
    await strike(ctx,step,exit);
    if (!availableMovement(ctx.profileFor(move.id))) {
      step.interrupt(exit.step);
      return;
    }
  }
  relocate(token,move.to);
}
