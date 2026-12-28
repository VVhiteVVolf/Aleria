import {esc} from '../icons.mjs';
import {epsilon,length} from './clearance.mjs';
import {metres} from '../../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {inspectEncounter} from './encounter.mjs';

const tones={contact:'Sofort',walk:'Gehen',sprint:'Spurten',far:'Zu weit'};
const row=r=>`<tr data-reach-tone="${r.tone||'blocked'}">
  <th scope="row">${esc(r.name)}<small>Ø ${metres(r.diameter)} · ${metres(r.speed)}</small></th>
  <td>${r.error||tones[r.tone]}${r.error?'':'<small>'+metres(r.cost)+'</small>'}</td>
  <td>${r.shot?metres(r.shot.cost):'—'}</td></tr>`;

function describe(result){
  if(result.error)return '<p>'+esc(result.error)+'</p>';
  const {rows,starts,weapon,shot,separation,hex,bottleneck,reference}=result;
  const active=rows[0],opening=active.shot;
  const instant=starts.filter(t=>!t.blocked&&t.immediate).map(t=>t.n);
  const blocked=starts.filter(t=>t.blocked).map(t=>t.n);
  return `<div class="encounter-results">
    <strong>${esc(active.name)} → Gildas · ${metres(separation)}</strong>
    <p>${active.error||esc(weapon)+' · '+tones[active.tone]+' · '+metres(active.cost)+' Wegkosten, davon '+metres(active.extra)+' durch Gelände und Höhe.'}</p>
    <p class="encounter-shot">${shot?'Kurzbogen '+(opening.cost?'nach '+metres(opening.cost)+' Bewegung':'ab Start')+
      (opening.cover?' · Deckung':'')+(opening.long?' · lange Reichweite':''):'Keine Schussposition auf dem geprüften Weg.'}</p>
    ${bottleneck?'<p class="encounter-gap">Engstelle am roten Kreuz. Ab Ø '+metres(bottleneck.diameter)+' brauchen die geprüften Figuren hier einen anderen Weg als '+esc(reference)+'.</p>':''}
    ${starts.length?'<p>Gruppeneingänge · '+esc(weapon)+' sofort möglich bei '+(instant.join(', ')||'keinem Eingang')+
      (blocked.length?'. Blockiert bei '+blocked.join(', '):'')+'.</p>':''}
    <table><thead><tr><th>Figur</th><th>${esc(weapon)}</th><th>Bogen</th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table>
    <p>Wegkosten bis zum Nahkampf und zum ersten Schuss auf der Route. „Zu weit“ bedeutet, dass auch einmaliges Spurten nicht reicht. Angriffskosten kommen hinzu.</p>
    <p>${reference?'Gold zeigt den geprüften Weg von '+esc(reference)+'. ':''}Türkis zeigt die erste Schusslinie. Die Musterwerte prüfen den Platzbedarf und die Reichweiten beider Waffen.</p>
    <p>${hex?'Im Hexmodus belegt jede Figur ein Feld.':'Freie Annäherung über Stichproben am Nahkampfrand. Andere Wege können günstiger sein.'} Beleuchtung und individuelle Sicht separat prüfen.</p>
  </div>`;
}

function entrancePicker(map,type,title){
  const entries=map.items.filter(i=>i.type===type&&!i.hidden);
  if(!entries.length)return '';
  return `<label>${title}<select data-entrance="${type}"><option value="">Punkt wählen</option>
    ${entries.map((item,i)=>'<option value="'+esc(item.id)+'">'+(i+1)+' · '+esc(item.party||item.name)+'</option>').join('')}</select></label>`;
}

export function encounterPanel(box,trial,map,ui,invalidate){
  const panel=box.querySelector('[data-encounter]');
  const fields=panel.querySelector('[data-entrances]');
  const output=panel.querySelector('[data-comparison]');
  fields.innerHTML=entrancePicker(map,'party','Start')+entrancePicker(map,'enemy','Gegner');
  function clear(){
    trial.state.encounter=null;
    output.replaceChildren();
    const {start,enemy,world}=trial.state;
    for(const select of fields.querySelectorAll('select')){
      const current=select.dataset.entrance==='party'?start:enemy;
      const match=current&&map.items.find(i=>i.type===select.dataset.entrance&&!i.hidden&&
        length(world.toMetres(i),current)<epsilon);
      select.value=match?.id||'';
    }
  }
  const lifecycle=new AbortController();
  const options={signal:lifecycle.signal};
  fields.addEventListener('change',e=>{
    const item=map.items.find(i=>i.id===e.target.value);
    if(!item)return;
    const tool=item.type==='party'?'start':'enemy';
    trial.set('tool',tool);
    const error=trial.place(trial.state.world.toMetres(item));
    if(error)ui.toast(error);
    clear();invalidate();
  },options);
  panel.addEventListener('toggle',()=>{
    if(!panel.open){clear();invalidate()}
  },options);
  panel.querySelector('[data-check-encounter]').addEventListener('click',()=>ui.run(()=>{
    clear();
    ui.toast('');
    const result=inspectEncounter(map,trial.state);
    trial.state.encounter=result;
    output.innerHTML=describe(result);
    invalidate();
    const anchor=box.clientHeight<350?panel.querySelector('[data-check-encounter]'):panel;
    box.scrollTop+=anchor.getBoundingClientRect().top-box.getBoundingClientRect().top-6;
  }),options);
  return {clear,close(){
    lifecycle.abort();clear();panel.open=false;
  }};
}
