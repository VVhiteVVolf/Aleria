import test from 'node:test';
import assert from 'node:assert/strict';
import { createField, readField } from '../modules/battlefield/field-state.js';
import { syncRiders, bodySize, reachMetres } from '../modules/battlefield/field-metric.js';
import { onMap, metricPoint } from '../modules/battlefield/field-hex.js';
import { freeRoutes } from '../modules/battlefield/field-walk.js';
import { visibleFieldResults, renderFieldMove } from '../modules/battlefield/field-board.js';
import { reactionControls } from '../modules/battlefield/field-reaction-view.js';
import { checkSpellFacts } from '../modules/combat/combat-spell-delivery.js';
import { availableMovement } from '../modules/combat/combat-movement.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';
import { briefCombatResult } from '../modules/combat/ui/combat-evaluation-model.js';
import { attachCreatureEscape } from '../modules/combat/combat-creature-actions.js';
import { COMBAT_WAIT_ACTION } from '../modules/combat/combat-wait-action.js';

function field() {
  const map={...createField(),movement:'free',ambient:'dark'};
  map.tokens=['a','b'].map((id,i)=>({id,name:id,partyId:id,active:true,...onMap(map,{x:3+i*5,y:5})}));
  return map;
}

test('A stationary mount occupies the same space from both directions without changing the configured base size',()=>{
  const map=field(), rider={combat:{mounted:true}}, foot={combat:{}};
  map.tokens[0].diameter=1.1;
  syncRiders(map,id=>id==='a'?rider:foot);
  const loaded=readField(map);
  const [a,b]=loaded.tokens;
  assert.equal(bodySize(a),2);
  assert.equal(reachMetres(loaded,a,b),2);
  const route=(actor,x,profile)=>freeRoutes(loaded,actor,profile).route(onMap(loaded,{x,y:5}));
  assert.equal(!!route(a,6.8,rider),false);
  assert.equal(!!route(b,4.2,foot),false);
  syncRiders(loaded,()=>foot);
  assert.equal(bodySize(a),1.1);
  assert.ok(route(b,4.2,foot));
});

test('A public area receipt reveals neither a hidden name nor its roll count',()=>{
  const map=field();
  const [a,b]=map.tokens;
  b.concealed=true;
  const rolls=[{actorId:'a',targetId:'a',targetName:'Anna',multiTargetCount:2},
    {actorId:'a',targetId:'b',targetName:'Geheim',multiTargetCount:2}];
  const visible=visibleFieldResults(map,rolls);
  assert.equal(visible.length,1);
  assert.equal(visible[0].multiTargetCount,1);
  assert.equal(rolls[0].multiTargetCount,2);
  const note=renderFieldMove({serverValidatedMechanics:true,battlefield:map,battlefieldMoves:[],
    commentSegments:[{battlefieldOrder:{aim:b},combatResolutions:rolls}]},0);
  assert.match(note,/Anna/);
  assert.doesNotMatch(note,/Geheim/);
  b.concealed=false;
  assert.equal(visibleFieldResults(map,rolls).length,2);
});

test('The path warns about danger regardless of the actual reaction order',()=>{
  const map=field();
  const [origin,enemy]=map.tokens;
  const output=ready=>reactionControls({map,origin,movement:{path:[enemy]},threats:[{name:'B',from:origin,to:enemy,ready}]},
    {opportunity:'hold'},{actor:{characterId:'a'}},p=>String(metricPoint(map,p).x));
  assert.equal(output(true),output(false));
  assert.match(output(true),/Gelegenheitsangriffe möglich/);
});

test('Waiting while held never rolls dice without an explicit request',async()=>{
  const held={id:'griff',restraint:{dc:14}};
  const original={};
  const receipt=await attachCreatureEscape(original,{selectedAction:COMBAT_WAIT_ACTION,temporaryConditions:[held],currentHitPoints:18},null,{});
  assert.equal(receipt,original);
  assert.equal(availableMovement({temporaryConditions:[held],movement:18}),0);
});

function casting(id,hp=40,level=1){
  const actor=resolveCombatProfile({id:'a',name:'A',combatProfile:{progression:{level:20},hitPoints:{current:40,maximumOverride:40},
    magic:{enabled:true,casterTier:'full',spells:[createCatalogSpell(id)]}}},
    {actionId:'spell:'+id,segmentKind:'spell',castLevel:level});
  const target=resolveCombatProfile({id:'b',name:'B',combatProfile:{hitPoints:{current:hp,maximumOverride:hp},armorClass:{override:12}}});
  return {actor,target};
}

test('Erdgriff needs the agreed terrain and only a failed save blocks movement',async()=>{
  for(const grade of [1,2,3]){
    const {actor,target}=casting('elementarismus-erdgriff',40,grade);
    assert.throws(()=>checkSpellFacts(actor.selectedAction,'',target),/Lehm/);
    checkSpellFacts(actor.selectedAction,'b',target);
    for(const roll of [2,20]){
      const r=await new CombatResolutionService(new SeededCombatDice(1,roll)).resolveAttack({actor,target});
      const conditions=r.targetConditionSnapshot?.after||[];
      assert.equal(r.attack.saveSucceeded,roll===20);
      assert.equal(availableMovement({movement:18,temporaryConditions:conditions}),roll===20?18:0);
      if(roll===2)assert.match(briefCombatResult(r),/Erdgriff für 1 Beitrag/);
    }
  }
});

test('Göttliches Wort checks current health and applies only the conditions for that target',async()=>{
  for(const [hp,count] of [[51,0],[50,1],[41,1],[40,2],[31,2],[30,3]]){
    const {actor,target}=casting('celestial-goettliches-wort',hp,7);
    if(!count){
      assert.throws(()=>checkSpellFacts(actor.selectedAction,'b',target),/50/);
      continue;
    }
    checkSpellFacts(actor.selectedAction,'',target);
    const r=await new CombatResolutionService(new SeededCombatDice(1,2)).resolveAttack({actor,target});
    const conditions=r.targetConditionSnapshot?.after||[];
    assert.deepEqual(conditions.map(c=>c.presetId),['deafened','blinded','stunned'].slice(0,count));
    assert.deepEqual(conditions.map(c=>c.durationModel.remainingActorComments),[3,3,1].slice(0,count));
  }
});
