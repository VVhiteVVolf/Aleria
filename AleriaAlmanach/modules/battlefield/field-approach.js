import {metricPoint,onMap} from './field-hex.js';
import {around} from './field-clearance.js';
import {sight,distance} from './field-geometry.js';
import {reachMetres} from './field-metric.js';

// For painted objects approach the nearest accessible edge, never their centre
// when that would put the actor inside a chest, column or wall.
export function approachObject(table,t,target){
 const m=table.map,p=metricPoint(m,target),a=metricPoint(m,t);
 const angle=Math.atan2(a.y-p.y,a.x-p.x),candidates=[];
 const limit=reachMetres(m,t,target);
 for(const radius of [limit-.04,limit*.68,limit*.44]){
  for(let n=0;n<16;n++){
   const q=onMap(m,around(p,radius,angle+n*Math.PI/8));
   if(distance(q,target,m)>limit||sight(m,q,target).blocked)continue;
   candidates.push(q);
  }
 }
 candidates.push(target);
 candidates.sort((v,w)=>distance(v,t,m)-distance(w,t,m));
 let best;
 for(const p of candidates){
  if(best&&best.cost<distance(t,p,m))break;
  const r=table.route(p);
  if(r&&(!best||r.cost<best.cost))best=r;
 }
 return best;
}
