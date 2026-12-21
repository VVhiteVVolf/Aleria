import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
import { commitCombatEncounterOperation } from '../src/mechanics/commit-combat-encounter.js';
import { commitCombatCommentOperation } from '../src/mechanics/commit-combat-comment.js';
import { undoMechanicalCommentOperation } from '../src/mechanics/commit-undo-mechanical-comment.js';
import { getActiveCombatEncounter } from '../src/generated/combat/combat-encounter-model.js';
import { deriveCombatStateFromComments } from '../src/generated/combat/combat-state-model.js';
import { resolveCombatProfile } from '../src/generated/combat/combat-profile-resolver.js';

const gm={uid:'gm',token:{aleriaRole:'moderator'}}, player={uid:'one',token:{aleriaRole:'player'}};
const entryId='demo::session:yard', encounterId='battle';
const person=(id,mode=false)=>({actorId:id,name:id,partyId:id,persistence:{kind:'character',recordId:id},godMode:mode});
const fixture=()=>database({
  'characters/a':{id:'a',name:'Sir Duncan',ownerUid:'one'},
  'characters/b':{id:'b',name:'Gildas',ownerUid:'one',combatProfile:{hitPoints:{current:60,maximumOverride:60},armorClass:{override:32}}},
  'characters/c':{id:'c',name:'Gawain',ownerUid:'one',combatProfile:{hitPoints:{current:0,maximumOverride:45}}}
});
const history=db=>[...db.data].filter(([key])=>key.startsWith('comments/'))
  .map(([key,v])=>({...v,id:key.slice(9)})).sort((a,b)=>a.orderKey-b.orderKey);
const encounter=db=>getActiveCombatEncounter(history(db));
const actorState=(db,id)=>deriveCombatStateFromComments(history(db)).get(id);
const manage=(db,operation,participants,auth=gm)=>commitCombatEncounterOperation({auth,data:{entryId,text:'Übung',
  metadata:{combatEncounter:{operation,encounterId,participants,combatType:'training',outcome:'draw',expectedRevision:encounter(db)?.revision||''}}
}},{database:db,now:100+history(db).length});

function hit(db,from,to,natural=1,force=false) {
  const actorPersistence=encounter(db).participants.get(from).persistence;
  const kind=actorPersistence.kind;
  const actor={...db.data.get(kind+'s/'+from),entityType:kind};
  const actionId=resolveCombatProfile(actor,{segmentKind:'combataction'}).profileActionId;
  const segment={actorId:from,characterId:from,kind:'combataction',commentKind:'combataction',text:'Hieb',
    combatAction:{actorId:from,profileActionId:actionId,encounterId,godMode:force},
    combatResolution:{actorId:from,targetId:to,profileActionId:actionId,actorPersistence,
      targetPersistence:person(to).persistence,resolutionId:'draft',attack:{naturalRoll:natural,diceResults:[natural],godModeHit:force},
      damage:{diceResults:[2],total:999}}};
  return commitCombatCommentOperation({auth:player,data:{entryId,text:'Hieb',metadata:{characterId:from,commentSegments:[segment]}}},
    {database:db,nowClient:200+history(db).length});
}

test('Only a director can assign GOD at start or entry. An unfinished sheet defeats on a natural one. Undo restores the target.',async()=>{
  const db=fixture();
  const people=[person('a',true),person('b')];
  await assert.rejects(manage(db,'start',people,player),/Spielleitung/);
  assert.equal(history(db).length,0);
  await manage(db,'start',people);
  assert.equal(encounter(db).participants.get('a').godMode,true);
  assert.equal(actorState(db,'a').godModeEncounterId,encounterId);
  await assert.rejects(manage(db,'add',[person('c',true)],player),/Spielleitung/);
  const saved=await hit(db,'a','b');
  const roll=saved.mechanics.commentSegments[0].combatResolution;
  assert.equal(roll.attack.hit,true);
  assert.equal(roll.attack.criticalFailure,false);
  assert.equal(roll.attack.godModeHit,true);
  assert.equal(roll.defeat.godMode,true);
  assert.equal(roll.defeat.dead,false);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,0);
  assert.equal(encounter(db).participants.get('b').status,'defeated');
  assert.equal(db.data.get('characters/a').combatProfile?.godMode,undefined);
  await undoMechanicalCommentOperation({auth:gm,data:{entryId,commentId:saved.id}},{database:db});
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,60);
  assert.equal(encounter(db).participants.get('b').status,'active');
});

test('A protected target takes no damage from an ordinary critical hit on the server',async()=>{
  const db=fixture();
  await manage(db,'start',[person('a'),person('b',true)]);
  const saved=await hit(db,'a','b',20,true);
  const roll=saved.mechanics.commentSegments[0].combatResolution;
  assert.equal(roll.attack.godModeProtected,true);
  assert.equal(roll.attack.godModeHit,undefined);
  assert.equal(roll.damage.total,0);
  assert.equal(db.data.get('characters/b').combatProfile.hitPoints.current,60);
  assert.equal(encounter(db).participants.get('b').status,'active');
});

test('An admin can grant GOD to an ordinary creature without a sheet on entry',async()=>{
  const db=fixture();
  const admin={uid:'gm',token:{aleriaRole:'admin'}};
  db.data.set('creatures/wolf',{id:'wolf',name:'Wolf',ownerUid:'one'});
  await manage(db,'start',[person('a'),person('b')],admin);
  await manage(db,'add',[{...person('wolf',true),persistence:{kind:'creature',recordId:'wolf'}}],admin);
  const event=await hit(db,'wolf','b',1);
  const result=event.mechanics.commentSegments[0].combatResolution;
  assert.equal(result.defeat?.godMode,true);
  assert.equal(result.targetSnapshot.hitPointsAfter,0);
  assert.equal(db.data.get('creatures/wolf').combatProfile?.godMode,undefined);
});

test('A later GOD entrant stays active even at zero. Leaving, rejoining normally and ending clear the switch',async()=>{
  const db=fixture();
  await manage(db,'start',[person('a'),person('b')]);
  const forged=await hit(db,'a','b',1,true);
  assert.equal(forged.mechanics.commentSegments[0].combatResolution.attack.hit,false);
  await manage(db,'add',[person('c',true)]);
  assert.equal(encounter(db).participants.get('c').status,'active');
  assert.equal(actorState(db,'c').godModeEncounterId,encounterId);
  await assert.rejects(manage(db,'add',[person('c')],player),/bereits/);
  const saved=await hit(db,'c','b');
  assert.equal(saved.mechanics.commentSegments[0].combatResolution.targetSnapshot.hitPointsAfter,0);
  await manage(db,'remove',[{...person('c'),status:'left'}]);
  assert.equal(actorState(db,'c').godModeEncounterId,undefined);
  await manage(db,'add',[person('c')]);
  assert.ok(!encounter(db).participants.get('c').godMode);
  assert.equal(encounter(db).participants.get('c').status,'defeated');
  await manage(db,'remove',[{...person('a'),status:'left'}]);
  await manage(db,'add',[person('a',true)]);
  await manage(db,'end',[person('a'),person('b'),person('c')]);
  assert.ok(!encounter(db));
  assert.equal(actorState(db,'a').godModeEncounterId,undefined);
});
