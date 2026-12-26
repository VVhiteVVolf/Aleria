import {upgradeWolfshornEquipment} from '../modules/classes/aldrimar/wolfshorn-equipment.js';
import {maneuverDescription} from '../modules/combat-styles/martial-motion-text.js';
import {renderActionDetails} from '../modules/combat/ui/combat-action-card.js';
import {attachCriticalConsequences} from '../modules/combat-critical/combat-critical-resolution.js';
import {CRITICAL_FAILURE_EFFECTS,CRITICAL_HIT_EFFECTS} from '../modules/combat-critical/combat-critical-catalog.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listCombatTechniqueCatalog} from '../modules/combat-styles/combat-technique-catalog.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';
import {CombatResolutionService} from '../modules/combat/combat-resolution-service.js';
import {overlayCombatHitPointState,deriveCombatStateFromComments} from '../modules/combat/combat-state-model.js';
import {movementBudget,moveOnField} from '../modules/battlefield/field-turn.js';
import {createField} from '../modules/battlefield/field-state.js';
import {distance,onMap} from '../modules/battlefield/field-hex.js';
import {finishAction} from '../modules/battlefield/field-surfaces.js';
import {fieldRoll} from '../modules/battlefield/field-actions.js';
import {baseMetres,paceFromMetres} from '../modules/combat/combat-pace.js';
import {FREKI_TECHNIQUES,FREKI_ACTIVE_ABILITIES} from '../modules/creatures/catalog/freki-actions.js';
import {resolveCombatProfile as serverProfile} from '../../firebase/functions/src/generated/combat/combat-profile-resolver.js';
import {CombatResolutionService as ServerService} from '../../firebase/functions/src/generated/combat/combat-resolution-service.js';
import {fieldRoll as serverRoll} from '../../firebase/functions/src/generated/battlefield/field-actions.js';
import {finishAction as serverFinish} from '../../firebase/functions/src/generated/battlefield/field-surfaces.js';

import {motionFor} from '../modules/combat-styles/martial-motion-catalog.js';
import {measuredManeuver,measuredTrigger} from '../modules/combat-styles/martial-field-effects.js';
import {normalizeCombatTechnique,normalizeCombatAbility} from '../modules/combat/combat-profile-model.js';
import {beginFieldTurn} from '../modules/battlefield/field-turn.js';
import {needsApproach} from '../modules/battlefield/field-charge.js';
import {beginFieldTurn as serverTurn} from '../../firebase/functions/src/generated/battlefield/field-turn.js';

const entries=listCombatTechniqueCatalog().filter(t=>t.fieldMotion);
const attack=name=>entries.find(t=>t.name===name);
function character(id,techniques=[],weaponType='spear') {
  return {id,name:id,combatProfile:{progression:{level:20},hitPoints:{current:60,maximumOverride:60},
    armorClass:{override:10},attributes:[{key:'strength',score:16},{key:'dexterity',score:16}],
    weapons:[{id:'held',name:weaponType,weaponType:weaponType==='harpoon'?'spear':weaponType,weaponProfileId:weaponType==='bow'?'shortbow':weaponType,
      damageFormula:'1d6',equipped:true,range:weaponType==='harpoon'?'Nahkampf · Wurf 6/18 m':weaponType==='bow'?'Fernkampf · 24 / 60 m':'Nahkampf'}],
    techniques:techniques.map(t=>({...t,active:true,status:'confirmed'}))}};
}
function board(gap=2.8) {
  const map={...createField(true),movement:'free',cols:44,rows:18,metresPerHex:1};
  map.tokens=[{id:'a',partyId:'a',name:'A',...onMap(map,{x:2,y:5})},
    {id:'b',partyId:'b',name:'B',...onMap(map,{x:2+gap,y:5})}];
  return map;
}
class Dice {
  constructor(hit,save){this.hit=hit;this.save=save;}
  async rollAttack({modifier}) {return {natural:this.hit,total:this.hit+modifier,keptDice:[this.hit]};}
  async rollDamage({bonus,damageFormula}) {return {total:3+(bonus||0),keptDice:[3],notation:damageFormula};}
  async rollSavingThrow({modifier}) {return {natural:this.save,total:this.save+modifier,keptDice:[this.save]};}
}

async function play(name,{server=false,hit=16,save=1,gap=2.8,weapon='spear',mapped=true,wall,archetype,level=20}={}) {
  const map=board(gap),technique=attack(name),profile=server?serverProfile:resolveCombatProfile;
  if(wall)map.objects.push({...onMap(map,{x:wall,y:5}),kind:'wall'});
  const raw=character('a',[technique],weapon);
  raw.combatProfile.identity={archetype};
  raw.combatProfile.progression.level=level;
  const actor=profile(raw,{actionId:'technique:'+technique.id,fieldActive:mapped,includeAiSnapshot:false});
  assert.equal(actor.profileActionId,'technique:'+technique.id);
  const target=profile(character('b'),{includeAiSnapshot:false});
  const spatial=mapped?(server?serverRoll:fieldRoll)(map,actor,target,{},[],['b']):{actor,target};
  const Service=server?ServerService:CombatResolutionService;
  const result=await new Service(new Dice(hit,save)).resolveAttack({actor:spatial.actor,target:spatial.target},{distanceMeters:gap});
  const moves=mapped?(server?serverFinish:finishAction)(map,[{info:spatial.info,action:actor.selectedAction,resolution:result}]):[];
  const state=deriveCombatStateFromComments([{id:'r',characterId:'a',commentSegments:[{combatResolution:result}]}]);
  const after=p=>overlayCombatHitPointState(p,state.get(p.characterId));
  return {actor:after(actor),target:after(target),result,map,moves};
}

test('Meter pro Beitrag und Bogenwerte bleiben über mehrere Lesezyklen stabil',()=>{
  assert.equal(baseMetres(),18);
  for(const n of [0,7,9,13,18,19,25]) assert.equal(baseMetres(paceFromMetres(n)),n);
  for(const resolve of [resolveCombatProfile,serverProfile]){
    const p=character('a'), actor=resolve(p,{includeAiSnapshot:false});
    assert.equal(movementBudget(actor),18);
    assert.equal(movementBudget(actor,1),36);
    p.combatProfile.combat={movement:7};
    assert.equal(resolve(p,{includeAiSnapshot:false}).movement,14);
    for(const kind of [{entityType:'creature'},{sourceCreatureId:'wolf'}])
      assert.equal(resolve({...p,...kind},{includeAiSnapshot:false}).movement,7);
    for(const presetId of ['stunned','restrained','unconscious','paralyzed'])
      assert.equal(movementBudget({...actor,temporaryConditions:[{presetId}]},1),0);
    const map=board(32), spent=new Map();
    const walk=x=>moveOnField(map,spent,'a',{path:[onMap(map,{x,y:5})]},actor);
    walk(9);
    walk(20);
    assert.equal(spent.get('a'),18);
    assert.throws(()=>walk(20.01),/18 m/);
  }
});

test('Alte gespeicherte Techniken und Frekis Fähigkeiten behalten die korrekte Distanz',()=>{
  assert.equal(entries.length,157);
  assert.equal(entries.filter(t=>t.fieldMotion.metres>0).length,134);
  assert.equal(entries.filter(t=>t.fieldMotion.metres<0).length,20);
  for(const t of [...entries,...FREKI_TECHNIQUES,...FREKI_ACTIVE_ABILITIES].filter(t=>t.fieldMotion)){
    const {fieldMotion,...legacy}=t;
    const saved=FREKI_ACTIVE_ABILITIES.includes(t)?normalizeCombatAbility(legacy):normalizeCombatTechnique(legacy);
    const rule=motionFor(saved);
    assert.match(maneuverDescription(saved).mapRule,/ m /,t.name);
    assert.ok(maneuverDescription(saved).maplessRule,t.name);
    assert.deepEqual(rule.fieldMotion,fieldMotion,t.name);
    const action={kind:'technique',sourceId:t.id,effects:saved.effects,secondarySave:saved.secondarySave,...rule};
    const measured=measuredManeuver(action);
    assert.match(measured.fieldRule,/ m /,t.name);
    assert.equal(measuredManeuver(measured),measured);
    assert.ok(!JSON.stringify([measured.effects,measured.secondarySave]).includes('martial-position-'),t.name);
  }
  const custom=normalizeCombatTechnique(attack('Schaftbremse'));
  custom.secondarySave.failureCondition.mechanics.armorClass=-1;
  assert.deepEqual(motionFor(custom),{});
  const changed=normalizeCombatTechnique(attack('Laufender Schuss'));
  changed.effects.find(e=>e.condition?.stanceGroup==='martial-position-guard').condition.description='Hausregel';
  assert.deepEqual(motionFor(changed),{});
  const effect={condition:{stanceGroup:'martial-position-penalty'}};
  assert.equal(measuredTrigger({entryId:'ylva-langbogen',ruleId:'wolfshorn-pinning-shot'},effect).condition.mechanics.movement,-3);
  assert.equal(measuredTrigger({entryId:'custom',ruleId:'wolfshorn-pinning-shot'},effect),effect);
});

for (const server of [false,true]) {
  const scope=server?'Server':'Browser';
  test(scope+' · Treffer, Fehlschläge und Rettungswürfe verändern das reale Wegbudget genau einmal',async()=>{
    const shoot=options=>play('Laufender Schuss',{gap:6,weapon:'bow',server,...options});
    const {actor}=await shoot();
    assert.equal(movementBudget(actor),20);
    assert.match(renderActionDetails(actor),/\+2 m Bewegung/);
    assert.doesNotMatch(renderActionDetails(actor),/−1 Angriff/);
    assert.match(actor.actions.find(a=>a.id==='combat:dash').description,/20 m .*40 m/);
    assert.equal(movementBudget((await shoot({hit:1})).actor),18);
    const mapless=await shoot({mapped:false});
    assert.equal(movementBudget(mapless.actor),18);
    assert.equal(mapless.actor.temporaryConditions[0].stanceGroup,'martial-position-guard');
    assert.equal(movementBudget((await play('Schaftbremse',{server})).target),16);
    assert.equal(movementBudget((await play('Schaftbremse',{server,save:20})).target),18);
    assert.equal(movementBudget((await play('Schaftbremse',{server,hit:1})).target),18);
  });

  test(scope+' · Stoß und Zug stoppen an Figur oder Wand und kosten das Ziel keine Schritte',async()=>{
    const dist=out=>distance(...out.map.tokens,out.map);
    const pull=await play('Haken des Jungdrachens',{server});
    assert.equal(pull.moves[0].kind,'pull');
    assert.ok(Math.abs(dist(pull)-1)<1e-6);
    assert.equal(movementBudget(pull.target),18);
    const harpoon={gap:6,weapon:'harpoon',server};
    assert.equal(dist(await play('Leinenwurf',harpoon)),4);
    assert.equal(dist(await play('Leinenwurf',{...harpoon,archetype:'morwyr',level:15})),4);
    const master=await play('Leinenwurf',{...harpoon,archetype:'morwyr',level:16});
    assert.equal(dist(master),3);
    assert.equal(master.moves.length,1);
    assert.equal(dist(await play('Leinenwurf',{...harpoon,save:20})),6);
    const push=options=>play('Sturmpranke',{weapon:'sword',gap:1.2,server,...options});
    assert.equal(dist(await push()),4.2);
    assert.equal((await push({save:20})).moves.length,0);
    const blocked=await push({wall:5});
    assert.equal(blocked.moves[0].kind,'push');
    assert.ok(dist(blocked)>1.2 && dist(blocked)<2.1);
    assert.equal((await push({mapped:false})).target.temporaryConditions[0].mechanics.armorClass,-1);
  });

  test(scope+' · Der kritische Schuss wirkt erst beim kritischen Treffer auf das Tempo',async()=>{
    const archer=character('a',[],'bow');
    archer.combatProfile.weapons[0].id='ylva-langbogen';
    archer.combatProfile=upgradeWolfshornEquipment(archer.combatProfile,'ylva');
    const resolve=server?serverProfile:resolveCombatProfile, roll=server?serverRoll:fieldRoll;
    const profile=resolve(archer,{actionId:'weapon:ylva-langbogen',fieldActive:true,includeAiSnapshot:false});
    const {actor,target}=roll(board(6),profile,resolve(character('b'),{}),{},[],['b']);
    const Service=server?ServerService:CombatResolutionService;
    const shot=natural=>new Service(new Dice(natural,1)).resolveAttack({actor,target},{distanceMeters:6});
    const critical=await shot(20);
    const conditions=critical.targetConditionSnapshot.after;
    assert.equal(conditions.find(c=>c.stanceGroup==='martial-hobble').mechanics.movement,-3);
    assert.ok(!conditions.some(c=>c.stanceGroup==='martial-position-penalty'));
    assert.ok(!(await shot(16)).targetConditionSnapshot?.after?.some(c=>c.stanceGroup==='martial-hobble'));
  });

  test(scope+' · Anlauf wird gemessen, lässt sich aufteilen und wird nur einmal anerkannt',()=>{
    const charge=attack('Sattelantritt');
    const resolve=server?serverProfile:resolveCombatProfile;
    const rider=character('a',[charge]);
    rider.combatProfile.combat={mounted:true};
    const actor=resolve(rider,{actionId:'technique:'+charge.id,fieldActive:true,includeAiSnapshot:false});
    const target=resolve(character('b'),{includeAiSnapshot:false});
    const start=server?serverTurn:beginFieldTurn, roll=server?serverRoll:fieldRoll;
    const map=board(5);
    const segment=(x,combatActionId='')=>({mechanicMode:combatActionId?'combat':'normal',combatActionId,
      battlefieldOrder:{actorId:'a',revision:map.revision,path:[onMap(map,{x,y:5})]}});
    const segments=[segment(3),segment(5,actor.profileActionId),segment(5,actor.profileActionId)];
    const turn=start(map,segments,'a',()=>actor);
    const check=(i,trail=turn.approach('a'))=>roll(map,actor,target,segments[i],[],['b'],undefined,undefined,trail);
    turn.advance(1);
    assert.equal(check(1).actor.fieldCharge,true);
    assert.throws(()=>roll(map,{...actor,combat:{}},target,segments[1],[],['b'],undefined,undefined,turn.approach('a')),/beritten/);
    const trail=(...xs)=>xs.map(x=>onMap(map,{x,y:5}));
    for(const attempt of [[],trail(2.01,5),trail(3,4,3,5),trail(8,5),trail(1,4)])
      assert.throws(()=>check(1,attempt),/3 m geraden Anlauf/);
    turn.advance(2);
    assert.throws(()=>check(2),/Anlauf/);
    assert.equal(listCombatTechniqueCatalog().filter(t=>needsApproach({kind:'technique',sourceId:t.id})).length,20);
  });
}

test('Archivkopien und Bögen mit den ursprünglichen Schritten bekommen die gleiche Kartenregel',()=>{
  const shot=attack('Laufender Schuss');
  const raw={...shot,id:'instance',catalogTechniqueId:shot.id,effects:shot.effects.map(e=>
    e.id===shot.fieldMotion.effectId ? {id:e.id,type:'move',movementMeters:2,movementKind:'move',target:'self',on:'hit'} : e)};
  delete raw.fieldMotion;
  const source=character('a',[raw],'bow');
  const resolve=fieldActive=>resolveCombatProfile(source,{actionId:'technique:instance',fieldActive,includeAiSnapshot:false});
  assert.match(resolve(true).selectedAction.fieldRule,/\+2 m/);
  assert.ok(resolve(false).selectedAction.effects.some(e=>e.condition?.stanceGroup==='martial-position-guard'));
  assert.ok(raw.effects.some(e=>e.type==='move'));
});

test('Stolperer und schlechter Stand verwenden auf Karten den Meterabzug und verbrauchen keinen weiteren Angriff',()=>{
  for(const failure of [false,true]){
    const catalog=failure?CRITICAL_FAILURE_EFFECTS:CRITICAL_HIT_EFFECTS;
    const roll=catalog.findIndex(e=>e.nextAttackPenalty)+1;
    const apply=fieldActive=>attachCriticalConsequences({actorId:'a',targetId:'b',actionType:'attack',
      resolutionMode:'weapon-attack',profileActionKind:'weapon',attack:{hit:!failure,criticalSuccess:!failure,criticalFailure:failure}},
      {encounter:{criticalEffectsVersion:1},fieldActive,actor:{characterId:'a'},target:{characterId:'b'},rollFor:()=>roll,id:'one'})[0];
    const event=apply(true);
    assert.equal(event.actorId,failure?'a':'b');
    assert.equal(event.condition.mechanics.movement,-3);
    assert.equal(event.condition.triggerRules.length,0);
    assert.equal(apply(false).condition.triggerRules[0].effects.attackModifier,-1);
  }
});
