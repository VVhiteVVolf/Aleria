import {restoreFixtures} from './field-fixtures.js';
import {assignRoster,readField} from './field-state.js';
import {relocate,freeCell,point,tokenFor} from './field-geometry.js';
import {besideEntry,deployment} from './field-entrances.js';

export const preparedTools=()=>`<details class="bf-guide" data-prepared>
  <summary>Vorbereitete Karte übernehmen</summary>
  <p>Wähle die JSON-Datei der Ebene aus dem Ordner „kampfkarte“ im entpackten Werkstatt-ZIP. Für jeden Schauplatz eine eigene interaktive Szene verwenden.</p>
  <label>Gelände im Entwurf ersetzen<input type="file" accept=".json,application/json" data-bf-prepared></label>
  <small>Es werden keine Gegner, Gegenstände oder Ereignisse erzeugt. Kartenbild separat verknüpfen. Erst Speichern oder die Kampfankündigung übernimmt den Entwurf.</small>
</details>`;

// A terrain file is not a trusted source for an actor, an inventory, or
// a trigger. The current scene and the GM's roster supply those separately.
export function preparedLayout(input,current,roster=[],newIds=new Set()){
  const draft=readField({...input,enabled:true,revision:current.revision,tokens:[],visions:[],loot:[],
    discovered:[],background:current.background||'',lights:input.lights?.filter(s=>!s.carrier)??[]});
  // The workshop base image already contains the props and traced walls.
  // Show geometry to the GM, keep prepared artwork unobstructed in play.
  for(const object of draft.objects)object.painted=true;
  restoreFixtures(draft,current);
  for(const t of current.tokens){
    if(newIds.has(t.id))continue;
    if(!freeCell(draft,t))throw Error('Eine bestehende Figur stünde im Hindernis oder außerhalb. Prüfe die Aufstellung oder verwende eine eigene Szene.');
    draft.tokens.push({...t});
  }
  draft.loot=current.loot.map(l=>{
    const target=draft.fixtures?.find(o=>o.id===l.container);
    if(l.container&&!target)throw Error('Für einen Szenenfund fehlt der bisherige Behälter. Ordne die Beute vor dem Import neu zu.');
    return {...l,...(target?point(target):{})};
  });
  if(draft.cols===current.cols&&draft.rows===current.rows&&current.discovered)draft.discovered=current.discovered;
  draft.visions=(current.visions||[]).filter(v=>tokenFor(draft,v.id));
  draft.lights.push(...current.lights.filter(s=>s.carrier&&tokenFor(draft,s.carrier)));
  if(roster.length)assignRoster(draft,roster);
  return readField(draft);
}

export async function importLayout(file,map,ctx){
  if(!file||file.size>2e6)throw Error('Bitte eine Kampfkarte im JSON-Format bis 2 MB auswählen.');
  const data=JSON.parse(await file.text());
  if(!data?.cols||!data?.rows||!Array.isArray(data.objects))throw Error('Wähle eine einzelne Datei aus dem Ordner „kampfkarte“.');
  return preparedLayout(data,map,ctx.roster,ctx.newIds);
}
// During a roster draft the GM can change entries after selecting the
// combatants. Stage on a copy so a failed placement leaves the draft intact.
export function positionNewcomers(map,{roster,newIds}){
  if(!newIds?.size||!map.entries.length)throw Error('Lege zuerst die Eintrittsfelder für neue Kämpfer fest.');
  const draft={...map,tokens:map.tokens.filter(t=>!newIds.has(t.id))};
  const deploy=deployment(draft,roster);
  for(const person of roster){
    if(!newIds.has(person.actorId))continue;
    const token=tokenFor(map,person.actorId);
    if(!token)continue;
    const pos=deploy(person);
    if(!pos)throw Error('Kein freies Feld für die Aufstellung.');
    draft.tokens.push(relocate({...token},pos));
  }
  map.tokens=map.tokens.map(t=>newIds.has(t.id)?tokenFor(draft,t.id)||t:t);
}
export function placeExplorer(map,actor){
  if(!actor||tokenFor(map,String(actor.id)))throw Error('Wähle eine noch nicht platzierte Figur.');
  const gates=map.entries.filter(e=>e.side==='party');
  if(!gates.length)throw Error('Setze zuerst einen Gruppeneingang.');
  const pos=besideEntry(map,gates);
  if(!pos)throw Error('Kein freies Feld am Eingang.');
  const id=String(actor.id);
  map.tokens.push({id,name:actor.name,extra:true,...point(pos)});
  return id;
}
