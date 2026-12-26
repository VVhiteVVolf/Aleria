import {buildWorld} from './world.mjs';
import {ruleFor} from '../field-features.mjs';
import {imagePosition} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';

// Preserve painted field masks. Door collision is owned by the live switch,
// so a closed door must never be baked into the permanent wall geometry.
export function freeProjection(field,map){
  const source={...map,terrain:(map.terrain||[]).filter(t=>t.kind==='clear'),
    items:map.items.filter(i=>ruleFor(i)!=='door')};
  const {obstacles,closed,width}=buildWorld(source);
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
