import {freeProjection} from './movement/export.mjs';
// Geometry, source lifetimes, visibility and validation belong to the combat rules.
import {fixtureOf,footprint,territory} from './field-features.mjs';
import {barrier,lightShape,bearing,readEnvironment} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {isRegion,isEntrance,insideRegion} from './terrain.mjs';
import { dimensions, eachHex, fieldPoint, imagePosition, rayCells, snapToHex } from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import { coordinate } from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import { createField, readField, OBJECTS } from '../../AleriaAlmanach/modules/battlefield/field-state.js';
import { lightField, LIGHT_LEVELS, LIGHT_SOURCES, lightDuration } from '../../AleriaAlmanach/modules/battlefield/field-light.js';
import { clamp, definition, triggers } from './catalog.mjs';
export { LIGHT_LEVELS, LIGHT_SOURCES, lightField };
export const units = map=>dimensions(map).width*map.metresPerHex;
export const pixelsPerMetre = map=>map.width/units(map);
export {fieldPoint,eachHex,snapToHex as snapPoint};
export function placeFieldLight(field,item,on){
  // Owner ID makes switching one fixture independent of other lights at the same hex.
  const owner='stamp:'+item.id;
  field.lights=field.lights.filter(light=>light.owner!==owner);
  if(on&&!item.hidden)field.lights.push({...imagePosition(field,item.x,item.y),owner,kind:item.source,seconds:lightDuration(item.source,item.seconds),
    ...lightShape(item.angle,bearing(item.rotation+(item.bearing??0)))});
}
export function projectField(map,background=''){
  const field={...createField(),...readEnvironment(map),name:map.name,cols:map.cols,rows:map.rows,
    metresPerHex:map.metresPerHex,ambient:map.ambient,background};
  field.levelId=map.id;
  if(map.exposure)field.exposure=map.exposure;
  field.fog=map.fog||'open';
  field.fixtures=[];
  if(map.gridOffset)field.gridOffset={...map.gridOffset};
  const cells=new Map(),loot=[],notes=[],bindings=[],warnings=[],zones=new Map();
  const heights=new Map(),water=new Map(),entries=new Map();
  function obstacle(point,kind,type,material){
    const key=point.x+','+point.y,old=cells.get(key);
    const candidate=material?barrier(point,material):{...point,kind};
    if(type==='pillar'&&candidate.kind==='wall'&&!candidate.feature)candidate.feature='pillar';
    // Resolve the actual rule, not the stamp type. A low segment at the end of
    // a wall must not turn a solid column into a shootable hex.
    const retain=old?.feature==='pillar'||(old?.kind==='wall'&&candidate.kind!=='wall');
    const chosen=retain?old:candidate;
    if(old&&old.kind!==candidate.kind){
      const label=chosen.feature==='pillar'?'Säule':OBJECTS[chosen.kind];
      warnings.push('Mehrere Hindernisse auf '+coordinate(point)+'. Es gilt „'+label+'“.');
    }
    cells.set(key,chosen);
  }
  for(const item of map.items){
    const d=definition(item),point=fieldPoint(map,item);
    if(item.hidden)continue;
    const fixture=fixtureOf(map,item,point);
    if(fixture){
      field.fixtures.push(fixture);
      if(fixture.kind==='door'&&!fixture.on)obstacle(point,'wall','door');
    }
    if(item.source){
      placeFieldLight(field,item,item.on);
      bindings.push({id:item.id,...point,kind:item.source,owner:'stamp:'+item.id,on:item.on,seconds:lightDuration(item.source,item.seconds),
        visualRadius:item.radius,rule:LIGHT_SOURCES[item.source]});
    }
    if(isRegion(item)){
      const radius=item.size*pixelsPerMetre(map);
      let covered=false;
      eachHex(map,(p,x,y)=>{
        const id=p.x+','+p.y;
        if(!insideRegion(item,radius,(x-item.x)*map.width,(y-item.y)*map.height))return;
        covered=true;
        if(item.type==='shadow'&&item.power>0)zones.set(id,{...p,level:item.power<50?'dim':'dark'});
        if(item.type==='height')heights.set(id,{...p,z:item.z});
        if(item.type==='water')water.set(id,{...p,kind:'wet',seconds:0,...(item.painted?{painted:true}:{})});
      });
      if(!covered){
        const label={height:'Höhe',water:'Wasser',shadow:'Schatten'}[item.type];
        warnings.push(label+' bei '+coordinate(point)+' erfasst keine Feldmitte und bleibt im Spiel wirkungslos. Fläche vergrößern oder Raster ausrichten.');
      }
    }
    if(isEntrance(item)){
      const key=point.x+','+point.y;
      if(entries.has(key))warnings.push('Mehrere Startpunkte auf '+coordinate(point)+'. Nur der letzte wird übernommen.');
      entries.set(key,{...point,side:item.type,...(item.party?{party:item.party}:{})});
    }
    if(item.type==='wall'){
      const end=fieldPoint(map,{x:item.x2,y:item.y2});
      // The outer columns zigzag. Keep a wall traced along either rim
      // continuous without rounding into the next column or off the board.
      const rim=point.x===end.x&&(point.x===0||point.x===map.cols-1);
      for(const p of [point,...rayCells(point,end)]){
        obstacle({x:rim?point.x:clamp(p.x,0,map.cols-1),y:p.y},'wall','wall',item.barrier);
      }
    }else if((item.obstacle||item.casts&&item.barrier)&&fixture?.kind!=='door')
      for(const p of footprint(map,item,point))obstacle(p,item.obstacle||'wall',item.type,item.barrier);
    for(const entry of item.contents){
      const id=item.id+'-'+entry.line;
      field.loot.push({id,...point,...(fixture?{container:item.id}:{})});loot.push({...entry,id,definitionId:entry.id,container:item.id,cell:point});
    }
    if(d.group==='plan'||item.note)notes.push({id:item.id,kind:item.type,name:item.name,cell:point,
      location:{x:item.x,y:item.y},trigger:item.trigger,mode:triggers[item.trigger],secret:item.secret,
      radiusM:item.range,status:item.status,note:item.note});
  }
  field.terrain=territory(map,cells,water);
  field.heights=[...heights.values()];field.ground=[...water.values()];
  for(const [key,p] of entries){
    if(cells.has(key))warnings.unshift('Startfeld '+coordinate(p)+' ist blockiert und entfällt im Kampf.');
    else field.entries.push(p);
  }
  field.objects=[...cells.values()];field.lightZones=[...zones.values()];
  return {field,bindings,loot,notes,warnings};
}
// A drag needs the same occupancy check as export, without rasterising
// water, heights and shade across the entire map on every pointer event.
export function gridWarning(map){
  const items=map.items.filter(i=>!isRegion(i)||i.obstacle||i.barrier);
  const {warnings}=projectField({...map,items});
  if(!warnings.length)return '';
  return warnings[0]+(warnings.length>1?' (+'+(warnings.length-1)+')':'');
}
export function checkedProjection(map,background){
  const result=projectField(map,background);
  if(result.field.lights.length>128||result.field.loot.length>300){
    result.warnings.push('Kampfkarte ausstehend. Die Regeln erlauben höchstens 128 aktive Lichtquellen und 300 Beuteeinträge pro Karte.');
    result.field=null;
  }else result.field=readField(map.movement==='hex'?result.field:freeProjection(result.field,map));
  return result;
}
