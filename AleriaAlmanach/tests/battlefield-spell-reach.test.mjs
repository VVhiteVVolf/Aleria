import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { factTargets, checkSpellFacts } from '../modules/combat/combat-spell-delivery.js';
import { actionGeometry, assessAction, fieldRoll } from '../modules/battlefield/field-actions.js';
import { checkAreaSelection, areaPolicy, projectArea } from '../modules/battlefield/field-targets.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { surfacePreview, finishAction } from '../modules/battlefield/field-surfaces.js';
import { canLoot, setFixture } from '../modules/battlefield/field-fixtures.js';
import { groundAt } from '../modules/battlefield/field-geometry.js';
import { distance, metricPoint, onMap } from '../modules/battlefield/field-hex.js';
import { preparePartySight } from '../modules/battlefield/field-fog.js';
import { shotPreview } from '../modules/battlefield/field-shot.js';
import { planCell, startPlan, planView } from '../modules/battlefield/field-planner.js';
import { beginFieldTurn } from '../modules/battlefield/field-turn.js';
import { assignRoster, readField, fieldFromHistory } from '../modules/battlefield/field-state.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

function caster(id, extra=[], choice, armed=true) {
  const weapons=armed ? [{id:'pike',name:'Speer',equipped:true,weaponType:'spear',range:'Nahkampf',
    damageFormula:'1d8',damageType:'Stich'}] : [];
  const combatProfile={progression:{level:20},hitPoints:{current:40,maximumOverride:40},weapons,
    magic:{enabled:true,casterTier:'full',spells:[id,...extra].map(s=>createCatalogSpell(s))}};
  return resolveCombatProfile({id:'a',name:'Anna',combatProfile},{actionId:'spell:'+id,segmentKind:'spell',spellChoice:choice});
}

function scene() {
  const map=assignRoster(trainingYard('r'),[]);
  map.tokens=[{id:'a',x:7,y:6,partyId:'blue',active:true},{id:'b',x:11,y:6,partyId:'red',active:true}];
  return map;
}
const order=x=>({actorId:'a',revision:'r',aim:{x,y:6},path:[]});

test('Sight, allegiance and blindness are enforced separately from unrestricted transmission',()=>{
  const map=scene();
  map.metresPerHex=8;
  const visible=caster('toene-ohrwurm');
  assert.equal(assessAction(map,visible,'b').error,undefined);
  assert.match(assessAction(map,{...visible,conditions:[{presetId:'blinded'}]},'b').error,/freie Sicht/);
  const courage=caster('bezauberung-heldenmut');
  assert.match(assessAction(map,courage,'b').error,/Gefährten/);
  map.tokens[1].partyId='blue';
  assert.equal(assessAction(map,courage,'b').error,undefined);
  map.objects.push({kind:'wall',x:8,y:6});
  assert.match(assessAction(map,visible,'b').error,/Sichtlinie/);
  for (const id of ['toene-verstaendigung','erkenntnis-ausspaehung','illusion-traumbotschaft']) {
    const remote=caster(id);
    assert.equal(assessAction(map,remote,'b').error,undefined);
    assert.throws(()=>checkSpellFacts(remote.selectedAction,'a',{characterId:'b'}),/Zielvoraussetzung/);
    checkSpellFacts(remote.selectedAction,'b',{characterId:'b'});
  }
  const locate=caster('erkenntnis-aufenthaltsort-ergruenden');
  assert.throws(()=>checkSpellFacts(locate.selectedAction,'',{conditions:[{name:'Gedankenleere'}]}),/Gedankenleere/);
});

test('Locations require a real lock or empty cell, a current order, sight and no fictitious victim',()=>{
  const map=scene(), ghost=caster('beschwoerung-schutzgeist-beschwoeren');
  const lock=caster('verwandlung-einfaches-schloss-oeffnen');
  assert.throws(()=>checkAreaSelection(map,ghost,order(11),['a']),/freies/);
  assert.throws(()=>checkAreaSelection(map,lock,order(10),['a']),/Schloss/);
  assert.equal(checkAreaSelection(map,ghost,order(10),['a']),undefined);
  for (const kind of ['lock','chest']) {
    map.objects=[{kind,x:10,y:6}];
    assert.throws(()=>checkAreaSelection(map,ghost,order(10),['a']),/freies/);
    checkAreaSelection(map,lock,order(10),['a']);
    assert.throws(()=>checkAreaSelection(map,lock,order(10),['b']),/Ziele/);
    assert.throws(()=>checkAreaSelection(map,lock,{...order(10),revision:'old'},['a']),/aktuellen/);
    map.objects.push({kind:'wall',x:8,y:6});
    assert.throws(()=>checkAreaSelection(map,lock,order(10),['a']),/Sichtlinie/);
  }
});

test('Aimed strike inherits the equipped spear, its second ring and selectable damage',()=>{
  const map=scene(), id='verzauberung-zielsicherer-schlag';
  const aimed=caster(id,[],'radiant');
  assert.equal(aimed.selectedAction.weapon.damageType,'Gleißend');
  assert.equal(actionGeometry(aimed.selectedAction).rings,2);
  assert.equal(caster(id,[],undefined,false).selectedAction.compatible,false);
  for (const scale of [0.5,1.5,2]) {
    map.metresPerHex=scale;
    map.tokens[1].x=9;
    assert.equal(assessAction(map,aimed,'b').error,undefined);
    map.tokens[1].x=10;
    assert.match(assessAction(map,aimed,'b').error,/2 Hex/);
  }
});

test('Shadow spells use an eligible known attack, its geometry, their own expense and a second save',async()=>{
  const map=scene(), fire='elemente-feuerball';
  const target={characterId:'b',name:'B',currentHitPoints:18,totalDefense:12};
  const lesser='illusion-schattenhervorrufung', greater='illusion-grosse-schattenhervorrufung';
  assert.equal(caster(lesser).selectedAction.compatible,false);
  assert.equal(caster(lesser,[fire],'spell:elemente-blitzgriff').selectedAction.compatible,false);
  assert.equal(caster(lesser,['elemente-kaeltekegel']).selectedAction.compatible,false);
  for (const [id,expected] of [[lesser,2],[greater,6]]) {
    const actor=caster(id,[fire],'spell:'+fire);
    const policy=areaPolicy(actor.selectedAction);
    assert.equal(policy.automatic,true);
    assert.equal(policy.spec.reach,18);
    assert.deepEqual(projectArea(map,map.tokens[0],policy,order(10).aim).ids,['b','a']);
    assert.throws(()=>checkAreaSelection(map,actor,order(10),['b']),/geändert/);
    const dice=new SeededCombatDice(1,4);
    dice.rollSavingThrow=async()=>({natural:20,dice:[20],keptDice:[20],total:20});
    const result=await new CombatResolutionService(dice).resolveAttack({actor,target},{distanceMeters:4});
    assert.equal(result.secondarySaves[0].attributeKey,'wisdom');
    assert.equal(result.secondarySaves[0].succeeded,true);
    assert.equal(result.damage.total,expected);
    assert.deepEqual(result.resourceCosts.filter(c=>c.resourceId==='mana-focus').map(c=>c.id),[id+'-mana']);
  }
});

test('Known remote targets outside the board need no invented location or positional bonuses',()=>{
  const map=scene();
  map.tokens.pop();
  const target={characterId:'b',totalDefense:13};
  const info=fieldRoll(map,caster('toene-verstaendigung'),target,{},[],['b']);
  assert.equal(info.distance,null);
  assert.equal(info.target,target);
  assert.equal(info.info.remoteTarget,true);
  assert.throws(()=>fieldRoll(map,caster('toene-ohrwurm'),target,{},[],['b']),/Kampfkarte/);
});

test('Hearing and voice must be usable. A declaration belongs to the whole selected group',()=>{
  const map=scene();
  map.ambient='dark';
  for (const id of ['toene-zwang','bezauberung-befehl']) {
    const actor=caster(id);
    assert.match(assessAction(map,actor,'b').error,/sehen/);
    assert.throws(()=>checkSpellFacts(actor.selectedAction,factTargets(['b']),
      {characterId:'b',conditions:[{presetId:'deafened'}]}, {},['b']),/nicht hören/);
  }
  assert.equal(assessAction(map,caster('toene-stimme-des-schreckens'),'b').error,undefined);
  const action=caster('bezauberung-masseneinfluesterung').selectedAction;
  const ids=['c','b'], key=factTargets(ids);
  const target={characterId:'b',name:'Beata'};
  checkSpellFacts(action,key,target,{},['b','c']);
  assert.throws(()=>checkSpellFacts(action,key,target,{},['b','d']),/Zielvoraussetzung/);
  assert.throws(()=>checkSpellFacts(action,key,{...target,conditions:[{presetId:'deafened'}]}, {},ids),/nicht hören/);
  assert.throws(()=>checkSpellFacts(action,key,target,{temporaryConditions:[{blocksVoice:true}]},ids),/Stimme/);
  checkSpellFacts(caster('restitution-heilendes-wort').selectedAction,'',{...target,conditions:[{presetId:'deafened'}]});
});

test('Four impact points form one deduplicated meteor area. Omission, duplicates and extra points fail',()=>{
  const actor=caster('elemente-meteorschwarm'), map=scene();
  const policy=areaPolicy(actor.selectedAction);
  const selected={...order(11),additionalAims:[{x:10,y:6},{x:8,y:6},{x:12,y:6}]};
  const result=projectArea(map,map.tokens[0],policy,selected.aim,selected.additionalAims);
  assert.deepEqual(result.ids,['b','a']);
  assert.equal(result.area.length,new Set(result.area.map(p=>p.x+','+p.y)).size);
  assert.ok(checkAreaSelection(map,actor,selected,result.ids).casterId);
  assert.throws(()=>checkAreaSelection(map,actor,selected,['b']),/geändert/);
  assert.throws(()=>checkAreaSelection(map,actor,order(11),result.ids),/1 von 4/);
  selected.additionalAims[1]=selected.aim;
  assert.throws(()=>checkAreaSelection(map,actor,selected,result.ids),/anderes Feld/);
  selected.additionalAims.push(selected.aim);
  assert.throws(()=>checkAreaSelection(map,actor,selected,result.ids),/Zu viele/);
});

test('Calibrated firestorm cubes must touch by a side. Three summons require three vacant fields',()=>{
  const map=scene(), fire=caster('elemente-feuersturm'), summon=caster('beschwoerung-elementarschwarm');
  const policy=areaPolicy(fire.selectedAction);
  for (const [scale,step] of [[1,3],[1.5,2],[0.5,6],[2,2]]) {
    map.metresPerHex=scale;
    const adjacent={...order(11),additionalAims:[{x:11-step,y:6}]};
    const partial=projectArea(map,map.tokens[0],policy,adjacent.aim,adjacent.additionalAims);
    assert.ok(!partial.error,scale+' m '+partial.error);
    checkAreaSelection(map,fire,adjacent,partial.ids);
    const bad={...order(11),additionalAims:[{x:11-step,y:8}]};
    assert.throws(()=>checkAreaSelection(map,fire,bad,partial.ids),/Seite/);
  }
  const slots={...order(8),additionalAims:[{x:9,y:6},{x:10,y:6}]};
  checkAreaSelection(map,summon,slots,['a']);
  slots.additionalAims[1]={x:11,y:6};
  assert.throws(()=>checkAreaSelection(map,summon,slots,['a']),/freies/);
});
async function resolvedHit(map,actor,id,aim,save,ids=[id]) {
  const target=id==='a'?actor:{characterId:id,name:'Ziel',currentHitPoints:120,totalDefense:12};
  const dice=new SeededCombatDice(1,4);
  dice.die=sides=>sides===20?save:4;
  const spatial=fieldRoll(map,actor,target,{battlefieldOrder:aim},[],ids,new Map());
  const resolution=await new CombatResolutionService(dice).resolveAttack(spatial,{distanceMeters:spatial.distance});
  return {resolution,info:spatial.info,action:actor.selectedAction,order:aim};
}

test('A save protects the victim but leaves the fireball, its light and terrain reaction intact',async()=>{
  for (const saves of [[20,1],[1,20],[20,20]]) {
    const map=scene(), actor=caster('elemente-feuerball'), aim=order(12);
    map.tokens.push({...map.tokens[1],id:'c',x:13});
    map.ground=[{...aim.aim,kind:'oil',seconds:60}];
    const ids=['b','c'];
    checkAreaSelection(map,actor,aim,ids);
    const hits=await Promise.all(ids.map((id,i)=>resolvedHit(map,actor,id,aim,saves[i],ids)));
    assert.deepEqual(hits.map(h=>h.resolution.attack.saveSucceeded),saves.map(s=>s===20));
    assert.deepEqual(hits.map(h=>h.resolution.damage.total),saves.map(s=>s===20?6:12));
    finishAction(map,hits);
    assert.equal(groundAt(map,aim.aim),'fire');
    assert.equal(map.lights.filter(s=>s.kind==='fire').length,1);
  }
});

test('Donnerwoge begins at the caster, picks the nearest four and cannot push through a wall',async()=>{
  const map=scene(), actor=caster('toene-donnerwoge'), aim=order(8);
  const policy=areaPolicy(actor.selectedAction);
  map.tokens[1].x=8;
  map.tokens.push({...map.tokens[1],id:'c',x:9},{...map.tokens[1],id:'d',x:6});
  assert.match(projectArea(map,map.tokens[0],policy,order(7).aim).error,/Richtung/);
  const ids=projectArea(map,map.tokens[0],policy,aim.aim).ids;
  assert.deepEqual(ids,['b','c']);
  assert.throws(()=>checkAreaSelection(map,actor,aim,['b']),/geändert/);
  map.tokens.push(...[8,9,10,11].map(x=>({...map.tokens[1],id:'n'+x,x,y:5})));
  assert.deepEqual(projectArea(map,map.tokens[0],policy,aim.aim).ids,['b','n8','c','n9']);
  map.tokens.splice(4);
  map.objects.push({kind:'wall',x:12,y:6});
  const hits=await Promise.all(ids.map(id=>resolvedHit(map,actor,id,aim,1,ids)));
  const projected=readField(map);
  const moves=finishAction(map,hits);
  assert.deepEqual(moves.map(m=>[m.id,m.to.x,m.cost]),[['c',11,0],['b',10,0]]);
  projected.fixtures=[{id:'floor',kind:'trap',trigger:'enter',on:false,x:10,y:6}];
  const entry=finishAction(projected,hits);
  assert.deepEqual(entry.map(m=>[m.id,m.to.x,!!m.stopped]),[['c',10,true],['b',9,false]]);
  assert.equal(new Set(projected.tokens.map(t=>t.x)).size,4);
});

test('Sight spells require the caster to see the impact, regardless of party vision or hidden bystanders',()=>{
  const fire='elemente-feuerball';
  for (const actor of [caster(fire),caster('elementarismus-feuerball'),caster('elemente-blitzruf'),caster('elemente-hagelschauer'),
      caster('illusion-schattenhervorrufung',[fire],'spell:'+fire)]) {
    const map=scene(), point=order(12), policy=areaPolicy(actor.selectedAction);
    Object.assign(map,{ambient:'dark',fog:'party'});
    map.tokens[1].concealed=true;
    map.tokens.push({...map.tokens[0],x:13,id:'friend'});
    preparePartySight(map,id=>({characterId:id}));
    const area=()=>projectArea(map,map.tokens[0],policy,point.aim,[],actor);
    assert.match(area().error,/Einschlagsort sehen/);
    assert.throws(()=>checkAreaSelection(map,actor,point,['b','friend']),/Einschlagsort sehen/);
    map.lightZones=[{...point.aim,level:'bright'}];
    assert.deepEqual(area().ids,['b','friend']);
    checkAreaSelection(map,actor,point,area().ids);
  }
  const map=scene(), rune=caster('verzauberung-rune-der-erzuernung');
  map.ambient='dark';
  assert.throws(()=>checkAreaSelection(map,rune,order(12),['a']),/sehen/);
  map.visions=[{id:'a',seconds:30}];
  checkAreaSelection(map,rune,order(12),['a']);
  assert.equal(areaPolicy(caster('erkenntnis-fallen-finden').selectedAction),null);
});

test('Sight rules apply on open boards, to every chosen impact and to the direct shot cursor',()=>{
  const map=scene();
  Object.assign(map,{ambient:'dark',fog:'open',objects:[]});
  const lightning=caster('elemente-blitzpfeil');
  assert.match(assessAction(map,lightning,'b').error,/sehen/);
  assert.equal(shotPreview(map,lightning).target('b').mode,'blocked');
  map.visions=[{id:'a',seconds:30}];
  assert.equal(assessAction(map,lightning,'b').error,undefined);
  assert.equal(shotPreview(map,lightning).target('b').mode,'clear');
  map.visions=[];
  const spell=caster('elemente-meteorschwarm');
  const impacts=[8,9,10,11].map(x=>order(x).aim);
  map.lightZones=impacts.slice(0,3).map(p=>({...p,level:'dim'}));
  const area=()=>projectArea(map,map.tokens[0],areaPolicy(spell.selectedAction),impacts[0],impacts.slice(1),spell);
  assert.match(area().error,/jedes gewählte Feld/);
  map.lightZones.push({...impacts[3],level:'dim'});
  assert.equal(area().error,'');
  assert.equal(actionGeometry(caster('elemente-brennende-haende').selectedAction).requiresSight,false);
  assert.equal(actionGeometry(caster('toene-verstaendigung').selectedAction).requiresSight,false);
});

test('Night vision, proximity and known ground never grant spell sight through a magical veil',()=>{
  const map=scene(),fire=caster('elemente-feuerball');
  Object.assign(map,{objects:[],cols:26,visions:[{id:'a',seconds:30}]});
  map.lights=[{kind:'darkness',x:13,y:6,seconds:60}];
  const cast=x=>projectArea(map,map.tokens[0],areaPolicy(fire.selectedAction),order(x).aim,[],fire);
  assert.match(cast(19).error,/sehen/);
  map.tokens[0].x=8;
  assert.match(cast(9).error,/sehen/);
  map.tokens[0].x=10;
  assert.match(cast(6).error,/sehen/);
  map.lights=[];
  assert.equal(cast(6).error,'');
});

test('Großer Flutstoß starts at its declared water source and travels a fixed 12 × 6 m along the chosen heading',()=>{
  const map=scene(), actor=caster('elementarismus-flutstoss'), policy=areaPolicy(actor.selectedAction);
  Object.assign(map,{movement:'free',objects:[],cols:48});
  const p=(x,y=5)=>onMap(map,{x,y});
  const [a,b]=map.tokens;
  Object.assign(a,p(3));
  Object.assign(b,p(14,7));
  map.tokens.push({...b,id:'before',...p(7)}, {...b,id:'beyond',...p(29)},
    {...b,id:'corner',...p(22,8)}, {...b,id:'wide',...p(14,8.05)});
  const plan={...order(10),aim:p(10),additionalAims:[p(11)]};
  const area=(origin,marker)=>projectArea(map,a,policy,origin,[marker],actor);
  assert.equal(policy.automatic,true);
  assert.equal(policy.spec.reach,30);
  assert.throws(()=>checkAreaSelection(map,actor,{...plan,additionalAims:[]},['b']),/Richtung/);
  assert.deepEqual(area(plan.aim,p(11)).ids,['b','corner']);
  assert.deepEqual(area(plan.aim,p(43)).ids,['b','corner']);
  assert.throws(()=>checkSpellFacts(actor.selectedAction,'',{characterId:'b'},actor,['b','corner']),/3 m³/);
  checkSpellFacts(actor.selectedAction,factTargets(['b','corner']),{characterId:'b'},actor,['b','corner']);
  checkAreaSelection(map,actor,plan,['b','corner']);
  assert.match(area(p(33.1),p(34)).error,/weit/);
  assert.equal(area(p(33),p(45)).error,'');
  map.objects=[{kind:'wall',...p(12,6)}];
  assert.equal(area(plan.aim,p(11)).ids.includes('b'),false);
});

test('Optional push respects limits, saves, the wave heading and the choice to leave targets in place',async()=>{
  for(const [id,max] of [['elementarismus-donnerstoss',1.5],['elementarismus-flutstoss',3]]){
    const wave=max===3;
    for (const choice of ['-1','abc',String(max+.1)]) assert.equal(caster(id,[],choice).selectedAction.compatible,false);
    for (const [push,save] of [[undefined,1],[0,1],[max,20],[max,1],[1.25,1]]) {
      const map=scene(), actor=caster(id,[],push==null?undefined:String(push));
      Object.assign(map,{movement:'free',objects:[],cols:28});
      const [a,b]=map.tokens,p=(x,y=5)=>onMap(map,{x,y});
      Object.assign(a,p(3));
      Object.assign(b,wave?p(14,7):p(5));
      const plan={...order(5),aim:wave?p(10):p(5),...(wave?{additionalAims:[p(11)]}:{})};
      checkAreaSelection(map,actor,plan,['b']);
      const hit=await resolvedHit(map,actor,'b',plan,save),before={...b};
      finishAction(map,[hit]);
      assert.equal(distance(before,b,map),save===20?0:push||0);
      assert.ok(Math.abs(metricPoint(map,b).y-metricPoint(map,before).y)<1e-8);
    }
  }
});

test('Unerbittliche Macht halves damage on success and prevents both fall and displacement',async()=>{
  for (const save of [20,1]) {
    const map=scene(),actor=caster('toene-unerbittliche-macht'),aim=order(10);
    map.cols=32;
    map.objects=[];
    const hit=await resolvedHit(map,actor,'b',aim,save);
    assert.equal(hit.resolution.damage.total,save===20?16:32);
    assert.equal(hit.resolution.effectResults.some(row=>row.condition?.presetId==='prone'),save===1);
    const moves=finishAction(map,[hit]);
    assert.equal(moves[0]?.path.length||0,save===20?0:12);
  }
});

test('Simple locks respect the configured SG, trigger, open state and independent trap',async()=>{
  const actor=caster('verwandlung-einfaches-schloss-oeffnen'), map=scene(), aim=order(10);
  const lock={...aim.aim,id:'bin',kind:'lock',dc:12,on:false,link:'alarm'};
  const trap={...aim.aim,id:'alarm',kind:'trap',on:false};
  const item={...aim.aim,container:lock.id};
  map.objects.push({...aim.aim,kind:'chest'});
  map.fixtures=[lock,trap];
  assert.throws(()=>checkAreaSelection(map,actor,aim,['a']),/SG 10/);
  lock.dc=10;lock.trigger='manual';
  assert.throws(()=>checkAreaSelection(map,actor,aim,['a']),/SG 10/);
  delete lock.trigger;
  checkAreaSelection(map,actor,aim,['a']);
  const hit=await resolvedHit(map,actor,'a',aim,1);
  assert.equal(canLoot(map,item),false);
  finishAction(map,[hit]);
  assert.equal(canLoot(map,item),true);
  assert.equal(trap.on,false);
  assert.throws(()=>checkAreaSelection(map,actor,aim,['a']),/geschlossen/);
});

test('Rain and pressure extinguish open fixtures only on commit. Lanterns and lights outside persist',()=>{
  for (const spell of ['elemente-regen','elemente-druckspitze','schwarze-magie-blutregen']) {
    const map=scene(),actor=caster(spell),aim=order(11), action=actor.selectedAction;
    map.fixtures=['torch','fire','lantern','torch'].map((source,i)=>({kind:'light',id:'s'+i,x:i===3?6:10+i,y:6,source,seconds:0}));
    for (const f of map.fixtures) setFixture(map,f,true);
    const info=assessAction(map,actor,'b',aim);
    surfacePreview(map,info,action);
    finishAction(map,[{info,action,resolution:{actionType:'channeling'}}]);
    assert.equal(map.lights.length,4);
    finishAction(map,[{info,action,resolution:{attack:{hit:false,saveSucceeded:true}}}]);
    assert.deepEqual(map.fixtures.map(o=>o.on),[false,false,true,true]);
    assert.deepEqual(map.lights.map(s=>s.owner),['stamp:s2','stamp:s3']);
  }
});

test('Blood rain provides the actual eligible locations for Griff der Verhungerten',()=>{
  const map=scene(),rain=caster('schwarze-magie-blutregen'),grip=caster('schwarze-magie-griff-der-verhungerten');
  const aim=order(12),policy=areaPolicy(grip.selectedAction);
  const targets=()=>projectArea(map,map.tokens[0],policy,aim.aim).possible.map(t=>t.id);
  assert.deepEqual(targets(),[]);
  map.tokens.push({...map.tokens[1],id:'c',x:8});
  const info=assessAction(map,rain,'b',aim);
  finishAction(map,[{info,action:rain.selectedAction,resolution:{attack:{hit:false,saveSucceeded:true}}}]);
  assert.deepEqual(targets(),['b']);
  assert.throws(()=>checkAreaSelection(map,grip,aim,['c']),/Ziele/);
});

test('A narrated cone needs a direction. A strip takes two bounded points. Oil persists through reload and recasts',()=>{
  const map=scene();
  for(const [id,points] of [['erkenntnis-magie-entdecken',[8]],['elemente-sturmwand',[8,12]],['elemente-mitternachtsoel',[12]]]){
    const actor=caster(id),state=startPlan(map,{actor,combat:true,targetIds:[]});
    const frame=()=>planView(map,state,{actor,profileFor:()=>actor});
    for(const x of points) planCell(state,frame(),order(x).aim);
    const view=frame();
    assert.ok(view.area.length>1,id);
    assert.deepEqual(view.targetIds,['a']);
    assert.equal(checkAreaSelection(map,actor,view.order,view.targetIds),undefined);
    assert.throws(()=>checkAreaSelection(map,actor,view.order,['b']),/Ziele/);
    if(id==='elemente-sturmwand')assert.throws(()=>checkAreaSelection(map,actor,{...order(4),additionalAims:[order(15).aim]},['a']),/lang/);
    finishAction(map,[{info:view.info[0],action:actor.selectedAction,resolution:{}}]);
  }
  const next=readField(map), casterOil=caster('elemente-mitternachtsoel');
  assert.equal(groundAt(next,order(12).aim),'oil');
  next.ground.push({x:14,y:8,kind:'oil',seconds:10});
  const info=assessAction(next,casterOil,'a',order(5));
  finishAction(next,[{info,action:casterOil.selectedAction,resolution:{}}]);
  assert.equal(groundAt(next,order(12).aim),'');
  assert.equal(groundAt(next,{x:14,y:8}),'oil');
  assert.equal(groundAt(next,order(5).aim),'oil');
});

test('Scaled spell reach, pairwise target distances and personal sight are checked on the actual map',()=>{
  const map=scene(),a=caster('toene-klang-formen'), fork=caster('elemente-gabelblitz');
  assert.equal(actionGeometry(a.selectedAction).reach,22.5);
  assert.equal(actionGeometry({...a.selectedAction,casterLevel:3}).reach,9);
  map.tokens.push({...map.tokens[1],id:'c',x:14});
  const ids=['b','c'];
  assert.equal(assessAction(map,fork,'c',null,ids).error,undefined);
  map.tokens[2].x=15;
  assert.match(assessAction(map,fork,'b',null,ids).error,/3 m voneinander/);
  assert.equal(assessAction(map,a,'c',null,ids).error,undefined);
  map.ambient='dark';
  map.fog='party';
  map.tokens.push({...map.tokens[0],id:'ally',x:10});
  preparePartySight(map,id=>({characterId:id}));
  const lock=caster('verwandlung-einfaches-schloss-oeffnen');
  map.fixtures=[{id:'door',x:12,y:6,kind:'lock',dc:10,on:false}];
  assert.throws(()=>checkAreaSelection(map,lock,order(12),['a']),/sehen/);
  const visible=caster('toene-ohrwurm');
  assert.match(assessAction(map,visible,'b').error,/sehen/);
  map.visions=[{id:'a',seconds:30}];
  checkAreaSelection(map,lock,order(12),['a']);
  assert.equal(assessAction(map,visible,'b').error,undefined);
});
test('Eisgleit counts three subsequent caster contributions, preserves painted water and ignores extra bubbles',()=>{
  let map=scene();
  const actor=caster('elementarismus-eisgleit');
  const sections=id=>[{characterId:id,text:'I',durationSeconds:600},{characterId:id,text:'II'}];
  const aim={...order(9),additionalAims:[order(12).aim]};
  map.ground=[{x:11,y:6,kind:'wet',painted:true,seconds:0}];
  const cast=beginFieldTurn(map,sections('a'),'a');
  const info=assessAction(map,actor,'b',aim);
  finishAction(map,[{info,action:actor.selectedAction,resolution:{}}]);
  cast.finish();
  map=readField(map);
  assert.equal(map.ground[0].thaw.remaining,3);
  assert.equal(map.ground.length,1);
  beginFieldTurn(map,sections('b'),'b').finish();
  beginFieldTurn(map,sections('a'),'a').finish();
  assert.equal(map.ground[0].thaw.remaining,2);
  const history=[{id:'m',battlefield:map,serverValidatedMechanics:true},
    {id:'c',commentSegments:sections('a'),serverValidatedMechanics:true}];
  const after=fieldFromHistory(history);
  assert.equal(after.ground[0].thaw.remaining,1);
  beginFieldTurn(after,sections('a'),'a').finish();
  assert.deepEqual(after.ground,[{x:11,y:6,kind:'wet',painted:true,seconds:0}]);
});
