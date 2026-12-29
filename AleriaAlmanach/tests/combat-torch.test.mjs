import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile, validateCombatActorProfile } from '../modules/combat/combat-profile-resolver.js';
import { prepareCombatEquipment, reserveCombatEquipment } from '../modules/combat/combat-equipment-preparation.js';
import { heldTorch,TORCH } from '../modules/combat/combat-torch-inventory.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { getCombatDamagePreview } from '../modules/combat/combat-action-estimates.js';
import { advanceConditionForComment } from '../modules/combat/combat-condition-duration.js';
import { combatActionArt } from '../modules/combat/combat-action-art.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const sword={id:'blade',name:'Langschwert',weaponType:'sword',range:'Nahkampf',damageFormula:'1d8',versatileDamageFormula:'1d10',equipped:true};
const profile=(character,actionId,extra={})=>resolveCombatProfile(character,{segmentKind:'combataction',actionId,torchScene:'session',...extra});
const user=(id,items=[])=>({id,name:id,inventory:{items},
  combatProfile:{hitPoints:{current:40,maximumOverride:40},weapons:[sword]}});
const torch={id:'t',quantity:'1',definitionRef:{id:'standard:gemischtwarenhandler:fackel',revision:'cca095f0cddb8d315cd1ecdf'}};
const equip=(actor,hand)=>prepareCombatEquipment(actor,{rightWeaponId:sword.id,torchId:hand?'t':'',torchHand:hand},
  {free:true,torchScene:'session'});
const service=new CombatResolutionService(new SeededCombatDice(1,14));
const use=(actor,target=actor,options)=>service.resolveAttack({actor,target},options);
const source=user('a',[torch]);
async function ignite(actor=source,hand='left') {
  const {character,preparation}=equip(actor,hand);
  const lit=await use(reserveCombatEquipment(profile(character,TORCH.light),preparation));
  assert.deepEqual(lit.actorInventorySnapshot.before,actor.inventory);
  return {...character,inventory:lit.actorInventorySnapshot.after};
}

test('Merchant item grants unique actions. Either hand disables a two-handed grip without dual wielding',async()=>{
  for (const side of ['left','right']) {
    const unlit=profile(source,TORCH.strike);
    assert.equal(unlit.selectedAction.id,TORCH.strike);
    assert.ok(!validateCombatActorProfile(unlit).ready);
    const lit=await ignite(source,side);
    const regular=profile(lit,'weapon:blade');
    assert.equal(regular.torchHand,side);
    assert.equal(regular.weaponLoadout.dualWield,false);
    assert.equal(regular.weapon.damageFormula,'1d8');
    assert.ok(validateCombatActorProfile(regular).ready);
    const heavy=profile(lit,'weapon:blade',{weaponGrip:'two-handed'});
    assert.ok(!validateCombatActorProfile(heavy).ready);
    assert.match(heavy.weaponGripBlockedReason,/Fackel/);
    const {character,preparation}=equip(lit,'');
    const stow=await use(reserveCombatEquipment(profile(character,'combat:wait'),preparation));
    assert.deepEqual(stow.torchLight,{});
    assert.deepEqual(stow.actorInventorySnapshot.after.items[0].itemState.torch,{lit:false,hand:''});
    assert.equal(profile(character,'weapon:blade',{weaponGrip:'two-handed'}).weapon.damageFormula,'1d10');
  }
  assert.equal(new Set(Object.values(TORCH).map(combatActionArt)).size,5);
  assert.match(equip(user('b'),'right').preparation.error,/Fackel/);
  assert.match(equip({...source,combatProfile:{weapons:[{...sword,weaponType:'bow'}]}},'left').preparation.error,/freie Hand/);
});

test('Hand changes and relighting preserve the stack. Legacy torches keep their scene, not their timer',async()=>{
  const lit=await ignite(user('a',[{...torch,quantity:'2'}]));
  const moved=equip(lit,'right').character;
  const out=await use(profile(moved,TORCH.snuff));
  const relit=await use(profile({...moved,inventory:out.actorInventorySnapshot.after},TORCH.light));
  assert.deepEqual(relit.torchLight,{carrier:'a'});
  assert.equal(relit.actorInventorySnapshot.after.items[0].quantity,'2');
  assert.equal(heldTorch(lit.inventory,'session').lit,true);
  assert.equal(heldTorch(lit.inventory,'elsewhere').lit,false);
  const legacy={...torch,itemState:{torch:{hand:'left',scene:'session',litAt:0,seconds:1}}};
  assert.equal(heldTorch({items:[legacy]},'session').lit,true);
  legacy.itemState.torch.seconds=0;
  const next=await use(profile(user('a',[legacy]),TORCH.light));
  assert.deepEqual(next.actorInventorySnapshot.after.items[0].itemState.torch,{hand:'left',lit:true,scene:'session'});
  assert.equal(next.actorInventorySnapshot.after.items[0].quantity,'1');
});

test('Only hits roll the extra d10. Exactly one face applies two rounds of burning',async()=>{
  const actor=profile(await ignite(),TORCH.strike), target=profile(user('b'));
  assert.equal(getCombatDamagePreview(actor).average,5);
  let burns=0;
  for(let face=1;face<=10;face++){
    const dice=new SeededCombatDice(1,15);
    dice.die=sides=>sides===20?15:sides===10?face:3;
    const result=await new CombatResolutionService(dice).resolveAttack({actor,target});
    const burn=result.targetConditionSnapshot?.after.find(c=>c.presetId==='burning');
    if (!burn) continue;
    burns++;
    assert.equal(face,1);
    assert.equal(burn.periodicDamage.damageType,'Feuer');
    const once=advanceConditionForComment(burn,'b',new Set(['b']));
    assert.equal(once.expired,false);
    assert.equal(advanceConditionForComment(once.condition,'b',new Set(['b'])).expired,true);
  }
  assert.equal(burns,1);
  const miss=await new CombatResolutionService(new SeededCombatDice(1,2)).resolveAttack({actor,target});
  assert.equal(miss.attack.hit,false);
  assert.equal(miss.effectResults.length,0);
});

test('Throwing needs a validated hex, passing needs a reachable other figure with a free hand',async()=>{
  const lit=await ignite(),actor=profile(lit,TORCH.pass);
  await assert.rejects(use(profile(lit,TORCH.toss)),/Landefeld/);
  await assert.rejects(use(actor),/Ziel/);
  await assert.rejects(use(actor,profile(user('b')),{distanceMeters:10}),/weit/);
  await assert.rejects(use(actor,profile({...lit,id:'b'})),/freie Hand/);
  const pass=await use(actor,profile(user('b')),{distanceMeters:9});
  assert.equal(pass.actorInventorySnapshot.after.items.length,0);
  assert.equal(pass.torchLight.carrier,'b');
  assert.equal(pass.targetInventorySnapshot.after.items[0].itemState.torch.hand,'left');
});
