import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile, validateCombatActorProfile } from '../modules/combat/combat-profile-resolver.js';
import { getSavingThrowRollModes } from '../modules/combat/combat-profile-model.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { getActionGroups } from '../modules/combat/ui/combat-action-card.js';
import { advanceConditionForComment } from '../modules/combat/combat-condition-duration.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';
import { assessAction } from '../modules/battlefield/field-actions.js';
import { createField,assignRoster } from '../modules/battlefield/field-state.js';
import { finishAction } from '../modules/battlefield/field-surfaces.js';
import { movementBudget } from '../modules/battlefield/field-turn.js';

const service = new CombatResolutionService(new SeededCombatDice(1,14));
const character = (id, actionId,extra={}) => resolveCombatProfile({id,name:id,...extra},{actionId,segmentKind:'combataction'});
const resolve = (actor,target=actor) => service.resolveAttack({actor,target});
const withCondition = (profile,condition) => ({...profile,conditions:[condition],temporaryConditions:[condition]});
const map = () => assignRoster(createField(true),['a','b'].map(actorId=>({actorId,name:actorId,partyId:'team',status:'active'})));

test('Basis is derived for untrained characters, casters and creatures, with individual art and regular costs',()=>{
  for (const extra of [{},{combatProfile:{magic:{enabled:true}}},{entityType:'creature'}]) {
    const actor = character('a','combat:dash',extra);
    const entries = getActionGroups(actor).get('kind:base').map(c=>c.action);
    assert.deepEqual(entries.map(c=>c.id).sort(),['combat:dash','combat:disengage','combat:dodge','combat:help','combat:hide','combat:stabilize','combat:wait']);
    assert.equal(new Set(entries.map(c=>c.image)).size,7);
    for(const action of entries) {
      assert.match(action.image,/attacks\/basis-.+\.webp$/);
      assert.deepEqual(action.costs.map(c=>[c.resourceId,c.amount]),action.kind==='wait'?[]:[['action',1]]);
    }
    assert.ok(validateCombatActorProfile(actor).ready);
    assert.equal(movementBudget(actor,1),2*actor.movement);
    assert.equal(movementBudget({...actor,temporaryConditions:[{presetId:'restrained'}]},1),0);
    assert.equal(actor.actions.some(a=>a.kind==='torch'),false);
  }
});

test('Dodge penalizes visible attackers, helps dexterity saves and requires mobility',async()=>{
  const a=character('a','combat:dodge'), b=character('b');
  const dodge=(await resolve(a)).targetConditionSnapshot.after[0];
  const guarded=withCondition(a,dodge);
  assert.ok(getSavingThrowRollModes(guarded,'dexterity').includes('advantage'));
  assert.ok(!getSavingThrowRollModes(guarded,'strength').includes('advantage'));
  assert.equal((await resolve(b,guarded)).attack.rollMode,'disadvantage');
  assert.equal((await resolve({...b,fieldConcealed:true},guarded)).attack.rollMode,'normal');
  assert.equal((await resolve(b,{...guarded,movement:0})).attack.rollMode,'normal');
  assert.equal(advanceConditionForComment(dodge,'a',new Set(['b'])).expired,false);
  assert.equal(advanceConditionForComment(dodge,'a',new Set(['a'])).expired,true);
});

test('Help checks adjacency, party and self targeting and is consumed by one attack',async()=>{
  const a=character('a','combat:help'), b=character('b');
  await assert.rejects(resolve(a),/andere Figur/);
  const field=map();
  Object.assign(field.tokens[1],{x:11,y:6});
  assert.match(assessAction(field,a,'b').error,/nahe/);
  field.tokens[1].x=field.tokens[0].x+1;
  assert.ok(!assessAction(field,a,'b').error);
  field.tokens[1].partyId='other';
  assert.match(assessAction(field,a,'b').error,/Seite/);
  const help=(await resolve(a,b)).targetConditionSnapshot.after[0];
  const attack=await resolve(withCondition(b,help),a);
  assert.equal(attack.attack.rollMode,'advantage');
  assert.deepEqual(attack.actorConditionSnapshot.after,[]);
});

test('Hiding on the field requires darkness and light reveals the hidden figure',async()=>{
  const field=map(), a=character('a','combat:hide');
  assert.match(assessAction(field,a,'a').error,/dunkles Feld/);
  field.ambient='dark';
  const info=assessAction(field,a,'a');
  const action=a.selectedAction;
  finishAction(field,[{info,action,resolution:await resolve(a)}]);
  assert.equal(field.tokens[0].concealed,true);
  const b=character('b','combat:wait');
  const light=assessAction(field,b,'b');
  finishAction(field,[{info:light,action:b.selectedAction,resolution:{torchLight:{carrier:'b',seconds:3600}}}]);
  assert.ok(!field.tokens[0].concealed);
});

test('Stabilisieren stops bleeding but grants no hit points and cannot be stacked',async()=>{
  const a=character('a','combat:stabilize'), b={...character('b'),currentHitPoints:0,temporaryConditions:[{presetId:'bleeding'}]};
  const result=await resolve(a,b);
  const conditions=result.targetConditionSnapshot.after;
  assert.deepEqual(conditions.map(c=>c.sourceConditionId),['base-stable']);
  assert.equal(conditions[0].endsOnHealing,true);
  await assert.rejects(async()=>resolve(a,{...b,temporaryConditions:conditions}),/stabilisierte/);
  await assert.rejects(async()=>resolve(a,{...b,currentHitPoints:1}),/0 TP/);
});
