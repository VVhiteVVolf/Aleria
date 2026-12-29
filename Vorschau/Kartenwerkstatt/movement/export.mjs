import {dimensions,imagePosition} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {cellOutline} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {ruleFor} from '../field-features.mjs';
import {along,obstacle} from './clearance.mjs';
import {boundaries,polygon,region} from './terrain.mjs';

function addEdges(edges,points,kind){
  const key=p=>p.x.toFixed(7)+','+p.y.toFixed(7);
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    const k=kind+[key(a),key(b)].sort().join('/');
    if(!edges.delete(k))edges.set(k,obstacle(a,b,0,kind));
  }
}

// The image is the frame of reference. Equal pixel spans must cost the same
// horizontally and vertically, even on a map stretched to fit a hex export.
function traceGeometry(map){
  const width=dimensions(map).width*map.metresPerHex,height=width*map.height/map.width;
  const toMetres=p=>({x:p.x*width,y:p.y*height});
  const obstacles=[],closed=[],open=[],edges=new Map();
  for(const t of map.terrain||[]){
    if(t.kind==='clear')open.push(polygon(cellOutline(map,t,width,height),{}));
  }
  for(const item of map.items){
    if(item.hidden||item.type==='height'||item.type==='water'||ruleFor(item)==='door')continue;
    const p=toMetres(item);
    const kind=item.barrier||(item.obstacle==='cover'?'low':item.type==='wall'||item.obstacle==='wall'?'solid':'window');
    if(item.type==='wall'){
      const end=toMetres({x:item.x2,y:item.y2}),cuts=boundaries(open,p,end);
      for(let j=1;j<cuts.length;j++){
        const a=along(p,end,cuts[j-1]),b=along(p,end,cuts[j]),mid=along(a,b,.5);
        if(!open.some(t=>t.interval(mid,mid)))obstacles.push(obstacle(a,b,0,kind));
      }
    }else if(item.obstacle||item.casts&&item.barrier){
      const aspect=({column:.32,deadfall:.3,sarcophagus:.52,chest:.76})[item.type];
      if(aspect){
        const area=region(p,item.size,item.size*aspect,item.rotation||0,true,{});
        closed.push(area);addEdges(edges,area.points,kind);
      }else{
        const shape=obstacle(p,p,item.size/2,kind);
        if(item.type==='pillar')shape.feature='pillar';
        obstacles.push(shape);
      }
    }
  }
  obstacles.push(...edges.values());
  return {obstacles,closed,width};
}
// Preserve painted field masks. Door collision is owned by the live switch,
// so a closed door must never be baked into the permanent wall geometry.
export function freeProjection(field,map){
  const {obstacles,closed,width}=traceGeometry(map);
  field.movement='free';
  field.geometry={width,aspect:map.height/map.width,
    edges:obstacles.map(({a,b,kind,radius,feature})=>({a,b,kind,radius,...(feature?{feature}:{})})),
    solids:closed.map(({points})=>({points}))};
  const id=p=>p.x+','+p.y;
  const manual=new Set(field.terrain.filter(t=>['wall','blocked','low'].includes(t.kind)).map(id));
  for(const f of field.fixtures)if(f.kind==='door')manual.add(id(f));
  for(const obj of field.objects)if(!manual.has(id(obj)))obj.traced=true;
  const entries=new Map(field.entries.map(e=>[id(e),e]));
  const fixtures=new Map(field.fixtures.map(f=>[f.id,f]));
  const lamps=new Map(field.lights.map(l=>[l.owner,l]));
  for(const i of map.items){
    if(i.hidden)continue;
    const p=imagePosition(field,i.x,i.y);
    const gate=entries.get(id(p));
    if(gate&&gate.side===i.type)Object.assign(gate,p);
    const f=fixtures.get(i.id);
    if(f)Object.assign(f,p);
    const lamp=lamps.get('stamp:'+i.id);
    if(lamp)Object.assign(lamp,p);
    for(const line of i.contents||[]){
      const loot=field.loot.find(l=>l.id===i.id+'-'+line.line);
      if(loot)Object.assign(loot,p);
    }
  }
  return field;
}
