import {uid,clamp} from './catalog.mjs';
import {translated,duplicate} from './stamp-geometry.mjs';
import {dimensions,fieldPoint,centre} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {cellKey} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
const contains=(a,b,p)=>p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y);
export function roomAt(map,a,b){
  const size=dimensions(map);
  const items=map.items.filter(i=>!i.locked&&!i.hidden&&contains(a,b,i));
  const groups=new Set(items.map(i=>i.groupId).filter(Boolean));
  return {ids:map.items.filter(i=>items.includes(i)||groups.has(i.groupId)&&!i.locked).map(i=>i.id),
    tiles:(map.terrain||[]).filter(t=>{const c=centre(t,map);return contains(a,b,{x:c.x/size.width,y:c.y/size.height})})};
}
export function collectRoom(map,ids,tiles=[]){
  const size=dimensions(map);
  const items=map.items.filter(i=>ids.has(i.id)&&!i.locked);
  return structuredClone({mapId:map.id,items,tiles:tiles.map(p=>{
    const pt=centre(p,map);return {x:pt.x/size.width,y:pt.y/size.height,kind:p.kind};
  })});
}
export function shiftRoom(map,part,dx,dy,copy=false){
  if(copy&&map.items.length+part.items.length>2500)throw Error('Zu viele Ebenen.');
  const points=[...part.items,...part.items.filter(i=>i.type==='wall').map(i=>({x:i.x2,y:i.y2})),...part.tiles];
  if(!points.length)return [];
  const delta=(key,v)=>clamp(v,-Math.min(...points.map(p=>p[key])),1-Math.max(...points.map(p=>p[key])));
  dx=delta('x',dx);dy=delta('y',dy);
  const groups=new Map(),ids=new Map();
  const items=part.items.map(i=>{
    const next=copy?duplicate(i):structuredClone(i);
    if(copy&&i.groupId){
      if(!groups.has(i.groupId))groups.set(i.groupId,uid());
      next.groupId=groups.get(i.groupId);
    }
    ids.set(i.id,next.id);
    return Object.assign(next,translated(map,i,dx,dy));
  });
  for(const item of items){
    if(copy&&item.link&&ids.has(item.link)){item.link=ids.get(item.link);item.level=map.id}
    else if(copy&&item.link){delete item.link;delete item.level}
    if(copy)map.items.push(item);
    else Object.assign(map.items.find(i=>i.id===item.id),item);
  }
  if(part.tiles.length){
    const tiles=new Map((map.terrain||[]).map(t=>[cellKey(t),t]));
    if(!copy)for(const t of part.tiles)tiles.delete(cellKey(fieldPoint(map,t)));
    for(const t of part.tiles){
      const p=fieldPoint(map,{x:t.x+dx,y:t.y+dy});
      tiles.set(cellKey(p),{...p,kind:t.kind});
    }
    map.terrain=[...tiles.values()];
  }
  return items.map(i=>i.id);
}
