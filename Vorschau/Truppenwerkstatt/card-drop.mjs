import { CARD, CARD_SPACING, childPosition, movePosts, releaseCoveredSlots, subtreeIds, touchesCard } from './formation-layout.mjs';
import { attach } from './formation.mjs';
import { applyRows, rowDropPlanner } from './row-layout.mjs';

// The middle of a card receives subordinates. Both outer quarters stay available for reordering.
function onConnector(post, pointer, sideways) {
  const x = pointer.x - post.x - CARD.width / 2;
  const y = pointer.y - post.y - CARD.height / 2;
  if (Math.abs(x) <= CARD.width * .21 && Math.abs(y) <= CARD.height * .5) return true;
  return sideways
    ? x >= CARD.width / 2 && x < CARD.width / 2 + 38 && Math.abs(y) < 27
    : y >= CARD.height / 2 && y < CARD.height / 2 + 35 && Math.abs(x) < 35;
}

function adjacentLeader(others, point, sideways, parentId) {
  return others.find(post => {
    if (post.id === parentId) return false;
    const slot = childPosition(post, sideways);
    return Math.abs(slot.x - point.x) <= (sideways ? 42 : 33)
      && Math.abs(slot.y - point.y) <= (sideways ? 25 : 39);
  });
}

// Never displace the target or its neighbours. Search outwards from the nearest child slot.
function dockingPoint(target, source, sideways, isClear) {
  const sign = (sideways ? source.y - target.y : source.x - target.x) < 0 ? -1 : 1;
  for (let n = 0; ; n++) {
    const offset = (n % 2 ? sign : -sign) * Math.ceil(n / 2);
    const point = childPosition(target, sideways, offset);
    if (isClear(point.x - source.x, point.y - source.y)) return point;
  }
}

// A near miss can slide along the closest free edge. A whole branch keeps its shape.
function fitBranch(move, { at, hit }, obstacle) {
  const corrections = ['x', 'y'].map(axis => {
    const gap = at[axis] - hit[axis];
    return { axis, offset: Math.sign(gap || 1) * CARD_SPACING[axis] - gap };
  }).sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset));
  for (const { axis, offset } of corrections) {
    if (Math.abs(offset) > 24) break;
    const dx = move.dx + (axis === 'x' ? offset : 0);
    const dy = move.dy + (axis === 'y' ? offset : 0);
    if (!obstacle(dx, dy)) return { ...move, dx, dy };
  }
  return { kind: 'blocked', reason: 'occupied', targetId: hit.id };
}

// All hit tests use the original drawing, including when a preview temporarily zooms out.
export function cardDropPlanner(draft, visible, id, { start, branch, snap }) {
  const source = visible.find(post => post.id === id);
  const family = subtreeIds(draft.posts, id);
  const ids = branch ? family : new Set([id]);
  const moving = visible.filter(p => ids.has(p.id));
  const others = visible.filter(p => !ids.has(p.id));
  const sideways = draft.orientation === 'horizontal';
  const reorder = snap && !branch && others.length ? rowDropPlanner(visible, id) : null;
  function obstacle(dx, dy) {
    for (const p of moving) {
      const at = { x: p.x + dx, y: p.y + dy };
      const hit = others.find(other => touchesCard(at, other));
      if (hit) return { at, hit };
    }
  }
  const slots = new Map();
  function dock(target) {
    if (family.has(target.id)) return { kind: 'blocked', targetId: target.id };
    if (!slots.has(target)) slots.set(target, dockingPoint(target, source, sideways, (dx, dy) => !obstacle(dx, dy)));
    const point = slots.get(target);
    return { kind: 'dock', parentId: target.id, ids, dx: point.x - source.x, dy: point.y - source.y };
  }
  return (dx, dy) => {
    const move = { kind: 'move', ids, dx, dy };
    if (!snap || !others.length) return move;
    const pointer = { x: start.x + dx, y: start.y + dy };
    const point = { x: source.x + dx, y: source.y + dy };
    const target = others.find(p => onConnector(p, pointer, sideways))
      ?? others.find(p => Math.abs(p.x - point.x) < 18 && Math.abs(p.y - point.y) < 18);
    if (target) return dock(target);
    const collision = obstacle(dx, dy);
    if (branch && collision) return fitBranch(move, collision, obstacle);
    if (!collision) {
      const leader = adjacentLeader(others, point, sideways, source.parentId);
      if (leader && !family.has(leader.id)) return dock(leader);
      if (dy >= CARD.height + 16 || (sideways && dx >= CARD.width + 16)) {
        return { ...move, kind: 'detach', parentId: '' };
      }
      // A detached post can subsequently be nudged without repacking the rest of the chart.
      if (!source.parentId && draft.manual) return move;
    }
    return reorder ? { kind: 'row', ...reorder(dx, dy) } : move;
  };
}

export function commitCardDrop(draft, id, drop) {
  if (drop.kind === 'blocked') return id;
  if (drop.kind === 'row') {
    applyRows(draft, drop.places);
  } else {
    draft.manual = true;
    movePosts(draft, drop.ids, drop.dx, drop.dy);
    releaseCoveredSlots(draft.posts, drop.ids);
    if (drop.parentId !== undefined) attach(draft, id, drop.parentId);
  }
  return id;
}
