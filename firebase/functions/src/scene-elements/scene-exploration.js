import {syncRiders} from '../generated/battlefield/field-metric.js';
import {tracePath} from '../generated/battlefield/field-walk.js';
import {exposures} from '../generated/battlefield/field-hazards.js';
import {hazardReceipt} from '../mechanics/battlefield-exposure.js';
import {withProtectedRecordRevisions} from '../mechanics/protected-record-revisions.js';
import { createHash } from 'node:crypto';
import { HttpsError } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import {firstFixture,arrival} from '../generated/battlefield/field-fixtures.js';
import {rememberSight,concealedStop,observers,preparePartySight} from '../generated/battlefield/field-fog.js';
import {perception} from '../generated/battlefield/field-vision.js';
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
import { enterAtGroupGate } from './scene-field-entry.js';
import { preparedField } from '../generated/battlefield/field-scene-templates.js';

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

async function readExplorer(database, transaction, history, map, actorId, entering) {
  const participants = new Map(collectSceneElementParticipants(history).map(p => [p.actorId, p]));
  const describe = id => participants.get(id) || {actorId:id, recordId:id, kind:'character'};
  const descriptor = describe(actorId);
  if (entering && (descriptor.kind !== 'character' || descriptor.recordId !== actorId)) {
    reject('Für den Eintritt benötigst du eine eigene Charakterakte.');
  }
  const needed = new Set([actorId]);
  if (!entering && map.fog==='party') {
    for (const token of observers(map,actorId)) if (!token.id.includes('/')) needed.add(token.id);
  }
  if (map.movement === 'free' && !entering) {
    for (const token of map.tokens) if (!token.extra) needed.add(token.id);
  }
  const records = await readParticipantProfiles(database, transaction, history, [...needed].map(describe));
  const profiles = new Map(records.map(row => [row.actorId, row]));
  preparePartySight(map,id=>profiles.get(id)?.profile);
  if (!entering) syncRiders(map, id => profiles.get(id)?.profile);
  const actor = profiles.get(actorId);
  if (!actor) reject('Der Figur fehlt eine gültige Akte.');
  return { actor, descriptor };
}

function walk(map, actor, path, fields) {
  const { actorId, profile } = actor;
  const token = tokenFor(map, actorId);
  if (map.movement !== 'free' && path.length > map.cols * map.rows || !path.every(p => inBounds(map, p))) {
    reject('Der Weg verlässt die Karte.');
  }
  let trail;
  try { trail = tracePath(map, token, path); } catch (error) { reject(error.message); }
  const until = Math.min(firstFixture(map, trail), crossingLength(fields, token, trail, actorId), concealedStop(map, actorId, trail, profile));
  const [exposure] = exposures(map, {id:actorId, from:token, path:trail.slice(0, until)}, profile);
  const length = exposure ? exposure.step + 1 : until;
  let move;
  try { move = explorePath(map, actorId, trail.slice(0, length), profile, true); } catch (error) { reject(error.message); }
  arrival(map, move);
  rememberSight(map, actorId, profile, move.path);
  return { move: {...move, index:0, ...(length < Infinity ? {stopped:true} : {})}, exposure };
}

export async function recordExploration(database, entryId, actorId, input, auth, now) {
  const {revision, path, operationId} = input;
  const entering = input.action === 'enter-field';
  if (!entryId.includes('::session:') || typeof operationId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(operationId) ||
      typeof revision !== 'string' || revision.length > 240 || actorId.length > 180 ||
      (entering ? path !== undefined : !Array.isArray(path) || !path.length || path.length > 48*36))
    throw new HttpsError('invalid-argument','Ungültiger Erkundungsweg.');
  const ref = database.collection('comments').doc('explore-'+digest(auth.uid+'\0'+operationId));
  const fingerprint = digest(JSON.stringify({entryId,actorId,revision,...(entering ? {action:'enter-field'} : {path})}));
  return database.runTransaction(async transaction => {
    const prior = await transaction.get(ref);
    if (prior.exists) {
      if (prior.data().fieldExploration?.fingerprint !== fingerprint) reject('Dieser Wegauftrag wurde schon verwendet.');
      return ref.id;
    }
    const scene=await transaction.get(database.collection('comments').where('entryId','==',entryId));
    const history=sortSceneHistory(scene.docs.map(doc=>({id:doc.id,...doc.data()}))).filter(isTrustedSceneContributionComment);
    if (getActiveCombatEncounter(history)) reject('Der Kampf läuft. Plane die Bewegung im Beitrag.');
    const map=entering ? preparedField(entryId,history,null) : fieldFromHistory(history);
    if (entering && !map) reject('Für diese Szene ist keine Karte eingerichtet.');
    if (!map?.enabled || map.revision !== revision || !entering && !tokenFor(map, actorId)) reject(staleField);
    if (entering && tokenFor(map, actorId)) reject('Diese Figur steht bereits auf der Karte.');
    requireReadyToWalk(history,actorId);
    const {actor, descriptor} = await readExplorer(database, transaction, history, map, actorId, entering);
    const {ownerUid} = actor.record;
    if ((entering || ownerUid) && ownerUid !== auth.uid && !await sessionAccess(database,transaction,entryId,auth,now))
      throw new HttpsError('permission-denied',ownerUid ? 'Diese Figur wird von einer anderen Person geführt.' : 'Diese Figur ist keinem Spielerkonto zugeordnet. Bitte die Spielleitung um eine Aufstellung.');
    if (!availableMovement(actor.profile)) reject('Die Figur kann sich gerade nicht bewegen.');
    const fields = await readEntryFields(database,transaction,entryId,null);
    const battlefield = entering ? enterAtGroupGate(map, fields, actor) : map;
    const {move, exposure} = entering ? {} : walk(map, actor, path, fields);
    const impact = exposure ? recordExposure(transaction,actor,move,exposure,ref.id,now) : {};
    transaction.create(ref,{entryId,...impact,battlefield,...(move ? {battlefieldMoves:[move]} : {}),
      fieldExploration:{validatedBy:'commitSceneElement',fingerprint,participant:descriptor,perception:perception(actor.profile),...(entering ? {action:'enter-field'} : {})},
      charName:actor.name, characterId:'', narrator:true, text:actor.name+(entering ? ' betritt die Karte.' : ' erkundet die Umgebung.'),
      commentMode:'battlefield',commentKind:'battlefield',commentSegments:null,
      serverValidatedMechanics:true,mechanicalAudit:true,createdBy:auth.uid,
      orderKey:nextMechanicalCommentOrderKey(history,null,now),createdAtClient:now,activityAtClient:now,
      activityAt:FieldValue.serverTimestamp(),ts:FieldValue.serverTimestamp(),schemaVersion:3});
    return ref.id;
  });
}
