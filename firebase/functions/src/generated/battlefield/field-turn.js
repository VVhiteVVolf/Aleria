import {isFree} from './field-hex.js';
import {tracePath,walkCost} from './field-walk.js';
import { setOpportunity } from './field-opportunity.js';
import { revealAlongPath } from './field-concealment.js';
import { availableMovement } from '../combat/combat-movement.js';
import { BASE_ACTION } from '../combat/combat-base-actions.js';
import { getCombatSegmentMode } from '../combat/combat-segment-model.js';
import { groundAt, inBounds, point, relocate, stepCost, tokenFor } from './field-geometry.js';
import { fieldActor, GROUND, staleField } from './field-state.js';
import {rememberSight,concealedStop,preparePartySight} from './field-fog.js';
import { tickGround, thawIce } from './field-surfaces.js';
import { sceneSegmentSeconds } from '../scene-time/scene-condition-clock.js';

export { availableMovement };

export function checkedOrder(map, segment, id) {
  const order = segment.battlefieldOrder;
  if (!order) return null;
  if (!map?.enabled || order.revision !== map.revision || order.actorId !== id) throw new Error(staleField);
  if (!Array.isArray(order.path) || order.path.length > (isFree(map)?512:120) || order.path.some(p=>!inBounds(map,p)) || order.aim && !inBounds(map, order.aim)) throw new Error('Ungültiger Kartenauftrag.');
  const other = order.additionalAims;
  if (other !== undefined && (!order.aim || !Array.isArray(other) || other.length > 5 || other.some(p=>!inBounds(map,p))))
    throw Error('Ungültige weitere Zielfelder.');
  return order;
}

export function movementBudget(profile, dashes = 0) {
  return availableMovement(profile) * (1 + dashes);
}

export function moveOnField(map, spent, id, order, profile, deferReveal=false, dashes=0, traced=false) {
  return walkPath(map, spent, id, order, movementBudget(profile,dashes), deferReveal, false, profile,traced);
}

// Exploration shares collision, height, light and hazard rules. Only the server chooses this mode.
export function explorePath(map, id, path, profile,traced=false) {
  if (!Array.isArray(path) || path.length > (isFree(map)?(traced?4096:1728):map.cols * map.rows)) throw Error('Wähle einen kürzeren Weg ohne Schleifen.');
  return walkPath(map, new Map(), id, {path}, Infinity, false, true, profile,traced);
}

function walkPath(map, spent, id, order, budget, deferReveal, free, profile,traced) {
  const token = tokenFor(map, id);
  if (!token || !free && token.extra) throw new Error('Nur beteiligte Kämpfer können sich mit ihrem Beitrag bewegen.');
  let cost = spent.get(id) || 0, pos = token;
  const hazards = new Set();
  const path=traced?order.path:tracePath(map,token,order.path);
  if(isFree(map))cost+=walkCost(map,token,order.path,profile);
  for (const p of path) {
    if (!inBounds(map, p)) throw new Error('Der Weg verlässt den Platz.');
    const step = isFree(map)?0:stepCost(map, pos, p, id, profile);
    if (!Number.isFinite(step)) throw new Error('Der Weg ist versperrt. Wähle einen neuen Wegpunkt.');
    cost += step;
    const ground = groundAt(map, p);
    if (['fire', 'poison', 'lightning'].includes(ground)) hazards.add(GROUND[ground]);
    pos = p;
  }
  if (cost > budget + 1e-8) throw new Error(token.name + ' kann sich in diesem Beitrag nur ' + budget + ' m bewegen.');
  const result = { id, path: path.map(point), from: point(token), to: point(pos), cost: cost - (spent.get(id) || 0), hazards: [...hazards] };
  spent.set(id, cost);
  relocate(token,pos);
  if (!deferReveal) revealAlongPath(map,id,result.path);
  return result;
}

// A contribution can change speakers. The movement allowance belongs to the figure, not to a text bubble.
export const draftFieldAction = segment => getCombatSegmentMode(segment) === 'combat' ? segment.combatActionId : '';

export function beginFieldTurn(map, segments, fallback, profileFor, actionFor = draftFieldAction) {
  const spent = new Map(), movements = [], safe = new Set(), stopped = new Set();
  const dashes = new Map();
  const ice = new Set(map?.ground?.filter(p=>p.thaw));
  let cursor = -1;
  // The browser drains the iterator synchronously. The server may resolve an
  // attack between two segments before it resumes this same traversal.
  function* orders(index, beforeMove, onStart) {
    while (cursor < index) {
      if (map?.enabled && cursor >= 0) tickGround(map, sceneSegmentSeconds(segments[cursor]));
      const segment = segments[++cursor];
      if (!segment) continue;
      preparePartySight(map,profileFor);
      // The dialog replays the current order itself. Capture the start after elapsed
      // time and any intervening segments, before spending this segment's budget.
      if (cursor === index) onStart?.();
      const id = fieldActor(segment, fallback);
      if (stopped.has(id)) continue;
      const actionId = actionFor(segment, cursor, id);
      if (actionId === BASE_ACTION.dash) dashes.set(id, (dashes.get(id) || 0) + 1);
      if (actionId === BASE_ACTION.disengage) {
        if (safe.has(id)) throw Error('Diese Figur hat sich in diesem Beitrag bereits sicher gelöst.');
        safe.add(id);
      }
      if (!segment.battlefieldOrder) continue;
      beforeMove?.(cursor);
      const order = checkedOrder(map, segment, id);
      const token = tokenFor(map,id);
      if (!token || token.extra || token.active === false) throw Error('Die Figur ist nicht kampfbereit.');
      setOpportunity(map,token,order.opportunity);
      if (order.disengage && !order.path.length) throw Error('Wähle einen Weg zum sicheren Lösen.');
      if (!order.path.length) continue;
      const actor = profileFor(id);
      const prior = spent.get(id) || 0;
      const extra = dashes.get(id) || 0;
      const trail=tracePath(map,token,order.path);
      const stop=concealedStop(map,id,trail,actor);
      const move = { ...moveOnField(map, spent, id, {...order,path:trail.slice(0,stop)}, actor, true, extra,true), index:cursor };
      if(stop<Infinity){move.stopped=true;stopped.add(id)}
      if (extra) move.dashes = extra;
      if (safe.has(id)) move.protected = true;
      if (order.disengage === true && !safe.has(id)) { safe.add(id); move.disengage = true; }
      movements.push(move);
      yield { map, token, move, safe:safe.has(id), actor, interrupt(step) {
        relocate(token,move.from);
        spent.set(id,prior);
        const path = move.path.slice(0,step);
        Object.assign(move, moveOnField(map, spent, id, { path }, actor, true, extra,true), { stopped:true });
        stopped.add(id);
      } };
      revealAlongPath(map,id,move.path);
      rememberSight(map,id,actor,move.path);
    }
  }
  function advance(index, beforeMove, onStart) {
    for (const step of orders(index, beforeMove, onStart)) { /* preview only */ }
  }
  // Use only completed steps since the last action. A draft can never supply
  // a claimed run-up, and an attack cannot spend the same run-up twice.
  function approach(id) {
    let first = cursor;
    while (first > 0) {
      const previous = segments[first-1];
      if (!previous || fieldActor(previous,fallback) !== id) break;
      const action = actionFor(previous,first-1,id);
      if (getCombatSegmentMode(previous) === 'magic'
        || action && action !== BASE_ACTION.dash && action !== BASE_ACTION.disengage) break;
      first--;
    }
    const trail = [];
    for (const move of movements) {
      if (move.id !== id || move.index < first) continue;
      if (move.kind || move.stopped) trail.length = 0;
      else trail.push(move.from,...move.path);
    }
    return trail;
  }
  function finish() {
    advance(segments.length);
    if (ice.size) {
      thawIce(map,new Set(segments.filter(s=>String(s.text || '').trim()).map(s=>fieldActor(s,fallback))),ice);
      ice.clear();
    }
  }
  return { map, spent, movements, safe, stopped, dashes, orders, advance, approach, finish };
}
