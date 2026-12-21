import test from 'node:test';
import assert from 'node:assert/strict';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';
import { estimateCombatHitChance } from '../modules/combat/combat-action-estimates.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { overlayCombatHitPointState } from '../modules/combat/combat-state-model.js';
import { applyChallengeCombatBenefits } from '../modules/herausforderung/herausforderung-combat-effects.js';
import { applyPeriodicConditionDamage } from '../modules/combat/combat-condition-periodic.js';
import { beginCriticalContribution } from '../modules/combat-critical/combat-critical-lifecycle.js';
import { createCriticalConsequence } from '../modules/combat-critical/combat-critical-model.js';
import { assessAction } from '../modules/battlefield/field-actions.js';
import { createField,assignRoster } from '../modules/battlefield/field-state.js';

const actor=resolveCombatProfile({id:'a',name:'Duncan'});
const target=resolveCombatProfile({id:'b',name:'Gildas',combatProfile:{hitPoints:{current:60,maximumOverride:60},
  armorClass:{override:99}}});
const defence={...target,temporaryHitPoints:18,damageAffinities:[{damageType:'Wucht',response:'immune'}]};
const battle=(...ids)=>({active:true,encounterId:'battle',participants:new Map(['a','b'].map(id=>[id,
  {actorId:id,status:'active',partyId:id,name:id,godMode:ids.includes(id)}]))});
const service=fixed=>new CombatResolutionService(new SeededCombatDice(1,fixed));

test('God mode is encounter-scoped. It defeats through temporary HP and immunity without waiving action costs or weapon reach',async()=>{
  const encounter=battle('a');
  const r=await service(1).resolveAttack({actor,target:{...defence,combat:{canActAtZeroHitPoints:true}}},{encounter});
  assert.equal(r.attack.naturalRoll,1);
  assert.equal(r.attack.hit,true);
  assert.equal(r.attack.criticalFailure,false);
  assert.equal(r.targetSnapshot.hitPointsAfter,0);
  assert.equal(r.targetSnapshot.temporaryHitPointsAfter,0);
  assert.equal(r.damage.total,78);
  assert.equal(r.defeat.godMode,true);
  assert.equal(r.resourceCosts.find(cost=>cost.resourceId==='action').amount,1);
  const map=assignRoster(createField(true),encounter.participants.values());
  const empowered=overlayCombatHitPointState(actor,{godModeEncounterId:'battle'});
  assert.equal(estimateCombatHitChance(actor,target,{encounter}).probability,1);
  assert.equal(estimateCombatHitChance(empowered,target).probability,1);
  assert.match(assessAction(map,empowered,'b').error,/nahe genug/);
  const normal=await service(1).resolveAttack({actor,target},{encounter:{...encounter,active:false}});
  assert.equal(normal.attack.hit,false);
  assert.equal(actor.godMode,undefined);
});

test('An offensive manoeuvre counts as a hit. Helpful actions against another side do not',async()=>{
  const encounter=battle('a');
  const use=type=>service(1).resolveAttack({actor:{...actor,profileActionKind:'technique',
    selectedAction:{...actor.selectedAction,nonDamaging:true,effects:[{id:'choice',type,target:'target',amount:3,on:'hit'}]}},
    target:{...target,currentHitPoints:18}},{encounter});
  const strike=await use('debuff');
  assert.equal(strike.attack.godModeHit,true);
  assert.equal(strike.defeat.godMode,true);
  assert.equal(strike.targetSnapshot.hitPointsAfter,0);
  const aid=await use('healing');
  assert.equal(aid.attack.godModeHit,undefined);
  assert.ok(aid.targetSnapshot.hitPointsAfter>=18);
});

test('Defence wins against a second god, critical attacks, periodic loss and trap damage',async()=>{
  for (const encounter of [battle('b'),battle('a','b')]) {
    const r=await service(20).resolveAttack({actor,target:defence},{encounter});
    assert.equal(r.attack.hit,true);
    assert.equal(r.attack.godModeProtected,true);
    assert.equal(r.damage.total,0);
    assert.equal(r.defeat,null);
    assert.equal(r.targetSnapshot.hitPointsAfter,60);
    assert.equal(r.targetSnapshot.temporaryHitPointsAfter,18);
    assert.equal(createCriticalConsequence(r,{encounter:{...encounter,criticalEffectsVersion:1},roll:8,actor,target}),null);
  }
  const state={current:60,maximum:60,temporary:18,godModeEncounterId:'battle',temporaryConditions:[
    {active:true,name:'Wunde',criticalPeriodicLoss:4,id:'injury'},
    {active:true,name:'Blutung',id:'bleed',presetId:'bleeding',periodicDamage:{amount:1,group:'bleeding'}}]};
  const states=new Map([['b',state]]), comment={characterId:'b',commentKind:'speech',text:'Bleibt stehen.'};
  assert.deepEqual(beginCriticalContribution(states,comment),[]);
  assert.deepEqual(applyPeriodicConditionDamage(states,comment),[]);
  const trap=await applyChallengeCombatBenefits({actorId:'b',recipients:new Map([['b',{state,profile:target}]]),
    benefits:{combatEffects:[{type:'damage',effectId:'trap',amount:150,damageType:'Feuer'}]}});
  assert.equal(trap.results[0].applied.incoming,0);
  assert.equal(trap.snapshots[0].after.current,60);
  assert.equal(trap.snapshots[0].after.temporary,18);
  const unprotected=new Map([['b',{...state,godModeEncounterId:undefined}]]);
  assert.equal(beginCriticalContribution(unprotected,comment)[0].loss,4);
  assert.equal(applyPeriodicConditionDamage(unprotected,comment)[0].loss,1);
});

test('A fireball defeats enemies even with a natural 20 on the save. Allies and healing never trigger instant defeat',async()=>{
  const caster=id=>resolveCombatProfile({id:'a',name:'Duncan',combatProfile:{progression:{level:20},magic:{
    enabled:true,casterTier:'full',spells:[createCatalogSpell(id)]}}},{actionId:'spell:'+id,segmentKind:'spell'});
  const encounter=battle('a');
  const fire=caster('elemente-feuerball');
  const enemy=await service(20).resolveAttack({actor:fire,target},{encounter,relationship:'enemy'});
  assert.equal(enemy.attack.saveSucceeded,false);
  assert.equal(enemy.defeat.godMode,true);
  const friendly=battle('a');
  friendly.participants.get('b').partyId='a';
  const friend=await service(20).resolveAttack({actor:fire,target},{encounter:friendly,relationship:'enemy'});
  assert.equal(friend.attack.godModeHit,undefined);
  assert.ok(friend.targetSnapshot.hitPointsAfter>0);
  const healed=await service(4).resolveAttack({actor:caster('restitution-heilendes-wort'),target:{...target,currentHitPoints:20}},{encounter});
  assert.ok(healed.targetSnapshot.hitPointsAfter>20);
  assert.equal(healed.defeat,null);
});
