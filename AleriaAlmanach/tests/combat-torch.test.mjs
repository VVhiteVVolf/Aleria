import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile, validateCombatActorProfile } from '../modules/combat/combat-profile-resolver.js';
import { prepareCombatEquipment, reserveCombatEquipment } from '../modules/combat/combat-equipment-preparation.js';
import { heldTorch,torchClock,TORCH } from '../modules/combat/combat-torch-inventory.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { getCombatDamagePreview } from '../modules/combat/combat-action-estimates.js';
import { advanceConditionForComment } from '../modules/combat/combat-condition-duration.js';
import { combatActionArt } from '../modules/combat/combat-action-art.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const sword={id:'blade',name:'Langschwert',weaponType:'sword',range:'Nahkampf',damageFormula:'1d8',versatileDamageFormula:'1d10',equipped:true};
const clock=seconds=>({scene:'session',seconds});
const profile=(character,actionId,seconds=0,extra={})=>resolveCombatProfile(character,{segmentKind:'combataction',actionId,torchClock:clock(seconds),...extra});
const user=(id,items=[])=>({id,name:id,inventory:{items},
  combatProfile:{hitPoints:{current:40,maximumOverride:40},weapons:[sword]}});
const torch={id:'t',quantity:'1',definitionRef:{id:'standard:gemischtwarenhandler:fackel',revision:'cca095f0cddb8d315cd1ecdf'}};
const equip=(actor,hand,seconds=0)=>prepareCombatEquipment(actor,{rightWeaponId:sword.id,torchId:hand?'t':'',torchHand:hand},
  {free:true,torchClock:clock(seconds)});
const service=new CombatResolutionService(new SeededCombatDice(1,14));
const use=(actor,target=actor,options)=>service.resolveAttack({actor,target},options);
const source=user('a',[torch]);
async function ignite(actor=source,hand='left',time=0) {
  const {character,preparation}=equip(actor,hand,time);
  const lit=await use(reserveCombatEquipment(profile(character,TORCH.light,time),preparation));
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
    const heavy=profile(lit,'weapon:blade',0,{weaponGrip:'two-handed'});
    assert.ok(!validateCombatActorProfile(heavy).ready);
    assert.match(heavy.weaponGripBlockedReason,/Fackel/);
    const {character,preparation}=equip(lit,'',90);
    const stow=await use(reserveCombatEquipment(profile(character,'combat:wait',90),preparation));
    assert.deepEqual(stow.torchLight,{});
    assert.deepEqual(stow.actorInventorySnapshot.after.items[0].itemState.torch,{seconds:3510,hand:''});
    assert.equal(profile(character,'weapon:blade',90,{weaponGrip:'two-handed'}).weapon.damageFormula,'1d10');
  }
  assert.equal(new Set(Object.values(TORCH).map(combatActionArt)).size,5);
  assert.match(equip(user('b'),'right').preparation.error,/Fackel/);
  assert.match(equip({...source,combatProfile:{weapons:[{...sword,weaponType:'bow'}]}},'left').preparation.error,/freie Hand/);
});

test('Clock, relighting, hand change, expiry and reserve torches never create fuel',async()=>{
  const time= torchClock([{serverValidatedMechanics:true,text:'A'}],'session',[{text:'B',durationSeconds:40}]);
  assert.equal(time(1).seconds,45);
  const lit=await ignite();
  const moved=equip(lit,'right',300).character;
  const out=await use(profile(moved,TORCH.snuff,600));
  const relit=await use(profile({...moved,inventory:out.actorInventorySnapshot.after},TORCH.light,900));
  assert.deepEqual(relit.torchLight,{carrier:'a',seconds:3000});
  assert.equal(heldTorch(lit.inventory,clock(3599)).lit,true);
  assert.equal(heldTorch(lit.inventory,clock(3600)).lit,false);
  for(const id of [TORCH.strike,TORCH.light,TORCH.pass,TORCH.toss]) assert.ok(!validateCombatActorProfile(profile(lit,id,3600)).ready);
  const two=await ignite(user('a',[{...torch,quantity:'2'}]));
  const next=await use(profile(two,TORCH.light,3600));
  assert.equal(next.actorInventorySnapshot.after.items[0].quantity,'1');
  assert.equal(next.torchLight.seconds,3600);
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
