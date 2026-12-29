import { HttpsError } from 'firebase-functions/v2/https';
import { besideEntry } from '../generated/battlefield/field-entrances.js';
import { firstFixture } from '../generated/battlefield/field-fixtures.js';
import { rememberSight } from '../generated/battlefield/field-fog.js';
import { freeCell, groundAt, point, sameCell, stepCost } from '../generated/battlefield/field-geometry.js';
import { hazardTypes } from '../generated/battlefield/field-hazards.js';
import { isFree, neighbours } from '../generated/battlefield/field-hex.js';
import { fits } from '../generated/battlefield/field-metric.js';
import { contact } from '../generated/battlefield/field-reach.js';
import { readField } from '../generated/battlefield/field-state.js';
import { travelTraits } from '../generated/battlefield/field-travel.js';
import { tracePath } from '../generated/battlefield/field-walk.js';
import { crossingLength } from './scene-element-traversal.js';

// Placement is not a move. Do not silently skip a trigger, pressure plate or
// hazard, or reveal the location of a private event in an error message.
function safeApproach(map, fields, actorId, trail) {
  if (Number.isFinite(firstFixture(map, trail)) || Number.isFinite(crossingLength(fields, null, trail, actorId))) return false;
  return trail.every(p => {
    const terrain = map.terrain?.find(tile => sameCell(tile, p))?.kind;
    return !Object.hasOwn(hazardTypes, groundAt(map, p)) && !Object.hasOwn(hazardTypes, terrain)
      && !['blocked', 'wall', 'low'].includes(terrain) && !map.entries.some(e => e.side === 'enemy' && sameCell(e, p));
  });
}

function entryPosition(map, fields, actor) {
  const gates = map.entries.filter(e => e.side === 'party' && safeApproach(map, fields, actor.actorId, [e]));
  const fitsHere = p => isFree(map) ? fits(map, p, actor.actorId, actor.profile) : freeCell(map, p);
  const empty = gates.find(fitsHere);
  if (empty) return point(empty);

  // The GM's deployment may search the whole board. A player can only
  // appear directly beside an occupied entrance, never behind a barrier.
  for (const gate of gates) {
    if (!isFree(map)) {
      const adjacent = neighbours(gate).find(p => Number.isFinite(stepCost(map, gate, p, actor.actorId, actor.profile))
        && safeApproach(map, fields, actor.actorId, [p]));
      if (adjacent) return adjacent;
      continue;
    }
    const p = besideEntry(map, [gate]);
    if (!p || !fitsHere(p) || !contact(map, gate, p)) continue;
    if (safeApproach(map, fields, actor.actorId, tracePath(map, gate, [p]))) return point(p);
  }
}

export function enterAtGroupGate(map, fields, actor) {
  if (!map.entries.some(e => e.side === 'party')) {
    throw new HttpsError('failed-precondition', 'Die Spielleitung muss zuerst einen Gruppeneingang festlegen.');
  }
  const pos = entryPosition(map, fields, actor);
  if (!pos || map.tokens.length >= 120) {
    throw new HttpsError('failed-precondition', 'Am Gruppeneingang ist kein Platz frei. Bitte die Spielleitung um eine Aufstellung.');
  }
  const riding = isFree(map) && travelTraits(actor.profile).ride;
  map.tokens.push({ id: actor.actorId, name: actor.name, extra: true, ...pos, ...(riding ? { riding } : {}) });
  rememberSight(map, actor.actorId, actor.profile);
  return readField(map);
}
