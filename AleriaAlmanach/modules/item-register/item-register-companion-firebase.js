import { companionIdentityFromItem, inventoryWithCreatureIdentity } from './item-register-companions.js';
import { detectStaleCharacterFields, stampFreshRevisions } from '../characters/character-save-guard.js?v=20261006-regional-equipment-v2';

export async function prepareInventoryCompanionWrites({ transaction, db, doc, characterId, before, after }) {
  if (!after.inventory) return [];
  const oldItems = before?.inventory?.items || [];
  const items = after.inventory.items || [];
  for (const field of ['instanceId', 'creatureId']) {
    const ids = items.map(item => item[field]).filter(Boolean);
    if (new Set(ids).size !== ids.length) throw new Error('Einzelstücke und Begleiter dürfen nicht mehrfach im Inventar verknüpft werden.');
  }
  const creatureIds = [...new Set([...oldItems, ...items].map(item => item.creatureId).filter(Boolean))];
  const writes = [];
  for (const id of creatureIds) {
    const ref = doc(db, 'creatures', id);
    const snap = await transaction.get(ref);
    const current = snap.data();
    if (!current || current.itemOrigin?.ownerCharacterId !== characterId) throw new Error('Eine Begleiterverknüpfung wurde geändert. Bitte den Charakterbogen neu öffnen.');
    const lock = await transaction.get(doc(db, 'combat_profile_locks', 'creatures', 'records', id));
    const item = items.find(entry => entry.creatureId === id);
    const patch = item ? companionIdentityFromItem(item) : {};
    if (item && (item.instanceId || item.id) !== current.itemOrigin.instanceId) throw new Error('Ein Begleiter darf nicht mit einem zweiten Gegenstand verknüpft werden.');
    const changed = !item || Object.entries(patch).some(([key, value]) => String(current[key] || '') !== String(value || ''));
    if (!changed) continue;
    if (lock.data()?.activeEncounterKeys?.length) throw new Error('Ein verknüpfter Begleiter nimmt gerade an einem Kampf teil.');
    writes.push({ ref, data: { ...patch, itemOrigin: { ...current.itemOrigin,
      ownerCharacterId: item ? characterId : '', ownerCharacterName: item ? after.name || before.name || '' : '',
      disposition: item ? 'owned' : 'unassigned' }, updatedAt: new Date().toISOString() } });
  }
  return writes;
}

async function updateCompanionOwner({ transaction, db, doc, id, current, data }) {
  const origin = current.itemOrigin;
  const characterRef = doc(db, 'characters', origin.ownerCharacterId);
  const characterSnapshot = await transaction.get(characterRef);
  const character = characterSnapshot.data();
  const characterLock = await transaction.get(doc(db, 'combat_profile_locks', 'characters', 'records', origin.ownerCharacterId));
  if (characterLock.data()?.activeEncounterKeys?.length) throw new Error('Die Besitzerfigur nimmt gerade an einem Kampf teil.');
  const next = { ...current, ...data, itemOrigin: origin, id };
  const inventory = inventoryWithCreatureIdentity(character || {}, next);
  if (['name', 'portrait', 'notes'].some(field => next[field] !== current[field])) {
    const revision = Math.max(Date.now(), Number(character.inventory?.revision || 0) + 1);
    transaction.update(characterRef, { inventory: { ...inventory, revision }, updatedAt: new Date().toISOString() });
  }
}

const revisionLabels = { combatProfile: 'Kampfprofil', loot: 'Beute', biography: 'Biographie' };

// The creature can be assigned to an owner while the editor is open. Resolve
// the binding and both revisions again on each Firestore transaction attempt.
export async function saveCreatureRecord({ db, doc, runTransaction, id, data, userId,
  requireOwner = false, forceOverwrite = false, returnRecord = false }) {
  const { ownerUid: ignoredOwnerUid, createdBy: ignoredCreatedBy, ...safeData } = data || {};
  return runTransaction(db, async transaction => {
    const ref = doc(db, 'creatures', id);
    const snap = await transaction.get(ref);
    const current = snap.data();
    const lock = await transaction.get(doc(db, 'combat_profile_locks', 'creatures', 'records', id));
    if (lock.data()?.activeEncounterKeys?.length) throw new Error('Diese Kreatur nimmt gerade an einem Kampf teil. Bitte den Kampf zuerst beenden.');
    const stale = detectStaleCharacterFields(current, safeData, revisionLabels);
    if (!forceOverwrite && stale.length) {
      throw new Error(`Der Kreaturenbogen wurde zwischenzeitlich geändert (${stale.join(' und ')}). Bitte neu öffnen.`);
    }
    const origin = current?.itemOrigin;
    if (origin?.ownerCharacterId) {
      await updateCompanionOwner({ transaction, db, doc, id, current, data: safeData });
    } else if (requireOwner) {
      throw new Error('Die Besitzerzuordnung wurde geändert. Bitte den Kreaturenbogen neu öffnen.');
    }
    const fields = Object.keys(revisionLabels);
    const revision = Math.max(Date.now(), ...fields.map(field => Number(current?.[field]?.revision || 0) + 1));
    const payload = stampFreshRevisions(safeData, fields, revision);
    if (origin) payload.itemOrigin = origin;
    if (!current) Object.assign(payload, { ownerUid: userId, createdBy: userId });
    transaction.set(ref, payload, { merge: true });
    return returnRecord ? { ...current, ...payload, id } : id;
  });
}

export function saveLinkedCreature(options) {
  return saveCreatureRecord({ ...options, requireOwner: true });
}
