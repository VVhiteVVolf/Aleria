import {apertures,locations,seasonsOfDay,paintedLight,setPeriod,wallTypes,barrier,lightShape} from './field-environment.js';
import {cellKey,objectAt,tokenAt,point,sameCell} from './field-geometry.js';
import {fieldPoint,rayCells,centre,unit} from './field-hex.js';
import {entranceLabels,markEntrance} from './field-entrances.js';
import {findWalls} from './field-wall-scan.js';
import {lightsAt} from './field-light.js';

const tool=(key,text)=>'<button type="button" data-bf-tool="'+key+'">'+text+'</button>';
const number=(key,label,value,max=100)=>'<label>'+label+'<input type="number" data-terrain="'+key+'" min="0" max="'+max+'" value="'+value+'"></label>';
const select=(key,label,values,current)=>'<label>'+label+'<select data-terrain="'+key+'">'+
  Object.entries(values).map(([v,n])=>'<option value="'+v+'" '+(String(current)===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
export const climateTools=m=>`<details class="bf-guide" data-climate><summary>Tageszeit &amp; Wetter</summary>
  ${select('setting','Umgebung',locations,m.setting||'dungeon')}
  ${select('paintedLight','Originalbild',paintedLight,m.paintedLight||'day')}
  ${select('period','Tageszeit',seasonsOfDay,m.period||'manual')}
  <div class="bf-sizes">${number('mist','Nebel (%)',m.mist||0)}${number('rain','Regen (%)',m.rain||0)}</div>
  <div class="bf-sizes">${number('wind','Wind (%)',m.wind||0)}${number('windBearing','Richtung (°)',m.windBearing??90,360)}</div>
  <small>Regen und Windstreifen nur im Freiland. Nebel folgt dem Wind auch im Dungeon. 0° zeigt nach oben.</small>
  </details>`;
export const beamTools=()=>`<div class="bf-sizes">${select('angle','Lichtform',Object.fromEntries(apertures.map(a=>[a,a===360?'Rundum':a+'°'])),360)}
  ${number('bearing','Richtung (°)',0,360)}</div><div class="bf-tools">${tool('beam','Quelle ausrichten')}</div>
  <small>Winkel für neue Quellen oder „Quelle ausrichten“ und ein vorhandenes Licht wählen. 0° oben, 90° rechts.</small>`;
export const terrainTools=(canDeploy=false)=>`<details class="bf-guide" data-bf-entry><summary>Eingänge &amp; Kampfbeginn</summary>
  <label>Partei (optional)<input maxlength="100" data-terrain="party" placeholder="Name aus der Kampfliste"></label>
  <div class="bf-tools">${Object.entries(entranceLabels).map(([key,title])=>tool('entry-'+key,title)).join('')}${tool('entry-clear','Eingang entfernen')}</div>
  ${canDeploy?'<button type="button" data-bf-action="deploy-new">Neue Kämpfer an Eingängen aufstellen</button>':''}
  <small>E und G sind leere Felder. Bereits platzierte Figuren behalten ihren Standort. Die Ankündigung bringt nur ausgewählte Kämpfer ins Spiel. Unter „Versetzen“ lässt sich die Aufstellung ändern.</small>
  </details>
  <details class="bf-guide" data-bf-scan><summary>Wandverlauf &amp; Lichtöffnungen</summary>
  <div class="bf-tools">${Object.entries(wallTypes).map(([key,title])=>tool('barrier-'+key,title)).join('')}${tool('barrier-clear','Wand entfernen')}</div>
  <small>Ein Feld wählen oder vom Anfang zum Ende ziehen. Lichtöffnungen lassen nur Licht durch. Halbhohe Wände geben Deckung. Spiegelwände werfen schwaches Licht zurück.</small>
  <button type="button" data-bf-action="scan">Wände im Bild suchen</button>
  <div data-wall-review hidden><small></small><button type="button" data-bf-action="scan-use">Übernehmen</button><button type="button" data-bf-action="scan-clear">Verwerfen</button></div>
  </details>`;
export const brushTools=()=>`<details class="bf-guide" data-bf-brush><summary>Flächenpinsel</summary>
   ${select('brush','Form',{circle:'Kreis',box:'Rechteck',oval:'Ellipse'},'circle')}
   ${number('extent','Radius / halbe Breite (m)',0)}
   <small>Für Höhe, Lichtstufen und Wasser. 0 malt ein Hexfeld. Rechteck und Ellipse sind halb so hoch wie breit.</small>
   <div class="bf-tools">${tool('pool','Wasser · Nässe')}</div></details>`;

export function changeTerrain(input,map,state,root){
  const key=input.dataset.terrain;
  const value=input.type==='number'?Math.min(+input.max,Math.max(0,Number(input.value)||0)):input.value;
  input.value=value;
  if(['setting','period','paintedLight','wind','rain','mist','windBearing'].includes(key)){
    map[key]=value;
    if(['period','paintedLight'].includes(key)){
      setPeriod(map,map.period||'manual');
      root.querySelector('[data-bf-edit=ambient]').value=map.ambient;
    }
  }else if(key==='extent'){
    state.radius=value;
    root.querySelector('[data-bf-edit=radius]').value=value;
  }else if(['angle','bearing','brush','party'].includes(key))state[key]=key==='angle'?Number(value):value;
}
export function footprint(map,p,state){
  const radius=state.radius||0;
  if(!radius)return [p];
  const cells=[],c=centre(p);
  for(let y=0;y<map.rows;y++)for(let x=0;x<map.cols;x++){
    const q={x,y},b=centre(q);
    const u=(b.x-c.x)*unit(map)/radius,v=(b.y-c.y)*unit(map)/radius;
    const d=state.brush==='box'?Math.max(Math.abs(u),2*Math.abs(v)):Math.hypot(u,state.brush==='oval'?2*v:v);
    if(d<=1+1e-8)cells.push(q);
  }
  return cells;
}
export const terrainGuide=key=>({
  'entry-party':'Gruppeneingang setzen','entry-enemy':'Gegnereintritt vormerken','entry-clear':'Eingang löschen',
  beam:'Lichtquelle zum Ausrichten wählen',pool:'Wasserfläche malen'
})[key]||(key?.startsWith('barrier-')?'Wand zeichnen · ein Feld oder Linie ziehen':'');
const trace=(a,b)=>a?[a,...rayCells(a,b)]:[b];
function occupied(map,p){
  return tokenAt(map,p)||map.loot.some(l=>sameCell(l,p))||map.entries.some(e=>sameCell(e,p));
}
export function paintTerrain(map,p,state,start){
  const key=state.tool;
  if(key.startsWith('entry-'))return markEntrance(map,p,key==='entry-clear'?'':key.slice(6),state.party);
  if(key==='beam'){
    const lights=lightsAt(map,p);
    if(!lights.length)throw Error('Auf diesem Feld ist keine Lichtquelle.');
    const shape=lightShape(state.angle,state.bearing);
    for(const light of lights){delete light.angle;delete light.bearing;Object.assign(light,shape)}
    return;
  }
  const cells=trace(start,p),keys=new Set(cells.map(cellKey)),mode=key.slice(8);
  if(mode!=='clear'&&cells.some(q=>occupied(map,q)||objectAt(map,q)&&!['wall','cover'].includes(objectAt(map,q).kind)))
    throw Error('Die Linie trifft ein belegtes Feld oder einen Eingang.');
  map.objects=map.objects.filter(q=>!keys.has(cellKey(q))||!['wall','cover'].includes(q.kind));
  if(mode!=='clear')map.objects.push(...cells.map(q=>({...barrier(q,mode),...(map.background?{painted:true}:{})})));
}
export function scanWalls(root,board,map,state,action){
  let proposals=[];
  if(action==='scan'){
    const cells=new Map();
    for(const line of findWalls(board.querySelector('.bf-custom-map'))){
      for(const q of trace(fieldPoint(map,line),fieldPoint(map,{x:line.x2,y:line.y2}))){
        if(!occupied(map,q)&&!objectAt(map,q))cells.set(cellKey(q),point(q));
      }
    }
    proposals=[...cells.values()];
  }
  if(action==='scan-use'){
    for(const q of state.scan||[])if(!occupied(map,q)&&!objectAt(map,q))map.objects.push({...barrier(q),painted:true});
  }
  state.scan=proposals;
  const review=root.querySelector('[data-wall-review]');
  review.hidden=!proposals.length;
  review.querySelector('small').textContent=proposals.length+' mögliche Wandfelder · goldene Markierung prüfen';
  if(action==='scan'&&!proposals.length)throw Error('Keine freien Wandfelder erkannt. Zeichne die Wand von Hand.');
}
