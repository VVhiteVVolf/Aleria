import test from 'node:test';
import assert from 'node:assert/strict';
import { limestoneCave, caveLayout } from '../modules/battlefield/field-cavern.js';
import { createField, readField, assignRoster, fieldFromHistory } from '../modules/battlefield/field-state.js';
import { lightField, setSource } from '../modules/battlefield/field-light.js';
import { hideAction, hideInShadow } from '../modules/battlefield/field-concealment.js';
import { moveOnField, beginFieldTurn } from '../modules/battlefield/field-turn.js';
import { assessAction, fieldRoll } from '../modules/battlefield/field-actions.js';
import { finishAction, tickGround } from '../modules/battlefield/field-surfaces.js';
import { checkAreaSelection, areaPolicy, projectArea } from '../modules/battlefield/field-targets.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { paintLighting } from '../modules/battlefield/field-light-editor.js';

const p=(x,y=6)=>({x,y});
const sample=()=>assignRoster({...createField(),ambient:'dark'},['a','b'].map(actorId=>({actorId,name:actorId,partyId:actorId})));
const spell=id=>({ ...createCatalogSpell(id,{revision:2}),kind:'spell' });
const hero=(id,selectedAction)=>({characterId:id,selectedAction,totalDefense:13,movement:12});
const dagger={kind:'weapon',weapon:{weaponType:'dagger',range:'Nahkampf'}};
const lit=(map,p)=>lightField(map).at(p);
function cast(map,id,aim) {
  const action=spell(id), actor=hero('a',action), battlefieldOrder={actorId:'a',path:[],aim,revision:map.revision};
  const policy=areaPolicy(action);
  const projected=projectArea(map,map.tokens[0],policy,aim);
  assert.equal(projected.error||'','');
  assert.deepEqual(projected.ids,['a']);
  checkAreaSelection(map,actor,battlefieldOrder,['a']);
  const {info}=fieldRoll(map,actor,actor,{battlefieldOrder},[],['a']);
  finishAction(map,[{info,action,resolution:{},order:battlefieldOrder}]);
}

test('Legacy boards remain bright. Cave masks preserve both entrances, pillars and three light levels',()=>{
  const legacy=sample(); delete legacy.ambient; delete legacy.lights; delete legacy.lightZones;
  assert.equal(lit(readField(legacy),p(4)),'bright');
  const map=readField(caveLayout(legacy));
  assert.equal(map.tokens.length,2);
  assert.equal(lit(map,p(0,8)),'bright');
  assert.equal(lit(map,p(2,8)),'dim');
  assert.equal(lit(map,p(12,9)),'dark');
  assert.ok(map.objects.some(o=>o.x===7&&o.y===6));
  assert.equal(map.lights.length,2);
  assert.deepEqual(readField(limestoneCave()).lights,map.lights);
});

test('Reject invalid levels, duplicate hexes, forged light positions, durations and missing carriers',()=>{
  for (const patch of [{ambient:'ambient'}, {lightZones:[p(4)]}, {lightZones:Array(2).fill({...p(1),level:'dim'})},
    {lights:[{kind:'torch',seconds:3,carrier:'missing'}]}, {lights:[{kind:'torch',seconds:-1,...p(1)}]},
    {lights:[{kind:'torch',seconds:0,carrier:'a',...p(1)}]}, {lights:[{kind:'torch',seconds:10,...p(55)}]}])
    assert.throws(()=>readField({...sample(),...patch}));
});

test('Scale, solid shadow, stronger light wins, no stacking of dim light, simultaneous ground and zone',()=>{
  const m=sample(); m.metresPerHex=1.5;
  setSource(m,'torch',p(2)); setSource(m,'torch',p(9));
  assert.equal(lit(m,p(4)),'bright'); assert.equal(lit(m,p(5)),'dim');
  m.objects.push({...p(3),kind:'wall'});
  assert.equal(lit(m,p(4)),'dark');
  m.ground=[{...p(4),kind:'wet',seconds:30}];
  paintLighting(m,p(4),{tool:'zone-dim',radius:1.5});
  assert.equal(lit(m,p(4)),'dim'); assert.equal(m.ground[0].kind,'wet');
  paintLighting(m,p(4),{tool:'zone-erase'});
  assert.equal(lit(m,p(4)),'dark');
});

test('Legacy and new torches remain lit indefinitely, timed light spells still expire',()=>{
  const map=sample();
  map.lights=[{kind:'torch',carrier:'a',seconds:42}];
  setSource(map,'torch',p(8));
  setSource(map,'light',p(6));
  const result=readField(map);
  tickGround(result,86400);
  assert.deepEqual(result.lights.map(s=>[s.kind,s.seconds]),[['torch',0],['torch',0]]);
  assert.equal(map.lights[0].seconds,42);
});

test('Fackel follows the carrier and reveals on a passing step even if both endpoints are dark',()=>{
  const map=sample(), [actor,other]=map.tokens;
  Object.assign(actor,p(0)); Object.assign(other,p(7,7));
  hideInShadow(map,other); setSource(map,'torch',{carrier:'a'});
  moveOnField(map,new Map(),'a',{path:Array.from({length:15},(_,i)=>p(i+1))},{movement:16});
  assert.equal(lit(map,other),'dark'); assert.equal(lit(map,actor),'bright');
  assert.ok(!other.concealed);
});

test('Rejected and interrupted paths do not reveal on steps never taken. A completed step into half-light does.',()=>{
  const map=sample(), [actor]=map.tokens;
  map.lightZones=[{...p(9),level:'dim'}];
  hideInShadow(map,actor);
  const segment={characterId:'a',battlefieldOrder:{revision:'',actorId:'a',path:[p(8),p(9),p(10)]}};
  assert.throws(()=>moveOnField(map,new Map(),'a',segment.battlefieldOrder,{movement:1}));
  const turn=beginFieldTurn(map,[segment],'a',()=>({movement:10}));
  for (const step of turn.orders(0)) step.interrupt(1);
  assert.equal(actor.concealed,true);
  moveOnField(map,new Map(),'a',{path:[p(9),p(10)]},{movement:2});
  assert.ok(!actor.concealed);
});

test('Only dark fields allow hiding. First melee attack gains advantage and even a miss reveals.',()=>{
  const map=sample(), [a,b]=map.tokens;
  Object.assign(b,p(8));
  const hide={kind:'ability',id:hideAction,range:'Selbst'};
  for (const level of ['dim','bright']) {
    map.ambient=level;
    assert.throws(()=>fieldRoll(map,hero('a',hide),hero('a'),{},[],['a']),/dunkles Feld/);
  }
  map.ambient='dark';
  const hiding=fieldRoll(map,hero('a',hide),hero('a'),{},[],['a']);
  finishAction(map,[{...hiding,action:hide,resolution:{}}]);
  assert.ok(readField(map).tokens[0].concealed);
  assert.match(assessAction(map,hero('b',dagger),'a').error,/verborgen/);
  const burst=projectArea(map,b,areaPolicy(spell('elemente-feuerball')),p(7));
  assert.ok(burst.ids.includes('a'));
  const strike=fieldRoll(map,hero('a',dagger),hero('b'),{},[],['b']);
  assert.deepEqual(strike.actor.fieldPosition,[{mode:'advantage',reason:'Angriff aus dem Versteck'}]);
  finishAction(map,[{...strike,action:dagger,resolution:{attack:{hit:false}}}]);
  assert.ok(!a.concealed);
});

test('Licht follows the caster on their hex, recasting relocates, the scene clock expires it and Dauerhafte Flamme remains',()=>{
  const m=sample();
  cast(m,'verzauberung-licht',p(7));
  assert.equal(m.lights[0].carrier,'a');
  cast(m,'verzauberung-licht',p(8));
  assert.equal(m.lights.length,1);
  assert.equal(m.lights[0].x,8);
  assert.throws(()=>cast(m,'verzauberung-licht',p(10)));
  cast(m,'verzauberung-dauerhafte-flamme',p(6));
  const history=[{id:'map',battlefield:m,serverValidatedMechanics:true},{serverCommitted:true,commentSegments:[{text:'Warten',durationSeconds:3600}]}];
  const next=fieldFromHistory(history);
  assert.deepEqual(next.lights.map(s=>s.kind),['flame']);
  assert.equal(m.lights.length,2);
});

test('Magical darkness suppresses ordinary torches, overlapping daylight dispels it without returning after expiry',()=>{
  const m=sample(); setSource(m,'torch',p(9));
  cast(m,'illusion-dunkelheit',p(9));
  assert.equal(lit(m,p(9)),'dark');
  cast(m,'celestial-tageslicht',p(6));
  assert.equal(lit(m,p(9)),'bright');
  assert.ok(!m.lights.find(s=>s.kind==='darkness'));
});

test('A wall isolates two spell areas, magical light does not remove a hidden veil through a solid wall',()=>{
  const m=sample();
  m.objects=Array.from({length:m.rows},(_,y)=>({...p(8,y),kind:'wall'}));
  setSource(m,'darkness',p(9));
  setSource(m,'daylight',p(7));
  assert.equal(m.lights.length,2);
  assert.equal(lit(m,p(9)),'dark');
  assert.equal(lit(m,p(7)),'bright');
});

test('A broken concentration ends only the corresponding magical darkness and reveals in ambient light',()=>{
  const m=sample();
  m.ambient='bright';
  cast(m,'illusion-dunkelheit',p(9));
  setSource(m,'darkness',p(0),'b');
  hideInShadow(m,m.tokens[1]);
  finishAction(m,[{resolution:{targetId:'a',targetConcentrationSnapshot:{after:null}}}]);
  assert.deepEqual(m.lights.map(s=>s.owner),['b']);
  assert.equal(lit(m,p(11)),'bright');
  assert.ok(!m.tokens[1].concealed);
});

test('Lightning and fire illuminate empty ground briefly. Wet and oily ground keep their separate reactions.',()=>{
  for (const [id,terrain,kind] of [['elemente-feuerpfeil','oil','fire'],['elemente-blitzpfeil','wet','lightning']]) {
    const m=sample(),action=spell(id);
    // The target tile must start dark to measure the flash. Only the caster has night vision.
    const info=assessAction(m,{...hero('a',action),nightVision:true},'b');
    assert.ifError(info.error);
    const hit={action,info,resolution:{attack:{hit:true}}};
    finishAction(m,[hit]);
    assert.equal(lit(m,p(11)),'bright'); assert.equal(m.ground.length,0);
    tickGround(m,6);
    assert.equal(lit(m,p(11)),'dark');
    m.ground.push({...p(11),kind:terrain,seconds:0});
    finishAction(m,[hit]);
    assert.equal(m.ground[0].kind,kind);
    m.lights=[];
    assert.equal(lit(m,p(11)),'bright');
    tickGround(m,6); assert.equal(lit(m,p(11)),'dark');
  }
});
