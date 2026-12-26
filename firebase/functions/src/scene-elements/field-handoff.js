import {HttpsError} from 'firebase-functions/v2/https';
import {withProtectedRecordRevisions} from '../mechanics/protected-record-revisions.js';
import {heldTorch,torchClock,withTorchState} from '../generated/combat/combat-torch-inventory.js';
import {tokenFor} from '../generated/battlefield/field-geometry.js';
import {fieldFromHistory} from '../generated/battlefield/field-state.js';
import {moveTorchLight} from '../generated/battlefield/field-light-actions.js';
import {getActiveCombatEncounter} from '../generated/combat/combat-encounter-model.js';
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
  const ref=db.collection('characters').doc(id);
  const record=(await tx.get(ref)).data();
  const torch=heldTorch(record?.inventory,torchClock(source.history,source.entryId,[])(0));
  if(!torch?.lit)fail('Diese Figur trägt in der Quellsitzung keine brennende Fackel mehr.');
  const clock=torchClock(destination.history,destination.entryId,[])(0);
  const inventory={...record.inventory,items:record.inventory.items.map(item=>item.id===torch.id?
    withTorchState(item,torch.hand,torch.seconds,clock):item)};
  moveTorchLight(origin,id,{seconds:0});
  moveTorchLight(target,id,{carrier:id,seconds:torch.seconds});
  rememberSight(target,id);
  tx.update(ref,withProtectedRecordRevisions(record,{inventory,'combatProfile.lastMechanicalCommentId':receipt,
    updatedAt:new Date(now).toISOString()},['inventory','combatProfile'],now));
  return {origin,seconds:torch.seconds};
}
