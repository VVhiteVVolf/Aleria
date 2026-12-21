import { commitHerausforderungOperation } from '../src/mechanics/commit-herausforderung.js';
import { commitSceneElementOperation, evaluateCreatedSceneComment } from '../src/scene-elements/commit-scene-element.js';
import { evaluateSceneElements } from '../src/scene-elements/scene-element-evaluation.js';
import { test } from 'node:test';
import { deriveCombatStateFromComments } from '../src/generated/combat/combat-state-model.js';
import { getActiveCombatEncounter } from '../src/generated/combat/combat-encounter-model.js';
import { SeededCombatDice } from '../../../AleriaAlmanach/tests/support/combat-seeded-dice.mjs';
import { CombatResolutionService as BrowserCombatService } from '../../../AleriaAlmanach/modules/combat/combat-resolution-service.js';
import { resolveCombatProfile as browserProfile } from '../../../AleriaAlmanach/modules/combat/combat-profile-resolver.js';
import { checkAreaSelection as checkBrowserArea } from '../../../AleriaAlmanach/modules/battlefield/field-targets.js';
import { fieldRoll as browserFieldRoll } from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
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

test('foreign control, blocked paths, spoofed speaker and forged movement costs are rejected', async () => {
  const db = fixture(start(), { ...sword('a'), ownerUid:'other' });
  await assert.rejects(commit(db, [move()]), /anderen Person/);
  await assert.rejects(commit(fixture(), [{ ...move(), characterId:'b' }]), /geändert|Abschnitts/);
  const event = start();
  event.battlefield.objects.push({ kind:'wall', x:9, y:6 });
  await assert.rejects(commit(fixture(event), [move()]), /versperrt/);
  await assert.rejects(commit(fixture(), [move('start', [10])]), /versperrt/);
  await assert.rejects(commit(fixture(), [move('start',[8,7,8,7,8]),move('start',[7,8,7,8,7])]), /nur 9 m/);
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
const rollHit=sides=>sides===20?16:4;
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
test('A lethal exit hit stops before leaving, cancels the later attack, and retains the description',async()=>{
  const db=retreatFixture(1);
  await commit(db,[move('start',[9,8]),attack()],'retreat-death',rollHit);
  const event=timeline(db).at(-1);
  const [route]=event.battlefieldMoves;
  assert.equal(route.stopped,true);
  assert.equal(route.cost,0);
  assert.deepEqual(route.path,[]);
  assert.equal(event.battlefield.tokens[0].x,10);
  assert.equal(event.commentSegments[1].text,'Hieb');
  assert.equal(event.commentSegments[1].combatResolution,undefined);
  assert.equal(db.data.get('characters/a').combatProfile.hitPoints.current,0);
  assert.equal(getActiveCombatEncounter(timeline(db)).participants.get('a').status,'defeated');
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

test('Disengagement leaves the trap active. A lethal reaction prevents an unreached trap from triggering',async()=>{
  for (const safe of [true,false]) {
    const db=retreatFixture(1);
    const pin=await bind(db,'enter','danger',{x:9,y:6});
    const path=move('start',[9,8]);
    path.battlefieldOrder.disengage=safe;
    const saved=await commit(db,[path],'retreat-trap',rollHit);
    await evaluateCreatedSceneComment({data:{id:saved.id,data:()=>db.data.get('comments/'+saved.id)}},{database:db,now:180});
    assert.equal(db.data.has('comments/reveal-'+pin.sceneElementId),safe);
    const event=db.data.get('comments/'+saved.id);
    assert.deepEqual(event.battlefieldMoves[0].path.map(p=>p.x),safe?[9,8]:[]);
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
