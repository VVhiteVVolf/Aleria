import {findWalls} from '../../AleriaAlmanach/modules/battlefield/field-wall-scan.js';
import {makeItem} from './catalog.mjs';
import {btn} from './icons.mjs';

export const scanControls=()=>`<div id="wall-scan" hidden>
  <span></span>${btn('useWalls','check','Vorschläge übernehmen','Übernehmen','class="primary"')}
  ${btn('cancelWalls','close','Vorschläge verwerfen')}</div>`;

export function wallSearch(root,s,stage,{tool,toast,commit}){
  const strip=root.querySelector('#wall-scan');
  let map;
  function cancelWalls(){
    strip.hidden=true;map=null;stage.suggest([]);
  }
  function detectWalls(){
    if(!s.map)return toast('Lade zuerst eine Karte.');
    tool('select');
    const lines=findWalls(s.images.get(s.map.src));
    if(!lines.length)return toast('Keine klaren Wandkanten gefunden. Zeichne die Wand mit W.');
    toast('');
    map=s.map;
    stage.suggest(lines);
    strip.hidden=false;
    strip.querySelector('span').textContent=lines.length+' Wandvorschläge · Bitte prüfen';
  }
  function useWalls(){
    if(!map||map!==s.map||s.options.player)return cancelWalls();
    if(map.items.length+stage.suggestions.length>2500)return toast('Für diese Wände fehlen freie Ebenen.');
    const before=s.snapshot();
    for(const line of stage.suggestions)map.items.push(makeItem('wall',line.x,line.y,line));
    cancelWalls();commit(before,'');
    toast('Die Wände sind einzeln bearbeitbar. Strg+Z verwirft die Übernahme.');
  }
  return {detectWalls,useWalls,cancelWalls};
}
export function paintSuggestions(ctx,map,lines,zoom){
  if(!lines?.length)return;
  ctx.save();ctx.lineWidth=3/zoom;ctx.strokeStyle='#ffcb52';ctx.shadowColor='#210d04';ctx.shadowBlur=4;
  for(const p of lines){
    ctx.beginPath();ctx.moveTo(p.x*map.width,p.y*map.height);ctx.lineTo(p.x2*map.width,p.y2*map.height);ctx.stroke();
  }
  ctx.restore();
}
