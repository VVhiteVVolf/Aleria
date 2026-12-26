import {tracePath} from '../generated/battlefield/field-walk.js';
import {exposures} from '../generated/battlefield/field-hazards.js';
import {hazardReceipt} from '../mechanics/battlefield-exposure.js';
import {withProtectedRecordRevisions} from '../mechanics/protected-record-revisions.js';
import { createHash } from 'node:crypto';
import { HttpsError } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import {firstFixture,arrival} from '../generated/battlefield/field-fixtures.js';
import {rememberSight,concealedStop} from '../generated/battlefield/field-fog.js';
import {sessionAccess} from './field-session.js';
import { fieldFromHistory, staleField } from '../generated/battlefield/field-state.js';
import { inBounds, tokenFor } from '../generated/battlefield/field-geometry.js';
import { explorePath, availableMovement } from '../generated/battlefield/field-turn.js';
import { getActiveCombatEncounter } from '../generated/combat/combat-encounter-model.js';
import { collectSceneElementParticipants } from '../generated/scene-elements/scene-element-conditions.js';
import { sortSceneHistory, isTrustedSceneContributionComment } from '../mechanics/trusted-scene-history.js';
import { nextMechanicalCommentOrderKey } from '../mechanics/mechanical-comment-order.js';
import { readParticipantProfiles } from './scene-element-evaluation.js';
import { crossingLength, readEntryFields, requireReadyToWalk } from './scene-element-traversal.js';

const digest = value => createHash('sha256').update(value).digest('hex');
const reject = message => { throw new HttpsError('failed-precondition',message); };

function recordExposure(transaction,actor,move,exposure,id,now){
  if (!exposure) return {};
  const receipt=hazardReceipt(actor.profile,exposure,actor.persistence);
  move.exposures=[receipt];
  if (!actor.persistence.persistent) return {};
  const {record,kind,recordId}=actor;
  const {hitPointsAfter,temporaryHitPointsAfter}=receipt.targetSnapshot;
  transaction.update(actor.ref,withProtectedRecordRevisions(record,{
    'combatProfile.hitPoints.current':hitPointsAfter,
    'combatProfile.hitPoints.temporary':temporaryHitPointsAfter,
    'combatProfile.lastMechanicalCommentId':id,updatedAt:new Date(now).toISOString()
  },['combatProfile'],now));
  return {mechanicalUndo:{[kind+':'+recordId]:{kind,recordId,before:{hitPoints:record.combatProfile?.hitPoints||null},
    previousMechanicalCommentId:record.combatProfile?.lastMechanicalCommentId||null}}};
}

export async function recordExploration(database, entryId, actorId, input, auth, now) {
  const {revision, path, operationId} = input;
  if (!entryId.includes('::session:') || typeof operationId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(operationId) ||
      typeof revision !== 'string' || !Array.isArray(path) || !path.length || path.length > 48*36)
    throw new HttpsError('invalid-argument','Ungültiger Erkundungsweg.');
  const ref = database.collection('comments').doc('explore-'+digest(auth.uid+'\0'+operationId));
  const fingerprint = digest(JSON.stringify({entryId,actorId,revision,path}));
  return database.runTransaction(async transaction => {
    const prior = await transaction.get(ref);
    if (prior.exists) {
      if (prior.data().fieldExploration?.fingerprint !== fingerprint) reject('Dieser Wegauftrag wurde schon verwendet.');
      return ref.id;
    }
    const scene=await transaction.get(database.collection('comments').where('entryId','==',entryId));
    const history=sortSceneHistory(scene.docs.map(doc=>({id:doc.id,...doc.data()}))).filter(isTrustedSceneContributionComment);
    if (getActiveCombatEncounter(history)) reject('Der Kampf läuft. Plane die Bewegung im Beitrag.');
    const map=fieldFromHistory(history);
    const token=tokenFor(map,actorId);
    if (!map?.enabled || map.revision!==revision || !token) reject(staleField);
    if (map.movement!=='free'&&path.length>map.cols*map.rows || !path.every(p=>inBounds(map,p))) reject('Der Weg verlässt die Karte.');
    requireReadyToWalk(history,actorId);
    const descriptor=collectSceneElementParticipants(history).find(a=>a.actorId===actorId) ||
      {actorId,recordId:actorId,kind:'character'};
    const [actor]=await readParticipantProfiles(database,transaction,history,[descriptor]);
    if (!actor) reject('Der Figur fehlt eine gültige Akte.');
    if (actor.record.ownerUid && actor.record.ownerUid!==auth.uid && !await sessionAccess(database,transaction,entryId,auth,now))
      throw new HttpsError('permission-denied','Diese Figur wird von einer anderen Person geführt.');
    if (!availableMovement(actor.profile)) reject('Die Figur kann sich gerade nicht bewegen.');
    const fields = await readEntryFields(database,transaction,entryId,null);
    let trail;
    try { trail=tracePath(map,token,path); } catch(error){reject(error.message)}
    const until = Math.min(firstFixture(map,trail),crossingLength(fields,token,trail,actorId),concealedStop(map,actorId,trail,actor.profile));
    const [exposure]=exposures(map,{id:actorId,from:token,path:trail.slice(0,until)},actor.profile);
    const length=exposure?exposure.step+1:until;
    let move;
    try { move=explorePath(map,actorId,trail.slice(0,length),actor.profile,true); }
    catch (error) { reject(error.message); }
    arrival(map,move);
    rememberSight(map,actorId,actor.profile,move.path);
    const impact=recordExposure(transaction,actor,move,exposure,ref.id,now);
    transaction.create(ref,{entryId,...impact,battlefield:map, battlefieldMoves:[{...move,index:0,...(length<Infinity ? {stopped:true} : {})}],
      fieldExploration:{validatedBy:'commitSceneElement',fingerprint,participant:descriptor},
      charName:actor.name, characterId:'', narrator:true, text:actor.name+' erkundet die Umgebung.',
      commentMode:'battlefield',commentKind:'battlefield',commentSegments:null,
      serverValidatedMechanics:true,mechanicalAudit:true,createdBy:auth.uid,
      orderKey:nextMechanicalCommentOrderKey(history,null,now),createdAtClient:now,activityAtClient:now,
      activityAt:FieldValue.serverTimestamp(),ts:FieldValue.serverTimestamp(),schemaVersion:3});
    return ref.id;
  });
}
