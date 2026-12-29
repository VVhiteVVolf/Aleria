import {lightDuration} from '../../AleriaAlmanach/modules/battlefield/field-light.js';
import {definition} from './catalog.mjs';
import {bearing,lightShape} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {eachHex,dimensions,fieldPoint,imagePoint,hexHeight,centre} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {cellKey} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {terrainTypes} from '../../AleriaAlmanach/modules/battlefield/field-travel.js';

export function ruleFor(item){
  if(item.rule)return item.rule;
  if(item.source&&item.type!=='glow')return 'light';
  if(definition(item)?.group==='loot'&&item.type!=='purse')return 'chest';
  return ({lever:'lever',plate:'plate',trapdoor:'door',spikegrate:'trap',sunwheel:'lever'})[item.type]||'';
}
export function fixtureOf(map,item,pos){
  const kind=ruleFor(item);
  if(!kind||kind==='none'||item.secret)return;
  const target=map.items.find(i=>i.id===item.link);
  return {...pos,kind,id:item.id,on:!!item.on,
    ...(item.source?{source:item.source,seconds:lightDuration(item.source,item.seconds),...lightShape(item.angle,bearing(item.rotation+(item.bearing??0)))}:{}),
    ...(item.trigger?{trigger:item.trigger}:{}),...(kind==='lock'?{dc:item.dc||12}:{}),
    ...(item.link&&!target?.secret?{link:item.link,level:item.level}:{})};
}
// Rasterize elongated props in their own local axes. Painting overrides the inferred footprint.
export function footprint(map,item,point){
  const result=new Map([[cellKey(point),point]]);
  const size=item.size/map.metresPerHex;
  if(size<2||item.type==='wall'||!definition(item)?.src)return [...result.values()];
  const aspect=({column:.32,deadfall:.3,sarcophagus:.52,chest:.76})[item.type]||.86;
  const theta=item.rotation*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
  const dims=dimensions(map);
  eachHex(map,(p,x,y)=>{
    const u=(x-item.x)*dims.width,v=(y-item.y)*dims.height;
    if(Math.abs(c*u+s*v)<=size/2&&Math.abs(c*v-s*u)<=Math.max(.5,size*aspect/2))result.set(cellKey(p),p);
  });
  return [...result.values()];
}
export function territory(map,cells,water){
  const out=[];
  for(const p of map.terrain||[]){
    if(p.x>=map.cols||p.y>=map.rows)continue;
    const k=cellKey(p);
    if(p.kind==='clear'){cells.delete(k);water.delete(k);continue}
    if(!Object.hasOwn(terrainTypes,p.kind))continue;
    if(['blocked','low','wall'].includes(p.kind))cells.set(k,{x:p.x,y:p.y,kind:({blocked:'block',low:'cover',wall:'wall'})[p.kind],painted:true,...(p.kind==='low'?{feature:'low'}:{})});
    if(['fire','poison','lightning','ice','mud','oil'].includes(p.kind))water.set(k,{x:p.x,y:p.y,kind:p.kind,seconds:0});
    if(p.kind==='swim')water.set(k,{x:p.x,y:p.y,kind:'wet',painted:true,seconds:0});
    out.push(p);
  }
  return out;
}
// Painted territories follow the image in the workshop. Live scenes instead
// retain the hex coordinates used by existing comments and trigger bindings.
export function alignTerritory(before,after){
  if(!before?.terrain?.length)return;
  const old=new Map(before.terrain.map(t=>[cellKey(t),t.kind])),tiles=new Map();
  eachHex(after,(p,x,y)=>{
    const kind=old.get(cellKey(fieldPoint(before,{x,y})));
    if(kind)tiles.set(cellKey(p),{...p,kind});
  });
  for(const t of before.terrain){
    const p=fieldPoint(after,imagePoint(before,t)),k=cellKey(p);
    if(!tiles.has(k))tiles.set(k,{...p,kind:t.kind});
  }
  after.terrain=[...tiles.values()];
}

// Cancel internal edges so a continuous painted wall casts only one silhouette.
export function paintedEdges(map,solid,low){
  if(!map.terrain?.length)return;
  const size=dimensions(map),w=map.width/size.width,h=map.height/size.height;
  const segments={wall:new Map(),low:new Map()};
  for(const tile of map.terrain){
    if(!['wall','low'].includes(tile.kind))continue;
    const c=centre(tile,map),out=segments[tile.kind];
    const corners=[[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]];
    const pos=([u,v])=>[(c.x+u/2)*w,(c.y+v*hexHeight/4)*h];
    for(const [i,p] of corners.entries()){
      const q=corners[(i+1)%6],line=[...pos(p),...pos(q)];
      const key=[line[0]+line[2],line[1]+line[3]].map(n=>n.toFixed(5)).join(',');
      if(!out.delete(key))out.set(key,line);
    }
  }
  solid.push(...segments.wall.values());low.push(...segments.low.values());
}
