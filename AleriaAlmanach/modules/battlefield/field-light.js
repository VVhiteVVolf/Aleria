import { cellKey, sameCell, tokenFor } from './field-geometry.js';
import {inBeam,bearing} from './field-environment.js';
import {metricTrace} from './field-metric.js';
import { isFree, precise, distance, rayCells, vector } from './field-hex.js';

export const LIGHT_LEVELS = Object.freeze({ bright:'Licht', dim:'Halblicht', dark:'Dunkel' });
// All distances are in metres. outer is the total radius including the penumbra.
export const LIGHT_SOURCES = Object.freeze({
  torch: { label:'Fackel', inner:3, outer:6 },
  lantern: { label:'Laterne', inner:4, outer:8 },
  light: { label:'Licht', inner:6, outer:12, seconds:3600 },
  flame: { label:'Dauerhafte Flamme', inner:6, outer:12 },
  daylight: { label:'Tageslicht', inner:18, outer:18, seconds:3600 },
  darkness: { label:'Magische Dunkelheit', inner:4.5, outer:4.5, seconds:600 },
  fire: { label:'Feuerschein', inner:1, outer:3 },
  lightning: { label:'Blitzlicht', inner:2, outer:4 },
});
// In field snapshots zero denotes persistent light. Old torch timers are ignored.
export const lightDuration = (kind,seconds) => kind==='torch' ? 0 : seconds ?? LIGHT_SOURCES[kind].seconds ?? 0;
export const sourcePosition = (map,source) => source.carrier ? tokenFor(map,source.carrier) : source;
export const lightsAt = (map,p) => (map.lights || []).filter(s => sameCell(sourcePosition(map,s),p));

// Index solid terrain once per projection. Smoke can obscure a target without extinguishing a flame.
export function lightField(map) {
  const solids=new Set(),low=new Set(),mirrors=[],windows=new Set();
  for(const o of map.objects){
    if(o.kind==='wall'&&o.feature!=='window')solids.add(cellKey(o));
    if(o.feature==='low')low.add(cellKey(o));
    if(o.feature==='window')windows.add(cellKey(o));
    if(o.feature==='mirror')mirrors.push(o);
  }
  const zones=new Map((map.lightZones||[]).map(p=>[cellKey(p),p.level]));
  const lamps=(map.lights||[]).map(source=>({source,pos:sourcePosition(map,source),rule:LIGHT_SOURCES[source.kind]})).filter(s=>s.pos);
  const sources=lamps.concat(map.ground.filter(p=>p.kind==='fire'||p.kind==='lightning')
    .map(p=>({source:p,pos:p,rule:LIGHT_SOURCES[p.kind]})));
  const hasVeil=sources.some(s=>s.source.kind==='darkness');
  const heights=new Map((map.heights||[]).map(p=>[cellKey(p),p.z]));
  const z=p=>heights.get(cellKey(p))||0;
  function transmission(pos,p,reflector=false,personal=false){
    if(isFree(map)){
      const trace=metricTrace(map,pos,p);
      if(trace.blocked)return 0;
      const horizon=Math.max(z(pos),z(p))+1.5;
      if((heights.size||personal&&windows.size)&&rayCells(pos,p).some(q=>z(q)>horizon||personal&&windows.has(cellKey(q))))return 0;
      return trace.cover?.5:1;
    }
    if((!solids.size&&!low.size&&!heights.size&&!(personal&&windows.size))||sameCell(pos,p))return 1;
    const horizon=Math.max(z(pos),z(p))+1.5;
    let best=0;
    for(const bias of [1e-6,-1e-6]){
      let strength=1;
      for(const q of rayCells(pos,p,bias)){
        if(reflector&&sameCell(p,q))break;
        const key=cellKey(q);
        if(solids.has(key)||personal&&windows.has(key)||z(q)>horizon){strength=0;break}
        if(low.has(key))strength=.5;
      }
      best=Math.max(strength,best);
      if(best===1)break;
    }
    return best;
  }
  const reaches=(a,b)=>transmission(a,b)>0;
  function beam(source,pos,p){
    if(!source.angle)return true;
    const v=vector(pos,p,map);
    return inBeam(source,v.x,v.y);
  }
  // Diffuse, single-bounce light returns to the illuminated side of a mirror.
  // Never create another gameplay source or amplify a magical veil.
  const directCount=sources.length;
  for(const pos of mirrors){
    let best=0,reflection;
    for(const lamp of lamps){
      if(lamp.source.kind==='darkness'||sameCell(lamp.pos,pos))continue;
      const r=(lamp.rule.outer-distance(lamp.pos,pos,map))*.65;
      if(r<=best||!beam(lamp.source,lamp.pos,pos)||!transmission(lamp.pos,pos,true))continue;
      const v=vector(pos,lamp.pos,map);
      best=r;reflection={source:{kind:'reflection',angle:140,bearing:bearing(Math.atan2(v.x,-v.y)*180/Math.PI)},pos,
        rule:{inner:-1,outer:r}};
    }
    if(reflection)sources.push(reflection);
    if(sources.length>=directCount+64)break;
  }
  const cache=new Map();
  function sample(p){
    const zone=cellKey(p),key=precise(p)?p.u+","+p.v+"@":zone;
    if(cache.has(key))return cache.get(key);
    let level=zones.get(zone)||map.ambient||'bright',veil=false,sunlight=false;
    for(const {source,pos,rule} of sources){
      if(level==='bright'&&!hasVeil)break;
      const v=vector(pos,p,map),d=Math.hypot(v.x,v.y,z(p)-z(pos));
      if(d>rule.outer+1e-8||!inBeam(source,v.x,v.y))continue;
      const strength=transmission(pos,p);
      if(!strength)continue;
      if(source.kind==='darkness'){veil=true;continue}
      if(source.kind==='daylight')sunlight=true;
      if(d<=rule.inner+1e-8&&strength===1)level='bright';
      else if(level==='dark')level='dim';
    }
    const result={level:veil&&!sunlight?'dark':level,veiled:veil&&!sunlight};
    cache.set(key,result);
    return result;
  }
  const at=p=>sample(p).level;
  const perceived=(p,eye)=>eye&&!sample(eye).veiled&&!sample(p).veiled&&transmission(eye,p,false,true)?'bright':at(p);
  // Magical darkness blocks a spell's sight line, even from a neighbouring field.
  const veiled=p=>sample(p).veiled;
  const veiledBetween=(a,b)=>hasVeil&&(veiled(a)||veiled(b)||
    rayCells(a,b).slice(0,-1).some(veiled)&&rayCells(a,b,-1e-6).slice(0,-1).some(veiled));
  return {at,perceived,veiledBetween,reaches,transmission,lamps,sources,active:sources.length>0||zones.size>0||map.ambient==='dark'||map.ambient==='dim'};
}

function overlapsInSight(map,sun,veil) {
  const a=sourcePosition(map,sun),b=sourcePosition(map,veil);
  const daylight=LIGHT_SOURCES.daylight.outer, darkness=LIGHT_SOURCES.darkness.outer;
  if (distance(a,b,map)>daylight+darkness) return false;
  const {reaches}=lightField(map);
  function covers(source,origin,radius,p){
    const v=vector(origin,p,map);
    return inBeam(source,v.x,v.y)&&distance(origin,p,map)<=radius&&reaches(origin,p);
  }
  if (covers(sun,a,daylight,b)) return true;
  for (let y=0;y<map.rows;y++) for (let x=0;x<map.cols;x++) {
    const p={x,y};
    if (covers(veil,b,darkness,p)&&covers(sun,a,daylight,p)) return true;
  }
  return false;
}

export function tickLights(map,seconds) {
  if(seconds>0&&map.visions?.length)map.visions=map.visions.filter(v=>(v.seconds-=seconds)>0);
  if (seconds > 0 && map.lights?.length)
    map.lights = map.lights.filter(s=>!lightDuration(s.kind,s.seconds) || (s.seconds-=seconds)>0);
  for(const o of map.fixtures||[])if(o.kind==='light')o.on=map.lights.some(s=>s.owner==='stamp:'+o.id);
}

export function setSource(map,kind,position,owner='') {
  const source = { kind, ...position, seconds:lightDuration(kind,position.seconds), ...(owner ? { owner } : {}) };
  const existing = (map.lights || []).filter(s=>{
    if (s.kind!==kind) return true;
    if (owner && ['light','darkness','daylight'].includes(kind)) return s.owner!==owner;
    return s.owner!==source.owner || (source.carrier ? s.carrier!==source.carrier : s.carrier || !sameCell(s,position));
  });
  const point=sourcePosition(map,source);
  if (!point) throw Error('Die Lichtquelle braucht ein Feld oder eine Figur.');
  // A higher-grade daylight dispels overlapping veils, not merely their visual overlay.
  const next = existing.filter(s=>{
    if (s.kind!=='darkness' || kind!=='daylight') return true;
    return !overlapsInSight(map,source,s);
  });
  if (next.length>=128) throw Error('Zu viele Lichtquellen auf dieser Karte.');
  map.lights=[...next,source];
}
