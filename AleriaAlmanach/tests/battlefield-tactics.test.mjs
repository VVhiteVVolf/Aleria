import test from 'node:test';
import assert from 'node:assert/strict';
import { getCombatRollContext } from '../modules/combat/combat-resolution-service.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { assignRoster } from '../modules/battlefield/field-state.js';
import { actionGeometry, assessAction, fieldRoll } from '../modules/battlefield/field-actions.js';
import { stepCost, sight, tokenFor } from '../modules/battlefield/field-geometry.js';
import { availableMovement } from '../modules/battlefield/field-turn.js';
import { areaPolicy, projectArea, checkAreaSelection } from '../modules/battlefield/field-targets.js';
import { exitThreats } from '../modules/battlefield/field-opportunity.js';
import { planCell, planView, startPlan } from '../modules/battlefield/field-planner.js';
import { renderFieldMove } from '../modules/battlefield/field-board.js';

const person = (id,x,partyId='blue',y=6) => ({ id,name:id,x,y,partyId,active:true,extra:false });
function scene(...others) {
  const map = assignRoster(trainingYard('r'),[]);
  map.tokens = [person('a',7),person('b',11,'red'), ...others];
  return map;
}
const weapon = (type,range='Nahkampf') => ({kind:'weapon', weapon:{weaponType:type,range}});
const fighter = (type,range) => ({characterId:'a', movement:9, selectedAction:weapon(type,range)});
const cast = id => resolveCombatProfile({ id:'a',name:'A', combatProfile:{magic:{
  enabled:true, casterTier:'full', spells:[createCatalogSpell(id)] }} }, {actionId:'spell:' + id, segmentKind:'spell'});
const order = (x=10,y=6) => ({actorId:'a',revision:'r',aim:{x,y},path:[]});
const target = { characterId:'b',totalDefense:12,currentHitPoints:18 };

test('Weapon families use hex rings on different scales and preserve their throwing range', () => {
  const map=scene();
  for (const metres of [1,1.5,2]) {
    map.metresPerHex=metres;
    for (const x of [8,9,10]) {
      tokenFor(map,'b').x=x;
      for (const type of ['spear','polearm','lance','sword','axe','dagger']) {
        const long=['spear','polearm','lance'].includes(type);
        const info=assessAction(map,fighter(type,'Nahkampf · Wurf 6/18 m'),'b');
        assert.equal(info.reach,metres*(long ? 2 : 1));
        assert.equal(!info.error,x <= (long ? 9 : 8));
      }
    }
  }
  Object.assign(tokenFor(map,'b'),{x:8,y:7});
  assert.ok(assessAction(map,fighter('sword'),'b').error);
  assert.ok(!assessAction(map,fighter('spear'),'b').error);
  const shot=actionGeometry(weapon('spear','Wurf 6/18 m'));
  assert.deepEqual([shot.normal,shot.reach,shot.ranged],[6,18,true]);
});

test('A visible active opponent threatens a shooter even when another enemy is targeted. Saves are unaffected', () => {
  const map=scene(person('c',8,'red'));
  map.heights=[{x:7,y:6,z:3},{x:8,y:6,z:3}];
  const bow=fighter('bow','Fernkampf · 24/96 m');
  const roll=fieldRoll(map,bow,target,{},[],['b']);
  assert.deepEqual(roll.actor.fieldPosition.map(e=>e.mode),['disadvantage','advantage']);
  assert.equal(roll.distance,5);
  assert.equal(getCombatRollContext(roll.actor,roll.target,{}).safeRollMode,'normal');
  for (const state of [{current:0},{temporaryConditions:[{presetId:'sleeping'}]},{conditions:[{presetId:'blinded'}]}]) {
    const view=fieldRoll(map,bow,target,{},[],['b'],new Map([['c',state]]));
    assert.deepEqual(view.actor.fieldPosition.map(e=>e.mode),['advantage']);
  }
  const fire=fieldRoll(map,cast('elemente-feuerball'),target,{battlefieldOrder:order(11)},[],['b']);
  assert.deepEqual(fire.actor.fieldPosition,[]);
});

test('Flanking needs exact opposition and an able ally. A prone target helps only adjacent attackers', () => {
  const map=scene(person('c',9)), sword=fighter('sword');
  tokenFor(map,'b').x=8;
  const modes=(w,t=target,states)=>fieldRoll(map,w,t,{},[],['b'],states).actor.fieldPosition;
  assert.match(modes(sword)[0].reason,/Flankiert/);
  assert.equal(modes(sword,target,new Map([['c',{current:0}]])).length,0);
  tokenFor(map,'c').extra=true;
  assert.equal(modes(sword).length,0);
  const down={...target,conditions:[{presetId:'prone'}]};
  assert.equal(modes(sword,down)[0].mode,'advantage');
  tokenFor(map,'b').x=9;
  assert.equal(modes(fighter('spear'),down)[0].mode,'disadvantage');
});

test('Elevation costs movement, can block line of sight, and immobile conditions prevent walking', () => {
  const map=scene();
  map.heights=[{x:8,y:6,z:3}];
  assert.equal(stepCost(map,tokenFor(map,'a'),{x:8,y:6},'a'),4);
  assert.equal(sight(map,tokenFor(map,'a'),tokenFor(map,'b')).blocked,true);
  for (const id of ['sleeping','unconscious','stunned','restrained','frozen','paralyzed','festgehalten','petrified']) {
    assert.equal(availableMovement({movement:9,conditions:[{presetId:id}]}),0);
    assert.equal(availableMovement({movement:9,conditions:[{presetId:id,active:false}]}),9);
  }
  assert.equal(availableMovement({movement:9,conditions:[{presetId:'prone'}]}),9);
});

test('Fireball takes a canonical list including allies and caster, leaving bystanders visible', () => {
  const map=scene(person('c',9),{...person('guest',8),extra:true});
  const actor=cast('elemente-feuerball'), policy=areaPolicy(actor.selectedAction);
  const selection=projectArea(map,tokenFor(map,'a'),policy,order().aim);
  assert.deepEqual(selection.ids,['c','b','a']);
  assert.equal(selection.bystanders[0].id,'guest');
  assert.throws(()=>checkAreaSelection(map,actor,null,['b']),/Kampfkarte/);
  assert.throws(()=>checkAreaSelection(map,actor,order(),['b']),/Betroffenen|betroffenen/);
  assert.throws(()=>checkAreaSelection(map,actor,{...order(),revision:'old'},selection.ids),/Kampfkarte/);
  assert.doesNotThrow(()=>checkAreaSelection(map,actor,order(),selection.ids));
  map.objects.push({kind:'wall',x:8,y:6});
  assert.throws(()=>checkAreaSelection(map,actor,order(),selection.ids),/verdeckt/);
});

test('Burning hands uses the nearest three in the chosen direction and does not mutate a cancelled draft', () => {
  const actor=cast('elemente-brennende-haende');
  const map=scene(person('c',8),person('d',9),person('e',10),person('f',6));
  const options={actor,combat:true,targetIds:[]}, plan=startPlan(map,options);
  assert.equal(plan.tool,'aim');
  assert.ok(planView(map,plan,options).error);
  planCell(plan,planView(map,plan,options),{x:12,y:6});
  const view=planView(map,plan,options);
  assert.deepEqual(view.targetIds,['c','d','e']);
  assert.doesNotThrow(()=>checkAreaSelection(view.map,actor,view.order,view.targetIds));
  assert.deepEqual(options.targetIds,[]);
  assert.equal(tokenFor(map,'a').x,7);
});

test('Sammeln permits a manual subset of eligible allies only', () => {
  const actor=cast('bezauberung-sammeln');
  const map=scene(person('c',8),person('d',9));
  assert.doesNotThrow(()=>checkAreaSelection(map,actor,order(),['c']));
  for (const id of ['a','b']) assert.throws(()=>checkAreaSelection(map,actor,order(),[id]),/Ziele/);
});

test('The preview checks the first actual exit from each foe’s reach, without spending a reaction', () => {
  const map=scene(), token=tokenFor(map,'a');
  token.x=10;
  const path=[{x:9,y:6},{x:8,y:6},{x:7,y:6}];
  const profile={weapon:weapon('spear').weapon,currentHitPoints:20,resources:[{id:'reaction',current:1}]};
  const exits=()=>exitThreats(map,token,path,()=>profile);
  assert.equal(exits().length,1);
  assert.deepEqual(exits()[0].from,path[0]);
  assert.equal(profile.resources[0].current,1);
  profile.weapon=weapon('sword').weapon;
  assert.equal(exits()[0].from.x,10);
  profile.resources[0].current=0;
  assert.equal(exits().length,0);
});

test('A spell’s field stays attached to the original bubble after posting, including safe display of names', () => {
  const comment={serverValidatedMechanics:true,battlefieldMoves:[],commentSegments:[{battlefieldOrder:order(12),combatResolution:{targetName:'<Gildas>'}}]};
  assert.match(renderFieldMove(comment,0),/M7 · &lt;Gildas&gt;/);
  comment.serverValidatedMechanics=false;
  assert.equal(renderFieldMove(comment,0),'');
});
