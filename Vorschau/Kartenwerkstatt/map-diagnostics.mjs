import {checkFreeRooms} from './movement/rooms.mjs';
import {contact} from '../../AleriaAlmanach/modules/battlefield/field-reach.js';
import {routes,cellKey,freeCell,coordinate,sight,metres,distance} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {areaCells} from '../../AleriaAlmanach/modules/battlefield/field-actions.js';
import {observerView} from '../../AleriaAlmanach/modules/battlefield/field-fog.js';
import {eachHex,neighbours,rayCells,isFree,imagePosition} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {checkedProjection} from './field.mjs';

export function checkRooms(map,book){
  const {field,notes,loot,warnings}=checkedProjection(map);
  const marks=new Map(),messages=[...warnings];
  if(!field)return {marks,messages};
  const entrances=field.entries.filter(p=>p.side==='party');
  if(!entrances.length)messages.push('Gruppeneingang fehlt. Setze einen Startpunkt für die Wegprüfung.');
  const free=isFree(field)&&checkFreeRooms(field,entrances,messages,marks);
  const paths=free?free.paths:new Set();
  if(!free){
  for(const p of entrances){
    if(paths.has(cellKey(p)))continue;
    if(paths.size)messages.push('Getrennter Eingang '+coordinate(p));
    for(const key of routes(field,p,Infinity).keys())paths.add(key);
  }
  eachHex(field,p=>{
    const key=cellKey(p);
    if(freeCell(field,p)&&!paths.has(key))marks.set(key,'#be3d40a6');
  });
  }
  const missed=marks.size;
  const targets=[...notes.map(n=>({...imagePosition(field,n.location.x,n.location.y),name:n.name})),
    ...field.loot.map(l=>({...l,name:'Beute'})),...field.fixtures||[]];
  const seen=new Set();
  const checked=new Set();
  for(const p of targets){
    const key=p.u!=null?p.u+','+p.v:cellKey(p);
    if(checked.has(key))continue;
    checked.add(key);
    const visible=free?free.canUse(p):[p,...neighbours(p)].some(q=>paths.has(cellKey(q))&&contact(field,q,p)&&(['door','light'].includes(p.kind)||!sight(field,q,p).blocked));
    if(!visible){marks.set(cellKey(p),'#ffb541');messages.push('Unerreichbar · '+(p.name||'Objekt')+' · '+coordinate(p));seen.add(key)}
  }
  for(const item of map.items){
    if(item.rule&&item.rule!=='none'&&item.secret)messages.push('Privates Element · In der Szene anlegen · '+item.name);
    if(item.link&&!book.maps.some(m=>m.id===item.level&&m.items.some(t=>t.id===item.link&&!t.hidden&&!t.secret)))messages.push('Verknüpfung fehlt · '+item.name);
  }
  const secret=notes.filter(n=>n.secret).length;
  messages.push((field.fixtures?.length||0)+' interaktive Objekte · '+loot.length+' Beutezeilen zum Zuordnen · '+secret+' private Aufgaben');
  if(!free&&map.metresPerHex>2)messages.push('Grobraster über 2 m · Für Nahkampf feiner kalibrieren.');
  messages.unshift(paths.size+(free?' erreichbare Prüfpunkte · ':' erreichbare Felder · ')+missed+' abgetrennt · '+seen.size+' unerreichbare Funde / Objekte');
  return {marks,messages};
}
export function inspectRay(map,start,end,mode,eyes,radius,reach){
  const {field}=checkedProjection(map);
  if(!field)throw Error('Karte zuerst prüfen.');
  const marks=new Map(),messages=[];
  const id='probe',actor={characterId:id};
  field.tokens=[{...start,id}];field.fog='personal';
  if(eyes)field.visions=[{id,seconds:30}];
  const eye=observerView(field,id,actor);
  if(mode==='vision'){
    eachHex(field,p=>{if(!eye.sees(p))marks.set(cellKey(p),'#030712')});
    messages.push(coordinate(start)+' · '+(eyes?'Nachtsicht':'Normale Sicht')+' · '+(map.cols*map.rows-marks.size)+' sichtbare Felder');
  }else if(end){
    const ray=sight(field,start,end),d=distance(start,end,field);
    const bad=ray.blocked||d>reach;
    if(mode==='shot'||mode==='circle'){
      for(const p of rayCells(start,end)){
        marks.set(cellKey(p),bad?'#ce4c40ad':'#75d4b8aa');
        if(ray.obstacle&&cellKey(p)===cellKey(ray.obstacle))break;
      }
    }
    const cells=mode==='shot'||mode==='circle'&&bad?[]:areaCells(field,{shape:mode,radius,reach,width:radius},start,end);
    for(const p of cells)marks.set(cellKey(p),'#f4af479c');
    messages.push(coordinate(start)+' → '+coordinate(end)+' · '+metres(d),
      (ray.blocked?'Blockiert bei '+coordinate(ray.obstacle):d>reach?'Außer Reichweite':ray.cover&&!contact(field,start,end)?'Deckung · +2 RK':'Freie Bahn')+
      (mode==='shot'?'':' · '+cells.length+' Wirkungsfelder'));
  }else messages.push('Jetzt das Ziel wählen.');
  marks.set(cellKey(start),'#41dac0d9');
  return {marks,messages};
}
