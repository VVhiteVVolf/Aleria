import { LIGHT_SOURCES } from '../../AleriaAlmanach/modules/battlefield/field-light.js';

export const groups = {light:'Lichtquellen',loot:'Behälter',prop:'Ausstattung',terrain:'Gelände & Aufstellung',plan:'Vormerkungen',wall:'Schattenwände'};
const entries = [
  ['torch','Wandfackel','light',1.14,'torch'],
  ['lantern','Laterne','light',.85,'lantern'],
  ['brazier','Feuerschale','light',1.45,'fire'],
  ['candles','Kerzenteller','light',.77,'fire'],
  ['chest','Eichentruhe','loot',1.8,'chest'],
  ['urn','Graburne','loot',1,'urn'],
  ['sarcophagus','Steinsarg','loot',2.75,'chest'],
  ['purse','Münzbeutel','loot',.8],
  ['crate','Holzkiste','loot',1.5,'block'],
  ['barrel','Fass','loot',1.2,'barrel'],
  ['book','Foliant','prop',.9],
  ['pillar','Säulenrest','prop',1.8,'wall'],
  ['rubble','Geröll','prop',2,'cover'],
  ['plate','Druckplatte','prop',1.15],
  ['dagger','Zeremoniedolch','prop',1],
  ['bones','Gebeine','prop',1.15],
];
// Shelf is only for browsing. All props retain the same inspector and rules.
export const shelves={light:groups.light,loot:groups.loot,prop:groups.prop,ruins:'Natur & Ruinen',mechanisms:'Mechanik'};
const dungeonEntries=[
  ['reliquary','Reliquiar','loot',1.05,'chest'],
  ['satchel','Reisetasche','loot',0.95],
  ['basket','Weidenkorb','loot',1.1],
  ['offering','Opferschale','loot',0.9],
  ['waxbook','Buch mit Wachs','prop',1.07],
  ['scrolls','Schriftrollen','prop',0.83],
  ['linen','Leinenballen','prop',0.87],
  ['rope','Hanfseil','prop',1.13],
  ['column','Gestürzte Säule','prop',2.8,'cover','ruins','low'],
  ['font','Steinbecken','prop',1.68,'cover','ruins','low'],
  ['deadfall','Baumstamm','prop',2.9,'cover','ruins','low'],
  ['fungi','Höhlenpilze','prop',0.92,'','ruins'],
  ['quartz','Bergkristall','prop',1.03,'','ruins'],
  ['roots','Wurzelstock','prop',1.87,'','ruins'],
  ['sword','Rostiges Schwert','prop',1.5],
  ['shackles','Eisenfesseln','prop',0.85],
  ['trapdoor','Falltür','prop',1.73,'','mechanisms'],
  ['spikegrate','Stachelrost','prop',1.53,'','mechanisms'],
  ['lever','Bodenhebel','prop',0.9,'','mechanisms'],
  ['sunwheel','Drehscheibe','prop',1.32,'','mechanisms'],
];
// The mounting point and rotation stay fixed. Only the lit torch extends
// past the north end of its 274 px base sprite (348 px including the flame).
const burning={
  torch:{litSrc:'stamps/torch-lit.png',litExtension:(348-274)/274},
  brazier:{litSrc:'stamps/brazier-lit.png'}
};
export const litAssets=Object.values(burning).map(d=>d.litSrc);
// Only bundled definitions may choose another resource. Project images
// always use the validated token path, even if a manifest adds extra fields.
export const stampSrc=(entry,on)=>on && burning[entry.id]?.litSrc || entry.src;
const buildStamp=([id,label,group,size,kind,shelf,barrier])=>({
  id,label,group,size,src:'stamps/'+id+'.png',...burning[id],
  ...(shelf?{shelf}:{}),...(barrier?{barrier}:{}),
  ...(group==='light'?{source:kind}:{obstacle:kind||''})
});
const dungeonStamps=dungeonEntries.map(buildStamp);
export const stamps=[...entries.map(buildStamp),...dungeonStamps];
export const supplementalAssets=[...litAssets,...dungeonStamps.map(d=>d.src)];
export const stampAssets=[...stamps.map(d=>d.src),...litAssets];
export const tasks = {trap:'Falle',challenge:'Herausforderung',riddle:'Rätsel',danger:'Gefahr',story:'Erzählung',note:'Notiz'};
export const triggers = {enter:'Beim Betreten',use:'Beim Interagieren',manual:'Durch Spielleitung'};
export const palette = new Map([
  ...stamps,
  {id:'token',label:'Eigener Stamp',group:'prop',size:1.55},
  {id:'cache',label:'Gemalter Behälter',group:'loot',size:1},
  {id:'glow',label:'Freies Licht',group:'light',size:1,source:'light'},
  {id:'occluder',label:'Schattenkörper',group:'wall',size:2,obstacle:'wall'},
  {id:'height',label:'Höhenbereich',group:'terrain',size:5},
  {id:'water',label:'Wasser',group:'terrain',size:4},
  {id:'party',label:'Gruppeneingang',group:'terrain',size:1},
  {id:'enemy',label:'Gegnereintritt',group:'terrain',size:1},
  {id:'shadow',label:'Schattenzone',group:'wall',size:5},
  {id:'wall',label:'Schattenwand',group:'wall',size:1},
  ...Object.entries(tasks).map(([id,label])=>({id,label,group:'plan',size:1}))
].map(entry=>[entry.id,entry]));
export const definition = item => item.type==='token'?{...palette.get(item.type),src:item.src}:palette.get(item.type);
export function templateFor(book,key){
  if(key==='token')return;
  return palette.get(key)||book.tokens?.find(entry=>entry.id===key);
}
export function fromTemplate(d,x,y){
  return d.id.startsWith('custom_')?makeItem('token',x,y,{src:d.src,name:d.label,size:d.size}):makeItem(d.id,x,y);
}
export const uid = () => 'k'+Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(16).padStart(2,'0')).join('');
export const clamp = (n,min,max) => Math.min(max,Math.max(min,n));

export function makeItem(type,x,y,options={}) {
  const d=palette.get(type);
  if (!d) throw Error('Unbekannter Stamp.');
  const rule=LIGHT_SOURCES[d.source];
  const base={ id:uid(),type,x,y,name:d.label,size:d.size,rotation:0,locked:false,hidden:false,
    note:'',obstacle:d.obstacle||'',casts:type==='pillar'||type==='occluder',contents:[] };
  if(d.barrier)Object.assign(base,{casts:true,barrier:d.barrier});
  if (rule) Object.assign(base,{on:true,source:d.source,radius:rule.outer,power:90,
    color:type==='glow'?'#75cbff':'#ffb251',flicker:type!=='glow',seconds:rule.seconds||0});
  if (d.group==='plan') Object.assign(base,{trigger:type==='note'?'manual':'enter',secret:true,range:1.5,status:'open'});
  if (type==='height')base.z=3;
  if (type==='water')base.painted=true;
  if (type==='party'||type==='enemy')base.secret=true;
  if (type==='shadow') Object.assign(base,{power:75});
  if (type==='wall') Object.assign(base,{x2:x,y2:y,obstacle:'wall'});
  return Object.assign(base,options);
}

export function newMap(name,src,width,height) {
  const cols=clamp(Math.round(31*width/height),6,48);
  const rows=clamp(Math.round((cols+.5)*height/width/.866),5,36);
  return {id:uid(),name,src,width,height,cols,rows,metresPerHex:1.5,
    ambient:'dark',darkness:56,mist:16,items:[]};
}
export function emptyBook() {
  return {format:'aleria.kartenwerkstatt',version:1,title:'Meine Karten',maps:[],catalog:[],tokens:[]};
}
export function createHistory(limit=55){
  const past=[],future=[];
  const keep=(list,snapshot)=>{list.push(snapshot);if(list.length>limit)list.shift()};
  return {
    add(snapshot){keep(past,snapshot);future.length=0},
    clear(){past.length=0;future.length=0},
    get undoable(){return !!past.length},
    get redoable(){return !!future.length},
    restore(snapshot,redo=false){
      const list=redo?future:past;
      if(!list.length)return null;
      keep(redo?past:future,snapshot);
      return list.pop();
    }
  };
}
