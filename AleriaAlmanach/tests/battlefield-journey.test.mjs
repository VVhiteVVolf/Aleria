import test from 'node:test';
import assert from 'node:assert/strict';
import {createField,readField} from '../modules/battlefield/field-state.js';
import {routes,stepCost,cellKey} from '../modules/battlefield/field-geometry.js';
import {observerView,personalSight,preparePartySight,rememberSight} from '../modules/battlefield/field-fog.js';
import {tickGround,paintSurface,spread,finishAction,surfacePreview} from '../modules/battlefield/field-surfaces.js';
import {operateFixture,canLoot} from '../modules/battlefield/field-fixtures.js';
import {preparedLayout,placeExplorer} from '../modules/battlefield/field-prepared.js';
import {planView,startPlan} from '../modules/battlefield/field-planner.js';
const p=(x,y=4)=>({x,y});
const initial=()=>({...createField(),tokens:[{...p(1),id:'a',partyId:'team'},{...p(8),id:'b',partyId:'team'}]});
test('Sight, remembered chambers, shared vision and a neutral viewer are separate',()=>{
  let map=readField({...initial(),fog:'personal',objects:[{...p(4),kind:'wall'}]});
  assert.equal(observerView(map,'a').sees(p(8)),false);
  rememberSight(map,'a');
  map.tokens[0].x=7;map=readField(map);
  const vision=observerView(map,'a');
  assert.equal(vision.sees(p(1)),false);assert.equal(vision.known(p(1)),true);
  assert.equal(observerView(map,null).sees(p(1)),false);
  map.fog='party';map.tokens[1].x=1;
  assert.equal(observerView(map,'a').sees(p(1)),true);
});
test('Party vision respects the actual observer and does not become personal sight or leak into storage',()=>{
  const map={...initial(),fog:'party',ambient:'dark'};
  const actor={characterId:'a'},ally={characterId:'b',nightVision:true};
  const blind={...ally,temporaryConditions:[{presetId:'blinded',active:true}]};
  const scene=JSON.stringify(map);
  for(const [profile,visible] of [[ally,true],[blind,false],[{...ally,currentHitPoints:0},false],[null,false]]){
    preparePartySight(map,id=>id==='a'?actor:profile);
    assert.equal(observerView(map,'a',actor).sees(p(11)),visible);
    assert.equal(personalSight(map,'a',actor).find(p(11)),false);
    assert.equal(JSON.stringify(map),scene);
  }
  rememberSight(map,'b',blind,[p(6),p(7),p(8)]);
  assert.equal(personalSight(map,'b',blind).known(p(6,5)),false);
  assert.equal(personalSight(map,'b',blind).known(p(6)),true);
});
test('Permanent water survives electricity and frost, hits and misses differ',()=>{
  const map=initial();
  map.ground=Array.from({length:12},(_,i)=>({...p(i),kind:'wet',painted:true,seconds:0}));
  const cells=spread(map,p(1),'wet');
  assert.equal(cells.length,5);
  paintSurface(map,cells,'lightning',6);
  paintSurface(map,[p(2)],'ice',10);
  const loaded=readField(map);tickGround(loaded,10);
  assert.equal(loaded.ground.length,12);
  assert.ok(loaded.ground.every(t=>t.painted&&t.kind==='wet'));
  map.ground=[{...p(8),kind:'oil'}];
  finishAction(map,[{info:{from:map.tokens[0],target:map.tokens[1],aim:p(8),spec:{shape:'single'}},action:{weapon:{damageType:'Feuer'}},resolution:{attack:{hit:false}}}]);
  assert.equal(map.ground[0].kind,'oil');
});
test('A cliff denies free traversal, flight and marked climbs work, swimming uses traits',()=>{
  const from=p(1),to=p(2),map={...initial(),terrain:[{...to,kind:'swim'}]};
  assert.equal(stepCost(map,from,to,'a'),2);
  assert.equal(routes(map,map.tokens[0],5,{conditions:[{presetId:'swimming'}]}).get('2,4').cost,1);
  map.heights=[{...to,z:-10}];
  assert.equal(stepCost(map,from,to,'a'),Infinity);
  assert.equal(stepCost(map,from,to,'a',{conditions:[{name:'Fliegend'}]}),1);
  map.terrain[0].kind='climb';
  assert.equal(stepCost(map,from,to,'a'),12);
  assert.equal(stepCost(map,from,to,'a',{combat:{mounted:true}}),Infinity);
});
test('Projected route does not outline concealed blockers, contact includes a one-metre step',()=>{
  const map=initial(),actor={characterId:'a',movement:9,selectedAction:{kind:'weapon',weapon:{range:'Nahkampf'}}};
  map.tokens[1].concealed=true;map.ambient='dark';map.heights=[{...p(2),z:1}];
  const options={actor,combat:true,targetIds:[],profileFor:()=>actor};
  const s=startPlan(map,options);
  assert.ok(planView(map,s,options).paths.has('8,4'));
  s.tool='target';
  assert.ok(planView(map,s,options).range.some(q=>cellKey(q)==='2,4'));
});
test('Reimport retains extinguished fixture, background and container state',()=>{
  const old=readField({...initial(),background:'ground.webp',fixtures:[
    {id:'torch',kind:'light',...p(2),source:'torch',seconds:0},{id:'box',kind:'chest',...p(2)}]});
  assert.throws(()=>operateFixture(old,'torch',{actorId:'a'}),/Fackel/);
  operateFixture(old,'torch',{actorId:'a',fire:true});
  const input=structuredClone(old);
  operateFixture(old,'torch',{actorId:'a'});
  assert.equal(canLoot(old,p(2)),false);operateFixture(old,'box',{actorId:'a'});
  const next=preparedLayout(input,old);
  assert.equal(next.background,'ground.webp');
  assert.equal(next.lights.length,0);assert.ok(canLoot(next,p(2)));
});
test('No fallback placement across a sealed entrance',()=>{
  const map=initial();map.entries=[{...p(1),side:'party'}];
  for(let y=3;y<=5;y++)for(let x=0;x<=2;x++)if(x!==1||y!==4)map.objects.push({x,y,kind:'wall'});
  assert.throws(()=>placeExplorer(map,{id:'x'}),/Eingang/);
});
test('Loot on the lid, items inside a closed box and a lamp at a pillar are separate',()=>{
  const fixture={id:'case',...p(2),kind:'lock'};
  const map=readField({...initial(),objects:[{...p(0),kind:'wall',feature:'pillar'}],
    fixtures:[fixture,{id:'sconce',...p(0),kind:'light',source:'torch',seconds:0}],
    loot:[{...p(2),id:'dagger',surface:true},{...p(2),id:'shield',container:'case'}]});
  assert.deepEqual(map.loot.map(item=>canLoot(map,item)),[true,false]);
  operateFixture(map,'case',{actorId:'a',roll:18});
  operateFixture(map,'sconce',{actorId:'a',fire:true});
  assert.equal(map.lights.length,1);
  assert.deepEqual(map.loot.map(item=>canLoot(map,item)),[true,true]);
});
test('Spread preview and actual electricity use the same cells without changing the map draft',()=>{
  const map=initial();
  map.ground=Array.from({length:12},(_,i)=>({...p(i),kind:'wet',painted:true,seconds:0}));
  const info={from:map.tokens[0],target:map.tokens[1],aim:p(8),spec:{shape:'single'}};
  const action={effects:[{type:'damage',damageType:'Blitz'}]};
  const preview=surfacePreview(map,info,action);
  assert.equal(preview.length,7);
  assert.ok(map.ground.every(t=>t.kind==='wet'));
  finishAction(map,[{info,action,resolution:{}}]);
  assert.deepEqual(map.ground.filter(t=>t.kind==='lightning'),preview);
});
