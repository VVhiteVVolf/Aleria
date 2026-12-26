import { hexSteps } from './field-hex.js';
import { contact } from './field-reach.js';
import { inBounds, sight, tokenFor } from './field-geometry.js';

export const MAX_TRIGGER_RADIUS = 12;
export const isEntry = field => field?.mode === 'enter';
export const inTrigger = (field,p) => !!p && hexSteps(field,p) <= (field.radius || 0);

// Placing a token or moving within a zone is not a new entry.
export function firstEntry(field, path, from) {
  if (!isEntry(field)) return -1;
  return path.findIndex((p,i) => inTrigger(field,p) && !inTrigger(field,i ? path[i-1] : from));
}

export function markerReach(map, actorId, pos, encounter) {
  if (!map?.enabled || !inBounds(map,pos)) return 'Die Karte ist nicht aktiv.';
  const token=tokenFor(map,actorId);
  if (!token || encounter && (token.extra || encounter.participants.get(actorId)?.status !== 'active'))
    return 'Die Figur muss auf der Karte stehen und handlungsfähig sein.';
  if (!contact(map,token,pos) || sight(map,token,pos).blocked)
    return map.movement==='free'?'Geh bis auf 1,5 m heran und achte auf freie Sicht.':'Die Figur muss auf dem Feld oder im benachbarten Hex stehen und freie Sicht haben. Bewege sie zuerst dorthin.';
  return '';
}

export function pendingFieldResponse(history, id, encounter) {
  const tried = new Set();
  for (const c of history) {
    if (!c.serverValidatedMechanics || c.importedHistoricalMechanics) continue;
    for (const s of c.commentSegments || []) {
      const r=s.skillResolution;
      if (r?.actorId === id) tried.add(r.targetChallengeId);
    }
  }
  return history.find(c => {
    const event=c.herausforderung;
    if (event?.combatBound && (!encounter?.active || event.combatContext?.encounterId!==encounter.encounterId)) return false;
    if (!c.serverValidatedMechanics || c.importedHistoricalMechanics || !event?.activation?.field ||
        !event.approaches?.length || (event.reaction?.actorId || c.herausforderungTransaction?.fieldEntrant) !== id) return false;
    return !event.approaches.some(a => tried.has('herausforderung:'+c.id+':'+a.approachId));
  });
}
