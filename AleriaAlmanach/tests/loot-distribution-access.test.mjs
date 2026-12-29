import assert from 'node:assert/strict';
import test from 'node:test';
import { renderInventoryUseComposer } from '../modules/inventory-use/inventory-use-composer.js';
import { renderFinds } from '../modules/loot/distribution-view.js';
import { distributionService } from '../modules/loot/distribution-service.js';
import { createDistributionPlan } from '../modules/loot/distribution-plan.js';

test('Unsichtbar gewordene Waffe kehrt in der Interagieren-Blase nicht ins Inventar zurück',()=>{
  const item={id:'blade',name:'Schwert',quantity:'1'};
  const actor={id:'one',inventory:{items:[item]}};
  const items=new Map([['lost',{sceneItemId:'lost',sourceActorId:'one',operation:'drop',available:true,item}]]);
  const segment={kind:'interact',inventorySource:'scene',sceneItemId:'lost',inventoryPaymentResource:'action'};
  assert.doesNotMatch(renderInventoryUseComposer(segment,actor,items,false,{hidden:new Set(['lost'])}),/Schwert/);
  const html=renderInventoryUseComposer(segment,actor,items,false,{pull:true});
  assert.match(html,/scene\|lost/);
  assert.match(html,/Telekinese/);
  assert.match(html,/value="action" selected/);
  assert.doesNotMatch(html,/inventory\|blade/);
});

test('Geblockte Funde lassen sich nicht auswählen und der Plan prüft die jeweilige Empfängerfigur', () => {
  const rows=[
    {id:'coin',name:'Münze',seen:true,quantity:2,receivers:['nah']},
    {id:'ring',name:'Ring',seen:true,quantity:1,receivers:[]},
    {id:'free',name:'Wappen',seen:true,quantity:1}
  ];
  const plan=createDistributionPlan(rows);
  const html=renderFinds(rows,plan,'',false,'');
  assert.match(html,/data-pick="ring" disabled/);
  assert.match(html,/data-pick="coin" draggable/);
  assert.throws(()=>plan.assign('ring','nah',1),/versperrt/);
  assert.throws(()=>plan.assign('coin','fern',1),/zu weit/);
  plan.assign('coin','nah',1);
  plan.assign('free','fern',1);
  assert.equal(plan.remaining('coin'),1);
  assert.equal(plan.remaining('free'),0);
});

test('Nur eine ausdrückliche Freigabe der Spielleitung gibt verborgene Funde für den Plan frei', async t => {
  const rows = [
    {id:'torch',name:'Fackel',seen:true,quantity:1},
    {id:'ring',name:'Ring',seen:false,quantity:1}
  ];
  const reply = {rows,participants:[],warnings:['Ein verborgener Gegner.']};
  const replace = (key,value) => {
    const original = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(() => original ? Object.defineProperty(globalThis,key,original) : delete globalThis[key]);
  };
  replace('getCommentBackend',async () => ({sceneLootDistribution:async () => reply}));
  replace('_fbAuth',{getAccess:() => ({uid:'leitung',canModerate:true})});
  replace('sessionStorage',{getItem:()=>null,setItem(){},removeItem(){}});
  const service = await distributionService('cave::session:one');
  const legacy = await service.list();
  assert.deepEqual(legacy.warnings,[]);
  assert.deepEqual(legacy.rows,[rows[0]]);
  for (const grant of [true,false,'true',null]) {
    reply.canReveal = grant;
    const list = await service.list();
    assert.equal(list.canReveal,grant === true);
    const plan = createDistributionPlan(list.rows);
    assert.equal(plan.remaining('torch'),1);
    assert.equal(plan.remaining('ring'),grant === true ? 1 : 0);
    if (!list.canReveal) assert.throws(() => plan.assign('ring','one',1),/verfügbare Menge/);
  }
});
