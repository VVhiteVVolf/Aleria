import {dimensions,scaleFromDistance} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
export {cellOutline as hexOutline} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {cellOutline} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {ruleFor} from '../field-features.mjs';
import {ratio} from '../terrain.mjs';
import {along,obstacle} from './clearance.mjs';
import {boundaries,polygon,region} from './terrain.mjs';

export function imageCalibration(map,a,b,metres){
  const pixels=Math.hypot((b.x-a.x)*map.width,(b.y-a.y)*map.height);
  return scaleFromDistance(pixels*dimensions(map).width/map.width,metres);
}

function tileShape(map,tile,width,height){
  return polygon(cellOutline(map,tile,width,height),
    {kind:tile.kind,ground:['ice','mud','oil'].includes(tile.kind)?tile.kind:''});
}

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
export function buildWorld(map){
  const width=dimensions(map).width*map.metresPerHex,height=width*map.height/map.width;
  const toMetres=p=>({x:p.x*width,y:p.y*height}),toImage=p=>({x:p.x/width,y:p.y/height});
  const obstacles=[],areas=[],closed=[],open=[],edges=new Map();
  for(const t of map.terrain||[]){
    const tile=tileShape(map,t,width,height);
    if(t.kind==='clear')open.push(tile);
    else if(['blocked','low','wall'].includes(t.kind)){
      closed.push(tile);
      addEdges(edges,tile.points,t.kind==='wall'?'solid':t.kind==='low'?'low':'window');
    }else areas.push(tile);
  }
  for(const item of map.items){
    if(item.hidden)continue;
    const p=toMetres(item),door=ruleFor(item)==='door';
    if(door&&item.on)continue;
    if(item.type==='height'||item.type==='water'){
      areas.push(region(p,item.size,item.size*ratio(item),item.rotation||0,item.shape==='box',
        item.type==='height'?{z:item.z}:{ground:'wet'}));
      continue;
    }
    const kind=item.barrier||(item.obstacle==='cover'?'low':door||item.type==='wall'||item.obstacle==='wall'?'solid':'window');
    if(item.type==='wall'){
      const end=toMetres({x:item.x2,y:item.y2}),cuts=boundaries(open,p,end);
      for(let j=1;j<cuts.length;j++){
        const a=along(p,end,cuts[j-1]),b=along(p,end,cuts[j]),mid=along(a,b,.5);
        if(!open.some(t=>t.interval(mid,mid)))obstacles.push(obstacle(a,b,0,kind));
      }
    }else if(door||item.obstacle||item.casts&&item.barrier){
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
  const forbidden=closed.length?p=>closed.some(t=>t.interval(p,p)):null;
  const entry=map.items.find(i=>i.type==='party'&&!i.hidden);
  return {width,height,toMetres,toImage,obstacles,areas,closed,forbidden,entry:toMetres(entry||{x:.5,y:.5})};
}
