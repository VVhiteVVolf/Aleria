import {inBounds,point,sameCell,tokenAt,sight,tokenFor} from './field-geometry.js';
import {lightShape} from './field-environment.js';
import {LIGHT_SOURCES,lightDuration} from './field-light.js';
import {contact} from './field-reach.js';

export const fixtureTypes=Object.freeze({light:'Lichtquelle',chest:'Behälter',lock:'Schloss',door:'Tür',lever:'Hebel',plate:'Druckplatte',trap:'Untersuchung',event:'Ereignis',exit:'Übergang'});
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);
export function readFixtures(input,map){
  if(validId(input.levelId))map.levelId=input.levelId;
  if(!input.fixtures?.length)return;
  if(!Array.isArray(input.fixtures)||input.fixtures.length>600)throw Error('Zu viele Kartenobjekte.');
  const used=new Set();
  map.fixtures=input.fixtures.map(o=>{
    if(!validId(o?.id)||used.has(o.id)||!Object.hasOwn(fixtureTypes,o.kind)||!inBounds(map,o))throw Error('Ungültiges Kartenobjekt.');
    used.add(o.id);
    const out={...point(o),kind:o.kind,id:o.id,on:o.on===true};
    if(o.kind==='light'){
      if(!Object.hasOwn(LIGHT_SOURCES,o.source)||!Number.isInteger(o.seconds)||o.seconds<0||o.seconds>86400)throw Error('Ungültige Objektbeleuchtung.');
      Object.assign(out,{source:o.source,seconds:lightDuration(o.source,o.seconds),...lightShape(o.angle,o.bearing)});
      out.on=map.lights.some(s=>s.owner==='stamp:'+o.id);
    }
    if(o.trigger==='manual'||o.trigger==='enter')out.trigger=o.trigger;
    if(validId(o.link)&&o.link!==o.id){
      out.link=o.link;
      if(validId(o.level)&&o.level!==map.levelId)out.level=o.level;
    }
    if(o.kind==='lock')out.dc=Math.min(30,Math.max(1,Math.round(Number(o.dc)||12)));
    return out;
  });
}
export function fixtureLabel(o){
  if(o.kind==='light')return LIGHT_SOURCES[o.source].label+(o.on?' löschen':' entzünden');
  if(o.kind==='lock'&&!o.on)return 'Schloss versuchen · SG '+o.dc;
  if(o.kind==='trap'||o.kind==='event')return o.on?'Erledigt':'Untersuchen';
  if(o.kind==='exit')return 'Übergang vormerken';
  const action=['door','chest','lock'].includes(o.kind)?o.on?' schließen':' öffnen':o.on?' aus':' an';
  return fixtureTypes[o.kind]+action;
}
export function fixtureInReach(map,id,o){
  const from=tokenFor(map,id);
  if(!from||!contact(map,from,o))return false;
  const line=['door','light'].includes(o.kind)?{...map,objects:map.objects.filter(t=>!sameCell(t,o))}:map;
  return !sight(line,from,o).blocked;
}
export function nearbyFixtures(map,id,vision){
  if(!id)return [];
  return (map.fixtures||[]).filter(o=>o.trigger!=='manual'&&o.trigger!=='enter'&&
    !(o.on&&['event','trap'].includes(o.kind))&&fixtureInReach(map,id,o)&&
    (vision.find(o)||['door','light'].includes(o.kind)));
}
// SG 10 is the simple skill check. A configured lock always supersedes the painted chest below it.
export function simpleLockAt(map,aim) {
  const fixtures = map.fixtures?.filter(o=>['lock','chest'].includes(o.kind) && sameCell(o,aim)) || [];
  const locks = fixtures.filter(o=>o.kind==='lock');
  const candidates = locks.length ? locks : fixtures;
  if (!candidates.length) return null;
  const [fixture] = candidates;
  if (candidates.length!==1 || fixture.trigger || fixture.on ||
      fixture.kind==='lock' && !(fixture.dc<=10)) {
    return {error:'Wähle ein geschlossenes, einfaches Schloss bis SG 10 ohne besonderen Auslöser.'};
  }
  return {fixture};
}

export function canLoot(map,p){
  if(p.surface)return true;
  if(p.container)return !!map.fixtures?.some(o=>o.id===p.container&&sameCell(p,o)&&o.on);
  return !map.fixtures?.some(o=>['chest','lock'].includes(o.kind)&&!o.on&&sameCell(p,o));
}
export function setFixture(map,o,on,remaining=o.seconds){
  if(o.kind==='door'){
    if(!on&&tokenAt(map,o))throw Error('Die Tür ist besetzt.');
    if(map.objects.some(p=>sameCell(p,o)&&(p.kind!=='wall'||p.feature)))throw Error('Die Tür überschneidet sich mit einem anderen Hindernis.');
    map.objects=map.objects.filter(p=>!sameCell(p,o));
    if(!on)map.objects.push({...point(o),kind:'wall'});
  }
  if(o.kind==='light'){
    const owner='stamp:'+o.id;
    map.lights=map.lights.filter(s=>s.owner!==owner);
    if(on){
      if(map.lights.length>=128)throw Error('Zu viele aktive Lichtquellen.');
      map.lights.push({...point(o),kind:o.source,owner,seconds:lightDuration(o.source,remaining),...lightShape(o.angle,o.bearing)});
    }
  }
  o.on=on;
}
export function applyLink(map,id,on){
  const target=map.fixtures?.find(t=>t.id===id);
  if(!target)throw Error('Die Verknüpfung ist nicht mehr vorhanden.');
  if(target.trigger==='manual'||['event','trap','exit'].includes(target.kind))return {pending:target.id};
  setFixture(map,target,on);
  return {};
}
export function operateFixture(map,id,{actorId,gm=false,fire=false,roll,entered=false}={}){
  const o=map.fixtures?.find(f=>f.id===id);
  if(!o||!gm&&(o.trigger==='manual'||!fixtureInReach(map,actorId,o)))throw Error('Das Objekt ist nicht erreichbar.');
  if(!gm&&o.trigger==='enter'&&!entered)throw Error('Betritt das Feld, um es auszulösen.');
  if(o.on&&['event','trap'].includes(o.kind))throw Error('Schon ausgelöst.');
  if(!gm&&o.kind==='light'&&!o.on&&!fire)throw Error('Dazu brauchst du eine brennende Fackel in der Hand.');
  if(!gm&&o.kind==='lock'&&!o.on&&!(roll>=o.dc))return {failed:true};
  setFixture(map,o,!o.on);
  if(o.kind==='exit')return {transition:true};
  if(!o.link)return {};
  if(o.level)return {remote:{level:o.level,id:o.link,on:o.on}};
  return applyLink(map,o.link,o.on);
}
function entryFixture(map,p) {
  return map.fixtures?.find(o=>sameCell(p,o)&&o.trigger==='enter'&&
    !['light','lock','exit','chest','door'].includes(o.kind)&&(!o.on||!['event','trap'].includes(o.kind)));
}
export function firstFixture(map,path) {
  const i=path.findIndex(p=>entryFixture(map,p));
  return i<0?Infinity:i+1;
}
export function arrival(map,move){
  const o=move.path.length && entryFixture(map,move.to);
  if(!o)return;
  move.fixture={id:o.id,...operateFixture(map,o.id,{actorId:move.id,entered:true})};
}
export function restoreFixtures(next,old){
  for(const o of next.fixtures||[]){
    const prior=old.fixtures?.find(t=>t.id===o.id&&t.kind===o.kind);
    const light=old.lights.find(s=>s.owner==='stamp:'+o.id);
    if(prior)setFixture(next,o,o.kind==='light'?!!light:prior.on,light?.seconds);
    else if(o.kind==='door')setFixture(next,o,o.on);
  }
}
