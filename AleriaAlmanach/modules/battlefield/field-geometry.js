import { distance, elevation, hexSteps, neighbours, rayCells, unit } from './field-hex.js';
export { distance } from './field-hex.js';
export const cellKey = ({ x, y }) => x + ',' + y;
export const sameCell = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;
export const point = ({ x, y }) => ({ x, y });
export const metres = n => Number(n.toFixed(2)).toLocaleString('de-DE') + ' m';
export const inBounds = (map, p) => Number.isInteger(p?.x) && Number.isInteger(p?.y)
  && p.x >= 0 && p.y >= 0 && p.x < map.cols && p.y < map.rows;
export const tokenAt = (map, p) => map.tokens.find(t => sameCell(t, p));
export const tokenFor = (map, id) => map?.tokens.find(t => t.id === id);
export const objectAt = (map, p) => map.objects.find(o => sameCell(o, p));
export const groundAt = (map, p) => map.ground.find(t => sameCell(t, p))?.kind || '';

export function freeCell(map, p, id) {
  return inBounds(map, p) && !objectAt(map, p) && !map.tokens.some(t => t.id !== id && sameCell(p, t));
}

export function sight(map, from, to) {
  const distant = hexSteps(from,to) > 1 || Math.abs(elevation(map,from)-elevation(map,to)) > unit(map);
  if (distant && groundAt(map, from) === 'poison') return { blocked:true };
  const horizon = Math.max(elevation(map, from), elevation(map, to)) + 1.5;
  function trace(bias) {
    let cover=false;
    for (const p of rayCells(from,to,bias)) {
      const kind=objectAt(map,p)?.kind;
      if (!inBounds(map,p) || elevation(map,p) > horizon || kind === 'wall' || (distant && groundAt(map,p) === 'poison')) return { blocked:true };
      if (kind === 'cover') cover=true;
    }
    return { blocked:false,cover };
  }
  const first=trace(1e-6);
  if (!first.blocked && !first.cover) return first;
  const second=trace(-1e-6);
  return first.blocked || !second.blocked && !second.cover ? second : first;
}

export function cellsIn(map, centre, radius, include = () => true) {
  const cells = [];
  for (let y = 0; y < map.rows; y++) for (let x = 0; x < map.cols; x++) {
    const p = { x, y };
    if (distance(p, centre, map) <= radius && include(p)) cells.push(p);
  }
  return cells;
}

export function stepCost(map, from, to, actorId) {
  if (hexSteps(from,to) !== 1 || !freeCell(map,to,actorId)) return Infinity;
  const difficult = p => ['ice', 'oil', 'mud', 'rough'].includes(groundAt(map, p));
  const climb = Math.max(0, elevation(map,to) - elevation(map,from));
  return unit(map) * (difficult(from) || difficult(to) ? 2 : 1) + climb;
}

// Single-source shortest paths for click, keyboard and drag. Never accept a client-supplied cost.
export function routes(map, token, budget) {
  const paths = new Map(), queue = [{ ...point(token), cost: 0, path: [] }];
  paths.set(cellKey(token), queue[0]);
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost);
    const at = queue.pop();
    if (paths.get(cellKey(at)) !== at) continue;
    for (const next of neighbours(at)) {
      const cost = at.cost + stepCost(map, at, next, token.id);
      if (cost > budget + 1e-8 || cost >= (paths.get(cellKey(next))?.cost ?? Infinity)) continue;
      const best = { ...next, cost, path: [...at.path, next] };
      paths.set(cellKey(next), best);
      queue.push(best);
    }
  }
  return paths;
}
