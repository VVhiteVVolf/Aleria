import {metricPoint,onMap,isFree} from './field-hex.js';
import {around} from './field-clearance.js';
import {walkSpace} from './field-metric.js';
import {freeCell,point,tokenFor,routes,objectAt} from './field-geometry.js';

export const entranceLabels={party:'Gruppeneingang',enemy:'Gegnereintritt'};
export function readEntrance(entry){
  if(!Object.hasOwn(entranceLabels,entry.side))throw Error('Unbekannter Eingang.');
  const party=String(entry.party||'').trim().slice(0,100);
  return {side:entry.side,...(party?{party}:{})};
}
const partyKey=v=>String(v||'').trim().toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-').replace(/^-|-$/g,'');
// Entry markers are vacant hexes, never actors. Only the announced roster
// reaches this function. Existing explorers keep their exact positions.
export function besideEntry(map,entries){
  const open=entries.find(e=>freeCell(map,e));
  if(open)return point(open);
  if(isFree(map)){
    const terrain=walkSpace({...map,tokens:[]}),space=walkSpace(map);
    for(const entry of entries){
      const start=metricPoint(map,entry);
      for(let d=1;d<=6;d+=.5){
        for(let i=0;i<24;i++){
          const p=around(start,d,i*Math.PI/12);
          if(space.canStand(p)&&terrain.clear(start,p))return onMap(map,p);
        }
      }
    }
    return;
  }
  for(const entry of entries){
    if(objectAt(map,entry))continue;
    const paths=routes({...map,tokens:[]},entry,Infinity);
    const best=[...paths.values()].filter(p=>freeCell(map,p)).sort((a,b)=>a.cost-b.cost)[0];
    if(best)return point(best);
  }
}
export function deployment(map,roster){
  const entries=map.entries||[];
  const sides=[...new Set(roster.map(p=>p.partyId))];
  const residents=roster.filter(p=>tokenFor(map,p.actorId));
  const member=p=>p.partyId!=='neutral';
  const character=p=>member(p)&&p.persistence?.kind==='character';
  const home=(residents.find(character)||residents.find(member)||roster.find(character)||roster.find(member)||roster[0])?.partyId;
  const cells=Array.from({length:map.rows*map.cols},(_,i)=>({x:i%map.cols,y:Math.floor(i/map.cols)}));
  return person=>{
    const assigned=entries.filter(e=>e.party&&[person.partyId,person.partyName].some(v=>partyKey(v)===partyKey(e.party)));
    const side=person.partyId===home||person.partyId==='neutral'?'party':'enemy';
    const choices=assigned.concat(entries.filter(e=>e.side===side&&!e.party));
    if(choices.length)return besideEntry(map,choices);
    const right=sides.indexOf(person.partyId)%2;
    const origin={x:Math.floor(map.cols/2)+(right?2:-2),y:Math.floor(map.rows/2)};
    const score=q=>Math.hypot(q.x-origin.x,q.y-origin.y);
    return cells.sort((a,b)=>score(a)-score(b)).find(q=>freeCell(map,q));
  };
}
export function markEntrance(map,p,side,party=''){
  if(side&&!freeCell(map,p)&&!map.tokens.some(t=>t.x===p.x&&t.y===p.y))throw Error('Der Eingang muss begehbar sein.');
  map.entries=(map.entries||[]).filter(e=>e.x!==p.x||e.y!==p.y);
  if(side)map.entries.push({...point(p),...readEntrance({side,party})});
}
