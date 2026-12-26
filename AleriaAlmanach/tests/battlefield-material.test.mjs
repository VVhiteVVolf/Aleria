import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTypedCombatDamage } from '../modules/combat/combat-effect-model.js';
import { weaponMetal } from '../modules/combat/combat-creature-traits.js';
import { pendingFieldResponse } from '../modules/battlefield/field-triggers.js';

const hit=(profile,weaponMaterial,damage=6,state={current:18,maximum:18,temporary:0})=>
  applyTypedCombatDamage(state, damage, profile, {damageType:'Stich',weaponMaterial});

test('Nur eine ausgewiesene Tenebritklinge gegen magische Kreaturen verdoppelt den Waffenschaden',()=>{
  const alloy=weaponMetal({properties:'Finesse · Tenebrit'});
  assert.equal(alloy,'tenebrit');
  assert.equal(weaponMetal({name:'Tenebritspuren'}),'');
  assert.equal(weaponMetal({name:'Tenebrium'}),'tenebrium');
  assert.equal(hit({magic:{enabled:true}},alloy).after.current,12);
  assert.equal(hit({encounterTags:['magische-kreatur']},alloy).after.current,6);
  assert.equal(hit({encounterTags:['magische-kreatur']},'').after.current,12);
  assert.equal(hit({godMode:true,encounterTags:['magische-kreatur']},alloy).after.current,18);
});
test('Tenebrit durchdringt die Bindung und verdoppelt auch bei Stich nur einmal',()=>{
  const creature={encounterTags:['tenebrit-gebunden'],damageAffinities:[{damageType:'Stich',response:'immune'},
    {damageType:'Tenebrium',response:'vulnerable'}]};
  assert.equal(hit(creature,'').after.current,18);
  assert.equal(hit(creature,'tenebrit').after.current,6);
  creature.damageAffinities[0].response='resistant';
  assert.equal(hit(creature,'tenebrit').after.current,6);
  const survived=hit(creature,'',100,{current:7,maximum:18,temporary:2});
  assert.deepEqual(survived.after,{current:1,maximum:18,temporary:0});
  assert.equal(survived.hitPointDamage,6);
  assert.equal(survived.defeated,false);
  assert.equal(hit(creature,'tenebrit',1,survived.after).defeated,true);
});
test('Eine offene Reaktion aus einem beendeten Kampf blockiert keinen Erkundungsweg',()=>{
  const c={id:'a',serverValidatedMechanics:true,herausforderungTransaction:{fieldEntrant:'A'},herausforderung:{
    activation:{field:{mode:'enter'}},combatBound:true,combatContext:{encounterId:'first'},approaches:[{approachId:'a'}]}};
  assert.equal(pendingFieldResponse([c],'A',{active:true,encounterId:'first'}),c);
  assert.equal(pendingFieldResponse([c],'A'),undefined);
  assert.equal(pendingFieldResponse([c],'A',{active:true,encounterId:'second'}),undefined);
});
