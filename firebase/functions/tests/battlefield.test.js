import { commitHerausforderungOperation } from '../src/mechanics/commit-herausforderung.js';
import { commitSceneElementOperation, evaluateCreatedSceneComment } from '../src/scene-elements/commit-scene-element.js';
import { evaluateSceneElements } from '../src/scene-elements/scene-element-evaluation.js';
import { test } from 'node:test';
import { advanceSceneConditionClock } from '../src/generated/scene-time/scene-condition-clock.js';
import { deriveCombatStateFromComments } from '../src/generated/combat/combat-state-model.js';
import { getActiveCombatEncounter } from '../src/generated/combat/combat-encounter-model.js';
import { SeededCombatDice } from '../../../AleriaAlmanach/tests/support/combat-seeded-dice.mjs';
import {withCombatConditionRules} from '../src/generated/combat-status/combat-condition-rules.js';
import { CombatResolutionService as BrowserCombatService } from '../../../AleriaAlmanach/modules/combat/combat-resolution-service.js';
import { resolveCombatProfile as browserProfile } from '../../../AleriaAlmanach/modules/combat/combat-profile-resolver.js';
import { checkAreaSelection as checkBrowserArea } from '../../../AleriaAlmanach/modules/battlefield/field-targets.js';
import { fieldRoll as browserFieldRoll } from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
import {onMap,metricPoint} from '../src/generated/battlefield/field-hex.js';
import { createField, assignRoster } from '../src/generated/battlefield/field-state.js';
import { commitSkillCommentOperation } from '../src/mechanics/commit-skill-comment.js';
import { undoMechanicalCommentOperation } from '../src/mechanics/commit-undo-mechanical-comment.js';
import { commitCombatCommentOperation } from '../src/mechanics/commit-combat-comment.js';
import { resolveCombatProfile } from '../src/generated/combat/combat-profile-resolver.js';
import { createCatalogSpell } from '../src/generated/spell-catalog/spell-catalog.js';
import { encounterField, saveFieldLayout, fieldTransaction } from '../src/mechanics/battlefield-transaction.js';
import { findLaterMechanicalDependency } from '../src/mechanics/mechanical-comment-dependencies.js';

const entryId = 'burg::session:hof';
const auth = { uid: 'spieler', token: { aleriaRole: 'player' } };
const director = { uid: 'leitung', token: { aleriaRole: 'moderator' } };
const persistence = id => ({ kind: 'character', recordId: id });
const roster = ['a','b'].map((actorId, i) => ({ actorId, partyId: actorId, name: i ? 'Gildas' : 'Gawain',
  status: 'active', persistence: persistence(actorId) }));
const field = () => assignRoster(createField(true), roster);
const sword = id => ({
  id, name: id, ownerUid: auth.uid,
  inventory: { items: [{ id:'blade', name:'Schwert', quantity:'1', category:'weapon',
    equipmentLink:{ kind:'weapon', combatEntryId:'sword' }, combatDefinition:{ kind:'weapon', damageFormula:'1d8' } }] },
  combatProfile: { progression:{level:3}, hitPoints:{current:40,maximumOverride:40}, armorClass:{override:12},
    weapons:[{id:'sword', inventoryItemId:'blade', name:'Schwert', range:'Nahkampf', weaponType:'sword', damageFormula:'1d8',equipped:true}] }
});
const start = () => ({ entryId, serverValidatedMechanics:true, orderKey:1, battlefield:field(),
  combatEncounter:{operation:'start',encounterId:'battle',participants:roster} });
const fixture = (event = start(), a = sword('a')) => database({
  'comments/start': event, 'characters/a':a, 'characters/b':sword('b')
});
const move = (revision = 'start', xs = [8, 9, 10]) => ({ characterId:'a', text:'Geht vor.', kind:'speech',
  battlefieldOrder:{ actorId:'a', revision, path:xs.map(x => ({ x, y:6 })) } });
const attack = () => ({ characterId:'a', commentKind:'combataction', actorId:'a', text:'Hieb', combatDistanceMeters:0,
  combatAction:{ actorId:'a', encounterId:'battle', profileActionId:'weapon:sword' },
  combatResolution:{ resolutionId:'draft',actorId:'a',targetId:'b',actorPersistence:persistence('a'),targetPersistence:persistence('b'),
    profileActionId:'weapon:sword',attack:{naturalRoll:14,diceResults:[14]},damage:{diceResults:[4],total:999} } });
const commit = (db, commentSegments, operationId, rollOpportunityDie) => commitCombatCommentOperation({ auth, data:{ entryId, text:'Übung',
  metadata:{ characterId:'a', commentSegments, ...(operationId ? { operationId } : {}) } } }, { database:db, nowClient:100, rollOpportunityDie });

test('only the GM can add or change a layout, including outside of a fight', () => {
  assert.throws(() => encounterField(auth, [], field(), roster, entryId), /Spielleitung/);
  assert.throws(() => encounterField(director, [], field(), roster, 'ordinary'), /interaktive Szene/);
  assert.equal(encounterField(auth, [], null, roster, entryId), null);
  const event = start();
  assert.throws(() => encounterField(director, [{ id:'start', ...event }], field(), roster, entryId), /geändert/);
  let stored;
  saveFieldLayout({ transaction:{create(_, record) { stored = record; }}, commentRef:{}, entryId, auth:director, history:[],
    allHistory:[], metadata:{battlefield:createField()}, now:20 });
  assert.equal(stored.battlefield.enabled, true);
  assert.equal(stored.combatEncounter, undefined);
  assert.ok(stored.serverValidatedMechanics);
});

test('prepared terrain remains unoccupied until the roster is confirmed, even across reinforcement',()=>{
  let saved;
  const layout={...createField(),setting:'outdoor',rain:15,period:'night',ambient:'dark',
    entries:[{x:1,y:6,side:'party'},{x:13,y:6,side:'enemy'},{x:15,y:6,side:'enemy'}],
    lights:[{kind:'lantern',x:2,y:4,angle:45,bearing:90,seconds:0}],
    objects:[{x:11,y:3,kind:'cover',feature:'low'}]};
  saveFieldLayout({transaction:{create(_,v){saved=v}},commentRef:{},entryId,auth:director,
    history:[],allHistory:[],metadata:{battlefield:layout},now:10});
  assert.deepEqual(saved.battlefield.tokens,[]);
  assert.equal(saved.combatEncounter,undefined);
  const history=[{...saved,id:'prepared'},{...saved,id:'explored',orderKey:2,battlefield:{
    ...saved.battlefield,tokens:[{id:'a',name:roster[0].name,extra:true,x:6,y:6}]}}];
  const initial=encounterField(director,history,null,roster,entryId);
  assert.deepEqual(initial.tokens.map(t=>t.x),[6,13]);
  assert.equal(history[1].battlefield.tokens.length,1);
  history.push({...start(),id:'start',orderKey:3,battlefield:initial});
  const joined=encounterField(director,history,null,[...roster,{...roster[1],actorId:'c',persistence:persistence('c')}],entryId);
  assert.deepEqual(joined.tokens.map(t=>t.x),[6,13,15]);
  assert.equal(joined.rain,15);
  assert.equal(joined.lights[0].angle,45);
  assert.equal(joined.objects[0].feature,'low');
  assert.equal(initial.tokens.length,2);
});

test('Freier Angriff im Beitrag misst den exakten Weg und bewahrt das Ziel beim erneuten Laden',async()=>{
  const snapshot=start(),m=snapshot.battlefield;
  m.movement='free';
  const from=metricPoint(m,m.tokens[0]);
  const segment=move();
  const order=segment.battlefieldOrder;
  order.path=[onMap(m,{x:from.x+2.515,y:from.y+.28})];
  await assert.rejects(commit(fixture(snapshot),[segment,attack()]),/Nicht nahe genug/);
  const target=onMap(m,{x:from.x+2.65,y:from.y});
  assert.equal(order.path[0].x,target.x);
  order.path=[target];
  const db=fixture(snapshot);
  const result=await commit(db,[segment,attack()],'precise-hit');
  const saved=db.data.get('comments/'+result.id);
  assert.equal(saved.battlefield.tokens[0].u,target.u);
  assert.equal(saved.battlefieldMoves[0].to.u,target.u);
  assert.ok(Math.abs(saved.battlefieldMoves[0].cost-2.65)<1e-6);
  assert.equal(saved.commentSegments[1].combatResolution.targetId,'b');
  assert.equal((await commit(db,[segment,attack()],'precise-hit')).id,result.id);
});

test('server accepts movement alone once, restores positions from the snapshot and rejects stale drafts', async () => {
  const db = fixture();
  const result = await commit(db, [move()], 'draft-1');
  const saved = db.data.get('comments/' + result.id);
  assert.equal(saved.battlefield.tokens.find(t => t.id === 'a').x, 10);
  assert.equal(saved.battlefieldMoves[0].cost, 3);
  assert.equal((await commit(db, [move()], 'draft-1')).id, result.id);
  await assert.rejects(commit(db, [move()]), /geändert/);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current, 40);
});

test('Incapacitation is a stated intent, never a free defeat or a forced death', async()=>{
  for (const hp of [40,2]) {
    const records=[];
    for (const intent of [undefined,'incapacitate']) {
      const db=fixture(), hit=attack();
      db.data.get('characters/b').combatProfile.hitPoints.current=hp;
      if (intent) hit.combatAction.intent=intent;
      await assert.rejects(commit(db,[hit]),/Nicht nahe genug/);
      const result=await commit(db,[move(),hit]);
      const stored=db.data.get('comments/'+result.id).commentSegments[1];
      assert.equal(stored.combatAction.intent,intent);
      const {damage,defeat,resourceCosts,targetSnapshot}=stored.combatResolution;
      assert.equal(!!defeat,hp===2);
      if (defeat) {
        assert.equal(defeat.status,'incapacitated');
        assert.equal(defeat.dead,false);
        assert.equal(defeat.requiresNarrativeDecision,true);
      }
      records.push({costs:resourceCosts,damage:damage.total,remaining:targetSnapshot.hitPointsAfter});
    }
    assert.deepEqual(records[0],records[1]);
  }
});

test('the sword from four metres away fails despite a forged distance, moving three metres before it succeeds', async () => {
  const db = fixture();
  await assert.rejects(commit(db, [attack()]), /Nicht nahe genug an Gildas/);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current, 40);
  await assert.rejects(commit(db, [attack(), move()]), /Nicht nahe genug/);
  const result = await commit(db, [move(), attack()]);
  const saved = db.data.get('comments/' + result.id);
  assert.equal(saved.battlefield.tokens.find(t => t.id === 'a').x, 10);
  assert.equal(saved.battlefieldMoves.length, 1);
  assert.equal(saved.commentSegments[1].combatResolution.targetId, 'b');
  assert.ok(db.data.get('characters/b').combatProfile.hitPoints.current < 40);
});

function bowShot() {
  const event=start(), archer=sword('a'), arrow=attack();
  const weapon=archer.combatProfile.weapons[0], item=archer.inventory.items[0];
  Object.assign(weapon,{id:'bow',name:'Kurzbogen',weaponType:'bow',range:'Fernkampf · 15 / 30 m',damageFormula:'1d6'});
  item.equipmentLink.combatEntryId=weapon.id;
  item.name=weapon.name;
  item.combatDefinition.damageFormula=weapon.damageFormula;
  arrow.text='Schuss';
  arrow.combatAction.profileActionId=arrow.combatResolution.profileActionId='weapon:bow';
  return {event,archer,arrow};
}

test('A remote bow shot relies on an actual sighted ally, even without movement or prepared reactions', async () => {
  for(const mode of ['blind','normal','night','missing']){
    const {event,archer,arrow}=bowShot(),map=event.battlefield;
    Object.assign(map,{movement:'free',fog:'party',ambient:'dark'});
    Object.assign(map.tokens[0],onMap(map,{x:2,y:5}));
    Object.assign(map.tokens[1],onMap(map,{x:15.2,y:5}));
    map.tokens.push({...map.tokens[0],id:'c',...onMap(map,{x:mode==='night'?10:14,y:5})});
    event.combatEncounter.participants=[...roster,{actorId:'c',partyId:'a',name:'Begleiter',status:'active',persistence:persistence('c')}];
    const db=fixture(event,archer),ally=sword('c');
    if(mode==='blind')ally.combatProfile.conditions=[withCombatConditionRules({id:'sight',presetId:'blinded',active:true,
      durationModel:{kind:'actor-comments',remainingActorComments:3}})];
    if(mode==='night')ally.combatProfile.nightVision=true;
    if(mode!=='missing')db.data.set('characters/c',ally);
    const actor=browserProfile(archer,{actionId:'weapon:bow'}),target=browserProfile(sword('b'));
    const input=browserFieldRoll({...map,fog:'open'},actor,target,arrow,[],['b'],new Map());
    const receipt=await new BrowserCombatService(new SeededCombatDice(1,18)).resolveAttack(input,{distanceMeters:input.distance});
    arrow.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence('b')};
    const blocked=mode==='blind'||mode==='missing';
    if(blocked)await assert.rejects(commit(db,[arrow]),/verborgen/);
    else await commit(db,[arrow]);
    assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,blocked?40:34,mode);
  }
});

test('Prepared sword counters measure the return direction and keep the stance beyond contact', async () => {
  for (const metres of [12, 4, 1.5]) {
    const {event, archer, arrow} = bowShot();
    const map = event.battlefield;
    map.movement = 'free';
    Object.assign(map.tokens[0], onMap(map,{x:2.5,y:5}));
    Object.assign(map.tokens[1], onMap(map,{x:2.5+metres,y:5}));
    const db = fixture(event, archer);
    const after = { temporaryConditions: [{ id:'klaue', name:'Lauernde Klaue', active:true,
      durationModel:{kind:'actor-comments',remainingActorComments:1}, counterAttack:{enabled:true} }] };
    const ready = {entryId,orderKey:2,serverValidatedMechanics:true,combatStatus:{actorId:'b',operation:'add',after}};
    db.data.set('comments/ready',ready);
    const actor = browserProfile(archer,{actionId:'weapon:bow'});
    const defender = browserProfile(sword('b'));
    const target = {...defender,temporaryConditions:after.temporaryConditions,conditions:after.temporaryConditions};
    const shot = browserFieldRoll(map, actor, target, arrow, [], ['b'], new Map());
    const dice = new SeededCombatDice(1,2);
    dice.forCounter = () => new SeededCombatDice(1,18);
    const rolled = await new BrowserCombatService(dice).resolveAttack(shot, {distanceMeters: shot.distance});
    arrow.combatResolution = {...rolled,actorPersistence:persistence('a'),targetPersistence:persistence('b')};
    const {id} = await commit(db,[arrow]);
    const saved = db.data.get('comments/'+id);
    const counter = saved.commentSegments[0].combatResolution.counterAttacks[0];
    assert.equal(counter.skipped,rolled.counterAttacks[0].skipped);
    const replay = deriveCombatStateFromComments([event, ready, saved]).get('b');
    assert.equal(replay.temporaryConditions.some(c=>c.id==='klaue'),metres>1.5);
    if (metres>1.5) assert.match(counter.skipped,/Nicht nahe genug/);
    else assert.equal(counter.resolution.attack.hit,true);
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,metres>1.5 ? 40 : 32);
  }
});

test('The server checks a bow shot against pillars before any damage, even with client-supplied distance and dice', async () => {
  const {event, archer, arrow} = bowShot();
  event.battlefield.objects.push({kind:'wall',feature:'pillar',x:9,y:6});
  const db=fixture(event,archer);
  await assert.rejects(commit(db,[arrow]),/Sichtlinie ist blockiert.*Säule auf J7/);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,40);
  assert.equal([...db.data.keys()].filter(k=>k.startsWith('comments/')).length,1);
  const step=move();
  step.battlefieldOrder.path=[{x:7,y:5},{x:7,y:4}];
  const result=await commit(db,[step,arrow]);
  const saved=db.data.get('comments/'+result.id);
  assert.equal(saved.battlefield.tokens.find(t=>t.id==='a').y,4);
  assert.equal(saved.commentSegments[1].combatResolution.targetId,'b');
  assert.ok(db.data.get('characters/b').combatProfile.hitPoints.current<40);
});

test('foreign control, blocked paths, spoofed speaker and forged movement costs are rejected', async () => {
  const db = fixture(start(), { ...sword('a'), ownerUid:'other' });
  await assert.rejects(commit(db, [move()]), /anderen Person/);
  await assert.rejects(commit(fixture(), [{ ...move(), characterId:'b' }]), /geändert|Abschnitts/);
  const event = start();
  event.battlefield.objects.push({ kind:'wall', x:9, y:6 });
  await assert.rejects(commit(fixture(event), [move()]), /versperrt/);
  await assert.rejects(commit(fixture(), [move('start', [10])]), /versperrt/);
  const nine = Array.from({length:9},(_,i)=>i%2 ? 7 : 8);
  const rest = nine.map(x=>15-x);
  await commit(fixture(), [move('start',nine),move('start',rest)]);
  await assert.rejects(commit(fixture(), [move('start',nine),move('start',[...rest,8])]), /nur 18 m/);
});

test('later map snapshots depend on earlier ones even if different figures moved', () => {
  const later = { id:'b', battlefield:field() };
  assert.equal(findLaterMechanicalDependency([{id:'a',battlefield:field()},later], 'a'), later);
});

function bind(db,mode,elementType='narration',pos={x:9,y:6},author=director,failureEffects=null) {
  const event={elementType, title:'Schloss', publicDescription:'Das Schloss öffnet sich.',
    approaches:elementType==='narration' ? [] : [{approachId:'dodge',label:'Ausweichen',preferredSkills:['save:dexterity'],
      difficulty:15,...(failureEffects ? { failureEffects } : {}),insight:'Du weichst aus.',failureConsequence:'Der Pfeil trifft.'}],
    activation:{enabled:true,mode:'any',field:{...pos,mode},showSignal:mode==='either',
      conditions:[{type:'interaction',sourceId:''}],target:{mode:'random'},detection:{enabled:false}}};
  return commitHerausforderungOperation({auth:author,data:{entryId,text:event.title,metadata:{
    operationId:'author-field-'+mode,herausforderung:event}}},{database:db,now:20});
}

test('a trap stays secret and triggers once on a validated intermediate hex, even when the actor walks on',async()=>{
  const db=fixture();
  const armed=await bind(db,'enter','danger');
  const signal=db.data.get('comments/'+armed.id).sceneElementSignal;
  assert.equal(signal.visible,false);
  assert.equal(signal.field,undefined);
  assert.equal(signal.title,'');
  assert.equal((await commitSceneElementOperation({auth,data:{entryId,action:'list'}},{database:db})).elements.length,0);
  assert.equal((await evaluateSceneElements(db,entryId))[0].state,'armed');
  const step=await commit(db,[move()]);
  const created={data:{ id:step.id, data:()=>db.data.get('comments/'+step.id) }};
  await evaluateCreatedSceneComment(created,{database:db,now:150});
  await evaluateCreatedSceneComment(created,{database:db,now:160});
  const revealed=[...db.data.values()].filter(c=>c.herausforderung?.sceneElementId);
  assert.equal(revealed.length,1);
  assert.equal(revealed[0].herausforderung.reaction.actorId,'a');
});

test('map-only narration rejects distant or ordinary interactions, shared riddle accepts the existing scene path',async()=>{
  const db=fixture();
  const place=await bind(db,'inspect','narration',{x:12,y:6});
  const inspect=(sourceId,fromField=true)=>commitSceneElementOperation({auth,data:{entryId,fromField,sourceId,actorId:'a',
    action:'interact',operationId:'map-reading-'+sourceId.slice(-16)}},{database:db,now:140});
  await commit(db,[move()]);
  await assert.rejects(inspect(place.sceneElementId,false),/Karte/);
  await assert.rejects(inspect(place.sceneElementId),/benachbarten Hex/);
  const riddle=await bind(db,'either','puzzle');
  await inspect(riddle.sceneElementId,false);
  assert.equal(db.data.get('comments/reveal-'+riddle.sceneElementId).herausforderung.elementType,'puzzle');
  assert.equal(db.data.has('comments/reveal-'+place.sceneElementId),false);
  const db2=fixture();
  const near=await bind(db2,'inspect','narration');
  await commit(db2,[move()]);
  await commitSceneElementOperation({auth,data:{entryId,fromField:true,sourceId:near.sceneElementId,actorId:'a',
    action:'interact',operationId:'map-reading-near'}},{database:db2,now:150});
  assert.equal(db2.data.get('comments/reveal-'+near.sceneElementId).herausforderung.elementType,'narration');
});

test('actor contributions before arming never trigger a field condition, nor can a player author one',async()=>{
  const db=fixture();
  await commit(db,[move()]);
  await assert.rejects(bind(db,'enter','challenge',{x:9,y:6},auth),/Spielleitung/);
  const event=await bind(db,'enter','challenge');
  assert.equal((await evaluateSceneElements(db,entryId))[0].state,'armed');
  assert.equal(db.data.has('comments/reveal-'+event.sceneElementId),false);
});

test('The server recomputes a fireball before accepting rolls, including the caster at the edge', () => {
  const actor = resolveCombatProfile({ id:'a', name:'A', combatProfile:{magic:{
    enabled:true, casterTier:'full', spells:[createCatalogSpell('elemente-feuerball')]
  }}}, {actionId:'spell:elemente-feuerball',segmentKind:'spell'});
  const encounter = { participants:new Map(roster.map(p=>[p.actorId,p])) };
  const segment = {characterId:'a',battlefieldOrder:{actorId:'a',revision:'start',aim:{x:10,y:6},path:[]}};
  const turn = fieldTransaction({history:[{ ...start(),id:'start' }], encounter,
    metadata:{characterId:'a', commentSegments:[segment]},profileFor:()=>actor});
  const target = { characterId:'b',totalDefense:13 };
  turn.advance(0);
  assert.throws(()=>turn.roll(actor,target,{},[],['b']), /Kampfkarte/);
  assert.throws(()=>turn.roll(actor,target,segment,[],['b']),/betroffenen Figuren/);
  assert.throws(()=>turn.roll(actor,target,segment,[],['a','b']),/betroffenen Figuren/);
  const projection = turn.roll(actor,target,segment,[],['b','a']);
  assert.equal(projection.info.required,3);
  assert.equal(projection.info.distance,4);
});

const undo = (db,commentId)=>undoMechanicalCommentOperation({auth:director,data:{entryId,commentId}},{database:db});

test('Scale changes keep inspecting a scene marker on the same or adjacent hex, including height and visibility',async()=>{
  for (const [scale,x,allowed] of [[2.5,9,true],[0.5,10,false],[1,8,true]]) {
    const event=start();
    event.battlefield.metresPerHex=scale;
    const db=fixture(event);
    const pin=await bind(db,'inspect','challenge',{x,y:6});
    await commit(db,[move('start',[8])]);
    const inspect=()=>commitSceneElementOperation({auth,data:{entryId,sourceId:pin.sceneElementId,actorId:'a',
      action:'interact',fromField:true,operationId:'field-inspection'}},{database:db,now:200});
    if (allowed) {
      await inspect();
      assert.equal(db.data.get('comments/reveal-'+pin.sceneElementId).herausforderung.elementType,'challenge');
    } else await assert.rejects(inspect(),/benachbarten Hex/);
  }
});

test('Movement undo removes an unconsumed path but a revealed narration keeps its source movement', async()=>{
  const free = fixture();
  const first = await commit(free,[move()]);
  await undo(free,first.id);
  assert.equal(free.data.has('comments/'+first.id),false);
  const retry = await commit(free,[move()]);
  assert.equal(free.data.get('comments/'+retry.id).battlefield.tokens.find(t=>t.id==='a').x,10);
  const db = fixture();
  const event = await bind(db,'enter','narration');
  const step = await commit(db,[move()]);
  await evaluateSceneElements(db,entryId,{now:180});
  const revealed = db.data.get('comments/reveal-'+event.sceneElementId);
  assert.equal(revealed.herausforderungTransaction.triggerCommentId,step.id);
  await assert.rejects(undo(db,step.id),/neuere Handlung/);
  assert.ok(db.data.has('comments/'+step.id));
});

test('A push triggers the entered hex for the victim even without an earlier post by that victim',async()=>{
  const db=fixture();
  const victim = sword('b');
  victim.combatProfile.conditions=[{id:'condition',presetId:'paralyzed',name:'Gelähmt',active:true}];
  db.data.set('characters/b',victim);
  const event=await bind(db,'enter','danger',{x:12,y:6});
  const history=[{id:'start',...start()}];
  const encounter={participants:new Map(roster.map(p=>[p.actorId,p]))};
  const segment={ characterId:'a',text:'Stößt den Gegner fort.' };
  const transaction=fieldTransaction({history,encounter,metadata:{characterId:'a',commentSegments:[segment]}});
  const actor={characterId:'a',selectedAction:{kind:'weapon',weapon:{range:'Nahkampf 6 m'}}};
  const projected=transaction.roll(actor,{characterId:'b',totalDefense:10},segment,[],['b']);
  transaction.hit(projected.info,actor.selectedAction,{effectResults:[{effect:{type:'move',movementKind:'push',movementMeters:2}}]},segment,true);
  const result=transaction.finish([segment]);
  assert.deepEqual(result.battlefieldMoves.map(m=>[m.id,m.index,m.kind,m.path.map(p=>p.x),m.cost]),[['b',0,'push',[12,13],0]]);
  db.data.set('comments/push',{...result,entryId,orderKey:100,serverValidatedMechanics:true,commentSegments:[segment],
    combatTransaction:{validatedBy:'commitCombatComment'}});
  await evaluateSceneElements(db,entryId,{now:120,selectIndex:()=>0});
  assert.equal(db.data.get('comments/reveal-'+event.sceneElementId).herausforderung.reaction.actorId,'b');
});

test('An entered trap resolves its save through the skill transaction and applies its damage only once',async()=>{
  const db=fixture();
  const event=await bind(db,'enter','danger',{x:9,y:6},director,{combatEffects:[{effectId:'needle',type:'damage',amount:7,damageType:'stich'}]});
  const step=await commit(db,[move()]);
  await evaluateSceneElements(db,entryId,{now:150});
  const challenge='reveal-'+event.sceneElementId;
  const revealed=db.data.get('comments/'+challenge);
  assert.equal(revealed.herausforderungTransaction.triggerCommentId,step.id);
  assert.equal(revealed.herausforderung.reaction.rollMode,'disadvantage');
  const request={auth,data:{entryId,charName:'a',text:'Rollt sich ab.',metadata:{characterId:'a',commentSegments:[
    {actorId:'a',kind:'interact',commentKind:'interact',mechanicMode:'skill',skillId:'save:dexterity',text:'Rollt sich ab.',
     skillTargetChallengeId:'herausforderung:'+challenge+':dodge',skillResolution:{resolutionId:'trap-save',actorId:'a',
       actorPersistence:persistence('a'),natural:2,diceResults:[2,6],rollMode:'disadvantage'}}
  ]}}};
  const save=()=>commitSkillCommentOperation(request,{database:db,now:300});
  assert.equal((await save()).mechanics.commentSegments[0].skillResolution.outcome,'failure');
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,33);
  await assert.rejects(save());
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,33);
});

function explorationFixture() {
  const snapshot=start();
  delete snapshot.combatEncounter;
  snapshot.battlefield.metresPerHex=1.5;
  snapshot.battlefield.tokens=[{id:'a',name:'A',x:1,y:6,extra:true}];
  return fixture(snapshot);
}
const explore=(db,xs,revision='start',operationId='explore-walk',who=auth)=>
  commitSceneElementOperation({auth:who,data:{entryId,action:'move',actorId:'a',operationId,revision,path:xs.map(x=>({x,y:6}))}},
    {database:db,now:90+xs[0]});
const road=Array.from({length:14},(_,i)=>i+2);

test('Ein einzelner freier Wegpunkt hinter der geheimen Falle löst sie genau einmal aus',async()=>{
  const db=explorationFixture(),m=db.data.get('comments/start').battlefield;
  m.movement='free';
  const armed=await bind(db,'enter','danger',{x:8,y:6,radius:1});
  const walk=await explore(db,[15]);
  const saved=db.data.get('comments/'+walk.id);
  assert.equal(saved.battlefield.tokens[0].x,7);
  assert.ok(Number.isFinite(saved.battlefield.tokens[0].u));
  assert.equal(saved.battlefieldMoves[0].stopped,true);
  assert.equal((await explore(db,[15])).id,walk.id);
  assert.equal(db.data.get('comments/reveal-'+armed.sceneElementId).herausforderung.reaction.actorId,'a');
});

test('Exploration is free of turn limits, but validates the route, owner, revision, retry and active combat',async()=>{
  const db=explorationFixture();
  await assert.rejects(explore(db,[5]),/versperrt/);
  await assert.rejects(explore(db,[2],'start','other-actor',{uid:'other'}),/anderen Person/);
  await assert.rejects(explore(fixture(),[2]),/Kampf läuft/);
  const a=await explore(db,road);
  const step=db.data.get('comments/'+a.id);
  assert.equal(step.battlefieldMoves[0].cost,21);
  assert.equal(step.battlefield.tokens[0].x,15);
  assert.equal((await explore(db,road)).id,a.id);
  await assert.rejects(explore(db,[2],'start','old-revision'),/geändert/);
  await assert.rejects(explore(db,[14],a.id),/Wegauftrag/);
});

test('A placed character may investigate an adjacent field before writing or moving, with ownership enforced',async()=>{
  const db=explorationFixture();
  const pin=await bind(db,'inspect','puzzle',{x:2,y:6});
  const inspect=who=>commitSceneElementOperation({auth:who,data:{entryId,sourceId:pin.sceneElementId,actorId:'a',
    action:'interact',fromField:true,operationId:'first-field-inspection'}},{database:db,now:200});
  await assert.rejects(inspect({uid:'other'}),/anderen Person/);
  const saved=await inspect(auth);
  assert.equal(db.data.get('comments/'+saved.id).sceneElementInteraction.fieldParticipant.recordId,'a');
  assert.equal(db.data.get('comments/reveal-'+pin.sceneElementId).herausforderung.elementType,'puzzle');
});

test('Invisible radius stops at its first crossed hex and requires the actual entrant to react once',async()=>{
  const db=explorationFixture();
  const armed=await bind(db,'enter','danger',{x:8,y:6,radius:2});
  const signal=db.data.get('comments/'+armed.id).sceneElementSignal;
  assert.equal(signal.field,undefined);
  assert.doesNotMatch(JSON.stringify(signal),/Schloss|radius|danger/);
  const walk=await explore(db,road);
  const saved=db.data.get('comments/'+walk.id);
  assert.deepEqual(saved.battlefieldMoves[0].path.map(p=>p.x),[2,3,4,5,6]);
  assert.equal(saved.battlefield.tokens[0].x,6);
  assert.equal(saved.battlefieldMoves[0].stopped,true);
  const id='reveal-'+armed.sceneElementId;
  assert.equal(db.data.get('comments/'+id).herausforderung.reaction.actorId,'a');
  assert.equal(walk.elements[0].challengeId,id);
  await assert.rejects(explore(db,[7],walk.id,'leave-trap'),/Reagiere/);
  await commitSkillCommentOperation({auth,data:{entryId,charName:'a',text:'Rollt sich ab.',metadata:{characterId:'a',commentSegments:[
    {actorId:'a',kind:'interact',commentKind:'interact',mechanicMode:'skill',skillId:'save:dexterity',text:'Rollt sich ab.',
     skillTargetChallengeId:'herausforderung:'+id+':dodge',skillResolution:{resolutionId:'exploration-save',actorId:'a',
       actorPersistence:persistence('a'),natural:2,diceResults:[2,6],rollMode:'disadvantage'}}
  ]}}},{database:db,now:110});
  const next=await explore(db,[7,8,9],walk.id,'after-reaction');
  assert.equal(next.elements.length,0);
  assert.equal(db.data.get('comments/'+next.id).battlefield.tokens[0].x,9);
});

test('An announced entry remains mysterious, inspections require proximity even out of combat',async()=>{
  const db=explorationFixture();
  const pin=await bind(db,'enter','danger',{x:8,y:6,radius:1,visible:true});
  const signal=db.data.get('comments/'+pin.id).sceneElementSignal;
  assert.deepEqual(signal.field,{x:8,y:6,mode:'inspect'});
  assert.doesNotMatch(JSON.stringify(signal),/danger|Schloss|radius/);
  const inspect=()=>commitSceneElementOperation({auth,data:{entryId,actorId:'a',action:'interact',
    sourceId:pin.sceneElementId,fromField:true,operationId:'examine-point'}},{database:db,now:160});
  await assert.rejects(inspect(),/benachbarten Hex/);
  const walk=await explore(db,road);
  assert.equal(db.data.get('comments/'+walk.id).battlefield.tokens[0].x,7);
  assert.equal(walk.elements.length,1);
});

test('Entering a hidden story area from outside opens only that story and never pays a combat action',async()=>{
  const db=explorationFixture();
  const story=await bind(db,'enter','narration',{x:7,y:6,radius:1});
  await bind(db,'inspect','puzzle',{x:12,y:6});
  const walk=await explore(db,road);
  assert.equal(walk.elements[0].challengeId,'reveal-'+story.sceneElementId);
  assert.equal(walk.elements.length,1);
  assert.equal(db.data.get('comments/'+walk.id).battlefield.tokens[0].x,6);
  assert.equal((await explore(db,[7,8],walk.id,'leave-story')).elements.length,0);
});

// Use actual Almanach calculations as the submission, then replay them with the server projection.
for (const [x,ids] of [[10,['b','a']],[8,['a','b']]]) {
  test('Fireball hits a wet caster and the opponent, charges once and survives a retry in order ' + ids.join(', '),async()=>{
    const record=sword('a'), event=start();
    const id='elemente-feuerball',actionId='spell:'+id;
    Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
      castingAttribute:'charisma',spells:[createCatalogSpell(id)]}});
    const db=fixture(event,record);
    const map=event.battlefield;
    map.revision='start';
    map.ground=[{x:7,y:6,kind:'wet',seconds:60}];
    db.data.set('comments/start',event);
    const actor=browserProfile(record,{actionId,segmentKind:'spell',castLevel:2});
    const segment={ characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Wirft einen Feuerball.',
      battlefieldOrder:{actorId:'a',revision:'start',aim:{x,y:6},path:[]},
      combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:ids,castLevel:2} };
    const service=new BrowserCombatService(new SeededCombatDice(1,2));
    await assert.rejects(service.resolveAttack({actor,target:actor}),/schädliche Handlung/);
    const exposure=checkBrowserArea(map,actor,segment.battlefieldOrder,ids);
    const receipts=[];
    for(const targetId of ids) {
      const target=targetId==='a'?actor:browserProfile(sword('b'));
      const spatial=browserFieldRoll(map,actor,target,segment,[],ids,new Map(),exposure);
      const secondary=receipts.length>0;
      const receipt=await service.resolveAttack(spatial,{startedAction:receipts[0],distanceMeters:spatial.distance,
        skipResourceCosts:secondary,skipSelfEffects:secondary,skipAmmunition:secondary,skipChanneling:secondary});
      receipts.push({...receipt,actorPersistence:persistence('a'),targetPersistence:persistence(targetId)});
    }
    Object.assign(segment,{combatResolution:receipts[0],combatResolutions:receipts});
    const committed=await commit(db,[segment],'fireball-map-01');
    const results=committed.mechanics.commentSegments[0].combatResolutions;
    assert.deepEqual(results.map(r=>r.targetId),ids);
    assert.deepEqual(results.map(r=>r.targetSnapshot.hitPointsAfter),receipts.map(r=>r.targetSnapshot.hitPointsAfter));
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,37);
    assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,34);
    const after=db.data.get('characters/a').combatProfile.resources.find(r=>r.id==='mana-focus').current;
    assert.equal(after,actor.resources.find(r=>r.id==='mana-focus').current-4);
    assert.equal((await commit(db,[segment],'fireball-map-01')).id,committed.id);
    assert.equal(db.data.get('characters/a').combatProfile.resources.find(r=>r.id==='mana-focus').current,after);
  });
}

test('The preparation of a large area takes one contribution and the release needs the full current target set', () => {
  const actor = resolveCombatProfile({ id:'a', name:'A', combatProfile:{ progression:{level:20}, magic:{
    enabled:true, casterTier:'full', spells:[createCatalogSpell('elementarismus-grosser-brandkreis')]
  }}}, {actionId:'spell:elementarismus-grosser-brandkreis',segmentKind:'spell'});
  assert.equal(actor.selectedAction.channelComments,2);
  const encounter = { participants:new Map(roster.map(p=>[p.actorId,p])) };
  const segment = {characterId:'a',combatAction:{targetIds:['b','a']},
    battlefieldOrder:{actorId:'a',revision:'start',aim:{x:10,y:6},path:[]}};
  const turn = fieldTransaction({history:[{ ...start(),id:'start' }], encounter,
    metadata:{characterId:'a', commentSegments:[segment]},profileFor:()=>actor});
  const target = { characterId:'b',totalDefense:13 };
  turn.advance(0);
  assert.throws(()=>turn.roll(actor,target,{...segment,combatAction:{targetIds:['b']}},[],['b']),/betroffenen Figuren/);
  assert.throws(()=>turn.roll(actor,target,segment,[],['b','a']),/Vorbereitung/);
  assert.equal(turn.roll(actor,target,segment,[],['b']).info.distance,4);
  const casting = {...actor,channeling:{actionId:actor.profileActionId,progress:1,requiredComments:2}};
  assert.throws(()=>turn.roll(casting,target,segment,[],['b']),/betroffenen Figuren/);
  assert.equal(turn.roll(casting,target,segment,[],['b','a']).info.distance,4);
});

test('Voluntary inspection obeys incapacitation on both routes, with no receipt or revelation on rejection', async () => {
  const db=fixture();
  const puzzle=await bind(db,'either','puzzle');
  await commit(db,[move()]);
  const attempt=(fromField,user=auth)=>commitSceneElementOperation({auth:user,data:{entryId,fromField,sourceId:puzzle.sceneElementId,
    actorId:'a',action:'interact',operationId:'puzzle-actor-check'}},{database:db,now:140});
  const record=structuredClone(db.data.get('characters/a'));
  const update=patch=>db.data.set('characters/a',{...record,combatProfile:{...record.combatProfile,...patch}});
  const other={...auth,uid:'beobachter'};
  await assert.rejects(attempt(true,other),/anderen Person/);
  await assert.rejects(attempt(false,other),/anderen Person/);
  update({hitPoints:{current:0,maximumOverride:40}});
  await assert.rejects(attempt(true),/handlungsunfähig/);
  update({conditions:[{id:'condition',presetId:'paralyzed',name:'Gelähmt',active:true}]});
  await assert.rejects(attempt(false),/Gelähmt/);
  assert.ok(![...db.data.values()].some(c=>c.sceneElementInteraction || c.herausforderung?.sceneElementId));
  update({});
  await attempt(true);
  assert.equal(db.data.get('comments/reveal-'+puzzle.sceneElementId).herausforderung.elementType,'puzzle');
});

function retreatFixture(hp=40,preference='first') {
  const event=start(), record=sword('a');
  event.battlefield.tokens[0].x=10;
  event.battlefield.tokens[1].opportunity=preference;
  record.combatProfile.hitPoints.current=hp;
  return fixture(event,record);
}
const timeline=db=>[...db.data].filter(([key])=>key.startsWith('comments/'))
  .map(([key,data])=>({...data,id:key.slice(9)})).sort((a,b)=>a.orderKey-b.orderKey);
const resource=(db,id,key)=>deriveCombatStateFromComments(timeline(db)).get(id)?.resources?.find(r=>r.id===key)?.current;
const torchFixture = () => {
  const a = sword('a');
  a.combatProfile.weapons[0].versatileDamageFormula = '1d10';
  a.inventory.items.push({id:'light:one',name:'Fackel',quantity:'2'});
  const event = start();
  event.battlefield.ambient = 'dark';
  return fixture(event,a);
};
const torchLoadout = {rightWeaponId:'sword',torchId:'light:one',torchHand:'left'};
async function lightTorch(db) {
  const segment = basicAction('torch:light');
  segment.combatAction.loadout = torchLoadout;
  const lit = await commit(db,[segment],'torch-light');
  const map = timeline(db).at(-1).battlefield;
  assert.equal(map.lights.length,1);
  assert.equal(map.lights[0].carrier,'a');
  assert.equal(map.lights[0].seconds,0);
  assert.equal(db.data.get('characters/a').inventory.items[1].itemState.torch.hand,'left');
  return lit.id;
}

test('Fackel · Zuwurf übergibt genau eine brennende Fackel mit dauerhaftem Licht',async()=>{
  const db = torchFixture();
  await lightTorch(db);
  const pass = attack();
  pass.combatAction.profileActionId = pass.combatResolution.profileActionId = 'torch:pass';
  await assert.rejects(commit(db,[pass],'torch-pass-unconfirmed'),/Zielvoraussetzung/);
  pass.combatAction.spellFactFor='b';
  await commit(db,[pass],'torch-pass');
  const {lights} = timeline(db).at(-1).battlefield;
  assert.deepEqual(lights.map(s=>[s.carrier,s.seconds]),[['b',0]]);
  const sent = db.data.get('characters/a').inventory.items[1];
  assert.equal(sent.quantity,'1');
  assert.equal(sent.itemState.torch.hand,'');
  const received = db.data.get('characters/b').inventory.items[1];
  assert.equal(received.quantity,'1');
  assert.equal(received.itemState.torch.hand,'left');
  assert.equal(received.itemState.torch.lit,true);
  assert.equal(resource(db,'a','action'),0);
});

test('Fackel · Im freien Modus behalten Licht und Beute die genaue Wurfposition bei beiden Maßstäben',async()=>{
  for (const [metresPerHex,offset] of [[1,0.4],[3,1.3]]) {
    const db = torchFixture();
    const map = db.data.get('comments/start').battlefield;
    Object.assign(map,{movement:'free',metresPerHex});
    const revision = await lightTorch(db);
    const mid = metricPoint(map,{x:9,y:6});
    const aim = onMap(map,{x:mid.x + offset,y:mid.y});
    const toss = basicAction('torch:throw');
    toss.battlefieldOrder = {actorId:'a',revision,aim,path:[]};
    await commit(db,[toss],'torch-exact');
    const after = timeline(db).at(-1).battlefield;
    for (const actual of [after.lights[0],after.loot[0]]) {
      assert.deepEqual(metricPoint(after,actual),metricPoint(map,aim));
    }
  }
});

test('Fackel · Freifeld, Inventar, Reichweite, belegtes Feld und Licht werden zusammen geprüft',async()=>{
  const db = torchFixture();
  const revision = await lightTorch(db);
  const toss = basicAction('torch:throw');
  const aim = {x:11,y:6};
  toss.battlefieldOrder = {actorId:'a',revision,aim,path:[]};
  await assert.rejects(commit(db,[toss],'torch-busy'),/freies/);
  aim.x = 17;
  await assert.rejects(commit(db,[toss],'torch-too-far'),/weit/);
  aim.x = 9;
  await commit(db,[toss],'torch-ground');
  const event = timeline(db).at(-1);
  const {lights,loot} = event.battlefield;
  assert.deepEqual(lights.map(s=>[s.x,s.y,s.seconds]),[[9,6,0]]);
  assert.deepEqual(loot,[{x:9,y:6,id:lights[0].owner}]);
  assert.equal(db.data.get('characters/a').inventory.items[1].quantity,'1');
  const entry = event.commentSegments[0].combatResolution.sceneItemEvents[0];
  const pickup = {commentKind:'interact',actorId:'a',text:'Fackel aufheben',inventoryUse:{
    source:'scene',sceneItemId:entry.sceneItemId,item:entry.item,operation:'pickup',actorId:'a',
    actorPersistence:persistence('a'),paymentResource:'bonus-action'}};
  await assert.rejects(commit(db,[pickup],'torch-unreachable'),/direkt neben/);
  await commit(db,[move(event.id,[8]),pickup],'torch-collect');
  const collected = timeline(db).at(-1).battlefield;
  assert.deepEqual(collected.loot,[]);
  assert.deepEqual(collected.lights,[]);
  const recovered = db.data.get('characters/a').inventory.items.at(-1);
  assert.deepEqual(recovered.itemState.torch,{hand:'',lit:false});
  await assert.rejects(commit(db,[pickup],'torch-duplicate'),/verfügbar/);
});

test('Fackel im Wasser landet an der gewählten Stelle und leuchtet dort nicht weiter',async()=>{
  const db=torchFixture(),revision=await lightTorch(db);
  const map=db.data.get('comments/'+revision).battlefield;
  const toss=basicAction('torch:throw'),aim={x:9,y:6};
  map.ground.push({...aim,kind:'wet',seconds:0,painted:true});
  toss.battlefieldOrder={actorId:'a',revision,aim,path:[]};
  const result=await commit(db,[toss],'wet-toss');
  const final=db.data.get('comments/'+result.id).battlefield;
  assert.equal(final.lights.length,0);
  assert.equal(final.loot[0].x,aim.x);
  const entry=db.data.get('comments/'+result.id).commentSegments[0].combatResolution.sceneItemEvents[0];
  assert.deepEqual(entry.item.itemState.torch,{hand:'',lit:false});
});

test('Fackel · Keine zweite Hand für vielseitige Waffen, Löschen entfernt nur das getragene Licht',async()=>{
  const db = torchFixture();
  const revision = await lightTorch(db);
  const strike = attack();
  strike.combatAction.weaponGrip = 'two-handed';
  strike.battlefieldOrder = move(revision).battlefieldOrder;
  await assert.rejects(commit(db,[strike],'torch-grip'),/zweite Hand|Fackel/);
  await commit(db,[basicAction('torch:snuff')],'torch-snuff');
  assert.deepEqual(timeline(db).at(-1).battlefield.lights,[]);
  assert.equal(db.data.get('characters/a').inventory.items[1].itemState.torch.lit,false);
  const cold = attack();
  cold.combatAction.profileActionId = cold.combatResolution.profileActionId = 'torch:strike';
  await assert.rejects(commit(db,[cold],'torch-cold'),/Entzünde|nah/);
});

test('Fackel · Treffer, beide Schadensarten und Entzündungswurf werden aus den Würfelbelegen rekonstruiert',async()=>{
  for (const roll of [1,2]) {
    const db = torchFixture();
    const revision = await lightTorch(db);
    const strike = attack();
    strike.combatAction.profileActionId = strike.combatResolution.profileActionId = 'torch:strike';
    strike.battlefieldOrder = move(revision).battlefieldOrder;
    strike.combatResolution.effectResults = [{roll:{diceResults:[2]}},{roll:{diceResults:[roll],total:1}}];
    await commit(db,[strike],'torch-hit-'+roll);
    const result = timeline(db).at(-1).commentSegments[0].combatResolution;
    assert.deepEqual(result.effectResults.filter(r=>r.effect.type==='damage').map(r=>[r.effect.damageType,r.amount]),
      [['Wucht',4],['Feuer',2]]);
    assert.equal(result.effectResults.find(r=>r.effect.id==='torch-ignition').roll.total,roll);
    const burning = result.targetConditionSnapshot?.after.find(c=>c.presetId==='burning');
    assert.equal(burning?.durationModel.remainingActorComments,roll===1?2:undefined);
  }
});

const rollHit=sides=>sides===20?16:4;
function basicAction(id, xs) {
  const s = attack();
  s.combatAction.profileActionId = s.combatResolution.profileActionId = id;
  s.combatResolution.targetId = 'a';
  s.combatResolution.targetPersistence = persistence('a');
  if (xs) s.battlefieldOrder = move('start', xs).battlefieldOrder;
  return s;
}

test('Basis · Sicher lösen schützt sofort und bis Beitragsende und bezahlt nur eine Aktion', async () => {
  for (const combined of [true,false]) {
    const db = retreatFixture();
    const main = basicAction('combat:disengage', combined ? [9] : null);
    if (combined) main.battlefieldOrder.disengage = true;
    await commit(db,[main, move('start',combined ? [8,7] : [9,8,7])],'basic-retreat-'+combined,rollHit);
    const event=timeline(db).at(-1);
    assert.equal(event.battlefield.tokens[0].x,7);
    assert.ok(event.battlefieldMoves.every(m=>m.protected && !m.opportunities && !m.disengageReceipt));
    assert.equal(resource(db,'a','action'),0);
    assert.equal(resource(db,'a','bonus-action'),1);
  }
});

test('Basis · Nur eine abgerechnete Kampfhandlung erweitert den Weg, Spurten schützt nicht vor Angriffen',async()=>{
  const path = [9,8,7,6,5,4,3,2,1,0,1,2,3,4,5,6,7,8,9];
  const db = retreatFixture();
  await commit(db,[basicAction('combat:dash', path)],'basic-dash-01',rollHit);
  const event=timeline(db).at(-1);
  assert.equal(event.battlefieldMoves[0].cost,19);
  assert.equal(event.battlefieldMoves[0].opportunities.length,1);
  assert.equal(resource(db,'a','action'),0);
  const unpaid = {...move('start',path), combatActionId:'combat:dash', mechanicMode:'combat',
    combatAction:{actorId:'a',profileActionId:'combat:dash'}};
  await assert.rejects(commit(retreatFixture(),[unpaid],'basic-no-cost-01',rollHit), /bewegen/);
});

test('An armed opponent reacts at the exit, spends one reaction and survives replay, retry and undo',async()=>{
  const db=retreatFixture();
  const segments=[move('start',[9,8])];
  const result=await commit(db,segments,'retreat-123',rollHit);
  const event=timeline(db).at(-1);
  const [route]=event.battlefieldMoves;
  assert.equal(route.opportunities.length,1);
  const [hit]=route.opportunities;
  assert.equal(hit.actorId,'b');
  assert.equal(hit.targetId,'a');
  assert.deepEqual(hit.opportunity.from,{x:10,y:6});
  assert.equal(hit.attack.hit,true);
  assert.equal(hit.targetSnapshot.hitPointsAfter,db.data.get('characters/a').combatProfile.hitPoints.current);
  assert.ok(hit.targetSnapshot.hitPointsAfter<40);
  assert.equal(resource(db,'b','reaction'),0);
  assert.equal(event.battlefield.tokens[0].x,8);
  assert.equal((await commit(db,segments,'retreat-123',()=>assert.fail())).id,result.id);
  await undo(db,result.id);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,40);
  assert.equal(timeline(db).length,1);
});
test('GOD applies to both sides of a reaction before movement, using the trusted roster', async()=>{
  for (const id of ['a','b']) {
    const db=retreatFixture();
    const event=structuredClone(db.data.get('comments/start'));
    event.combatEncounter.participants.find(p=>p.actorId===id).godMode=true;
    db.data.set('comments/start',event);
    await commit(db,[move('start',[9])],'god-reaction-'+id,id==='b'?()=>1:rollHit);
    const result=timeline(db).at(-1);
    const [route]=result.battlefieldMoves;
    const [hit]=route.opportunities;
    assert.equal(hit.attack.hit,true);
    assert.equal(id==='a'?hit.attack.godModeProtected:hit.attack.godModeHit,true);
    assert.equal(Boolean(route.stopped),id==='b');
    assert.equal(result.battlefield.tokens[0].x,id==='b'?10:9);
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,id==='b'?0:40);
    assert.equal(resource(db,'b','reaction'),0);
  }
});
test('A lethal exit hit returns the unsent index privately and consumes no time for the cancelled strike',async()=>{
  const db=retreatFixture(1);
  db.data.get('comments/start').battlefield.lights=[{x:3,y:6,kind:'light',seconds:60}];
  const sections=[move('start',[9,8]),{...attack(),durationSeconds:17}];
  const result=await commit(db,sections,'retreat-death',rollHit);
  const event=timeline(db).at(-1);
  const [route]=event.battlefieldMoves;
  assert.equal(route.stopped,true);
  assert.equal(route.cost,0);
  assert.deepEqual(route.path,[]);
  assert.equal(event.battlefield.tokens[0].x,10);
  assert.equal(event.commentSegments.length,1);
  assert.equal(event.text,'Geht vor.');
  assert.doesNotMatch(JSON.stringify(event),/Hieb|deferredSegmentIndexes/);
  assert.deepEqual(result.mechanics.deferredSegmentIndexes,[1]);
  assert.deepEqual((await commit(db,sections,'retreat-death',()=>assert.fail())).mechanics.deferredSegmentIndexes,[1]);
  assert.equal(advanceSceneConditionClock({cursor:0,seconds:0},event).seconds,5);
  assert.equal(event.battlefield.lights[0].seconds,55);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,0);
  assert.equal(getActiveCombatEncounter(timeline(db)).participants.get('a').status,'defeated');
  await undo(db,result.id);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,1);
  assert.equal(timeline(db).at(-1).battlefield.lights[0].seconds,60);
});
test('A trigger interrupts the action attached to its path and later prose of the same actor only',async()=>{
  const db=fixture();
  await bind(db,'enter','danger',{x:9,y:6});
  const sections=[
    {...attack(),...move(),text:'Hieb an der Tür',durationSeconds:4},
    {characterId:'a',text:'Ich betrete den Raum.',kind:'speech',durationSeconds:40},
    {kind:'foreignvoice',text:'Halt!',durationSeconds:2},
    {characterId:'b',kind:'speech',text:'Bleib stehen!',durationSeconds:3,
      battlefieldOrder:{actorId:'b',revision:'start',path:[{x:12,y:6}]}}
  ];
  const result=await commit(db,sections,'trap-and-voices');
  const event=db.data.get('comments/'+result.id);
  assert.deepEqual(result.mechanics.deferredSegmentIndexes,[0,1]);
  assert.doesNotMatch(JSON.stringify(event),/Hieb an der Tür|Ich betrete den Raum/);
  assert.deepEqual(event.commentSegments.map(s=>s.text),['Bewegung unterbrochen.','Halt!','Bleib stehen!']);
  assert.deepEqual(event.battlefieldMoves.map(m=>[m.index,m.to.x]),[[0,9],[2,12]]);
  assert.equal(event.combatResolution,null);
  assert.equal(event.combatAction,null);
  assert.equal(advanceSceneConditionClock({cursor:0,seconds:0},event).seconds,9);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,40);
});
test('Disengaging pays a single action for the rest of the contribution without using a reaction',async()=>{
  const db=retreatFixture();
  const first=move('start',[9,10]);
  first.battlefieldOrder.disengage=true;
  await commit(db,[first,move('start',[9])],'retreat-safe',()=>assert.fail());
  assert.equal(resource(db,'a','action'),0);
  assert.equal(resource(db,'b','reaction'),undefined);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,40);
  assert.equal(timeline(db).at(-1).battlefield.tokens[0].x,9);
});

test('The defender chooses a specific target with a contribution, misses once and is not reset by the mover',async()=>{
  const db=retreatFixture(40,'hold');
  const decision={characterId:'b',kind:'speech',text:'Passt auf.',battlefieldOrder:{actorId:'b',revision:'start',path:[],opportunity:'target:a'}};
  const guard=await commit(db,[decision],'guard-actor');
  let rolls=0;
  const miss=sides=>{ rolls++; return 2; };
  const before=structuredClone(db.data.get('characters/b'));
  const walk=await commit(db,[move(guard.id,[9,10,9])],'guard-walk',miss);
  const event=timeline(db).at(-1);
  assert.equal(event.battlefieldMoves[0].opportunities.length,1);
  assert.equal(event.battlefieldMoves[0].opportunities[0].attack.hit,false);
  assert.equal(resource(db,'b','reaction'),0);
  assert.equal(rolls,1);
  assert.deepEqual(db.data.get('characters/b'),before);
  await commit(db,[move(walk.id,[10,9])],'guard-return',()=>assert.fail());
  assert.equal(resource(db,'b','reaction'),0);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,40);
});
test('Holding a reaction, maintaining reach and walking beside a disabled defender never roll',async()=>{
  const held=retreatFixture(40,'hold');
  await commit(held,[move('start',[9])],'no-reaction',()=>assert.fail());
  const near=retreatFixture();
  const around=move();
  around.battlefieldOrder.path=[{x:10,y:5}];
  await commit(near,[around],'not-an-exit',()=>assert.fail());
  const db=retreatFixture();
  const defender=sword('b');
  defender.combatProfile.conditions=[{id:'condition',presetId:'paralyzed',name:'Gelähmt',active:true}];
  db.data.set('characters/b',defender);
  await commit(db,[move('start',[9])],'no-actions',()=>assert.fail());
});
test('The server refuses a second action after a safe withdrawal or a reaction assignment by someone else',async()=>{
  const db=retreatFixture();
  const first=move('start',[9,10]);
  first.battlefieldOrder.disengage=true;
  await assert.rejects(commit(db,[first,attack()],'safe-unpaid',()=>assert.fail()),/Aktion/);
  const foreign={...sword('b'),ownerUid:'fremd'};
  db.data.set('characters/b',foreign);
  const decision={characterId:'b',kind:'speech',text:'Passt auf.',battlefieldOrder:{actorId:'b',revision:'start',path:[],opportunity:'hold'}};
  await assert.rejects(commit(db,[decision],'foreign-guard'),/anderen Person/);
  assert.equal(timeline(db).length,1);
});

test('The server rebuilds a shadow fireball, including the second save and only the shadow costs',async()=>{
  const record=sword('a'), event=start(), map=event.battlefield;
  const id='illusion-schattenhervorrufung', actionId='spell:'+id, spellChoice='spell:elemente-feuerball';
  Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
    spells:[createCatalogSpell(id),createCatalogSpell('elemente-feuerball')]}});
  map.revision='start';
  map.ground=[{x:11,y:6,kind:'oil',seconds:60}];
  const db=fixture(event,record);
  const actor=browserProfile(record,{actionId,segmentKind:'spell',spellChoice,castLevel:4});
  const segment={ characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Wirft einen Schatten.',
    battlefieldOrder:{actorId:'a',revision:'start',aim:{x:11,y:6},path:[]},
    combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:['b'],castLevel:4,spellChoice} };
  const dice=new SeededCombatDice(1,4);
  dice.rollSavingThrow=async()=>({natural:20,dice:[20],keptDice:[20],total:20});
  const spatial=browserFieldRoll(map,actor,browserProfile(sword('b')),segment,[],['b'],new Map());
  const receipt=await new BrowserCombatService(dice).resolveAttack(spatial,{distanceMeters:spatial.distance});
  segment.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence('b')};
  const fake=structuredClone(segment);
  fake.combatAction.spellChoice='spell:elemente-blitzgriff';
  await assert.rejects(commit(db,[fake],'invalid-shadow-01'),/Elementarangriff|bekannter|Zauber|verfügbar/i);
  const saved=await commit(db,[segment],'shadow-01');
  assert.equal(saved.mechanics.commentSegments[0].combatResolution.damage.total,2);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,38);
  const mana=list=>list.find(r=>r.id==='mana-focus').current;
  assert.equal(mana(db.data.get('characters/a').combatProfile.resources),mana(actor.resources)-7);
  assert.equal(db.data.get('comments/'+saved.id).battlefield.ground[0].kind,'oil');
});

test('Disengagement stops on the triggered hex. A lethal reaction prevents an unreached trap from triggering',async()=>{
  for (const safe of [true,false]) {
    const db=retreatFixture(1);
    const pin=await bind(db,'enter','danger',{x:9,y:6});
    const path=move('start',[9,8]);
    path.battlefieldOrder.disengage=safe;
    const saved=await commit(db,[path],'retreat-trap',rollHit);
    await evaluateCreatedSceneComment({data:{id:saved.id,data:()=>db.data.get('comments/'+saved.id)}},{database:db,now:180});
    assert.equal(db.data.has('comments/reveal-'+pin.sceneElementId),safe);
    const event=db.data.get('comments/'+saved.id);
    assert.deepEqual(event.battlefieldMoves[0].path.map(p=>p.x),safe?[9]:[]);
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,safe?1:0);
  }
});

test('A spear reacts on the second ring. Interrupted paths preserve the first step, with or without a new action',async()=>{
  const db=retreatFixture(1);
  const foe=sword('b');
  Object.assign(foe.combatProfile.weapons[0],{name:'Speer',weaponType:'spear'});
  foe.inventory.items[0].name='Speer';
  db.data.set('characters/b',foe);
  const result=await commit(db,[move('start',[9,8,7])],'spear-exit',rollHit);
  const event=db.data.get('comments/'+result.id), route=event.battlefieldMoves[0];
  assert.equal(route.stopped,true);
  assert.equal(route.cost,1);
  assert.deepEqual(route.path,[{x:9,y:6}]);
  assert.equal(route.opportunities[0].opportunity.from.x,9);
  assert.equal(event.battlefield.tokens[0].x,9);
});

test('The first standing order stays with its owner, and recovers on the next own contribution',async()=>{
  const db=retreatFixture();
  const first=await commit(db,[move('start',[9])],'guard-1',rollHit);
  const guard={characterId:'b',kind:'speech',text:'Bleibt wachsam.',battlefieldOrder:{actorId:'b',revision:first.id,path:[],opportunity:'first'}};
  const next=await commit(db,[guard],'guard-2');
  assert.equal(resource(db,'b','reaction'),1);
  await commit(db,[move(next.id,[10,9])],'guard-3',rollHit);
  assert.equal(resource(db,'b','reaction'),0);
  assert.equal(timeline(db).at(-1).battlefieldMoves[0].opportunities.length,1);
  const previous=timeline(db);
  const withoutEncounter=previous.map(({combatEncounter,...rest})=>rest);
  const fresh=encounterField(auth,withoutEncounter,null,roster,entryId);
  assert.equal(fresh.tokens[1].opportunity,undefined);
});

test('Two guards at the same exit react in map order, the second keeps the reaction if the first stops the mover',async()=>{
  for (const health of [1,40]) {
    const db=retreatFixture(health);
    const event=structuredClone(db.data.get('comments/start'));
    event.combatEncounter.participants.push({...roster[1],name:'Clara',actorId:'c',persistence:persistence('c')});
    event.battlefield.tokens.push({...event.battlefield.tokens[1],id:'c',name:'Clara',x:10,y:5});
    db.data.set('comments/start',event);
    db.data.set('characters/c',{...sword('c'),ownerUid:'fremd'});
    const result=await commit(db,[move('start',[9])],'two-guards',rollHit);
    const attacks=db.data.get('comments/'+result.id).battlefieldMoves[0].opportunities;
    assert.deepEqual(attacks.map(a=>a.actorId),health===1?['b']:['b','c']);
    assert.equal(resource(db,'c','reaction'),health===1?undefined:0);
    if (health===40) assert.equal(attacks[1].targetSnapshot.hitPointsBefore,attacks[0].targetSnapshot.hitPointsAfter);
  }
});

test('A remote spell can reach a known off-board character only with the declaration bound to that target',async()=>{
  const record=sword('a'), event=start(), id='toene-verstaendigung', actionId='spell:'+id;
  Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',spells:[createCatalogSpell(id)]}});
  const db=fixture(event,record);
  db.data.set('characters/c',sword('c'));
  const actor=browserProfile(record,{actionId,segmentKind:'spell',castLevel:3});
  const segment={ characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Sendet eine Nachricht.',
    combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:['c'],castLevel:3,spellFactFor:'b'} };
  const spatial=browserFieldRoll(event.battlefield,actor,browserProfile(sword('c')),segment,[],['c'],new Map());
  const receipt=await new BrowserCombatService(new SeededCombatDice(1,10)).resolveAttack(spatial,{distanceMeters:spatial.distance});
  segment.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence('c')};
  await assert.rejects(commit(db,[segment],'wrong-target'),/vertraut/);
  assert.equal(timeline(db).length,1);
  segment.combatAction.spellFactFor='c';
  const saved=await commit(db,[segment],'remote-validated');
  assert.equal(saved.mechanics.commentSegments[0].combatResolution.targetId,'c');
  assert.equal(timeline(db).at(-1).battlefield.tokens.length,2);
});

for (const [id,level,kind,x] of [
  ['verzauberung-licht',0,'light',7],['verzauberung-dauerhafte-flamme',2,'flame',8],
  ['illusion-dunkelheit',2,'darkness',9],['celestial-tageslicht',3,'daylight',9]
]) {
  test('One paid cast creates a single validated light source on the map · '+id,async()=>{
    const record=sword('a'), event=start(), actionId='spell:'+id;
    Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
      castingAttribute:'charisma',spells:[createCatalogSpell(id,{revision:2})]}});
    const map=event.battlefield;
    map.revision='start';
    map.ambient='dark';
    const db=fixture(event,record);
    const actor=browserProfile(record,{actionId,segmentKind:'spell',castLevel:level});
    const segment={characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Wirkt den Spruch.',
      battlefieldOrder:{actorId:'a',revision:'start',aim:{x,y:6},path:[]},
      combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:['a'],castLevel:level}};
    checkBrowserArea(map,actor,segment.battlefieldOrder,['a']);
    const spatial=browserFieldRoll(map,actor,actor,segment,[],['a'],new Map());
    const receipt=await new BrowserCombatService(new SeededCombatDice(1,2)).resolveAttack(spatial,{distanceMeters:spatial.distance});
    segment.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence('a')};
    await commit(db,[segment],'lighting-test-'+kind);
    const saved=timeline(db).at(-1);
    assert.equal(saved.battlefield.lights.length,1);
    const [source]=saved.battlefield.lights;
    assert.equal(source.kind,kind);
    assert.equal(source.owner,'a');
    if (kind==='light') assert.equal(source.carrier,'a');
    else assert.equal(source.x,x);
    assert.equal(saved.commentSegments[0].combatResolution.resourceCosts.filter(c=>c.resourceId==='mana-focus').length,1);
  });
}

test('Interrupted movement still spends exactly the base action already used',async()=>{
  for(const dash of [false,true]){
    const db=retreatFixture(),path=dash?[9,8,7,6,5,4,3,2,1,0]:[9,8,7];
    await bind(db,'enter','danger',{x:dash?0:8,y:6});
    const segments=[basicAction(dash?'combat:dash':'combat:disengage',path)];
    const saved=await commit(db,segments,'interrupt-cost-01',rollHit);
    const event=db.data.get('comments/'+saved.id);
    assert.ok(event.battlefieldMoves[0].stopped);
    assert.equal(event.battlefieldMoves[0].cost,dash?10:2);
    assert.equal(resource(db,'a','action'),0);
    assert.ok(event.commentSegments[0].combatResolution?.actorResourceSnapshot);
    assert.equal((await commit(db,segments,'interrupt-cost-01',rollHit)).id,saved.id);
  }
});

test('Ground-only fireball pays once, ignites oil and cannot harm its payment anchor',async()=>{
  const record=sword('a'), event=start(),id='elemente-feuerball',actionId='spell:'+id;
  Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
    castingAttribute:'charisma',spells:[createCatalogSpell(id)]}});
  const map=event.battlefield;
  map.revision='start';
  const aim={x:2,y:6};
  map.ground=[{...aim,kind:'oil',seconds:60}];
  const db=fixture(event,record);
  const actor=browserProfile(record,{actionId,segmentKind:'spell',castLevel:2});
  const segment={ characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Entzündet das Öl.',
    battlefieldOrder:{actorId:'a',revision:'start',aim,path:[]},
    combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:['a'],castLevel:2} };
  const service=new BrowserCombatService(new SeededCombatDice(1,2));
  const exposure=checkBrowserArea(map,actor,segment.battlefieldOrder,['a']);
  const spatial=browserFieldRoll(map,actor,actor,segment,[],['a'],new Map(),exposure);
  assert.ok(spatial.info.terrainOnly);
  const receipt=await service.resolveAttack(spatial,{distanceMeters:spatial.distance});
  assert.equal(receipt.targetSnapshot.hitPointsAfter,40);
  segment.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence('a')};
  const saved=await commit(db,[segment],'terrain-fireball');
  const resolved=db.data.get('comments/'+saved.id);
  assert.equal(resolved.battlefield.ground[0].kind,'fire');
  assert.equal(db.data.get('characters/a').combatProfile.resources.find(r=>r.id==='mana-focus').current,actor.resources.find(r=>r.id==='mana-focus').current-4);
});

// The client submits actual rolls. A second calculation must derive the same field changes from the stored map.
async function fieldSpellSubmission(id,x,targetId='a',die=2,{spellChoice,direction}={}) {
  const record=sword('a'), event=start(), spell=createCatalogSpell(id), actionId='spell:'+id;
  Object.assign(record.combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
    castingAttribute:'charisma',spells:[spell]}});
  const map=event.battlefield,aim={x,y:6};
  map.revision='start';
  if (id==='verwandlung-einfaches-schloss-oeffnen')
    map.fixtures=[{...aim,kind:'lock',dc:10,id:'box',on:false},{...aim,kind:'trap',id:'alarm',on:false}];
  if (id==='elemente-feuerball') map.ground=[{...aim,kind:'oil',seconds:60}];
  const actor=browserProfile(record,{actionId,segmentKind:'spell',castLevel:spell.level,spellChoice});
  const target=targetId==='a'?actor:browserProfile(sword('b'));
  const segment={characterId:'a',actorId:'a',kind:'spell',commentKind:'spell',mechanicMode:'magic',text:'Wirkt den Spruch.',
    battlefieldOrder:{actorId:'a',revision:'start',aim,path:[]},
    combatAction:{actorId:'a',profileActionId:actionId,encounterId:'battle',targetIds:[targetId],castLevel:spell.level}};
  if (spellChoice) segment.combatAction.spellChoice=spellChoice;
  if (direction) segment.battlefieldOrder.additionalAims=[{x:direction,y:6}];
  const exposure=checkBrowserArea(map,actor,segment.battlefieldOrder,[targetId]);
  const spatial=browserFieldRoll(map,actor,target,segment,[],[targetId],new Map(),exposure);
  const dice=new SeededCombatDice(1,2);
  dice.die=sides=>sides===20?die:2;
  const receipt=await new BrowserCombatService(dice).resolveAttack(spatial,{distanceMeters:spatial.distance});
  segment.combatResolution={...receipt,actorPersistence:persistence('a'),targetPersistence:persistence(targetId)};
  return {db:fixture(event,record),segment};
}

test('Aufheben aus der Ferne verlangt eine tatsächlich bezahlte Telekinese, freie Sicht und eine reguläre Aktion',async()=>{
  const {db,segment}=await fieldSpellSubmission('verwandlung-telekinese',7);
  const event=db.data.get('comments/start');
  const item={id:'ring-item',name:'Ring',quantity:'1'};
  event.sceneItemEvent={operation:'place',sceneItemId:'ring',item};
  event.battlefield.loot=[{x:14,y:6,id:'ring'}];
  const pickup={commentKind:'interact',actorId:'a',text:'Ich ziehe den Ring zu mir.',inventoryUse:{
    source:'scene',sceneItemId:'ring',item,operation:'pickup',actorId:'a',
    actorPersistence:persistence('a'),paymentResource:'action'}};
  await assert.rejects(commit(db,[pickup],'grip-unpaid'),/direkt neben/);
  const confirmed=await commit(db,[segment],'grip-activate');
  const after=db.data.get('comments/'+confirmed.id).battlefield;
  const before=structuredClone(db.data.get('characters/a'));
  pickup.inventoryUse.paymentResource='bonus-action';
  await assert.rejects(commit(db,[pickup],'grip-cheap'),/reguläre Aktion/);
  pickup.inventoryUse.paymentResource='action';
  after.objects.push({kind:'wall',x:10,y:6});
  await assert.rejects(commit(db,[pickup],'grip-wall'),/direkt neben/);
  after.objects.pop();
  after.ambient='dark';
  await assert.rejects(commit(db,[pickup],'grip-dark'),/direkt neben/);
  after.ambient='bright';
  after.loot[0].x=17;
  await assert.rejects(commit(db,[pickup],'grip-far'),/direkt neben/);
  after.loot[0].x=14;
  after.fixtures=[{kind:'lock',id:'box',x:14,y:6,on:false}];
  await assert.rejects(commit(db,[pickup],'grip-box'),/Behälter/);
  after.fixtures=[];
  after.lights=[{kind:'darkness',x:10,y:10,seconds:600}];
  await assert.rejects(commit(db,[pickup],'grip-veil'),/direkt neben/);
  after.lights=[];
  for(const [suffix,weight] of [['kg','400,1 kg'],['g','400001 g'],['t','0.401 t']]){
    event.sceneItemEvent.item.weight=weight;
    await assert.rejects(commit(db,[pickup],'grip-heavy-'+suffix),/direkt neben/);
  }
  event.sceneItemEvent.item.weight='400 kg';
  assert.deepEqual(db.data.get('characters/a'),before);
  const result=await commit(db,[pickup],'grip-good');
  assert.equal(db.data.get('characters/a').inventory.items.at(-1).name,'Ring');
  const use=db.data.get('comments/'+result.id).commentSegments[0].inventoryUse;
  const actions=side=>use.resourceSnapshot[side].find(r=>r.id==='action').current;
  assert.equal(use.paymentResource,'action');
  assert.equal(actions('before')-actions('after'),1);
  assert.equal(resource(db,'a','action'),actions('after'));
});

test('Eine Minute nach dem Wirken erlaubt Telekinese keinen Fernzugriff mehr',async()=>{
  const {db,segment}=await fieldSpellSubmission('verwandlung-telekinese',7);
  const event=db.data.get('comments/start');
  const item={id:'ring-item',name:'Ring',quantity:'1'};
  event.sceneItemEvent={operation:'place',sceneItemId:'ring',item};
  event.battlefield.loot=[{x:14,y:6,id:'ring'}];
  db.data.set('comments/time',{entryId,serverValidatedMechanics:true,orderKey:0,
    commentMode:'scene-time',sceneTimeEvent:{anchorDay:1,anchorSeconds:100}});
  await commit(db,[segment],'grip-start');
  assert.equal(deriveCombatStateFromComments(timeline(db)).get('a').concentration?.actionId,'spell:verwandlung-telekinese');
  db.data.set('comments/later',{entryId,serverCommitted:true,orderKey:100000,
    text:'Ich warte.',commentSegments:[{characterId:'a',text:'Ich warte.',durationSeconds:61}]});
  const pickup={commentKind:'interact',actorId:'a',text:'Ich ziehe den Ring zu mir.',inventoryUse:{
    source:'scene',sceneItemId:'ring',item,operation:'pickup',actorId:'a',
    actorPersistence:persistence('a'),paymentResource:'action'}};
  assert.ok(!deriveCombatStateFromComments(timeline(db)).get('a').concentration);
  await assert.rejects(commit(db,[pickup],'grip-after'),/direkt neben/);
});

test('A visible impact in the client cannot be replayed after its light is lost', async()=>{
  for (const id of ['elemente-feuerball','elementarismus-feuerball','elemente-blitzruf']) {
    const {db,segment}=await fieldSpellSubmission(id,12,'b');
    db.data.get('comments/start').battlefield.ambient='dark';
    const before=structuredClone(db.data.get('characters/a'));
    await assert.rejects(commit(db,[segment],'dark-impact-'+id),/Einschlagsort sehen/);
    assert.deepEqual(db.data.get('characters/a'),before);
    assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,40);
  }
});

test('Flutstoß validates the water, direction and push before committing displacement on failed saves only',async()=>{
  for (const save of [2,20]) {
    const {db,segment}=await fieldSpellSubmission('elementarismus-flutstoss',10,'b',save,{direction:12,spellChoice:'3'});
    await assert.rejects(commit(db,[segment],'wave-water'),/3 m³/);
    segment.combatAction.spellFactFor='b';
    const missingHeading=structuredClone(segment);
    delete missingHeading.battlefieldOrder.additionalAims;
    await assert.rejects(commit(db,[missingHeading],'wave-heading'),/Richtung/);
    const forged=structuredClone(segment);
    forged.combatAction.spellChoice='4';
    await assert.rejects(commit(db,[forged],'wave-over-limit'),/Rückstoß/);
    const saved=await commit(db,[segment],'wave-cast');
    const event=db.data.get('comments/'+saved.id);
    assert.equal(event.battlefield.tokens.find(t=>t.id==='b').x,save===20?11:14);
    assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,save===20?32:24);
  }
});

test('Spell and fixture transactions share lock, trap and cost state. A forged aim does not spend anything',async()=>{
  const {db,segment}=await fieldSpellSubmission('verwandlung-einfaches-schloss-oeffnen',10);
  const invalid=structuredClone(segment);
  invalid.battlefieldOrder.aim.x=9;
  const before=structuredClone(db.data.get('characters/a'));
  await assert.rejects(commit(db,[invalid],'lock-wrong-aim'),/Schloss/);
  assert.deepEqual(db.data.get('characters/a'),before);
  const saved=await commit(db,[segment],'lock-correct-aim');
  const result=db.data.get('comments/'+saved.id);
  assert.deepEqual(result.battlefield.fixtures.map(o=>o.on),[true,false]);
  assert.equal((await commit(db,[segment],'lock-correct-aim')).id,saved.id);
});

test('A narrated oil pool is anchored on empty ground, survives server replay and does not harm the caster',async()=>{
  const {db,segment}=await fieldSpellSubmission('elemente-mitternachtsoel',5);
  const saved=await commit(db,[segment],'oil-on-floor');
  const event=db.data.get('comments/'+saved.id);
  assert.ok(event.battlefield.ground.some(o=>o.kind==='oil' && o.x===5 && o.y===6 && o.oilOwner==='a'));
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,40);
});

test('Unoccupied area spells pay once, never target the caster and recheck all occupants on commit',async()=>{
  for (const id of ['elemente-hagelschauer','elemente-feuerball']) {
    const {db,segment}=await fieldSpellSubmission(id,2);
    const mana=resources=>resources.find(r=>r.id==='mana-focus').current;
    const before=mana(browserProfile(db.data.get('characters/a')).resources);
    const replay=structuredClone(segment);
    replay.battlefieldOrder.aim.x=12;
    await assert.rejects(commit(db,[replay],'forged-empty-'+id),/Ziele|Figuren/);
    const receipt=await commit(db,[segment],'empty-'+id);
    const event=db.data.get('comments/'+receipt.id);
    assert.equal(event.commentSegments[0].combatResolution.fieldAreaOnly,true);
    const profile=db.data.get('characters/a').combatProfile;
    assert.equal(profile.hitPoints.current,40);
    assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,40);
    assert.equal(mana(profile.resources),before-createCatalogSpell(id).manaCost);
    if(id==='elemente-feuerball') assert.equal(event.battlefield.ground[0].kind,'fire');
    assert.equal((await commit(db,[segment],'empty-'+id)).id,receipt.id);
    assert.equal(mana(db.data.get('characters/a').combatProfile.resources),mana(profile.resources));
  }
});

test('A visible impact can affect a still hidden target, an empty cone never turns into a self attack',async()=>{
  const {db,segment}=await fieldSpellSubmission('elemente-hagelschauer',12,'b');
  const field=db.data.get('comments/start').battlefield;
  field.fog='personal';
  field.ambient='dark';
  field.lightZones=[{x:12,y:6,level:'bright'}];
  field.tokens.find(t=>t.id==='b').concealed=true;
  const receipt=await commit(db,[segment],'hail-hidden');
  const event=db.data.get('comments/'+receipt.id);
  assert.equal(event.battlefield.tokens.find(t=>t.id==='b').concealed,true);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,32);
  const cone=await fieldSpellSubmission('elemente-brennende-haende',2);
  const empty=await commit(cone.db,[cone.segment],'cone-empty');
  const stored=cone.db.data.get('comments/'+empty.id);
  assert.equal(stored.commentSegments[0].combatResolution.fieldAreaOnly,true);
  assert.equal(cone.db.data.get('characters/a').combatProfile.hitPoints.current,40);
});

test('Successful saving throw still ignites the selected ground on server replay',async()=>{
  const {db,segment}=await fieldSpellSubmission('elemente-feuerball',12,'b',20);
  assert.equal(segment.combatResolution.attack.saveSucceeded,true);
  const saved=await commit(db,[segment],'save-still-burns');
  const event=db.data.get('comments/'+saved.id);
  assert.equal(event.battlefield.ground[0].kind,'fire');
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,37);
});

test('Donnerwoge stops at a private scene trigger and does not publish its coordinates in advance',async()=>{
  const {db,segment}=await fieldSpellSubmission('toene-donnerwoge',8,'b');
  await bind(db,'enter','danger',{x:13,y:6});
  const saved=await commit(db,[segment,{characterId:'b',kind:'speech',text:'Unerreichter Ort.'},
    {characterId:'a',kind:'speech',text:'Hört ihr das?'}],'thunder-into-hazard');
  const event=db.data.get('comments/'+saved.id);
  assert.deepEqual(saved.mechanics.deferredSegmentIndexes,[1]);
  assert.ok(event.commentSegments[0].combatResolution);
  assert.equal(event.commentSegments[1].text,'Hört ihr das?');
  assert.doesNotMatch(JSON.stringify(event),/Unerreichter Ort/);
  assert.equal(event.battlefield.tokens.find(t=>t.id==='b').x,13);
  assert.equal(event.battlefieldMoves[0].stopped,true);
  assert.deepEqual(event.battlefieldMoves[0].path.map(p=>p.x),[12,13]);
  assert.equal(event.battlefieldMoves[0].cost,0);
});

test('GM session code is scoped, expires, rotates and keeps notes outside comments',async()=>{
  const db=fixture(),other={...director,uid:'second'};
  const call=(a,mode,data={},now=100)=>commitSceneElementOperation({auth:a,data:{entryId,action:'fieldSession',mode,...data}},{database:db,now});
  const {code}=await call(director,'create');
  assert.ok(code);
  await call(director,'notes',{notes:'Private Vorbereitung'});
  await assert.rejects(call(auth,'unlock',{code}),/Spielleitung/);
  await assert.rejects(call(other,'unlock',{code:'wrong'}),/Spielleitung/);
  assert.equal((await call(other,'status')).notes,undefined);
  await call(other,'unlock',{code});
  assert.equal((await call(other,'status')).notes,'Private Vorbereitung');
  assert.equal((await call(other,'status',{},30000100)).allowed,false);
  await call(director,'rotate');
  assert.equal((await call(other,'status')).allowed,false);
  assert.ok(!JSON.stringify([...db.data.entries()].filter(([k])=>k.startsWith('comments/'))).includes('Private Vorbereitung'));
});
test('Fixture retries, shared lock attempts and one-shot traps use committed revision',async()=>{
  const e=start();
  e.battlefield.fixtures=[{id:'door',kind:'lock',x:8,y:6,on:false},{id:'test',kind:'trap',x:8,y:6,on:false}];
  const db=fixture(e);
  const call=(id,revision,operationId,roll=17)=>commitSceneElementOperation({auth,data:{entryId,actorId:'a',action:'fixture',id,revision,operationId}},{database:db,now:200,rollDie:()=>roll});
  const first=await call('door','start','attempt-1',2);
  assert.equal(db.data.get('comments/'+first.id).fieldFixture.failed,true);
  assert.equal(db.data.get('comments/'+first.id).fieldFixture.perception,'normal');
  const next=await call('door',first.id,'attempt-2');
  assert.equal(db.data.get('comments/'+next.id).battlefield.fixtures[0].on,true);
  assert.equal((await call('door',first.id,'attempt-2')).id,next.id);
  await assert.rejects(call('test',first.id,'too-late-1'),/geändert/);
  const trap=await call('test',next.id,'attempt-3');
  await assert.rejects(call('test',trap.id,'attempt-4'),/ausgelöst/);
});
test('Bodenschaden verbucht einmal je Beitrag, in der freien Erkundung mit Stopp und auch nach erneutem Lesen',async()=>{
  for(const combat of [true,false]){
    const db=combat?fixture():explorationFixture();
    const map=db.data.get('comments/start').battlefield;
    const x=combat?8:2;
    map.ground.push({x,y:6,kind:'fire',seconds:0},{x:x+2,y:6,kind:'fire',seconds:0});
    map.exposure={fire:{damage:3,when:'enter'}};
    const walk=()=>combat?commit(db,[move()],'lauf-feuer'):explore(db,road);
    const step=await walk(),doc=db.data.get('comments/'+step.id);
    assert.equal(doc.battlefieldMoves[0].to.x,combat?10:2);
    assert.equal(doc.battlefieldMoves[0].exposures.length,1);
    assert.equal((await walk()).id,step.id);
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,37);
    assert.equal(deriveCombatStateFromComments([db.data.get('comments/start'),doc]).get('a').current,37);
  }
});
test('Manuelle Freigabe wartet auf Betreten und erzeugt nur eine Herausforderung für die auslösende Figur',async()=>{
  const db=fixture();
  const pin=await bind(db,'enter','danger',{x:8,y:6});
  const order=(action,expectedRevision)=>commitSceneElementOperation({auth:director,data:{
    entryId,action,id:pin.sceneElementId,expectedRevision}},{database:db,now:180});
  await order('hold',1);
  const step=await commit(db,[move()],'test-episode');
  await evaluateCreatedSceneComment({data:{id:step.id,data:()=>db.data.get('comments/'+step.id)}},{database:db,now:150});
  assert.equal(db.data.get('scene_elements/'+pin.sceneElementId).pending,true);
  assert.equal(db.data.has('comments/reveal-'+pin.sceneElementId),false);
  await order('release',2);
  assert.equal(db.data.get('comments/reveal-'+pin.sceneElementId).herausforderung.reaction.actorId,'a');
  await assert.rejects(order('release',2));
});
test('Schalter und Handfackel werden getrennt von Figuren und nur auf Anweisung auf eine zweite Ebene übernommen',async()=>{
  const db=explorationFixture(),from='burg::session:tor';
  const dest=db.data.get('comments/start');
  dest.battlefield.levelId='target';
  dest.battlefield.objects.push({kind:'wall',x:3,y:6});
  dest.battlefield.fixtures=[{id:'door',kind:'door',x:3,y:6}];
  const origin=structuredClone(dest);
  origin.entryId=from;
  origin.battlefield.levelId='from';
  origin.battlefield.fixtures=[{id:'handle',kind:'lever',x:2,y:6,link:'door',level:'target'}];
  origin.battlefield.lights=[{owner:'held-torch',kind:'torch',seconds:3300,carrier:'a'}];
  db.data.set('comments/else',origin);
  db.data.get('characters/a').inventory.items.push({id:'t',name:'Fackel',quantity:'1',
    itemState:{torch:{scene:from,litAt:0,seconds:3300,hand:'left'}}});
  const send=(payload,who=director)=>commitSceneElementOperation({auth:who,data:{entryId,action:'fixture',revision:'start',from,...payload}},{database:db,now:180});
  await send({entryId:from,revision:'else',actorId:'a',from:'',id:'handle',operationId:'lever-press'},auth);
  await assert.rejects(send({operationId:'import-foreign'},auth),/Spielleitung/);
  const a=await send({operationId:'import-remote'});
  const selected=db.data.get('comments/'+a.id);
  assert.equal(selected.battlefield.fixtures[0].on,true);
  assert.equal(selected.battlefield.lights.length,0);
  await assert.rejects(send({operationId:'import-again',revision:a.id}),/Keine offenen/);
  const carry={carrier:'a',revision:a.id,operationId:'carry-torch'};
  const b=await send(carry);
  assert.equal((await send(carry)).id,b.id);
  const final=db.data.get('comments/'+b.id);
  assert.deepEqual(final.battlefield.tokens.map(t=>t.x),[1]);
  assert.equal(final.battlefield.lights[0].seconds,0);
  assert.equal(db.data.get('comments/'+b.id+'-out').battlefield.lights.length,0);
  assert.equal(db.data.get('characters/a').inventory.items.at(-1).itemState.torch.scene,entryId);
});
test('Bodenwirkung stoppt einen kampfunfähigen Läufer auf dem Gefahrenfeld. GOD bleibt geschützt',async()=>{
  for(const godMode of [true,false]){
    const event=structuredClone(start());
    event.combatEncounter.participants[0].godMode=godMode;
    event.battlefield.ground.push({x:8,y:6,kind:'fire',seconds:0});
    event.battlefield.exposure={fire:{damage:60,when:'enter'}};
    const db=fixture(event);
    const step=await commit(db,[move()],'gefahr-test');
    const doc=db.data.get('comments/'+step.id);
    assert.equal(doc.battlefieldMoves[0].to.x,godMode?10:8);
    assert.equal(getActiveCombatEncounter([event,doc]).participants.get('a').status,godMode?'active':'defeated');
    assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,godMode?40:0);
  }
});
test('Stabilisieren im Kampf erreicht die besiegte Nachbarfigur und bucht keine Heilung',async()=>{
  const event=structuredClone(start());
  event.combatEncounter.participants[1].status='defeated';
  event.battlefield.tokens.find(t=>t.id==='b').x=8;
  const db=fixture(event);
  db.data.get('characters/b').combatProfile.hitPoints.current=0;
  const s=attack();
  s.combatAction.profileActionId=s.combatResolution.profileActionId='combat:stabilize';
  const step=await commit(db,[s],'stabilisieren');
  const doc=db.data.get('comments/'+step.id);
  const target=deriveCombatStateFromComments([event,doc]).get('b');
  assert.equal(target.current,0);
  assert.ok(target.temporaryConditions.some(c=>c.sourceConditionId==='base-stable'));
  await assert.rejects(commit(db,[s],'stabilisieren-nochmal'),/stabilisierte/);
});
