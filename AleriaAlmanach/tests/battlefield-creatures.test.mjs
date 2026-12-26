import test from 'node:test';
import assert from 'node:assert/strict';
import {getBuiltinCreatureTemplates} from '../modules/creatures/creature-catalog.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';
import {createField} from '../modules/battlefield/field-state.js';
import {actionGeometry,assessAction} from '../modules/battlefield/field-actions.js';
import {areaPolicy,projectArea,checkAreaSelection} from '../modules/battlefield/field-targets.js';

const creatures=getBuiltinCreatureTemplates();
const at=x=>({x,y:5});

function encounter(creatureId,ability) {
  const subject=creatures.find(c=>c.id==='catalog-'+creatureId);
  const actionId='ability:'+ability;
  const actor=resolveCombatProfile(subject,{actionId,segmentKind:'combataction'});
  assert.equal(actor.profileActionId,actionId);
  const from={id:actor.characterId,partyId:'a',...at(1)};
  const map=createField(true);
  map.revision='test';
  map.tokens=[from,{id:'ally',partyId:'a',...at(0)},
    ...[1,2,3,4,6,7,8,9,15,16].map(d=>({id:'target-'+d,partyId:'b',...at(1+d)}))];
  const order={actorId:from.id,revision:map.revision,path:[],aim:at(1)};
  return {actor,map,from,order};
}

test('Kreaturenregister · alle angebotenen Kampfhandlungen besitzen eine messbare Reichweite und passende Flächenauswahl',t=>{
  let count=0;
  for (const creature of creatures) {
    for (const action of resolveCombatProfile(creature).actions) {
      if (!['weapon','technique','ability','spell','song','prayer'].includes(action.kind)) continue;
      const spec=actionGeometry(action);
      const key=creature.id+' · '+action.id;
      assert.ok(Number.isFinite(spec.reach) && spec.reach>=0,key);
      if (spec.shape!=='single') assert.ok(areaPolicy(action,spec),key);
      if (action.kind==='ability' && action.effects?.length && action.effects.every(e=>e.target==='self'))
        assert.equal(spec.reach,0,key);
      count++;
    }
  }
  assert.ok(creatures.length>=111 && count>=274);
  t.diagnostic(creatures.length+' Kreaturen · '+count+' Kampfhandlungen');
});

test('Bodenwucht, Brüllen und Prankenbogen bleiben bei ihrer Quelle und respektieren Zielgrenzen',()=>{
  for (const [source,ability,radius,limit] of [
    ['landtroll-jung','troll-bodenwucht',3,2],['landtroll-narbenbedeckt','troll-bodenwucht',3,3],
    ['landtroll-uralt','troll-bodenwucht',3,4],['madruach-urgr','urgr-prankenbogen',3,3],
    ['madruach-urgr','urgr-bruell',8,4]
  ]) {
    const {actor,map,from,order}=encounter(source,ability);
    const policy=areaPolicy(actor.selectedAction);
    assert.ok(policy.centered && !policy.automatic);
    assert.deepEqual([policy.spec.radius,policy.limit],[radius,limit]);
    const options=projectArea(map,from,policy,order.aim).possible.map(t=>t.id);
    assert.ok(options.includes('target-'+radius) && !options.includes('target-'+(radius+1)));
    assert.ok(!options.includes(from.id));
    if (ability==='urgr-prankenbogen') assert.ok(!options.includes('ally'));
    checkAreaSelection(map,actor,order,['target-'+radius]);
    assert.throws(()=>checkAreaSelection(map,actor,{...order,aim:at(2)},['target-1']),/Kampfkarte/);
    assert.throws(()=>checkAreaSelection(map,actor,order,['target-'+(radius+1)]),/Ziele/);
    assert.throws(()=>checkAreaSelection(map,actor,order,Array.from({length:limit+1},(_,i)=>'target-'+(i+1))),/Ziele/);
    map.objects=[{kind:'wall',...at(2)}];
    assert.throws(()=>checkAreaSelection(map,actor,order,['target-'+radius]),/Ziele/);
  }
});

test('Brockenwurf · bis 6 m normal, darüber mit Nachteil, nach 15 m außer Reichweite',()=>{
  const {map,actor,order}=encounter('landtroll-jung','troll-felswurf');
  const attack=d=>assessAction(map,actor,'target-'+d,order);
  assert.equal(attack(6).long,false);
  assert.equal(attack(7).long,true);
  assert.equal(attack(15).long,true);
  assert.ok(!attack(15).error);
  assert.match(attack(16).error,/Reichweite/);
});
