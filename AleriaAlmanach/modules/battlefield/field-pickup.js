import {resolveItemDefinition} from '../item-definitions/item-definition-resolver.js';
import {canLoot} from './field-fixtures.js';
import {personalSight} from './field-fog.js';
import {distance, tokenFor} from './field-geometry.js';
import {markerReach} from './field-triggers.js';

// A scene pickup transfers one object. Catalogue weights are kg, while
// manually entered finds may be in grams or use a decimal comma.
function withinGripLimit(item,definitions) {
  const raw=String(item.weight || resolveItemDefinition(item,definitions)?.weight || '').trim();
  if (!raw || raw==='Noch festlegen') return true;
  const match=raw.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|t)?$/i);
  if (!match) return false;
  const scale={g:0.001,kg:1,t:1000}[match[2]?.toLowerCase() || 'kg'];
  return Number(match[1].replace(',','.'))*scale<=400;
}

// Taking a loose item in one telekinetic pull is limited by the movement per
// action (9 m). The spell's longer targeting range does not extend that pull.
export function canPullLoot(map,actor,point,item,definitions) {
  const grip=actor?.concentration;
  if (grip?.actionId!=='spell:verwandlung-telekinese' || !grip.instanceId ||
      grip.ownerActorId!==actor.characterId || !item || !point || !canLoot(map,point)) return false;
  const from=tokenFor(map,actor.characterId);
  return !!from && withinGripLimit(item,definitions) && distance(from,point,map)<=9+1e-7 &&
    personalSight(map,actor.characterId,actor).visual(point);
}

export function withdrawnFind(history,id) {
  return history?.some(c=>c.serverValidatedMechanics && !c.importedHistoricalMechanics &&
    c.battlefield?.loot?.some(point=>point.id===id));
}

export function itemReachError(map, actorId, itemId, {actor,entry,operation,paymentResource,history,encounter,definitions}={}) {
  const drop = map.loot.find(item => item.id === itemId);
  if (!drop) return withdrawnFind(history,itemId) ? 'Dieser Fund ist auf der Karte nicht mehr verfügbar.' : undefined;
  if (!canLoot(map, drop)) return 'Öffne zuerst den Behälter.';
  if (encounter && encounter.participants.get(actorId)?.status!=='active') return 'Diese Figur kann im laufenden Kampf keine Gegenstände aufnehmen.';
  if (!markerReach(map,actorId,drop,encounter)) return;
  if (operation==='pickup' && actor?.characterId===actorId && canPullLoot(map,actor,drop,entry?.item,definitions)) {
    if (paymentResource==='action') return;
    return 'Wähle für den Griff mit Telekinese eine reguläre Aktion.';
  }
  return 'Zum Aufheben musst du direkt neben dem Gegenstand oder seiner Truhe stehen.';
}

export function checkItemReach(map, actorId, itemId, options) {
  const error = itemReachError(map, actorId, itemId, options);
  if (error) throw new Error(error);
}

export function checkDraftPickup(map,id,segment,actor,items,history,encounter) {
  const itemId=segment.sceneItemId || segment.inventoryUse?.sceneItemId;
  if (!map?.enabled || !itemId) return;
  const entry=items?.get(itemId);
  checkItemReach(map,id,itemId,{actor,entry,history,encounter,
    operation:entry?.operation==='drop'?'pickup':segment.inventoryUse?.operation || segment.inventoryOperation,
    paymentResource:segment.inventoryUse?.paymentResource || segment.inventoryPaymentResource});
}
