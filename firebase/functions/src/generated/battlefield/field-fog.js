import {bodySize} from './field-metric.js';
import {touches,obstacle} from './field-clearance.js';
import {contact} from './field-reach.js';
import {eachHex,hexSteps,neighbours,metricPoint,isFree,distance} from './field-hex.js';
import {cellKey,tokenFor,sight,sameCell,inBounds} from './field-geometry.js';
import {lightField} from './field-light.js';
import {perception} from './field-vision.js';

export const fogModes=Object.freeze({open:'Offene Taktikkarte',personal:'Persönliche Sicht',party:'Gemeinsame Erkundung'});
const restricted=map=>map?.fog==='personal'||map?.fog==='party';
const digit=(map,p)=>p.y*map.cols+p.x;
export function observers(map,id){
  const origin=tokenFor(map,id);
  if(!origin)return [];
  if(map.fog!=='party')return [origin];
  return map.tokens.filter(t=>t===origin || (origin.extra ? t.extra && !t.concealed :
    origin.partyId && origin.partyId!=='neutral' && origin.partyId===t.partyId && !t.extra && t.active!==false));
}
// Runtime only. No character records, player-supplied senses or party vision
// caches are written to the scene when committing a battlefield.
const partySenses=Symbol('partySenses');
export function preparePartySight(map,profileFor,source){
  if(map?.fog!=='party')return;
  const senses=new Map();
  for(const token of map.tokens){
    const actor=profileFor?.(token.id);
    if(actor?.characterId===token.id)senses.set(token.id,perception(actor));
    else if(!profileFor&&source?.[partySenses]?.has(token.id))senses.set(token.id,source[partySenses].get(token.id));
  }
  Object.defineProperty(map,partySenses,{value:senses,configurable:true});
}
export function resizeMemory(map,grid){
  if(!map?.discovered)return [];
  const cols=grid.cols??map.cols,rows=grid.rows??map.rows;
  if(cols===map.cols&&rows===map.rows)return map.discovered;
  if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||rows<1||cols>96||rows>72)return [];
  return map.discovered.map(({id,bits})=>({id,bits:Array.from({length:rows},(_,y)=>
    bits.slice(y*map.cols,y*map.cols+Math.min(map.cols,cols)).padEnd(cols,'0')).join('')}));
}
export function readFog(input,map){
  if(input.fog===undefined)return;
  if(!Object.hasOwn(fogModes,input.fog))throw Error('Ungültiger Sichtmodus.');
  map.fog=input.fog;
  if(!restricted(map))return;
  const memory=input.discovered||[];
  if(!Array.isArray(memory)||memory.length>120)throw Error('Ungültige Erkundungsdaten.');
  map.discovered=memory.filter(row=>tokenFor(map,row.id)).map(row=>{
    if(typeof row.bits!=='string'||row.bits.length!==map.cols*map.rows||/[^01]/.test(row.bits))throw Error('Prüfe das Erkundungsraster.');
    return {id:row.id,bits:row.bits};
  });
}
export function observerView(map,id,profile,edit=false){
  if(edit)return {known:()=>true,sees:()=>true,find:()=>true,visual:()=>true};
  const sense=profile?.characterId===id?perception(profile):(map[partySenses]?.get(id)??'normal');
  return sightFor(map,id,sense);
}
export function sightFor(map,id,sense){
  const limited=restricted(map);
  const eyes=observers(map,id).map(t=>{
    const mode=t.id===id?sense:map[partySenses]?.get(t.id);
    const night=mode==='night'||map.visions?.some(v=>v.id===t.id&&v.seconds>0);
    return {t,night:night?t:null,blind:mode!=='normal'&&mode!=='night'};
  });
  let lamp;
  function visible(p,visual=false){
    return eyes.some(({t,night,blind})=>!blind&&!sight(map,t,p).blocked &&
      (!visual||!(lamp??=lightField(map)).veiledBetween(t,p)) &&
      ((isFree(map)?contact(map,t,p):hexSteps(t,p)<=1)||(lamp??=lightField(map)).perceived(p,night)!=='dark'));
  }
  return {
    sees:p=>!limited||eyes.some(({t})=>isFree(map)?distance(t,p,map)<1e-7:sameCell(p,t))||visible(p),
    find:p=>visible(p),
    visual:p=>visible(p,true),
    known:p=>!limited||eyes.some(({t})=>map.discovered?.find(row=>row.id===t.id)?.bits[digit(map,p)]==='1')
  };
}
// Shared exploration can reveal a place, but another character cannot see it for the caster.
export function personalSight(map,id,profile) {
  return observerView(map.fog==='party' ? {...map,fog:'personal'} : map,id,profile);
}

export function rememberSight(map,id,profile,path=[]){
  if(!restricted(map)||!tokenFor(map,id))return;
  map.discovered??=[];
  let row=map.discovered.find(r=>r.id===id);
  if(!row){row={id,bits:'0'.repeat(map.cols*map.rows)};map.discovered.push(row)}
  const bits=row.bits.split(''), eye=personalSight(map,id,profile);
  const blind=perception(profile||{characterId:id})==='blind';
  for(const p of path){
    bits[digit(map,p)]='1';
    if(!blind)for(const n of neighbours(p))if(inBounds(map,n)&&!sight(map,p,n).blocked)bits[digit(map,n)]='1';
  }
  eachHex(map,p=>{const i=digit(map,p);if(bits[i]!=='1'&&eye.sees(p))bits[i]='1'});
  row.bits=bits.join('');
}
export function concealedStop(map,id,path,profile){
  const view=observerView(map,id,profile);
  const hidden=map.tokens.filter(t=>t.id!==id&&(t.concealed||!view.sees(t)));
  if(!hidden.length)return Infinity;
  if(isFree(map)){
    const actor=tokenFor(map,id),r=bodySize(actor,profile)/2;
    let a=metricPoint(map,actor);
    const shapes=hidden.map(t=>{
      const c=metricPoint(map,t);
      return obstacle(c,c,bodySize(t)/2,'body');
    });
    for(const [index,p] of path.entries()){
      const b=metricPoint(map,p);
      if(shapes.some(shape=>touches(a,b,shape,r)))return index;
      a=b;
    }
    return Infinity;
  }
  const blockers=new Set(hidden.map(cellKey));
  const i=path.findIndex(p=>blockers.has(cellKey(p)));
  return i<0?Infinity:i;
}
