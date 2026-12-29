import assert from 'node:assert/strict';
import test from 'node:test';
import { distributionService } from '../modules/loot/distribution-service.js';
import { createDistributionPlan } from '../modules/loot/distribution-plan.js';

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
