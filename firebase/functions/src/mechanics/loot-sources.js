import { createHash } from 'node:crypto';
import { lootMapAccess } from './loot-map-access.js';
import { deriveCombatEncounterState } from '../generated/combat/combat-encounter-model.js';
import { collectClaimedLootActorIds } from '../generated/loot/loot-model.js';
import { deriveSceneItems } from '../generated/scene-items/scene-items-model.js';
import { walletMinor, WALLET_UNITS } from '../generated/item-register/item-wallet.js';
import { isTrustedMechanicalComment, isTrustedSceneContributionComment, sortSceneHistory } from './trusted-scene-history.js';
import { sessionAccess } from '../scene-elements/field-session.js';

export const lootHash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const creatureClaimRef = (db, thread, encounter, actor) =>
  db.collection('loot_claim_transactions').doc(lootHash([thread,encounter,actor]));

export function creatureRecordIdForPersistence(persistence = {}) {
  if (persistence.kind === 'scene-creature' && persistence.sourceCreatureId) return String(persistence.sourceCreatureId);
  if (persistence.kind === 'creature' && persistence.recordId) return String(persistence.recordId);
  return '';
}

function creatureRows(loot, actorName, warnings) {
  const rows = new Map();
  for (const item of loot?.items || []) {
    const quantity = Number(item?.quantity ?? 1);
    if (!item?.id || !Number.isSafeInteger(quantity) || quantity <= 0 || rows.has(item.id)) continue;
    rows.set(item.id,{ kind:'item', item, name:item.name || 'Beute', quantity });
  }
  if (loot?.currency) {
    try {
      let amount = walletMinor(loot.currency);
      for (const unit of WALLET_UNITS) {
        const quantity = Math.floor(amount / unit.minorValue);
        if (quantity) rows.set('currency:'+unit.id,{kind:'money', name:unit.label, minor:unit.minorValue, quantity});
        amount %= unit.minorValue;
      }
    } catch { warnings.push(`${actorName} hat eine unklare Geldangabe. Bitte im Kreaturenprofil prüfen.`); }
  }
  return [...rows.values()];
}

// Preserve the unclaimed items and coins when the original single-enemy
// action is used first. Older claims have no snapshot and stay closed.
export function remainingAfterSingleClaim(loot, items) {
  const claimed = new Map(items.map(item => [item.id,item.quantity]));
  return creatureRows(loot,'',[]).map(row => row.kind === 'item'
    ? {...row, quantity:row.quantity - (claimed.get(row.item.id) || 0)} : row
  ).filter(row => row.quantity > 0);
}

export async function lootSources(db, tx, entryId, auth) {
  const canReveal = await sessionAccess(db, tx, entryId, auth);
  const snapshot = await tx.get(db.collection('comments').where('entryId','==',entryId));
  const thread = sortSceneHistory(snapshot.docs.map(doc => ({...doc.data(),id:doc.id}))).filter(isTrustedSceneContributionComment);
  const history = thread.filter(isTrustedMechanicalComment);
  const heroes = new Set(), enemies = new Set(), defeated = [];
  for (const [encounterId, encounter] of deriveCombatEncounterState(history)) {
    const claimed = collectClaimedLootActorIds(history, encounterId);
    for (const p of encounter.participants.values()) {
      const recordId = creatureRecordIdForPersistence(p.persistence);
      if (!recordId) { heroes.add(p.actorId); continue; }
      enemies.add(p.actorId);
      if (p.status === 'defeated') defeated.push({ encounterId, actorId:p.actorId, recordId,
        name:p.name, claimed:claimed.has(p.actorId) });
    }
  }
  const access = await lootMapAccess(db,tx,thread,auth,heroes,enemies,canReveal);
  const available = deriveSceneItems(history), rows = [], warnings = [], tables = new Map();
  if (access.combat) warnings.push('Bodenfunde im Kampf über „Interagieren → Aufheben“ aufnehmen.');
  for (const {point,source,seen,receivers} of access.points) {
    const entry = available.get(point.id);
    if (!entry?.available) continue;
    rows.push({id:lootHash(['scene',entry]),entry,name:entry.item?.name || 'Fund',
      source,quantity:1,seen,kind:'scene',receivers});
  }
  // Never emit even a warning about a still hidden enemy's inventory.
  const accessible = defeated.map(enemy=>({...enemy,...access.creature(enemy.actorId)}))
    .filter(enemy => canReveal || enemy.seen);
  // Read claims concurrently, then load each required creature template once.
  const claims = await Promise.all(accessible.map(async enemy => {
    const ref = creatureClaimRef(db,entryId,enemy.encounterId,enemy.actorId);
    return {enemy, ref, prior:await tx.get(ref)};
  }));
  const pools = claims.filter(({enemy,prior}) => !(prior.exists || enemy.claimed) || prior.data()?.distribution);
  const templateIds = new Set(pools.filter(({prior}) => !prior.data()?.remaining).map(({enemy}) => enemy.recordId));
  await Promise.all([...templateIds].map(async id => {
    tables.set(id,(await tx.get(db.collection('creatures').doc(id))).data()?.loot);
  }));
  for (const {enemy,ref,prior} of pools) {
    const {seen,receivers} = enemy;
    const remaining = prior.data()?.remaining ?? creatureRows(tables.get(enemy.recordId),
      seen ? enemy.name : 'Ein verborgener Gegner',warnings);
    const pool = { ...enemy, ref, remaining, version:prior.data()?.version || 0 };
    remaining.forEach((value,i) => rows.push({ ...value, id:lootHash([ref.id,pool.version,i,value]), pool, index:i,
      source:enemy.name, seen, receivers }));
  }
  return { rows, history, warnings, participants:[...heroes], canReveal };
}

export function publicLoot({rows,warnings,participants,canReveal}) {
  return { rows:rows.map(({id, name, source, quantity, seen, kind, receivers}) =>
      ({id, name, source, quantity, seen, kind, ...(receivers ? {receivers} : {})})),
    warnings, participants, canReveal };
}
