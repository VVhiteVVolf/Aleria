import { createHash } from 'node:crypto';
import { fieldFromHistory } from '../generated/battlefield/field-state.js';
import { canLoot } from '../generated/battlefield/field-fixtures.js';
import { observerView } from '../generated/battlefield/field-fog.js';
import { deriveCombatEncounterState } from '../generated/combat/combat-encounter-model.js';
import { collectClaimedLootActorIds } from '../generated/loot/loot-model.js';
import { deriveSceneItems } from '../generated/scene-items/scene-items-model.js';
import { walletMinor, WALLET_UNITS } from '../generated/item-register/item-wallet.js';
import { isTrustedMechanicalComment, sortSceneHistory } from './trusted-scene-history.js';
import { sessionAccess } from '../scene-elements/field-session.js';

export const lootHash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const creatureClaimRef = (db, thread, encounter, actor) =>
  db.collection('loot_claim_transactions').doc(lootHash([thread,encounter,actor]));

export function creatureRecordIdForPersistence(persistence = {}) {
  if (persistence.kind === 'scene-creature' && persistence.sourceCreatureId) return String(persistence.sourceCreatureId);
  if (persistence.kind === 'creature' && persistence.recordId) return String(persistence.recordId);
  return '';
}

// Only snapshots containing the actual find can establish that the party saw
// it. Remembering the ground does not reveal an item placed there later.
function mapFinds(history, heroes, enemies) {
  const available = deriveSceneItems(history), finds = new Map(), spotted = new Set(), placed = new Set();
  const current = fieldFromHistory(history);
  const snapshots = history.filter(c => c.battlefield && c.serverValidatedMechanics).map(c => c.battlefield);
  if (current) snapshots.push(current);
  for (const map of snapshots) {
    const tokens = map.tokens || [];
    const observers = tokens.filter(t => heroes.has(t.id) || (!enemies.has(t.id) && t.extra && !t.concealed));
    let views;
    const restricted = map.fog === 'party' || map.fog === 'personal';
    const visible = point => {
      views ||= observers.map(t => observerView(map,t.id));
      return views.some(v => v.find(point));
    };
    for (const token of tokens) if (enemies.has(token.id)) {
      placed.add(token.id);
      if (!token.concealed && !spotted.has(token.id) && (!restricted || visible(token))) spotted.add(token.id);
    }
    for (const point of map.loot || []) {
      const entry = available.get(point.id);
      if (!entry?.available) continue;
      const seen = canLoot(map,point) && (finds.get(point.id)?.seen || visible(point));
      finds.set(point.id,{ id:finds.get(point.id)?.id || lootHash(['scene',entry]), entry, name:entry.item?.name || 'Fund',
        source:map.name || 'Karte', quantity:1, seen:!!seen, kind:'scene' });
    }
  }
  // An unplaced actor in an announced encounter has already appeared in play.
  return {finds, visibleActor:id => !placed.has(id) || spotted.has(id)};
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
  const history = sortSceneHistory(snapshot.docs.map(doc => ({...doc.data(),id:doc.id}))).filter(isTrustedMechanicalComment);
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
  const {finds, visibleActor} = mapFinds(history,heroes,enemies);
  const rows = [...finds.values()].filter(row => canReveal || row.seen), warnings = [], tables = new Map();
  // Never emit even a warning about a still hidden enemy's inventory.
  const accessible = defeated.filter(enemy => canReveal || visibleActor(enemy.actorId));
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
    const seen = visibleActor(enemy.actorId);
    const remaining = prior.data()?.remaining ?? creatureRows(tables.get(enemy.recordId),
      seen ? enemy.name : 'Ein verborgener Gegner',warnings);
    const pool = { ...enemy, ref, remaining, version:prior.data()?.version || 0 };
    remaining.forEach((value,i) => rows.push({ ...value, id:lootHash([ref.id,pool.version,i,value]), pool, index:i,
      source:enemy.name, seen }));
  }
  return { rows, history, warnings, participants:[...heroes], canReveal };
}

export function publicLoot({rows,warnings,participants,canReveal}) {
  return { rows:rows.map(({id, name, source, quantity, seen, kind}) => ({id, name, source, quantity, seen, kind})),
    warnings, participants, canReveal };
}
