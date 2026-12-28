import {isFree,metricPoint,onMap,precise,validPosition} from './field-hex.js';
import {fits,metricTrace,bodySize} from './field-metric.js';
import { crossingCost, travelTraits } from './field-travel.js';
import { distance, elevation, hexSteps, neighbours, rayCells, unit } from './field-hex.js';
export { distance } from './field-hex.js';
export const coordinate = p => (p.x<26?'':String.fromCharCode(64+Math.floor(p.x/26)))+
  String.fromCharCode(65+p.x%26)+(p.y+1);
export const cellKey = ({ x, y }) => x + ',' + y;
export const sameCell = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;
export const point = p => precise(p) ? {x:p.x,y:p.y,u:p.u,v:p.v} : {x:p.x,y:p.y};
export function relocate(token,p){
  if(!precise(p)){delete token.u;delete token.v}
  Object.assign(token,point(p));
  return token;
}
export const metres = n => Number(n.toFixed(2)).toLocaleString('de-DE') + ' m';
export function positionLabel(map,p){
  if(!isFree(map))return coordinate(p);
  const a=metricPoint(map,p);
  return metres(a.x)+' / '+metres(a.y);
}
export const inBounds = (map, p) => Number.isInteger(p?.x) && Number.isInteger(p?.y)
  && p.x >= 0 && p.y >= 0 && p.x < map.cols && p.y < map.rows && validPosition(map,p);
export const tokenAt = (map,p) => {
  if(!isFree(map)||!precise(p))return map.tokens.find(t=>sameCell(t,p));
  const q=metricPoint(map,p);
  return map.tokens.find(t=>{
    const a=metricPoint(map,t);
    return Math.hypot(q.x-a.x,q.y-a.y)<=bodySize(t)/2+1e-7;
  });
};
export const tokenFor = (map, id) => map?.tokens.find(t => t.id === id);
export const objectAt = (map, p) => map.objects.find(o => sameCell(o, p));
export const groundAt = (map, p) => map.ground.find(t => sameCell(t, p))?.kind || '';

export function freeCell(map, p, id) {
  if(isFree(map))return inBounds(map,p)&&fits(map,p,id);
  return inBounds(map, p) && !objectAt(map, p) && !map.tokens.some(t => t.id !== id && sameCell(p, t));
}

const obstacleLabels = { wall:'Mauer', pillar:'Säule', poison:'Giftwolke', height:'Geländekante', edge:'Kartenrand' };
export const sightObstacle = (hit,map) => obstacleLabels[hit.kind] + (isFree(map) ? ' bei ' : ' auf ') + positionLabel(map,hit);
const blockedAt = (p,kind) => ({ blocked:true, obstacle:{...point(p),kind} });

// Keep the first obstruction on the very ray used for the roll. A hex edge
// has two valid traces, so a second, unobstructed trace still takes priority.
export function sight(map, from, to) {
  if(isFree(map)){
    const beam=metricTrace(map,from,to);
    if(beam.blocked){
      const p=onMap(map,beam.end);
      return blockedAt(p,beam.feature==='pillar'?'pillar':'wall');
    }
    const distant=distance(from,to,map)>1.5;
    const start=elevation(map,from),rise=elevation(map,to)-start;
    if(distant&&groundAt(map,from)==='poison')return blockedAt(from,'poison');
    if(map.heights?.length||map.ground.some(o=>o.kind==='poison')){
      const count=Math.max(1,hexSteps(from,to));
      for(const q of rayCells(from,to)){
        if(elevation(map,q)>start+1.5+rise*hexSteps(from,q)/count)return blockedAt(q,'height');
        if(distant&&groundAt(map,q)==='poison')return blockedAt(q,'poison');
      }
    }
    return {blocked:false,cover:beam.cover,coverAt:beam.cover?onMap(map,beam.coverAt):undefined};
  }
  const distant = hexSteps(from,to) > 1 || Math.abs(elevation(map,from)-elevation(map,to)) > unit(map);
  if (distant && groundAt(map, from) === 'poison') return blockedAt(from,'poison');
  const start=elevation(map,from),rise=elevation(map,to)-start;
  const length=Math.max(1,hexSteps(from,to));
  function trace(bias) {
    let coverAt;
    for (const p of rayCells(from,to,bias)) {
      if (!inBounds(map,p)) return blockedAt(p,'edge');
      const obj=objectAt(map,p);
      if (obj?.kind === 'wall') return blockedAt(p,obj.feature==='pillar' ? 'pillar' : 'wall');
      const horizon=start+1.5+rise*hexSteps(from,p)/length;
      if (elevation(map,p) > horizon) return blockedAt(p,'height');
      if (distant && groundAt(map,p)==='poison') return blockedAt(p,'poison');
      if (obj?.kind === 'cover') coverAt ??= p;
    }
    return { blocked:false,cover:!!coverAt,coverAt };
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

export function stepCost(map, from, to, actorId, profile) {
  if (hexSteps(from,to) !== 1 || !freeCell(map,to,actorId)) return Infinity;
  const mode=p=>map.terrain?.find(t=>sameCell(t,p))?.kind;
  return crossingCost(map,travelTraits(profile),groundAt(map, from),groundAt(map,to),elevation(map,from),elevation(map,to),mode(from),mode(to));
}

// Build once per search, never cache across edits, movement or expiring surfaces.
// The caller enumerates neighbours; submitted paths still go through stepCost.
function neighbourCost(map, actorId,profile) {
  const traits=travelTraits(profile),terrain=new Map((map.terrain||[]).map(t=>[cellKey(t),t.kind]));
  const blocked = new Set(map.objects.map(cellKey));
  for (const token of map.tokens) if (token.id !== actorId) blocked.add(cellKey(token));
  const ground = new Map(map.ground.map(tile => [cellKey(tile), tile.kind]));
  const heights = new Map((map.heights || []).map(tile => [cellKey(tile), tile.z]));
  return (from, to) => {
    if (!inBounds(map, to)) return Infinity;
    const end = cellKey(to);
    if (blocked.has(end)) return Infinity;
    const start = cellKey(from);
    return crossingCost(map, traits,ground.get(start),ground.get(end),heights.get(start)||0,heights.get(end)||0,terrain.get(start),terrain.get(end));
  };
}

// Single-source shortest paths for click, keyboard and drag. Never accept a client-supplied cost.
export function routes(map, token, budget,profile) {
  const paths = new Map(), queue = [{ ...point(token), cost: 0, path: [] }];
  const costOf = neighbourCost(map, token.id,profile);
  paths.set(cellKey(token), queue[0]);
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost);
    const at = queue.pop();
    if (paths.get(cellKey(at)) !== at) continue;
    for (const next of neighbours(at)) {
      const cost = at.cost + costOf(at, next);
      if (cost > budget + 1e-8 || cost >= (paths.get(cellKey(next))?.cost ?? Infinity)) continue;
      const best = { ...next, cost, path: [...at.path, next] };
      paths.set(cellKey(next), best);
      queue.push(best);
    }
  }
  return paths;
}
