import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lightField} from '../modules/battlefield/field-light.js';
import {optionLabel} from '../modules/combat/ui/combat-target-picker.js';
import {createField,readField} from '../modules/battlefield/field-state.js';
import {assessAction,fieldRoll} from '../modules/battlefield/field-actions.js';
import {shotPreview} from '../modules/battlefield/field-shot.js';
import {startPlan,planCell,planView} from '../modules/battlefield/field-planner.js';
import {editCell} from '../modules/battlefield/field-editor.js';
import {freeCell} from '../modules/battlefield/field-geometry.js';

const actor={characterId:'a',name:'Lefraye',movement:9,selectedAction:{kind:'weapon',name:'Kurzbogen',weapon:{weaponType:'bow',range:'Fernkampf · 6 / 12 m'}}};
const options={actor,combat:true,targetIds:['b'],profileFor:()=>null};
const target={characterId:'b',totalDefense:15,currentHitPoints:18};
function field() {
  return readField({...createField(),cols:16,rows:10,revision:'test', tokens:[
    {id:'a',x:2,y:4,name:'Lefraye',partyId:'a'},
    {id:'b',x:10,y:4,name:'Übungszombie',partyId:'b'}
  ]});
}

const roll=map=>fieldRoll(map,actor,target,{},[],['b']);
const obstacle={x:6,y:4};

test('The ray for a sight-dependent attack spell requires the caster to see, an ordinary bow keeps its own rules',()=>{
  const map=field();
  map.ambient='dark';
  const mage={...actor,selectedAction:{kind:'spell',resolutionMode:'spell-attack',range:'Sichtweite · 12 m'}};
  const shots=shotPreview(map,mage);
  assert.equal(shotPreview(map,actor).target('b').mode,'long');
  assert.equal(shots.target('b').mode,'blocked');
  assert.match(shots.cell({x:10,y:4}).label,/eigene Sicht/);
  assert.match(assessAction(map,mage,'b').error,/sehen/);
  map.lights=[{x:10,y:4,kind:'torch'}];
  assert.equal(shotPreview(map,mage).target('b').mode,'clear');
  assert.equal(assessAction(map,mage,'b').error,undefined);
});

test('A marked pillar survives serialization and stops sight, light, movement and the attack',()=>{
  const edited=field();
  editCell(edited,obstacle,{tool:'pillar'});
  editCell(edited,{x:8,y:4},{tool:'wall'});
  const map=readField(JSON.parse(JSON.stringify(edited)));
  const shots=shotPreview(map,actor);
  const label=shots.target('b').label;
  assert.equal(label,'Blockiert · Säule auf G5');
  assert.equal(shots.cell(map.tokens[1]),shots.target('b'));
  assert.equal(optionLabel({...target,previewPending:true,name:'Ziel',shotLabel:label}),'Ziel · '+label);
  assert.match(optionLabel({...target,name:'Ziel',shotLabel:label}),/Säule auf G5/);
  assert.equal(freeCell(map,obstacle),false);
  assert.equal(lightField(map).reaches(...map.tokens),false);
  assert.throws(()=>roll(map),/Sichtlinie ist blockiert.*Säule auf G5/);
  editCell(map,obstacle,{tool:'clear'});
  assert.equal(shotPreview(map,actor).target('b').label,'Blockiert · Mauer auf I5');
});

test('Only explicitly marked pillars use existing painted art. Both variants are solid',()=>{
  const map=field();
  map.background='maps/yard.png';
  editCell(map,obstacle,{tool:'pillar',paintedPillar:true});
  editCell(map,{x:7,y:4},{tool:'pillar'});
  const saved=readField(map);
  assert.deepEqual(saved.objects.map(o=>o.painted),[true,undefined]);
  assert.equal(shotPreview(saved,actor).target('b').label,'Blockiert · Säule auf G5');
});

test('Cover grants +2 once and long range remains visible. Movement obstacles alone do not stop arrows',()=>{
  const map=field();
  editCell(map,obstacle,{tool:'block'});
  assert.equal(shotPreview(map,actor).target('b').mode,'long');
  assert.equal(roll(map).target.totalDefense,15);
  for (const x of [6,7]) editCell(map,{x,y:4},{tool:'cover'});
  const shot=shotPreview(map,actor).target('b');
  assert.equal(shot.mode,'cover');
  assert.match(shot.label,/Deckung \+2 RK auf G5.*Nachteil/);
  assert.equal(roll(map).target.totalDefense,17);
  assert.equal(roll(map).info.long,true);
  editCell(map,{x:8,y:4},{tool:'wall'});
  assert.equal(shotPreview(map,actor).target('b').mode,'blocked');
  assert.throws(()=>roll(map),/Mauer auf I5/);
});

test('Hover is transient. A planned move changes the origin for the selected target without moving the saved actor',()=>{
  const map=field();
  editCell(map,obstacle,{tool:'pillar'});
  const state=startPlan(map,options);
  assert.equal(state.tool,'target');
  const before=planView(map,state,options);
  assert.equal(before.shots.target('b').mode,'blocked');
  assert.equal(before.shots.cell({x:3,y:3}).mode,'clear');
  assert.deepEqual(state.targetIds,['b']);
  state.tool='walk';
  planCell(state,planView(map,state,options),{x:2,y:2});
  const after=planView(map,state,options);
  assert.equal(after.shots.target('b').from.y,2);
  assert.equal(after.shots.target('b').mode,'long');
  assert.equal(after.info[0].error,undefined);
  assert.equal(roll(after.map).distance,after.shots.target('b').required);
  assert.equal(map.tokens[0].y,4);
  assert.throws(()=>roll(map),/Säule/);
});

test('Shooting along a hex border allows one clear side, favors uncovered sight and blocks with both sides closed',()=>{
  const map=field();
  Object.assign(map.tokens[1],{x:3,y:5});
  editCell(map,{x:2,y:5},{tool:'pillar'});
  assert.equal(shotPreview(map,actor).target('b').mode,'clear');
  assert.equal(roll(map).info.cover,0);
  editCell(map,{x:3,y:4},{tool:'cover'});
  assert.equal(shotPreview(map,actor).target('b').mode,'cover');
  assert.equal(roll(map).info.cover,2);
  editCell(map,{x:3,y:4},{tool:'wall'});
  assert.equal(shotPreview(map,actor).target('b').mode,'blocked');
  assert.throws(()=>roll(map),/blockiert/);
});

test('The same trace identifies opaque ground, raised terrain and range after calibration',()=>{
  const map=field();
  map.heights=[{...obstacle,z:2}];
  assert.equal(shotPreview(map,actor).target('b').label,'Blockiert · Geländekante auf G5');
  assert.throws(()=>roll(map),/Geländekante/);
  map.ground=[{x:2,y:4,kind:'poison'}];
  assert.equal(shotPreview(map,actor).target('b').label,'Blockiert · Giftwolke auf C5');
  assert.throws(()=>roll(map),/Giftwolke/);
  map.ground=[];
  map.heights=[];
  map.metresPerHex=2;
  const shot=shotPreview(map,actor).target('b');
  assert.equal(shot.mode,'range');
  assert.equal(shot.required,16);
  assert.equal(shot.reach,12);
  assert.throws(()=>roll(map),/Reichweite 12 m/);
});

test('No hidden target data in a cursor preview or a ray outside direct ranged targeting',()=>{
  const map=field();
  map.tokens[1].concealed=true;
  const shots=shotPreview(map,actor);
  assert.equal(shots.target('b'),null);
  assert.deepEqual(shots.cell(map.tokens[1]).to,{x:10,y:4});
  assert.equal(shots.target('a'),null);
  assert.equal(shots.cell({x:-1,y:0}),null);
  assert.match(assessAction(map,actor,'b').error,/verborgen/);
  assert.equal(shotPreview({...map,enabled:false},actor),null);
  assert.equal(shotPreview(map,actor,{ranged:true,shape:'circle'}),null);
  assert.equal(shotPreview(map,actor,{ranged:true,shape:'single',jump:3}),null);
  const melee={...actor,selectedAction:{kind:'weapon',weapon:{range:'Nahkampf'}}};
  assert.equal(shotPreview(map,melee),null);
  assert.equal(startPlan(map,{...options,actor:melee}).tool,'walk');
  assert.equal(startPlan(map,{}).ranged,false);
});
