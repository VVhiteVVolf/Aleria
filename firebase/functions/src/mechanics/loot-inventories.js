import { HttpsError } from 'firebase-functions/v2/https';
import { canManageCharacter } from '../generated/item-register/item-register-model.js';
import { materializeInventoryItem, resolveItemDefinition } from '../generated/item-definitions/item-definition-resolver.js';
import { transferScenePickup } from '../generated/scene-items/scene-item-interaction.js';
import { prepareItemGrant } from '../items/item-grant-service.js';
import { withItemInventoryRevisions } from '../items/item-inventory-update.js';
import { readItemDefinitionIndex, prepareUniqueItemClaims } from '../items/item-definition-repository.js';
import { lootHash } from './loot-sources.js';
import { resolveRegisterItemTemplate } from './item-register-template.js';

async function readRecord(db, tx, collection, id, auth) {
  const ref = db.collection(collection).doc(id);
  const snapshot = await tx.get(ref);
  const original = {...snapshot.data(),id};
  if (!snapshot.exists || original.archived || original.mergeIdentity?.status === 'merged') {
    throw new HttpsError('not-found','Ein beteiligter Charakter ist nicht mehr verfügbar.');
  }
  const access = { authenticated:true, uid:auth.uid, canModerate:['admin','moderator'].includes(auth.token?.aleriaRole) };
  if (!canManageCharacter(original,access)) {
    throw new HttpsError('permission-denied',`Das Inventar von ${original.name || id} darfst du nicht ändern.`);
  }
  return { ref, original, collection, record:{...original}, grants:[], amount:0 };
}

async function prepareEnemyGrants(db, tx, assignments, targets, options, unique) {
  const definitions = new Map(), writes = [];
  for (const {row,quantity,receiverId} of assignments) {
    const target = targets.get(receiverId);
    if (row.kind === 'money') target.amount += row.minor * quantity;
    if (row.kind !== 'item') continue;
    const product = row.item.definitionRef
      ? await resolveRegisterItemTemplate(db,tx,{definitionRef:row.item.definitionRef},{allowCreatures:true})
      : { id:`loot:${row.pool.recordId}:${row.item.id}`,title:row.name,description:row.item.notes || '',
        category:'sonstiges',mechanicsStatus:'provisional' };
    if (product.definitionKind === 'unique') {
      const key = product.definitionRef?.id || product.id;
      if (unique.has(key)) throw new HttpsError('already-exists','Dieses Einzelstück darf nur einmal vergeben werden.');
      unique.add(key);
    }
    target.grants.push({product,quantity});
  }
  for (const [id,target] of targets) {
    if (!target.amount && !target.grants.length) continue;
    if (!Number.isSafeInteger(target.amount)) throw new HttpsError('invalid-argument','Der Geldbetrag ist zu hoch.');
    const grant = await prepareItemGrant(db,tx,target.record,target.grants,{
      identity:'loot:'+lootHash([options.operation,id]), acquisition:{kind:'loot',entryId:options.entryId},
      definitionPreparations:definitions, actorUid:options.auth.uid, now:options.now, copper:target.amount/100
    });
    writes.push(grant.write);
    target.record.inventory = grant.inventory;
    if (grant.combatProfile) target.record.combatProfile = grant.combatProfile;
  }
  return writes;
}

async function transferFinds(db,tx,finds,targets,options,unique) {
  const definitions = await readItemDefinitionIndex(db,tx,[{items:finds.map(a=>a.row.entry.item)}]);
  const moves = [];
  for (const {row,receiverId} of finds) {
    const entry = row.entry, target = targets.get(receiverId).record;
    const item = materializeInventoryItem(entry.item,definitions);
    const definition = resolveItemDefinition(item,definitions);
    if (item.definitionRef && !definition) throw new HttpsError('failed-precondition','Die Gegenstandsversion für diesen Fund fehlt.');
    const holder = entry.sourcePersistence;
    const ephemeral = holder?.kind === 'scene-creature';
    const collection = holder?.kind === 'creature' ? 'creatures' : 'characters';
    const sourceId = holder?.recordId || entry.sourceActorId;
    let source;
    if (entry.sourceActorId && entry.sourceActorId !== receiverId) {
      if (ephemeral) source = { id:entry.sourceActorId,inventory:{items:[item]} };
      else {
        const key = collection === 'characters' ? sourceId : 'creature:'+sourceId;
        if (!targets.has(key)) targets.set(key,await readRecord(db,tx,collection,sourceId,options.auth));
        source = targets.get(key).record;
      }
    }
    const result = transferScenePickup({entry:{...entry,item}, definitions, actor:{ ...target.combatProfile,
      characterId:target.id, name:target.name, inventory:target.inventory }, sourceActor:source && {...source,id:entry.sourceActorId}});
    target.inventory = result.inventory;
    if (result.combatProfile) {
      target.combatProfile = { ...target.combatProfile, weapons:result.combatProfile.weapons || [],
        armorItems:result.combatProfile.armorItems || [] };
    }
    if (result.sourceInventory && !ephemeral) {
      source.inventory = result.sourceInventory;
      source.combatProfile = result.sourceCombatProfile;
    }
    if (definition?.kind === 'unique' && receiverId !== entry.sourceActorId) {
      if (unique.has(definition.id)) throw new HttpsError('already-exists','Einzelstück doppelt zugewiesen.');
      unique.add(definition.id);
      moves.push({ definition, instanceId:item.instanceId || item.id, quantity:1,
        previousHolder:entry.sourceActorId ? {kind:collection,recordId:sourceId,itemId:item.id}
          : {kind:'scene',recordId:options.entryId,itemId:entry.sceneItemId},
        holder:{kind:'characters',recordId:receiverId,itemId:'scene:'+entry.sceneItemId} });
    }
  }
  return prepareUniqueItemClaims(db,tx,moves,{actorUid:options.auth.uid,now:options.now});
}

// Stage every account and all item/ownership reads before the first transaction write.
export async function prepareLootInventories(db,tx,assignments,options) {
  const targets = new Map(), unique = new Set();
  for (const {receiverId} of assignments) if (!targets.has(receiverId)) {
    targets.set(receiverId,await readRecord(db,tx,'characters',receiverId,options.auth));
  }
  const writes = await prepareEnemyGrants(db,tx,assignments,targets,options,unique);
  writes.push(await transferFinds(db,tx,assignments.filter(a => a.row.kind === 'scene'),targets,options,unique));
  for (const {ref,record,original} of targets.values()) {
    if (record.inventory?.items?.length > 80) throw new HttpsError('failed-precondition',`${record.name} hat keinen Platz mehr im Inventar.`);
    const changes = {inventory:record.inventory || {items:[]}};
    if (record.combatProfile !== original.combatProfile) changes.combatProfile = record.combatProfile;
    writes.push(() => tx.update(ref,withItemInventoryRevisions(original,changes,options.now)));
  }
  return {
    name:id => targets.get(id).record.name || id,
    changedCharacters:[...targets.values()].filter(target=>target.collection==='characters').map(target=>target.record.id),
    write:() => writes.forEach(commit => commit())
  };
}