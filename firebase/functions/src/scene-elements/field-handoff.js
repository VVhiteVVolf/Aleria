import {HttpsError} from 'firebase-functions/v2/https';
import {withProtectedRecordRevisions} from '../mechanics/protected-record-revisions.js';
import {heldTorch,withTorchState} from '../generated/combat/combat-torch-inventory.js';
import {tokenFor} from '../generated/battlefield/field-geometry.js';
import {fieldFromHistory} from '../generated/battlefield/field-state.js';
import {moveTorchLight} from '../generated/battlefield/field-light-actions.js';
import {getActiveCombatEncounter} from '../generated/combat/combat-encounter-model.js';
import {readParticipantProfiles} from './scene-element-evaluation.js';
import {rememberSight} from '../generated/battlefield/field-fog.js';

const fail=text=>{throw new HttpsError('failed-precondition',text)};

// The module has already placed this one explorer in the destination.
// No roster, scene history or enemies cross the module boundary.
export async function carryLight(db,tx,source,destination,id,now,receipt){
  const origin=fieldFromHistory(source.history);
  const target=destination.map;
  if(!id||typeof id!=='string'||id.length>180||id.includes('/')||source.entryId===destination.entryId||
      !origin?.enabled||!tokenFor(origin,id)||!tokenFor(target,id))fail('Stelle die Figur zuerst auf beiden Karten auf.');
  if(getActiveCombatEncounter(source.history)||getActiveCombatEncounter(destination.history))
    fail('Ein Lichtwechsel zwischen Ebenen ist nur bei freier Erkundung möglich.');
  const [carrier]=await readParticipantProfiles(db,tx,destination.history,[{actorId:id,recordId:id,kind:'character'}]);
  const record=carrier?.record;
  const torch=heldTorch(record?.inventory,source.entryId);
  if(!torch?.lit)fail('Diese Figur trägt in der Quellsitzung keine brennende Fackel mehr.');
  const inventory={...record.inventory,items:record.inventory.items.map(item=>item.id===torch.id?
    withTorchState(item,torch.hand,destination.entryId):item)};
  moveTorchLight(origin,id,{});
  moveTorchLight(target,id,{carrier:id});
  rememberSight(target,id,carrier.profile);
  tx.update(carrier.ref,withProtectedRecordRevisions(record,{inventory,'combatProfile.lastMechanicalCommentId':receipt,
    updatedAt:new Date(now).toISOString()},['inventory','combatProfile'],now));
  return {origin};
}
