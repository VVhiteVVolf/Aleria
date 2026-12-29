import test from 'node:test';
import assert from 'node:assert/strict';
import { createField } from '../modules/battlefield/field-state.js';
import { fieldDiscoveries, interactionChoices } from '../modules/battlefield/field-discoveries.js';
import { canExploreAs } from '../modules/battlefield/field-explorer-access.js';

const actor = {characterId:'enid'};
const key = {id:'key',x:3,y:4};
const items = new Map([['key',{available:true,item:{name:'Schlüssel'}}]]);
const entry = (map, actorId='enid',perception='normal') => ({serverValidatedMechanics:true, battlefield:map,
  fieldExploration:{validatedBy:'commitSceneElement',participant:{actorId},perception}});
const choices = target => interactionChoices(target).map(c => c.action);
const options = {actor,items,includeMemory:true};
function scene() {
  const map = createField();
  map.tokens = [{id:'enid',name:'Enid',x:2,y:4,extra:true},{id:'ruth',name:'Ruth',x:10,y:4,extra:true}];
  map.loot.push({...key});
  return map;
}

test('A free entry needs an owned record and a placed figure still belongs to its player', () => {
  const map = scene(), user = {uid:'player'};
  const candidate = {id:'new', name:'Neue Figur'};
  assert.equal(canExploreAs({...candidate,ownerUid:user.uid},map,user), true);
  assert.equal(canExploreAs(candidate,map,user), false);
  assert.equal(canExploreAs({...candidate,_builtin:true},map,{...user,canModerate:true}), false);
  assert.equal(canExploreAs({...candidate,ownerUid:user.uid},map,{...user,anonymous:true}), false);
  assert.equal(canExploreAs({...map.tokens[0],ownerUid:'other'},map,user), false);
  assert.equal(canExploreAs(map.tokens[0],map,user), true);
});

test('Room hints distinguish personally seen, reachable and still unknown objects even with shared vision', () => {
  for (const fog of ['open','party','personal']) {
    const map = scene();
    map.fog = fog;
    map.objects.push({kind:'wall',x:6,y:4});
    const visible = fieldDiscoveries({...options,history:[],map});
    assert.deepEqual(choices(visible[0]), ['speech','interact','pickup','use']);
    const unseen = fieldDiscoveries({...options,history:[entry(map)],map,actor:{characterId:'ruth'}});
    assert.equal(unseen.length,0);
    map.tokens[0].x = 0;
    assert.deepEqual(choices(fieldDiscoveries({...options,history:[],map})[0]), ['speech']);
  }
});

test('Only the same item present during this character’s exploration can be remembered', () => {
  const previous = scene();
  const map = scene();
  map.tokens[0].x = 8;
  map.objects.push({kind:'wall',x:6,y:4});
  const read = history => fieldDiscoveries({...options,map,history});
  const [memory] = read([entry(previous)]);
  assert.equal(memory.remembered,true);
  assert.deepEqual(choices(memory),['speech']);
  assert.deepEqual(read([entry(previous,'ruth')]),[]);
  assert.deepEqual(read([{...entry(previous),importedHistoricalMechanics:true}]),[]);
  assert.deepEqual(read([entry({...previous,loot:[]})]),[]);
  assert.deepEqual(read([entry({...previous,levelId:'oben'})]),[]);
  assert.deepEqual(read([entry(previous),entry({...map,tokens:[]})]),[]);
  map.fixtures=[{id:'chest',kind:'chest',x:key.x,y:key.y,on:false}];
  assert.ok(!read([entry(previous)]).some(t=>t.id==='key'));
});

test('No signal for hidden traps, closed contents, manual objects or a different audience', () => {
  const map = scene();
  map.fixtures = [{id:'box',kind:'chest',x:3,y:4,on:false},
    {id:'wire',kind:'trap',trigger:'enter',x:2,y:3}, {id:'story',kind:'event',trigger:'manual',x:2,y:5}];
  const history = [
    {serverValidatedMechanics:true,id:'secret',sceneElementSignal:{state:'armed',field:{x:2,y:4,mode:'enter'}}},
    {serverValidatedMechanics:true,id:'other',herausforderung:{elementType:'item',title:'Unbekannt',
      audience:{mode:'selected',actorIds:['ruth']},activation:{field:{x:2,y:4,mode:'pin'}}}}
  ];
  const results = fieldDiscoveries({...options,map,history});
  assert.deepEqual(results.map(t=>t.id),['box']);
  assert.deepEqual(choices(results[0]),['speech','interact','fixture']);
  map.fixtures[0].on=true;
  assert.ok(fieldDiscoveries({...options,map,history}).some(t=>t.id==='key'));
});

test('Historical discoveries use the confirmed senses, never a later ability or an unknown profile',()=>{
  const past={...scene(),ambient:'dark',fog:'party'};
  past.loot[0].x=5;
  const map=structuredClone(past);
  map.tokens[0].x=9;
  map.objects.push({kind:'wall',x:7,y:4});
  const find=(perception,nightVision)=>fieldDiscoveries({...options,map,actor:{...actor,nightVision},
    history:[entry(past,'enid',perception)]});
  for(const sense of ['normal','blind',null])assert.deepEqual(find(sense,true),[]);
  assert.equal(find('night',false)[0].remembered,true);
  past.visions=[{id:'enid',seconds:5}];
  assert.equal(find('normal',false)[0].remembered,true);
  assert.deepEqual(find('blind',false),[]);
});

test('Plain items and an authored check offer different bubbles. Talking never carries a check.', () => {
  const map = scene();
  const item = {elementType:'item',title:'Tür',publicDescription:'Verschlossen.',activation:{field:{x:2,y:4,mode:'pin'}},approaches:[]};
  const history = [{serverValidatedMechanics:true,id:'door',herausforderung:item}];
  const pin = () => fieldDiscoveries({...options,map,history}).find(t=>t.kind==='inspect');
  assert.deepEqual(choices(pin()),['speech','interact','inspect']);
  item.approaches.push({approachId:'open',label:'Öffnen',preferredSkills:['sleight-of-hand'],difficulty:15});
  assert.deepEqual(choices(pin()),['speech','inspect','challenge']);
  const [talk,,check] = interactionChoices(pin());
  assert.equal(talk.challenge,undefined);
  assert.equal(check.skillId,'sleight-of-hand');
  assert.equal(check.challenge.id,'herausforderung:door:open');
  history.push({commentSegments:[{skillResolution:{targetChallengeId:check.challenge.id,outcome:'success'}}]});
  assert.deepEqual(choices(pin()),['speech','inspect']);
});
