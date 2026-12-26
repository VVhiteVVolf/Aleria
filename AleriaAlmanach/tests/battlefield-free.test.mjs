import test from 'node:test';
import assert from 'node:assert/strict';
import {assignRoster,createField,readField} from '../modules/battlefield/field-state.js';
import {metricPoint,onMap,distance} from '../modules/battlefield/field-hex.js';
import {freeRoutes,tracePath,walkCost} from '../modules/battlefield/field-walk.js';
import {cellKey,freeCell,sight} from '../modules/battlefield/field-geometry.js';
import {startPlan,planCell,planView} from '../modules/battlefield/field-planner.js';
import {moveOnField,checkedOrder} from '../modules/battlefield/field-turn.js';
import {reviseLayout} from '../modules/battlefield/field-editor.js';
import {exitThreats} from '../modules/battlefield/field-opportunity.js';
import {contact} from '../modules/battlefield/field-reach.js';
import {forcedSteps} from '../modules/battlefield/field-displacement.js';
import {concealedStop} from '../modules/battlefield/field-fog.js';
import {inTemplate,measureAim} from '../modules/battlefield/field-actions.js';
import {areaPolicy,projectArea} from '../modules/battlefield/field-targets.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';
import {createCatalogSpell} from '../modules/spell-catalog/spell-catalog.js';

const actor={characterId:'a',movement:9};
function room(){
  const m={...createField(true),movement:'free',revision:'today'};
  m.tokens=[{id:'a',partyId:'a',...onMap(m,{x:2.5,y:4})}];
  return readField(m);
}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
test('Genaue Positionen im selben Hilfsfeld bleiben bei Aufstellung, Speichern und Verschieben des Rasters erhalten',()=>{
  const m=room(),p=onMap(m,{x:2.62,y:4.08}),a=m.tokens[0];
  assert.equal(cellKey(p),cellKey(a));
  const options={actor,exploration:true},s=startPlan(m,options);
  planCell(s,planView(m,s,options),p);
  const view=planView(m,s,options);
  near(view.movement.cost,Math.hypot(.12,.08));
  const copy=readField(JSON.parse(JSON.stringify(view.map)));
  assignRoster(copy,[{actorId:'a',partyId:'a'}]);
  reviseLayout(copy,{gridOffset:{x:.45,y:-.39}});
  near(metricPoint(copy,copy.tokens[0]).x,2.62);
  assert.throws(()=>checkedOrder(m,{battlefieldOrder:{...view.order,path:[{...p,x:9}]}},'a'));
  assert.throws(()=>checkedOrder(m,{battlefieldOrder:{...view.order,revision:'old'}},'a'));
  assert.throws(()=>readField({...m,movement:'hex'}));
  reviseLayout(copy,{movement:'hex'});
  assert.equal(copy.tokens[0].u,undefined);
  assert.equal(readField(createField()).movement,undefined);
});
test('Säulenumweg mit echter Standfläche, weder Durchqueren noch gefälschte Kosten erlaubt',()=>{
  const m=room(),a=m.tokens[0],end=onMap(m,{x:9,y:4});
  m.objects=[{kind:'wall',feature:'pillar',...onMap(m,{x:6,y:4})}];
  assert.equal(sight(m,a,end).obstacle.kind,'pillar');
  const route=freeRoutes(m,a,actor).route(end);
  assert.ok(route.path.length>1&&route.cost>6.5);
  const budget=new Map();
  assert.throws(()=>moveOnField(m,budget,'a',{path:[end],cost:0},actor),/versperrt/);
  assert.throws(()=>moveOnField(m,budget,'a',route,{...actor,movement:2}),/nur/);
  assert.equal(budget.size,0);
  const moved=moveOnField(m,budget,'a',route,actor);
  near(moved.cost,route.cost);
  near(budget.get('a'),route.cost);
  near(distance(a,end,m),0);
});
test('Die Lücke ist für einen Menschen breit genug, für einen Troll zu eng',()=>{
  const m=room(),a=m.tokens[0],end=onMap(m,{x:10,y:4});
  m.objects=[2.92,5.08].map(y=>({kind:'wall',feature:'pillar',...onMap(m,{x:6,y})}));
  near(walkCost(m,a,[end]),7.5);
  a.diameter=3;
  assert.throws(()=>walkCost(m,a,[end]),/versperrt/);
  assert.equal(freeCell(m,onMap(m,{x:.9,y:4}),a.id),false);
});
test('Ein langer Weg schneidet jede Gefahrenzone und zählt nur den tatsächlich durchquerten Matsch doppelt',()=>{
  const m=room(),a=m.tokens[0],end=onMap(m,{x:10,y:4});
  m.ground=[{x:4,y:4,kind:'fire'},{x:6,y:4,kind:'mud'}];
  const order=freeRoutes(m,a,actor).route(end);
  assert.equal(order.path.length,1);
  near(order.cost,8.5);
  const move=moveOnField(m,new Map(),'a',order,actor);
  assert.ok(move.path.some(p=>p.x===4&&p.y===4));
  assert.ok(move.hazards.length);
  near(move.cost,8.5);
});
test('Vorbeilaufen löst beim Verlassen der Waffenreichweite genau eine Gelegenheit aus',()=>{
  const m=room(),a=m.tokens[0],end=onMap(m,{x:11,y:4});
  const b={id:'b',partyId:'b',active:true,opportunity:'first',...onMap(m,{x:6,y:5.1})};
  m.tokens.push(b);
  const profile=weaponType=>({weapon:{weaponType,range:'Nahkampf'},resources:[{id:'reaction',current:1}]});
  const crossed=tracePath(m,a,[end]);
  for(const [weapon,radius] of [['sword',1.5],['spear',3]]){
    const hits=exitThreats(m,a,crossed,()=>profile(weapon));
    assert.equal(hits.length,1);
    near(distance(hits[0].from,b,m),radius);
    assert.ok(!contact(m,hits[0].to,b,radius/1.5));
  }
  b.concealed=true;
  Object.assign(b,onMap(m,{x:6,y:4.87}));
  assert.ok(concealedStop(m,a.id,crossed,actor)<Infinity);
});
test('Feuerball trennt zwei Ziele im selben Hilfsfeld, Richtung und Deckung nutzen den Bildpunkt',()=>{
  const m=room();m.metresPerHex=3;
  const from=m.tokens[0],a=metricPoint(m,from),centre={x:a.x+3,y:a.y};
  const aim=onMap(m,centre);
  const spell=resolveCombatProfile({id:'a',name:'A',combatProfile:{magic:{enabled:true,casterTier:'full',
    spells:[createCatalogSpell('elemente-feuerball')]}}},{actionId:'spell:elemente-feuerball',segmentKind:'spell'});
  const policy=areaPolicy(spell.selectedAction);
  const [b,c]=[-.56,.56].map((delta,j)=>({id:j?'c':'b',partyId:'b',active:true,
    ...onMap(m,{x:centre.x+policy.spec.radius+delta,y:a.y})}));
  assert.equal(cellKey(b),cellKey(c));
  m.tokens.push(b,c);
  assert.deepEqual(projectArea(readField(m),from,policy,aim,[],spell).ids,['b','a']);
  const cone={shape:'cone',reach:9};
  assert.ok(inTemplate(cone,from,aim,c,m));
  assert.ok(!inTemplate(cone,from,onMap(m,{x:a.x,y:a.y+1}),c,m));
  m.objects=[{kind:'cover',...aim}];
  assert.equal(measureAim(m,{reach:30},from,c).cover,2);
});
test('Schieben endet an der Säule mit Platz für den ganzen Körper',()=>{
  const m=room(),a=m.tokens[0],source=onMap(m,{x:1,y:4});
  m.objects=[{kind:'wall',feature:'pillar',...onMap(m,{x:6,y:4})}];
  const path=forcedSteps(m,a,source,8,true);
  near(metricPoint(m,path.at(-1)).x,5.03);
  near(walkCost(m,a,path),2.53);
});
