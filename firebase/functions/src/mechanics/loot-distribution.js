import { FieldValue } from 'firebase-admin/firestore';
import { HttpsError } from 'firebase-functions/v2/https';
import { normalizeLootClaimEvent } from '../generated/loot/loot-model.js';
import { nextMechanicalCommentOrderKey } from './mechanical-comment-order.js';
import { lootHash, lootSources, publicLoot } from './loot-sources.js';
import { prepareLootInventories } from './loot-inventories.js';

function resolvePlan(rows, lines) {
  const sources = new Map(rows.map(row => [row.id,row]));
  const allocations = new Map();
  for (const {id, quantity, receiverId} of lines) {
    const row = sources.get(id);
    if (!row) throw new HttpsError('aborted','Die Beute hat sich geändert. Bitte neu laden.');
    if (typeof receiverId !== 'string' || !receiverId.trim() || receiverId.includes('/') || receiverId.length > 240
      || !Number.isSafeInteger(quantity) || quantity <= 0 || quantity > row.quantity) {
      throw new HttpsError('invalid-argument','Empfänger oder Menge ist ungültig.');
    }
    if (row.receivers && !row.receivers.includes(receiverId)) {
      throw new HttpsError('failed-precondition','Zum Plündern muss die Figur direkt am zugänglichen Fund stehen. Prüfe ihre Position.');
    }
    const key = id + ':' + receiverId;
    row.quantity -= quantity;
    if (row.pool) row.pool.remaining[row.index].quantity -= quantity;
    allocations.set(key,{row,receiverId,quantity:quantity+(allocations.get(key)?.quantity || 0)});
  }
  return [...allocations.values()];
}

function writeReceipts(db, tx, plan, history, inventories, options) {
  const { entryId, auth, now } = options;
  const time = Date.parse(now);
  let orderKey = nextMechanicalCommentOrderKey(history,time,time);
  function comment(text, data) {
    tx.create(db.collection('comments').doc(),{
      entryId,text,charName:'Erzähler',charTitle:'',characterId:'',avatarKind:'narrator',narrator:true,portrait:null,
      commentSegments:null, serverValidatedMechanics:true, mechanicalAudit:true, createdBy:auth.uid,
      createdByRole:auth.token?.aleriaRole || 'player',orderKey:orderKey++,createdAtClient:time,activityAtClient:time,
      ts:FieldValue.serverTimestamp(),activityAt:FieldValue.serverTimestamp(),schemaVersion:3,...data
    });
  }
  const pools = new Map();
  for (const {row,receiverId,quantity} of plan) {
    const receiverName = inventories.name(receiverId);
    if (row.entry) {
      const text = `${receiverName} erhält ${row.name} aus der Beute.`;
      comment(text,{commentMode:'scene-item-event',commentKind:'scene-item-event',sceneItemEvent:{
        operation:'pickup',sceneItemId:row.entry.sceneItemId,actorId:receiverId,sourceActorId:row.entry.sourceActorId || '',
        item:row.entry.item,text
      }});
      continue;
    }
    if (!pools.has(row.pool)) pools.set(row.pool,[]);
    pools.get(row.pool).push({ receiverId,receiverName,id:row.item?.id || row.name,name:row.name,quantity });
  }
  for (const [pool,items] of pools) {
    const {actorId,encounterId} = pool;
    const remaining = pool.remaining.filter(item => item.quantity > 0);
    // Keep an existing single-claim receipt intact for idempotent retries.
    tx.set(pool.ref,{entryId,encounterId,actorId,distribution:true,version:pool.version+1,
      remaining,distributedAt:now,distributedBy:auth.uid},{merge:true});
    const names = [...new Set(items.map(item => item.receiverName))];
    const lootClaim = normalizeLootClaimEvent({actorId,encounterId,actorName:pool.name,items,
      receiverId:names.length === 1 ? items[0].receiverId : '', receiverName:names.join(', ')});
    const text = `Beute von ${pool.name} · `+items.map(item => `${item.receiverName} erhält ${item.quantity} × ${item.name}`).join(', ');
    comment(text,{commentMode:'loot-claim',commentKind:'loot-claim-event',lootClaim,lootDistribution:items});
  }
}

export async function distributeLoot(db,auth,input) {
  if (!auth?.uid) throw new HttpsError('unauthenticated','Eine Anmeldung ist erforderlich.');
  const {entryId,operationId,action,lines} = input;
  if (typeof entryId !== 'string' || !entryId.trim() || entryId.length > 240) throw new HttpsError('invalid-argument','Szene fehlt.');
  // Listing and booking must see the same allowed sources, including when a
  // director's session was locked again while the dialog was open.
  const sources = tx => lootSources(db, tx, entryId, auth);
  if (action === 'list-loot') return db.runTransaction(async tx => publicLoot(await sources(tx)));
  if (action !== 'distribute-loot' || typeof operationId !== 'string' || !/^[\w-]{1,128}$/.test(operationId)
    || !Array.isArray(lines) || !lines.length || lines.some(line => !line || typeof line.id !== 'string')) {
    throw new HttpsError('invalid-argument','Bitte gültige Fundstücke und Empfänger angeben.');
  }
  const operation = lootHash([auth.uid,entryId,operationId]);
  const receipt = db.collection('loot_claim_transactions').doc('distribution-'+operation);
  const fingerprint = lootHash(lines.map(({id,quantity,receiverId})=>[id,quantity,receiverId]));
  const options = { entryId,operation,auth,now:new Date().toISOString() };
  return db.runTransaction(async tx => {
    const prior = await tx.get(receipt);
    if (prior.exists) {
      if (prior.data().fingerprint !== fingerprint) throw new HttpsError('already-exists','Die Verteilung wurde schon verbucht.');
      return prior.data().result;
    }
    const {rows,history} = await sources(tx);
    const plan = resolvePlan(rows,lines);
    const inventories = await prepareLootInventories(db,tx,plan,options);
    const result = { recipients:[...new Set(plan.map(row => row.receiverId))],
      changedCharacters:inventories.changedCharacters, count:plan.length };
    inventories.write();
    writeReceipts(db,tx,plan,history,inventories,options);
    tx.create(receipt,{entryId,actorUid:auth.uid,fingerprint,result,at:options.now});
    return result;
  });
}
