import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { factTargets, checkSpellFacts } from '../modules/combat/combat-spell-delivery.js';
import { actionGeometry, assessAction, fieldRoll } from '../modules/battlefield/field-actions.js';
import { checkAreaSelection, areaPolicy, projectArea } from '../modules/battlefield/field-targets.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { assignRoster } from '../modules/battlefield/field-state.js';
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
