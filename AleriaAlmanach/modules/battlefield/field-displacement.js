import {walkSpace} from './field-metric.js';
import {tracePath} from './field-walk.js';
import {metricPoint,onMap,isFree,neighbours,unit,vector} from './field-hex.js';
import {distance,point,relocate,sameCell,stepCost,tokenFor} from './field-geometry.js';
import {firstFixture} from './field-fixtures.js';

// A displacement uses physical distance, never the victim's remaining movement budget.
export function forcedSteps(map,token,source,meters,push,axis=vector(source,token,map)) {
  if(isFree(map)){
    const d=Math.hypot(axis.x,axis.y)*(push?1:-1);
    if(!d||!meters)return [];
    const start=metricPoint(map,token),space=walkSpace(map,token);
    const pos=k=>({x:start.x+axis.x*k/d,y:start.y+axis.y*k/d});
    let lo=0,hi=meters;
    if(space.clear(start,pos(hi)))lo=hi;
    else for(let j=0;j<24;j++){
      const mid=(lo+hi)/2;
      if(space.clear(start,pos(mid)))lo=mid;else hi=mid;
    }
    return lo<1e-6?[]:tracePath(map,token,[onMap(map,pos(lo))]);
  }
  const position = point(token);
  const score = p => {
    const ray = vector(position,p);
    return (axis.x*ray.x + axis.y*ray.y) * (push ? 1 : -1);
  };
  const path = [];
  if (!axis.x && !axis.y) return path;
  for (let left = meters; left + 1e-8 >= unit(map); left -= unit(map)) {
    const next = neighbours(position).sort((a,b) => score(b)-score(a))[0];
    if (!Number.isFinite(stepCost(map,position,next,token.id))) break;
    Object.assign(position,next);
    path.push(next);
  }
  return path;
}

function requests(map,hits) {
  const pending = [];
  for (const {info,resolution,order} of hits) {
    if (!info || info.remoteTarget || resolution.actionType==='channeling') continue;
    const rows = resolution.effectResults || [];
    if (info.spec.id==='beschwoerung-nebelschritt' && order?.aim &&
        !rows.some(row=>row.effect?.type==='move' && row.applied===false)) {
      pending.push({token:info.from,kind:'blink',landing:point(order.aim)});
    }
    for (const {effect,applied} of rows) {
      if (applied===false || effect?.type!=='move' || !['push','pull'].includes(effect.movementKind)) continue;
      const token = tokenFor(map,effect.target==='self' ? info.from.id : info.target.id);
      // A wave carries creatures parallel to its chosen heading, even when it reaches its caster.
      if (!token || !info.waveAxis && (isFree(map)?!distance(token,info.from,map):sameCell(token,info.from))) continue;
      pending.push({token,source:info.from,kind:effect.movementKind,axis:info.waveAxis,
        meters:Math.min(60,Math.abs(effect.movementMeters || 0)),range:info.waveDepth ?? distance(info.from,token,map)});
    }
  }
  // Release the outermost spaces first. A resisting or obstructed creature still blocks the next one.
  if (pending.length>1 && pending.every(r=>r.kind==='push' && r.source.id===pending[0].source.id))
    pending.sort((a,b)=>b.range-a.range);
  return pending;
}

// Hidden scene triggers stay on the server. Resolve each stop before reserving the next path.
export function displace(map,hits,hiddenStop) {
  const moves = [];
  for (const {token,kind,source,meters,landing,axis} of requests(map,hits)) {
    const from = point(token);
    const path = landing ? [landing] : forcedSteps(map,token,source,meters,kind==='push',axis);
    if (!path.length) continue;
    const stop = Math.min(firstFixture(map,path),hiddenStop?.(from,path,token.id) ?? Infinity);
    if (stop<Infinity) path.length=stop;
    const to = path.at(-1);
    if(!to)continue;
    relocate(token,to);
    moves.push({id:token.id,kind,from,to,path,cost:0,...(stop<Infinity ? {stopped:true} : {})});
  }
  return moves;
}
