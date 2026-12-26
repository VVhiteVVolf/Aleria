import test from 'node:test';
import assert from 'node:assert/strict';
import {createField,readField,fieldFromHistory,assignRoster} from '../modules/battlefield/field-state.js';
import {lightField,setSource} from '../modules/battlefield/field-light.js';
import {lightProjection} from '../modules/battlefield/field-light-view.js';
import {barrier,setPeriod,lightShape,inBeam} from '../modules/battlefield/field-environment.js';
import {sight,freeCell,stepCost} from '../modules/battlefield/field-geometry.js';
import {scanEdges} from '../modules/battlefield/field-wall-scan.js';
import {markEntrance} from '../modules/battlefield/field-entrances.js';
import {footprint,paintTerrain} from '../modules/battlefield/field-terrain-editor.js';
import {preparedLayout,placeExplorer,positionNewcomers} from '../modules/battlefield/field-prepared.js';
import {visibleToken} from '../modules/battlefield/field-concealment.js';
import {nightEyes} from '../modules/battlefield/field-vision.js';
import {exitThreats} from '../modules/battlefield/field-opportunity.js';
import {positionEffects} from '../modules/battlefield/field-tactics.js';
import {assessAction,fieldRoll} from '../modules/battlefield/field-actions.js';
import {createCatalogSpell} from '../modules/spell-catalog/spell-catalog.js';
import {finishAction,tickGround} from '../modules/battlefield/field-surfaces.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';

const cell=(x,y=4)=>({x,y});
const cave=()=>({...createField(),ambient:'dark'});
const party=(actorId,partyId)=>({name:actorId,actorId,partyId,status:'active'});
const roster=[party('a','team'),party('b','foe')];
const setup=()=>{
  const map=assignRoster(cave(),roster);
  Object.assign(map.tokens[0],cell(2));Object.assign(map.tokens[1],cell(5));
  return map;
};

test('Cone angles are absolute, calibrated and survive reading the field',()=>{
  const m=cave();
  setSource(m,'torch',{...cell(3),...lightShape(45,90)});
  const field=lightField(readField(m));
  assert.equal(field.at(cell(6)),'bright');
  assert.equal(field.at(cell(7)),'dim');
  assert.equal(field.at(cell(0)),'dark');
  assert.equal(field.at(cell(3,2)),'dark');
  assert.ok(inBeam(lightShape(90,0),1,-1));
  assert.ok(!inBeam(lightShape(45,0),1,-1));
  assert.ok(inBeam(lightShape(180,0),1,0));
  assert.ok(!inBeam(lightShape(180,0),0,1));
  assert.deepEqual(lightShape(360,30),{});
  assert.throws(()=>readField({...m,lights:[{...m.lights[0],angle:-15}]}));
});

test('Window, solid and half walls have independent light, sight and collision rules',()=>{
  const m=cave();setSource(m,'torch',cell(3));
  for(const [type,light,blocks] of [['solid','dark',true],['window','bright',true],['low','dim',false]]){
    m.objects=[barrier(cell(4),type)];
    const checked=readField(m);
    assert.equal(lightField(checked).at(cell(5)),light);
    assert.equal(freeCell(checked,cell(4)),false);
    assert.equal(sight(checked,cell(3),cell(5)).blocked,blocks);
    if(type==='low')assert.ok(sight(checked,cell(3),cell(5)).cover);
  }
  m.objects=[barrier(cell(4),'mirror')];
  const field=lightField(m);
  assert.ok(field.sources.some(row=>row.source.kind==='reflection'));
  assert.equal(field.at(cell(5)),'dark');
  assert.equal(m.lights.length,1);
});

test('Height brush, line tool and environment are preserved in validated snapshots',()=>{
  const m=cave();
  Object.assign(m,{paintedLight:'night',setting:'outdoor',wind:70,rain:44,windBearing:36,mist:8});
  setPeriod(m,'night');assert.equal(m.darkness,24);
  setPeriod(m,'day');assert.equal(m.ambient,'bright');
  const cells=footprint(m,cell(5),{radius:2,brush:'box'});
  assert.ok(cells.length>3);
  m.heights=cells.map(p=>({...p,z:-2}));
  paintTerrain(m,cell(9),{tool:'barrier-low'},cell(7));
  const result=readField(m);
  assert.equal(result.objects.length,3);assert.equal(result.rain,44);
  assert.equal(stepCost(result,cell(3),cell(2),'a'),3);
  assert.throws(()=>readField({...m,rain:101}));
  assert.throws(()=>readField({...m,paintedLight:'auto'}));
});

test('No enemy before announcement, existing explorers stay in place, new parties use empty slots',()=>{
  const m=cave();
  markEntrance(m,cell(1),'party');markEntrance(m,cell(12),'enemy','Foe');
  markEntrance(m,cell(11),'enemy');markEntrance(m,cell(4),'party');
  placeExplorer(m,{id:'a',name:'A'});
  assert.equal(m.tokens[0].x,1);m.tokens[0].x=6;
  const history=[{id:'one',serverValidatedMechanics:true,battlefield:m}];
  const waiting=fieldFromHistory(history);
  assert.equal(waiting.tokens.length,1);
  const started=assignRoster(waiting,[...roster].reverse());
  assert.equal(started.tokens.find(t=>t.id==='a').x,6);
  assert.equal(started.tokens.find(t=>t.id==='b').x,12);
  assert.equal(m.tokens.length,1);
  const joined=assignRoster(started,[...roster,party('c','foe')]);
  assert.equal(joined.tokens.find(t=>t.id==='c').x,11);
});

test('Importing any of three prepared levels never imports combatants, personal effects or loot claims',()=>{
  for(const x of [3,5,8]){
    const input=setup();input.lights=[{kind:'torch',seconds:10,carrier:'a'}];
    input.visions=[{id:'b',seconds:30}];input.loot=[{...cell(8),id:'unregistered'}];
    input.entries=[{...cell(x),side:'enemy'}];
    const current={...createField(),revision:'now'};
    const map=preparedLayout(input,current);
    assert.equal(map.revision,'now');
    for(const key of ['tokens','loot','visions','lights'])assert.deepEqual(map[key],[]);
    assert.equal(map.entries[0].x,x);
    const announced=preparedLayout(input,current,roster,new Set(['a','b']));
    assert.equal(announced.tokens[1].x,x);
  }
});

test('Personal night vision reveals only to the observer and never through obstacles or magic',()=>{
  const map=setup(),[a,b]=map.tokens;b.concealed=true;
  const actor={characterId:'a',traits:[{name:'Nachtsicht'}],selectedAction:{kind:'weapon',range:'20 m'}};
  assert.ok(nightEyes(map,actor));assert.equal(lightProjection(map,actor).levels.get('5,4'),'bright');
  assert.equal(lightProjection(map).levels.get('5,4'),'dark');
  assert.ok(visibleToken(b,'a',false,map,actor));
  assert.ok(!visibleToken(b,'a',false,map,{characterId:'a'}));
  assert.ok(!assessAction(map,actor,'b').error);
  const info={from:a,target:b,spec:{ranged:true}};
  assert.ok(positionEffects(map,info,{},{}).some(e=>e.reason.includes('Dunkelheit')));
  assert.ok(!positionEffects(map,info,actor,{}).some(e=>e.reason.includes('Dunkelheit')));
  map.objects.push(barrier(cell(3)));
  assert.ok(!visibleToken(b,'a',false,map,actor));map.objects=[];
  setSource(map,'darkness',cell(6));
  assert.equal(lightProjection(map,actor).levels.get('5,4'),'dark');
  assert.ok(!visibleToken(b,'a',false,map,actor));
  assert.ok(b.concealed);
});

test('Real catalog night vision is active for 30 seconds only on its caster',()=>{
  const m=setup(),action={...createCatalogSpell('erkenntnis-nachtsicht',{revision:2}),kind:'spell'};
  const actor={characterId:'a',selectedAction:action};
  assert.ok(!nightEyes(m,actor));
  const {info}=fieldRoll(m,actor,actor,{},[],['a']);
  finishAction(m,[{action,info,resolution:{}}]);
  assert.equal(nightEyes(readField(m),actor).id,'a');
  assert.ok(!nightEyes(m,{characterId:'b'}));
  tickGround(m,29);assert.ok(nightEyes(m,actor));
  tickGround(m,1);assert.ok(!nightEyes(m,actor));
  const profile=resolveCombatProfile({id:'a',talents:['Nachtsicht']},{includeAiSnapshot:false});
  assert.ok(nightEyes(m,profile));
  assert.ok(!nightEyes(m,{...profile,conditions:[{presetId:'blinded'}]}));
  assert.ok(!nightEyes(m,{characterId:'a',conditions:[{name:'Nachtsicht',active:false}]}));
});

test('Wall scan finds a continuous contrast edge and ignores a blank map',()=>{
  const width=100,height=100,data=new Uint8ClampedArray(width*height*4).fill(255);
  assert.deepEqual(scanEdges({width,height,data}),[]);
  for(let y=10;y<=90;y++)for(let x=45;x<=47;x++)data.fill(0,(y*width+x)*4,(y*width+x)*4+3);
  const edges=scanEdges({width,height,data});
  assert.ok(edges.some(l=>Math.abs(l.x-.46)<.03&&l.y2-l.y>.7));
});

test('Directional sunlight does not dispel a veil outside the cone',()=>{
  const m=cave();
  setSource(m,'darkness',cell(1));
  setSource(m,'daylight',{...cell(9),...lightShape(45,90)});
  assert.equal(lightField(m).at(cell(1)),'dark');
  setSource(m,'daylight',{...cell(9),...lightShape(45,270)});
  assert.equal(lightField(m).at(cell(1)),'bright');
  assert.ok(!m.lights.some(s=>s.kind==='darkness'));
});

test('Edited gates can be reapplied in the draft without moving an explorer',()=>{
  const map=setup();
  markEntrance(map,cell(7),'party');
  markEntrance(map,cell(11),'enemy');
  positionNewcomers(map,{roster,newIds:new Set(['b'])});
  assert.deepEqual(map.tokens.map(t=>t.x),[2,11]);
  assert.equal(map.tokens[1].partyId,'foe');
});

test('Named enemy gates precede generic gates even if opponents come first in the roster',()=>{
  const map=cave();
  markEntrance(map,cell(2),'party');
  markEntrance(map,cell(9),'enemy');
  markEntrance(map,cell(16),'enemy','Foe');
  assignRoster(map,[roster[1],{...roster[0],persistence:{kind:'character'}},party('c','foe')]);
  assert.deepEqual(map.tokens.map(t=>t.x),[16,2,9]);
});

test('Only observers with active night vision can react to a concealed exit in darkness',()=>{
  const map=setup(),[mover,guard]=map.tokens;
  mover.concealed=true;
  guard.x=3;
  const profile={characterId:guard.id,weapon:{equipped:true,range:'1,5 m'},currentHitPoints:18,resources:[{id:'reaction',current:1}]};
  const exits=()=>exitThreats(map,mover,[cell(1)],()=>profile);
  assert.equal(exits().length,0);
  profile.nightVision=true;
  assert.equal(exits().length,1);
  assert.ok(mover.concealed);
  setSource(map,'darkness',cell(3));
  assert.equal(exits().length,0);
});

test('Light apertures do not grant personal vision through walls',()=>{
  const m=setup(),actor={characterId:'a',senses:{darkvision:true}};
  m.objects=[barrier(cell(4),'window')];
  assert.equal(lightProjection(m,actor).levels.get('5,4'),'dark');
  setSource(m,'torch',cell(2));
  assert.equal(lightProjection(m,actor).levels.get('5,4'),'bright');
  assert.ok(sight(m,m.tokens[0],m.tokens[1]).blocked);
});
