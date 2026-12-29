import {carryLight} from './field-handoff.js';
import {getVoluntaryCombatActionBlock} from '../generated/combat/combat-action-permission.js';
import {createHash,randomInt} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import {HttpsError} from 'firebase-functions/v2/https';
import {fieldFromHistory,staleField} from '../generated/battlefield/field-state.js';
import {operateFixture,applyLink,fixtureLabel} from '../generated/battlefield/field-fixtures.js';
import {rememberSight} from '../generated/battlefield/field-fog.js';
import {perception} from '../generated/battlefield/field-vision.js';
import {revealInLight} from '../generated/battlefield/field-concealment.js';
import {getActiveCombatEncounter} from '../generated/combat/combat-encounter-model.js';
import {heldTorch} from '../generated/combat/combat-torch-inventory.js';
import {collectSceneElementParticipants} from '../generated/scene-elements/scene-element-conditions.js';
import {nextMechanicalCommentOrderKey} from '../mechanics/mechanical-comment-order.js';
import {sortSceneHistory,isTrustedSceneContributionComment} from '../mechanics/trusted-scene-history.js';
import {readParticipantProfiles} from './scene-element-evaluation.js';
import {requireReadyToWalk} from './scene-element-traversal.js';
import {sessionAccess} from './field-session.js';

const hash=text=>createHash('sha256').update(text).digest('hex');
const fail=message=>{throw new HttpsError('failed-precondition',message)};
async function load(db,tx,id){
  const scene=await tx.get(db.collection('comments').where('entryId','==',id));
  return sortSceneHistory(scene.docs.map(doc=>({id:doc.id,...doc.data()}))).filter(isTrustedSceneContributionComment);
}
async function inspectActor(db,tx,history,actorId,entryId,auth,now){
  const fight=getActiveCombatEncounter(history);
  if(fight&&fight.participants.get(actorId)?.status!=='active')fail('Die Figur ist nicht im Kampf aktiv.');
  requireReadyToWalk(history,actorId,fight);
  const descriptor=collectSceneElementParticipants(history).find(a=>a.actorId===actorId)||{actorId,recordId:actorId,kind:'character'};
  const [actor]=await readParticipantProfiles(db,tx,history,[descriptor]);
  if(!actor||actor.profile.currentHitPoints===0&&!actor.profile.combat?.canActAtZeroHitPoints)fail('Diese Figur ist nicht handlungsfähig.');
  const block=getVoluntaryCombatActionBlock(actor.profile);
  if(block)fail(block.message);
  if(actor.record.ownerUid&&actor.record.ownerUid!==auth.uid&&!await sessionAccess(db,tx,entryId,auth,now))
    throw new HttpsError('permission-denied','Diese Figur gehört einer anderen Person.');
  return actor;
}
// Import only validated, outstanding signals, never actors or module state. The director
// explicitly selects the source session and must have access to both endpoints.
async function connected(db,tx,from,auth,now){
  if(typeof from!=='string'||!from.includes('::session:')||from.length>240||from.includes('/'))fail('Quellsitzung fehlt.');
  if(!await sessionAccess(db,tx,from,auth,now))fail('Quellsitzung zuerst freigeben.');
  return {entryId:from,history:await load(db,tx,from)};
}
function receive(history,map,source){
  const from=source.entryId;
  const used=new Set(history.flatMap(c=>c.fieldFixture?.signals||[]));
  const signals=[];
  for(const c of source.history){
    if(!c.serverValidatedMechanics||c.importedHistoricalMechanics)continue;
    const batch=[c.fieldFixture,...(c.battlefieldMoves||[]).map(m=>m.fixture)];
    for(const [i,row] of batch.entries()){
      const r=row?.remote,key=hash(from+'|'+c.id+'|'+i);
      if(!r||r.level!==map.levelId||used.has(key))continue;
      if(applyLink(map,r.id,r.on).pending)fail('Dieses Ziel benötigt die manuelle Freigabe am Objekt.');
      signals.push(key);
    }
  }
  if(!signals.length)fail('Keine offenen Signale für diese Ebene.');
  return {signals};
}

export async function recordFixture(db,entryId,auth,input,now,die=()=>randomInt(1,21)){
  const {revision,id,operationId,actorId='',from='',carrier=''}=input;
  if(!entryId.includes('::session:')||typeof revision!=='string'||typeof operationId!=='string'||!/^[\w-]{8,80}$/.test(operationId)
    ||typeof actorId!=='string'||actorId.length>180||actorId.includes('/'))fail('Ungültiger Objektauftrag.');
  const ref=db.collection('comments').doc('fixture-'+hash(auth.uid+'\0'+operationId));
  const fingerprint=hash(JSON.stringify([entryId,revision,id,actorId,from,carrier]));
  let rollOnce;
  return db.runTransaction(async tx=>{
    const prior=await tx.get(ref);
    if(prior.exists){
      if(prior.data().fieldFixture?.fingerprint!==fingerprint)fail('Dieser Auftrag ist bereits verbraucht.');
      return {id:ref.id,text:prior.data().text};
    }
    const history=await load(db,tx,entryId),map=fieldFromHistory(history,getActiveCombatEncounter(history));
    if(!map?.enabled||map.revision!==revision)fail(staleField);
    const gm=!actorId&&await sessionAccess(db,tx,entryId,auth,now);
    if(!actorId&&!gm)throw new HttpsError('permission-denied','Nur für die Spielleitung.');
    let result,text;
    if(gm&&from&&carrier){
      const source=await connected(db,tx,from,auth,now);
      const {origin}=await carryLight(db,tx,source,{entryId,history,map},carrier,now,ref.id);
      result={carrier};
      text='Brennende Handfackel übernommen.';
      tx.create(db.collection('comments').doc(ref.id+'-out'),{
        entryId:from,battlefield:origin,text:'Die Handfackel wurde auf eine andere Ebene mitgenommen.',
        characterId:'',charName:'Schauplatz',narrator:true,commentMode:'battlefield',commentKind:'battlefield',commentSegments:null,
        serverValidatedMechanics:true,mechanicalAudit:true,createdBy:auth.uid,
        orderKey:nextMechanicalCommentOrderKey(source.history,null,now),createdAtClient:now,activityAtClient:now,
        activityAt:FieldValue.serverTimestamp(),ts:FieldValue.serverTimestamp(),schemaVersion:3});
    }else if(gm&&from){
      result=receive(history,map,await connected(db,tx,from,auth,now));
      text=result.signals.length+' Schaltungen aus der verbundenen Ebene übernommen.';
    }else{
      const fixture=map.fixtures?.find(f=>f.id===id);
      if(!fixture)fail(staleField);
      const actor=gm?null:await inspectActor(db,tx,history,actorId,entryId,auth,now);
      const fire=heldTorch(actor?.profile.inventory,entryId)?.lit===true;
      const label=fixtureLabel(fixture);
      const roll=!gm&&fixture.kind==='lock'&&!fixture.on?(rollOnce??=die(20)):null;
      try{result=operateFixture(map,id,{actorId,gm,fire,roll})}catch(e){fail(e.message)}
      text=(actor?.name||'Spielleitung')+' · '+label+(roll==null?'':' · W20 '+roll+(result.failed?' · misslungen':' · gelungen'));
      if(result.transition)text+=' · Weiterreise über das Modul durch die Spielleitung.';
      if(result.remote||result.pending)text+=' · Schaltung für die Spielleitung vorgemerkt.';
      if(actor){
        rememberSight(map,actorId,actor.profile);
        result.perception=perception(actor.profile);
      }
    }
    revealInLight(map);
    tx.create(ref,{entryId,battlefield:map,fieldFixture:{...result,fingerprint,actorId,id:id||''},text,
      charName:'Schauplatz',narrator:true,characterId:'',commentMode:'battlefield',commentKind:'battlefield',commentSegments:null,
      serverValidatedMechanics:true,mechanicalAudit:true,createdBy:auth.uid,
      orderKey:nextMechanicalCommentOrderKey(history,null,now),createdAtClient:now,activityAtClient:now,
      activityAt:FieldValue.serverTimestamp(),ts:FieldValue.serverTimestamp(),schemaVersion:3});
    return {id:ref.id,text};
  });
}
