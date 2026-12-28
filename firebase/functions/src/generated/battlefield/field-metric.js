import {centre,dimensions,hexHeight,isFree,metricPoint,metricSize,unit} from './field-hex.js';
import {obstacle,traceShot,epsilon,length} from './field-clearance.js';
import {polygon} from './field-regions.js';
import {navigatorFor} from './field-navigation.js';
import {travelTraits} from './field-travel.js';

// Only numeric artwork geometry is transferred, never editor objects, notes or scripts.
export function readGeometry(value){
  const check=ok=>{if(!ok)throw Error('Ungültige Geometrie der freien Karte.')};
  const {aspect,width,edges,solids}=value;
  check(Number.isFinite(width)&&width>0&&width<=1e5&&Number.isFinite(aspect)&&aspect>0&&aspect<=16384);
  check(Array.isArray(edges)&&edges.length<=10000&&Array.isArray(solids)&&solids.length<=2500);
  const number=v=>{check(Number.isFinite(v)&&Math.abs(v)<2e9);return v};
  const pos=p=>({x:number(p?.x),y:number(p?.y)});
  return {aspect,width,edges:edges.map(s=>{
    check(['solid','window','low','mirror'].includes(s?.kind)&&number(s.radius)>=0);
    const a=pos(s.a),b=pos(s.b);
    check(!s.radius||a.x===b.x&&a.y===b.y);
    return {a,b,radius:s.radius,kind:s.kind,...(s.feature==='pillar'?{feature:'pillar'}:{})};
  }),solids:solids.map(row=>{
    check(Array.isArray(row?.points)&&row.points.length===4);
    return {points:row.points.map(pos)};
  })};
}

export function cellOutline(map,p,width,height){
  const c=centre({x:p.x,y:p.y},map),d=dimensions(map);
  return [[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]].map(([u,v])=>
    ({x:(c.x+u/2)*width/d.width,y:(c.y+v*hexHeight/4)*height/d.height}));
}

// Keep the authored footprint intact when a rider dismounts. All observers
// use the same mounted state, including collision checks for stationary figures.
export function syncRiders(map,profileFor) {
  if (!isFree(map) || !profileFor) return;
  for (const token of map.tokens) {
    if (token.extra) continue;
    const profile=profileFor(token.id);
    if (profile) token.riding=travelTraits(profile).ride;
  }
}

export function bodySize(t,profile){
  const mounted=profile ? travelTraits(profile).ride : t?.riding;
  return Math.max(t?.diameter??1,mounted?2:0);
}
export function reachMetres(map,a,b,rings=1){
  if(!isFree(map))return rings*unit(map);
  return 1.5*rings+(bodySize(a)+bodySize(b)-2)/2;
}

function assemble(map){
  const {width,height}=metricSize(map),art=map.geometry;
  const scale=art?width/art.width:1;
  const convert=p=>({x:p.x*scale,y:p.y*scale});
  const obstacles=[],closed=[];
  for(const s of art?.edges||[]){
    const a=convert(s.a);
    obstacles.push({...obstacle(a,s.radius?a:convert(s.b),s.radius*scale,s.kind),feature:s.feature});
  }
  for(const row of art?.solids||[])closed.push(polygon(row.points.map(convert),{}));
  const edges=new Map();
  for(const o of map.objects||[]){
    if(art&&o.traced)continue;
    const kind=o.kind==='cover'?'low':o.kind==='wall'&&o.feature!=='window'?'solid':'window';
    if(o.feature==='pillar'||o.u!=null||!['wall','cover','block'].includes(o.kind)){
      const c=metricPoint(map,o);
      obstacles.push({...obstacle(c,c,unit(map)*.47,kind),feature:o.feature});
      continue;
    }
    const corners=cellOutline(map,o,width,height);
    closed.push(polygon(corners,{}));
    const key=p=>p.x.toFixed(7)+','+p.y.toFixed(7);
    for(let i=0;i<6;i++){
      const a=corners[i],b=corners[(i+1)%6],id=kind+[key(a),key(b)].sort().join('/');
      if(!edges.delete(id))edges.set(id,obstacle(a,b,0,kind));
    }
  }
  obstacles.push(...edges.values());
  const forbidden=closed.length?p=>closed.some(t=>t.interval(p,p)):null;
  return {width,height,obstacles,forbidden};
}

// One projection per terrain revision. Never cache tokens, visibility or effects.
const shapes=new WeakMap();
export function metricWorld(map){
  const previous=shapes.get(map);
  const key=[map.cols,map.rows,unit(map),map.gridOffset?.x,map.gridOffset?.y,map.objects.length].join('/');
  if(previous?.objects===map.objects&&previous.geometry===map.geometry&&previous.key===key)return previous.world;
  const world=assemble(map);
  shapes.set(map,{world,key,objects:map.objects,geometry:map.geometry});
  return world;
}
export function walkSpace(map,token,profile){
  const world=metricWorld(map),shapes=world.obstacles.slice();
  for(const other of map.tokens){
    if(other.id===token?.id)continue;
    const c=metricPoint(map,other);
    shapes.push(obstacle(c,c,bodySize(other)/2,'body'));
  }
  return navigatorFor(world,bodySize(token,profile)/2,shapes);
}
export function fits(map,p,id,profile){
  const actor=map.tokens.find(t=>t.id===id)||{id,diameter:p.diameter};
  return walkSpace(map,actor,profile).canStand(metricPoint(map,p));
}

export function metricTrace(map,a,b){
  const from=metricPoint(map,a),to=metricPoint(map,b);
  const result=traceShot(metricWorld(map).obstacles,from,to);
  if(result.blocked&&length(result.end,to)<epsilon&&length(from,to)>epsilon)result.blocked=false;
  return result;
}
