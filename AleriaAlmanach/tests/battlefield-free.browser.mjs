import assert from 'node:assert/strict';
import {openVenueBrowserPreview} from './support/venue-browser-preview.mjs';
import {createField} from '../modules/battlefield/field-state.js';
import {metricPoint} from '../modules/battlefield/field-hex.js';

const preview=await openVenueBrowserPreview('kampfkarte-frei',{localOnly:true});
const {page,output}=preview;
console.log(output);
page.setDefaultTimeout(5800);
const q=selector=>page.locator(selector).first();
const tool=name=>q('[data-bf-tool="'+name+'"]');
const apply=q('[data-bf-action=apply]');
const piece=q('[data-bf-actor=a]');
const map={...createField(true),cols:14,rows:9,
  objects:[{x:6,y:4,kind:'wall',feature:'pillar'}],
  tokens:[{id:'a',name:'Lefraye',partyId:'a',x:2,y:4},{id:'b',name:'Wache',partyId:'b',x:10,y:4}]};
try{
  await page.setViewportSize({width:1440,height:940});
  await page.evaluate(async map=>{
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const {resolveCombatProfile}=await import('./modules/combat/combat-profile-resolver.js');
    const {movement}=resolveCombatProfile({id:'a',name:'Lefraye',combatProfile:{}},{includeAiSnapshot:false});
    const actor={characterId:'a',name:'Lefraye',movement,
      selectedAction:{kind:'weapon',name:'Bogen',weapon:{weaponType:'bow',range:'Fernkampf · 4 / 12 m'}}};
    openField({map,edit:true,onApply:saved=>{
      openField({map:saved,actor,combat:true,targetIds:['b'],profileFor:()=>null,onApply({order}){
        document.body.dataset.plan=JSON.stringify(order);
      }});
    }});
  },map);
  await q('[data-bf-edit=movement]').selectOption('free');
  await q('[data-bf-guides]').check();
  await preview.capture('aufstellung');
  await apply.click();
  await q('.bf-shot[data-shot=blocked]').waitFor();
  assert.ok(await apply.isDisabled());
  assert.match(await q('[data-bf-stats]').innerText(),/Säule bei [\d,]+ m \/ [\d,]+ m/);
  assert.match(await q('[data-bf-stats]').innerText(),/18 m/);
  await preview.capture('sichtlinie');
  await tool('walk').click();
  const box=await q('.bf-board').boundingBox(),hero=await piece.boundingBox();
  const x=box.x+box.width*.572,y=box.y+box.height*.494;
  await page.mouse.move(hero.x+hero.width/2,hero.y+hero.height/2);
  await page.mouse.down();
  await page.mouse.move(x,y,{steps:9});
  await q('.bf-free-guide .bf-line').waitFor();
  await preview.capture('weg');
  await page.mouse.up();
  await q('.bf-route').waitFor();
  assert.ok((await q('.bf-route polyline').getAttribute('points')).split(' ').length>2);
  await q('[data-bf-action=undo]').click();
  assert.equal(await page.locator('.bf-route').count(),0);
  await page.mouse.click(x,y);
  await preview.capture('ziel');
  await apply.click();
  const order=await page.evaluate(()=>JSON.parse(document.body.dataset.plan));
  assert.ok(Math.abs(order.path.at(-1).u-.572)<.003);
  const position=metricPoint(map,order.path.at(-1));
  assert.ok(Math.abs(position.x-8.294)<.05);
  await page.evaluate(async map=>{
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const {resolveCombatProfile}=await import('./modules/combat/combat-profile-resolver.js');
    const {listCombatTechniqueCatalog}=await import('./modules/combat-styles/combat-technique-catalog.js');
    const action=listCombatTechniqueCatalog().find(t=>t.name==='Sattelantritt');
    const actor=resolveCombatProfile({id:'a',name:'Reiter',combatProfile:{
      combat:{mounted:true},progression:{level:10},techniques:[{...action,active:true}],
      weapons:[{id:'held',weaponType:'spear',name:'Reiterspieß',damageFormula:'1d6',equipped:true,range:'Nahkampf'}]
    }},{actionId:'technique:'+action.id,fieldActive:true,includeAiSnapshot:false});
    map.objects=[];
    map.tokens[0].x=6;
    map.tokens[1].x=8;
    openField({map:{...map,movement:'free'},actor,combat:true,targetIds:['b'],profileFor:()=>null,onApply({order}){
      document.body.dataset.charge=JSON.stringify(order);
    }});
  },map);
  const stats=q('[data-bf-stats]');
  assert.match(await stats.innerText(),/3 m geraden Anlauf/);
  assert.ok(await apply.isDisabled());
  await preview.capture('anlauf-fehlt');
  await tool('walk').click();
  const arena=await q('.bf-board').boundingBox();
  await page.mouse.click(arena.x+arena.width*.15,arena.y+arena.height*.50);
  await page.mouse.click(arena.x+arena.width*.428,arena.y+arena.height*.50);
  await preview.capture('anlauf');
  assert.ok(await apply.isEnabled(),await stats.innerText());
  await apply.click();
  assert.ok(await page.evaluate(()=>JSON.parse(document.body.dataset.charge).path.length>=2));
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(async map=>{
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const {resolveCombatProfile}=await import('./modules/combat/combat-profile-resolver.js');
    const {movement}=resolveCombatProfile({id:'a',name:'Lefraye',combatProfile:{}},{includeAiSnapshot:false});
    const actor={characterId:'a',name:'Lefraye',movement};
    openField({map:{...map,movement:'free'},actor,exploration:true,onApply({order}){
      document.body.dataset.walk=JSON.stringify(order);
    }});
  },map);
  const session=await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  const t=await piece.boundingBox();
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:t.x+t.width+28,y:t.y+19}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await q('.bf-route').waitFor();
  await preview.capture('mobil');
  await apply.click();
  assert.ok(await page.evaluate(()=>!!JSON.parse(document.body.dataset.walk).path.at(-1).u));
  assert.deepEqual(preview.errors,[]);
  console.log('Freie Bewegung, Umweg, Schusslinie und Touch OK');
}catch(e){
  await preview.capture('fehler');
  console.log(preview.errors.slice(0,4));throw e;
}finally{await preview.close()}
