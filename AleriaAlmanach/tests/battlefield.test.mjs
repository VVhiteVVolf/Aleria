import { renderFieldMove } from '../modules/battlefield/field-board.js';
import { calibrate, neighbours, distance } from '../modules/battlefield/field-hex.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { resolveDamageResponse } from '../modules/combat/combat-effect-model.js';
import { getCombatRuleDistance } from '../modules/combat/combat-rule-distance.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { createField, fieldFromHistory, configureField, assignRoster, applyItemChanges, readField } from '../modules/battlefield/field-state.js';
import { assessAction, areaCells, actionGeometry, fieldRoll, checkItemReach } from '../modules/battlefield/field-actions.js';
import { routes, stepCost, tokenFor, groundAt, sight, cellKey } from '../modules/battlefield/field-geometry.js';
import { beginFieldTurn, availableMovement } from '../modules/battlefield/field-turn.js';
import { finishAction, paintSurface } from '../modules/battlefield/field-surfaces.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';

const roster = ['Gawain','Gildas'].map((name,i) => ({ name, actorId: i ? 'b':'a', partyId:name, status:'active' }));
const make = () => assignRoster(trainingYard('current'), roster);
const sword = { characterId:'a', movement:9, selectedAction:{kind:'weapon', weapon:{range:'Nahkampf'}} };
const cast = id => resolveCombatProfile({ id:'a',name:'A', combatProfile:{magic:{
  enabled:true, casterTier:'full', spells:[createCatalogSpell(id)] }} }, {actionId:'spell:' + id, segmentKind:'spell'});
const order = (xs, id='a') => ({actorId:id,battlefieldOrder:{actorId:id, revision:'current', path:xs.map(x=>({x,y:6}))}});

test('Draig · one metre hexes, actual melee after three metres and a shared budget per contributor', () => {
  const map = make();
  assert.match(assessAction(map,sword,'b').error,/Abstand 4 m/);
  const turn = beginFieldTurn(map,[order([8,9,10]),order([12,13],'b'),order([9,8,7,6,5,4,3])],'a',()=>sword);
  turn.advance(0);
  assert.equal(assessAction(map,sword,'b').distance,1);
  assert.ok(!assessAction(map,sword,'b').error);
  turn.advance(1);
  assert.deepEqual([...turn.spent],[['a',3],['b',2]]);
  assert.throws(()=>turn.finish(),/9 m/);
  assert.equal(tokenFor(map,'a').x,10);
});

test('a bubble starts after earlier timers, before its own route, including skipped narration', () => {
  const map = make();
  map.lights = [{ x:8, y:6, kind:'light', seconds:6 }];
  map.ground.push({ x:9, y:6, kind:'fire', seconds:6 });
  const turn = beginFieldTurn(map, [
    { ...order([8]), durationSeconds:4 }, { kind:'action', durationSeconds:2 }, order([9])
  ], 'a', () => sword);
  turn.advance(0);
  let start;
  turn.advance(2, undefined, () => { start = readField(map); });
  assert.equal(tokenFor(start,'a').x,8);
  assert.equal(start.lights.length,0);
  assert.equal(groundAt(start,{x:9,y:6}), '');
  assert.equal(tokenFor(map,'a').x,9);
  assert.deepEqual(turn.movements[1].hazards,[]);
  assert.equal(turn.spent.get('a'),2);
});

test('a posted route lists only verified movement and the hazards of its own segment', () => {
  const map = make();
  map.ground.push({x:9, y:6, kind:'fire'});
  const turn = beginFieldTurn(map, [{}, order([8,9,10])], 'a', () => sword);
  turn.finish();
  const comment = { battlefieldMoves:turn.movements };
  assert.equal(renderFieldMove(comment,1), '');
  comment.serverValidatedMechanics = true;
  assert.equal(renderFieldMove(comment,0), '');
  assert.match(renderFieldMove(comment,1), /H7 → K7 · Wegkosten 3 m · Feuer/);
});

test('route preview and submitted steps agree after obstacles, surfaces and elevations change', () => {
  const map = make(), actor = tokenFor(map,'a');
  map.metresPerHex = 1.5;
  map.ground.push({x:8,y:6,kind:'mud'});
  map.heights.push({x:8,y:6,z:2});
  const paths = routes(map,actor,9);
  assert.equal(paths.get('8,6').cost,5);
  for (const route of paths.values()) {
    let at = actor, cost = 0;
    for (const step of route.path) {
      cost += stepCost(map,at,step,actor.id);
      at = step;
    }
    assert.equal(route.cost,cost);
  }
  map.objects.push({x:8,y:6,kind:'wall'});
  assert.equal(routes(map,actor,9).has('8,6'),false);
  map.objects.pop();
  map.ground.pop();
  map.heights.pop();
  assert.equal(routes(map,actor,9).get('8,6').cost,1.5);
});

test('paths price six equal neighbours and difficult terrain, avoid occupied squares and cannot cut a walled corner', () => {
  const map = make(), from = tokenFor(map,'a');
  const paths = routes(map,from,4);
  for(const p of neighbours(from)) assert.equal(paths.get(cellKey(p)).cost,1);
  assert.equal(paths.get('8,7').cost,2);
  assert.equal(paths.get('11,6'),undefined);
  assert.equal(paths.get('10,6').path.length,3);
  paintSurface(map,[{x:8,y:6}],'ice');
  assert.equal(stepCost(map,from,{x:8,y:6},'a'),2);
  map.objects.push({x:8,y:6,kind:'wall'},{x:7,y:7,kind:'wall'});
  assert.equal(stepCost(map,from,{x:8,y:7},'a'),Infinity);
  assert.equal(sight(map,from,{x:8,y:7}).blocked,true);
  assert.equal(availableMovement({...sword,conditions:[{blocksMovement:true}]}),0);
  assert.equal(availableMovement({...sword,conditions:[{blocksMovement:true,active:false}]}),9);
  assert.equal(availableMovement({...sword,currentHitPoints:0}),0);
});

test('walls and fog cut sight, cover only modifies the roll, support distances override manual guesses', () => {
  const map=make(), target={characterId:'b',totalDefense:16};
  const archer={...sword,selectedAction:{kind:'weapon',weapon:{range:'Fernkampf · 3 / 12 m'}}};
  map.tokens.push({ id:'c',name:'C',x:7,y:8 });
  const source={actorId:'c',sourceRole:'support',ruleSelections:[{ruleId:'help',distanceMeters:0}]};
  map.objects.push({x:9,y:6,kind:'cover'});
  const check=fieldRoll(map,archer,target,{},[source],['b']);
  assert.equal(check.target.totalDefense,18);
  assert.equal(check.actor.forcedRollMode,'disadvantage');
  assert.equal(target.totalDefense,16);
  assert.equal(getCombatRuleDistance(check.sources[0],'help','actor'),1.732050808);
  assert.equal(getCombatRuleDistance(check.sources[0],'help','target'),4.358898944);
  assert.equal(getCombatRuleDistance(source,'help','target'),0);
  map.objects.at(-1).kind='wall';
  assert.throws(()=>fieldRoll(map,archer,target,{},[],['b']),/Sichtlinie/);
  map.objects.pop();
  paintSurface(map,[{x:9,y:6}],'poison');
  assert.match(assessAction(map,archer,'b').error,/Sichtlinie/);
});

test('catalogue projections for circle, cone and line respect their origin, walls and target order', () => {
  const map=make(), from=tokenFor(map,'a'), target=tokenFor(map,'b');
  const fireball=cast('elemente-feuerball');
  const cone=actionGeometry(cast('elemente-frostfaecher').selectedAction);
  assert.deepEqual([cone.shape,cone.reach],['cone',6]);
  const line=actionGeometry(cast('elemente-brandgasse').selectedAction);
  assert.deepEqual([line.shape,line.reach,line.width],['line',9,1]);
  const area=spec=>areaCells(map,spec,from,target).map(cellKey);
  assert.ok(area(cone).includes('11,7') && !area(cone).includes('6,6'));
  assert.ok(area(line).includes('11,6') && !area(line).includes('11,7'));
  const check=assessAction(map,fireball,'b',{aim:{x:10,y:6}});
  assert.equal(check.spec.radius,3);
  assert.equal(check.required,3);
  assert.match(assessAction(map,fireball,'b',{aim:{x:7,y:6}}).error,/Wirkungsfläche/);
  map.tokens.push({id:'c',name:'C',x:2,y:6});
  assert.match(assessAction(map,cast('elemente-kettenblitz'),'c',{},['b','c']).error,/Sprung/);
  map.objects.push({x:9,y:6,kind:'wall'});
  assert.ok(!area(line).includes('11,6'));
});

test('Regen löscht eine geworfene Fackel im Wirkbereich, der Gegenstand bleibt liegen',()=>{
  const map=make(), actor=cast('elemente-regen'), info=assessAction(map,actor,'b');
  assert.ifError(info.error);
  const target=tokenFor(map,'b');
  map.loot.push({x:target.x,y:target.y,id:'torch:wet'});
  map.lights=[
    {x:target.x,y:target.y,kind:'torch',seconds:0,owner:'torch:wet'},
    {x:1,y:1,kind:'torch',seconds:0,owner:'torch:dry'},
    {x:target.x,y:target.y,kind:'light',seconds:20,owner:'magic'}
  ];
  finishAction(map,[{info,action:actor.selectedAction,resolution:{}}]);
  assert.deepEqual(map.lights.map(s=>s.owner),['torch:dry','magic']);
  assert.ok(map.loot.some(p=>p.id==='torch:wet'));
});

test('wet ground, fire, ice and oil interact without double-changing health profiles', () => {
  const map=make(), b=tokenFor(map,'b');
  const apply = id => {
    const actor=cast(id), info=assessAction(map,actor,'b');
    assert.ifError(info.error);
    finishAction(map,[{info,action:actor.selectedAction,resolution:{}}]);
  };
  apply('elemente-regen');
  assert.equal(groundAt(map,b),'wet');
  const victim=fieldRoll(map,cast('elemente-regen'),{characterId:'b',totalDefense:10},{},[],['b']).target;
  assert.equal(resolveDamageResponse(victim,{damageType:'Feuer'}).multiplier,.5);
  assert.equal(resolveDamageResponse(victim,{damageType:'Blitz'}).multiplier,2);
  apply('elemente-kaelteeinbruch');
  assert.equal(groundAt(map,b),'ice');
  apply('elemente-feuerball');
  assert.equal(groundAt(map,b),'wet');
  apply('elemente-kettenblitz');
  assert.equal(groundAt(map,b),'lightning');
  apply('elemente-fossilienschlag');
  apply('elemente-feuerball');
  assert.equal(groundAt(map,b),'fire');
});

test('only Nebelschritt reaches an unoccupied visible destination, forced moves stop at obstacles', () => {
  const map=make(), blink=cast('beschwoerung-nebelschritt');
  assert.match(assessAction(map,blink,'a',{}).error,/Nebelschritt/);
  assert.match(assessAction(map,blink,'a',{aim:{x:11,y:6}}).error,/Nebelschritt/);
  const order={aim:{x:10,y:6}}, info=assessAction(map,blink,'a',order);
  assert.ifError(info.error);
  const [blinkMove]=finishAction(map,[{info,action:blink.selectedAction,order,resolution:{}}]);
  assert.deepEqual(blinkMove.path,[order.aim]);
  assert.equal(blinkMove.cost,0);
  assert.equal(tokenFor(map,'a').x,10);
  map.objects.push({x:13,y:6,kind:'block'});
  const [push]=finishAction(map,[{info:assessAction(map,sword,'b'),action:sword.selectedAction,resolution:{
    effectResults:[{effect:{type:'move',movementKind:'push',movementMeters:5}}]}}]);
  assert.deepEqual(push.path,[{x:12,y:6}]);
  assert.equal(push.cost,0);
  assert.equal(tokenFor(map,'b').x,12);
});

test('only actual scene items can be stored, dropped weapons follow the source, pickups need adjacency', () => {
  const map=make();
  map.loot.push({x:15,y:3,id:'item'});
  assert.throws(()=>configureField(map,map,roster,new Map()),/nicht mehr/);
  const items = new Map([['item',{available:true}]]);
  assert.equal(configureField(map,map,roster,items).loot.length,1);
  assert.throws(()=>checkItemReach(map,'a','item'),/Aufheben/);
  Object.assign(tokenFor(map,'a'),{x:14,y:3});
  checkItemReach(map,'a','item');
  applyItemChanges(map,[{operation:'pickup',sceneItemId:'item'},{operation:'drop',sceneItemId:'sword',sourceActorId:'a'}]);
  assert.deepEqual(map.loot,[{x:14,y:3,id:'sword'}]);
});

test('trusted history, elapsed scene seconds, reinforcements, bystanders and deactivation', () => {
  const map=make();
  map.tokens.push({id:'extra',extra:true,name:'Gast',x:3,y:7});
  paintSurface(map,[{x:8,y:6}],'fire',7);
  const start={id:'start',battlefield:map,serverValidatedMechanics:true};
  const history=[start,{id:'forged',battlefield:createField()},{id:'talk',serverCommitted:true,text:'Hallo'}];
  assert.equal(fieldFromHistory([]),null);
  const participants=new Map([['a',roster[0]],['c',{...roster[1],actorId:'c'}]]);
  const next=fieldFromHistory(history,{participants});
  assert.equal(next.ground[0].seconds,2);
  assert.equal(next.name,map.name);
  assert.deepEqual(next.tokens.map(t=>t.id),['a','extra','c']);
  assert.equal(fieldFromHistory([...history,history[2]]).ground.length,0);
  assert.equal(fieldFromHistory([...history,{...start,battlefield:{...map,enabled:false}}]).enabled,false);
  assert.throws(()=>readField({...map,tokens:[...map.tokens,map.tokens[0]]}));
  assert.throws(()=>readField({...map,cols:1000}));
});

test('odd and even rows stay metrically consistent after two-point calibration', () => {
  const map=make();
  map.metresPerHex=calibrate({x:1,y:0},{x:6,y:0},10);
  assert.equal(map.metresPerHex,2);
  for (const p of [{x:7,y:6},{x:7,y:7}]) for (const q of neighbours(p)) assert.equal(distance(p,q,map),2);
  assert.equal(assessAction(map,sword,'b').distance,8);
  assert.equal(routes(map,tokenFor(map,'a'),5).get('10,6'),undefined);
  assert.throws(()=>calibrate({x:1,y:1},{x:1,y:1},2));
  assert.throws(()=>readField({...map,background:'javascript:bad()'}));
});
