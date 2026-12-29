import {isFree,metricSize,metricPoint,onMap,rayCells,neighbours,validPosition} from './field-hex.js';
import {cellOutline,reachMetres,walkSpace,bodySize} from './field-metric.js';
import {polygon,boundaries,measurePath} from './field-regions.js';
import {along,epsilon,exitPoint,length} from './field-clearance.js';

const key=p=>p.x+','+p.y;
const valid=(map,p)=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&p.x>=0&&p.x<map.cols&&p.y>=0&&p.y<map.rows&&validPosition(map,p);
export function costAreas(map){
  const {width,height}=metricSize(map),cells=new Map();
  function add(p,values){
    const id=key(p);
    if(!cells.has(id))cells.set(id,polygon(cellOutline(map,p,width,height),{}));
    Object.assign(cells.get(id),values);
  }
  for(const p of map.heights||[])add(p,{z:p.z});
  for(const p of map.terrain||[])if(!['blocked','wall','low'].includes(p.kind))add(p,{kind:p.kind});
  for(const p of map.ground||[])add(p,{ground:p.kind});
  return [...cells.values()];
}

// A path on the wire contains bends, never an authoritative cost or cell list.
// Intersect it with the original painted masks, retaining even short crossings.
function crossed(map,start,end,a,b,cache){
  const {width,height}=metricSize(map),near=new Map();
  for(const q of [start,...rayCells(start,end)]){
    for(const p of [q,...neighbours(q)]){
      const id=key(p);
      if(near.has(id)||!valid(map,p))continue;
      if(!cache.has(id))cache.set(id,polygon(cellOutline(map,p,width,height),{}));
      near.set(id,cache.get(id));
    }
  }
  const cuts=boundaries([...near.values()],a,b),result=[];
  let last=key(start);
  for(let i=1;i<cuts.length;i++){
    const t=(cuts[i-1]+cuts[i])/2,id=key(onMap(map,along(a,b,t)));
    if(id!==last)result.push(t);
    last=id;
  }
  return result;
}

export function tracePath(map,actor,path){
  if(!isFree(map))return path;
  const samples=[],cache=new Map();
  let start=actor;
  for(const end of path){
    if(!valid(map,end))throw Error('Ungültiger Wegpunkt auf der freien Karte.');
    const a=metricPoint(map,start),b=metricPoint(map,end),d=length(a,b);
    if(d<epsilon){start=end;continue}
    const cuts=crossed(map,start,end,a,b,cache);
    // Stop exactly at the edge for an interrupt, including a long pass-by.
    for(const other of map.tokens){
      if(other.id===actor.id||other.extra||other.active===false||other.partyId===actor.partyId)continue;
      const center=metricPoint(map,other);
      for(const rings of [1,2]){
        const exit=exitPoint(a,b,center,reachMetres(map,actor,other,rings));
        if(exit)cuts.push(length(a,exit)/d);
      }
    }
    let previous=0;
    for(const t of cuts.sort((x,y)=>x-y)){
      if(t-previous<1e-8||t>=1-1e-8)continue;
      samples.push(onMap(map,along(a,b,t)));previous=t;
    }
    samples.push(onMap(map,b));
    if(samples.length>4096)throw Error('Zu viele Wegabschnitte. Teile den Weg auf.');
    start=end;
  }
  return samples;
}

function measure(map,actor,profile){
  const space=walkSpace(map,actor,profile),world={areas:costAreas(map)};
  const origin=metricPoint(map,actor);
  function check(way){
    const points=[origin];
    for(const p of way){
      const next=metricPoint(map,p);
      if(!space.clear(points.at(-1),next))throw Error('Der Weg ist für diese Standfläche versperrt.');
      points.push(next);
    }
    const result=measurePath(world,points,profile);
    if(result.error)throw Error(result.error);
    return result.cost;
  }
  function route(p){
    if(!valid(map,p))return;
    const end=metricPoint(map,p);
    if(length(origin,end)<epsilon)return {path:[],cost:0};
    const steps=space.route(origin,end);
    if(!steps)return;
    const path=steps.map(v=>onMap(map,v));
    const result=measurePath(world,[origin,...steps],profile);
    if(result.error)return;
    return {path,cost:result.cost,parts:result.parts};
  }
  return {route,check};
}

export function walkCost(map,actor,path,profile){
  if(!path.length)return 0;
  if(path.some(p=>!valid(map,p)))throw Error('Ungültiger Wegpunkt.');
  return measure(map,actor,profile).check(path);
}

export function freeRoutes(map,actor,profile){
  const {route}=measure(map,actor,profile);
  return {route,diameter:bodySize(actor,profile)};
}
