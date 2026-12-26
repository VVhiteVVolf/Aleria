import {freeRoutes} from '../../../AleriaAlmanach/modules/battlefield/field-walk.js';
import {walkSpace} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {approachObject} from '../../../AleriaAlmanach/modules/battlefield/field-approach.js';
import {eachHex,metricPoint,neighbours} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {cellKey,coordinate} from '../../../AleriaAlmanach/modules/battlefield/field-geometry.js';

// The colour overlay samples rooms at field centres. Verify each entrance and
// interaction separately with the actual route finder, including narrow passages.
export function checkFreeRooms(map,entries,messages,marks){
  const space=walkSpace(map),centres=new Map(),origins=[];
  eachHex(map,p=>{
    const location=metricPoint(map,p);
    if(space.canStand(location))centres.set(cellKey(p),{p,location});
  });
  const seen=new Set(),pending=[];
  for(const entry of entries){
    const location=metricPoint(map,entry);
    if(!space.canStand(location)){
      messages.push('Eingang zu eng · '+coordinate(entry));continue;
    }
    if(origins.length&&!origins.some(q=>q.route(entry)))messages.push('Getrennter Eingang '+coordinate(entry));
    origins.push({map,t:entry,...freeRoutes(map,entry)});
    pending.push({p:entry,location});
  }
  for(const {p,location} of pending){
    for(const n of [p,...neighbours(p)]){
      const key=cellKey(n),next=centres.get(key);
      if(!next||seen.has(key)||!space.clear(location,next.location))continue;
      pending.push(next);seen.add(key);
    }
  }
  for(const key of centres.keys())if(!seen.has(key))marks.set(key,'#be3d40a6');
  return {paths:seen,missing:marks.size,canUse:p=>origins.some(q=>approachObject(q,q.t,p))};
}
