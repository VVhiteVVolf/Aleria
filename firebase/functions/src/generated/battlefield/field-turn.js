import { setOpportunity } from './field-opportunity.js';
import { activeConditions, hasPosture } from './field-tactics.js';
import { getMovementBlockingCondition } from '../character-health/health-trait-policy.js';
import { groundAt, inBounds, point, stepCost, tokenFor } from './field-geometry.js';
import { fieldActor, GROUND, staleField } from './field-state.js';
import { tickGround } from './field-surfaces.js';
import { sceneSegmentSeconds } from '../scene-time/scene-condition-clock.js';

export function availableMovement(profile) {
  if (!profile || profile.currentHitPoints === 0 && !profile.combat?.canActAtZeroHitPoints) return 0;
  const conditions = activeConditions(profile);
  if (getMovementBlockingCondition(profile) || conditions.some(c => c.blocksMovement || c.mechanics?.blocksMovement || c.restraint) ||
      hasPosture(profile, 'stunned','sleeping','unconscious','paralyzed','petrified','restrained','festgehalten','frozen')) return 0;
  if (conditions.some(c => c.sourceConditionId === 'huehnerkralle' || c.id === 'huehnerkralle')) return 6;
  return Math.max(0, Number(profile.movement) || 0);
}

export function checkedOrder(map, segment, id) {
  const order = segment.battlefieldOrder;
  if (!order) return null;
  if (!map?.enabled || order.revision !== map.revision || order.actorId !== id) throw new Error(staleField);
  if (!Array.isArray(order.path) || order.path.length > 120 || order.aim && !inBounds(map, order.aim)) throw new Error('Ungültiger Kartenauftrag.');
  const other = order.additionalAims;
  if (other !== undefined && (!order.aim || !Array.isArray(other) || other.length > 5 || other.some(p=>!inBounds(map,p))))
    throw Error('Ungültige weitere Zielfelder.');
  return order;
}

export function moveOnField(map, spent, id, order, profile) {
  const token = tokenFor(map, id);
  if (!token || token.extra) throw new Error('Nur beteiligte Kämpfer können sich mit ihrem Beitrag bewegen.');
  const budget = availableMovement(profile);
  let cost = spent.get(id) || 0, pos = token;
  const hazards = new Set();
  for (const p of order.path) {
    if (!inBounds(map, p)) throw new Error('Der Weg verlässt den Platz.');
    const step = stepCost(map, pos, p, id);
    if (!Number.isFinite(step)) throw new Error('Der Weg ist versperrt. Wähle einen neuen Wegpunkt.');
    cost += step;
    const ground = groundAt(map, p);
    if (['fire', 'poison', 'lightning'].includes(ground)) hazards.add(GROUND[ground]);
    pos = p;
  }
  if (cost > budget + 1e-8) throw new Error(token.name + ' kann sich in diesem Beitrag nur ' + budget + ' m bewegen.');
  const result = { id, path: order.path.map(point), from: point(token), to: point(pos), cost: cost - (spent.get(id) || 0), hazards: [...hazards] };
  spent.set(id, cost);
  Object.assign(token, point(pos));
  return result;
}

// A contribution can change speakers. The movement allowance belongs to the figure, not to a text bubble.
export function beginFieldTurn(map, segments, fallback, profileFor) {
  const spent = new Map(), movements = [], safe = new Set(), stopped = new Set();
  let cursor = -1;
  // The browser drains the iterator synchronously. The server may resolve an
  // attack between two segments before it resumes this same traversal.
  function* orders(index, beforeMove) {
    while (cursor < index) {
      if (map?.enabled && cursor >= 0) tickGround(map, sceneSegmentSeconds(segments[cursor]));
      const segment = segments[++cursor];
      if (!segment?.battlefieldOrder) continue;
      const id = fieldActor(segment, fallback);
      if (stopped.has(id)) continue;
      beforeMove?.(cursor);
      const order = checkedOrder(map, segment, id);
      const token = tokenFor(map,id);
      if (!token || token.extra || token.active === false) throw Error('Die Figur ist nicht kampfbereit.');
      setOpportunity(map,token,order.opportunity);
      if (order.disengage && !order.path.length) throw Error('Wähle einen Weg zum sicheren Lösen.');
      if (!order.path.length) continue;
      const actor = profileFor(id);
      const prior = spent.get(id) || 0;
      const move = { ...moveOnField(map, spent, id, order, actor), index:cursor };
      if (order.disengage === true && !safe.has(id)) { safe.add(id); move.disengage = true; }
      movements.push(move);
      yield { map, token, move, safe:safe.has(id), actor, interrupt(step) {
        Object.assign(token,move.from);
        spent.set(id,prior);
        const path = move.path.slice(0,step);
        Object.assign(move, moveOnField(map, spent, id, { path }, actor), { stopped:true });
        stopped.add(id);
      } };
    }
  }
  function advance(index, beforeMove) {
    for (const step of orders(index,beforeMove)) { /* preview only */ }
  }
  return { map, spent, movements, safe, stopped, orders, advance, finish() { advance(segments.length); } };
}
