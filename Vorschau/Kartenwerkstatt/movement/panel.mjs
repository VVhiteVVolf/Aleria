import {esc,icon} from '../icons.mjs';
import {models,weapons,modes} from './options.mjs';
import {contactRange} from './range.mjs';

const metres=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2})+' m';
const tools={path:['route','Weg'],start:['enter','Start'],enemy:['enemy','Gegner'],aim:['scan','Zielen'],pan:['move','Hand']};
const button=(key,symbol,label)=>'<button type="button" data-walk="'+key+'">'+icon(symbol)+'<span>'+label+'</span></button>';
const choices=items=>Object.entries(items).map(([v,item])=>'<option value="'+v+'">'+esc(item.name)+'</option>').join('');
const toggle=(key,name)=>'<label class="switch">'+name+'<input type="checkbox" data-walk-setting="'+key+'"></label>';
export function toolbar(){
  return Object.entries(tools).map(([key,[symbol,label]])=>button(key,symbol,label)).join('');
}
export function panel(){
  return `<div class="walk-head"><h2>Laufprobe</h2>${button('exit','close','Beenden')}</div>
    <div class="walk-mode">${Object.entries(modes).map(([id,title])=>button(id,id==='free'?'route':'hex',title)).join('')}</div>
    <details data-encounter>
      <summary>Begegnung prüfen</summary>
      <p>Wähle „Start“ und „Gegner“ auf der Karte. Die Probe vergleicht einen neuen Beitrag ab dem Start ohne geplante Wegpunkte.</p>
      <div class="walk-pair" data-entrances></div>
      <button type="button" data-check-encounter>${icon('scan')} Wege vergleichen</button>
      <div data-comparison role="status"></div>
    </details>
    <div class="walk-data">
      <div class="walk-read"><div><small>Weg</small><strong data-distance></strong></div><div><small>Kosten</small><strong data-cost></strong></div><div><small data-remain-label>Übrig</small><strong data-remaining></strong></div></div>
      <div class="walk-meter"><div></div></div>
      <p data-result role="status"></p>
      <div class="walk-row">${button('undo','undo','Zurück')}${button('step','check','Bewegen')}</div>
      <div class="walk-row walk-minor">${button('clear','back','Weg löschen')}${button('round','repeat','Neuer Zug')}</div>
    </div>
    <div class="walk-options">
      <div class="walk-pair">
        <label>Figur<select data-walk-setting="model">${choices(models)}</select></label>
        <label>Reichweite<select data-walk-setting="weapon">${choices(weapons)}</select></label>
      </div>
      <p class="walk-reach" data-reach></p>
      <div class="walk-pair">
        <label>Standfläche · Ø m<input type="number" step=".25" min=".25" max="10" data-walk-setting="diameter"></label>
        <label>Bewegung · m<input type="number" step=".5" min="1" max="100" data-walk-setting="speed"></label>
      </div>
      <label class="walk-scale">Porträt <output></output><input type="range" min=".8" max="3" step=".05" data-walk-setting="portrait"></label>
      ${toggle('explore','Frei erkunden')}${toggle('showWalls','Hindernisse zeigen')}${toggle('light','Arbeitslicht')}
      <details open><summary>Gelegenheitsangriffe</summary>
        <p data-guard></p>
        <div class="walk-pair"><label>Gildas führt<select data-walk-setting="threat">${choices({sword:weapons.sword,spear:weapons.spear})}</select></label>
        ${button('remove','trash','Entfernen')}</div>
        ${toggle('disengage','Sicher lösen')}${toggle('snap','Im Nahkampf einrasten')}
      </details>
      <details><summary>Bewegungsarten</summary>${toggle('swimming','Schwimmtempo')}${toggle('flying','Fliegend')}</details>
      <div class="walk-row">${button('center','fit','Zur Figur')}</div>
      <div class="walk-legend"><span>Gehen</span><span>Spurten</span><span>Zu weit</span><span>Gelände</span><span>Reaktion</span></div>
      <p class="muted">Lokale Probe ohne Buchung. Nur die Vorgabe speichert Modus, Figur, Maße und Waffen im Entwurf. Den Spielmodus der Karte wählst du unter Eigenschaften → Bewegung.</p>
      <div class="walk-row">${button('reset','back','Neustart')}${button('preset','save','Als Vorgabe')}</div>
    </div>`;
}

function summary(s){
  const {plan,aim,config,payment,tool}=s;
  if(tool==='start')return 'Tippe auf einen freien Startpunkt.';
  if(tool==='enemy')return 'Tippe auf die Karte, um Gildas als Übungsgegner zu setzen.';
  if(tool==='pan')return 'Ziehe die Karte. Mit „Weg“ planst du weiter.';
  if(plan.error)return plan.error;
  if(aim){
    const clear=weapons[config.weapon].reach?'In Reichweite':'Freie Schusslinie';
    const status=aim.error||(aim.hit?'Gildas im Ziel':aim.cone||aim.radius?'Wirkungsfläche':clear);
    return [plan.pins.length?'Ab Wegende':null,metres(aim.distance),status,aim.self?'Eigentreffer':null,
      aim.long?'Lange Reichweite · Nachteil':null,!aim.cone&&!aim.radius&&aim.ray.cover?'Deckung':null].filter(Boolean).join(' · ');
  }
  if(tool==='aim')return plan.pins.length?'Du zielst vom Wegende aus. Wähle Richtung oder Ziel.':'Wähle die Richtung oder einen Zielpunkt auf der Karte.';
  if(!payment.ok)return 'Auch mit Spurten fehlen '+metres(-payment.remaining)+'.';
  if(plan.reaction&&!s.explore)return s.disengage?'Sicher lösen verhindert den Gegenangriff.':'Gildas kann beim Austritt zuschlagen.';
  if(!plan.pins.length)return 'Ziehe '+models[config.model].name+' oder tippe Wegpunkte an.';
  if(payment.sprint&&s.spent<=config.speed)return 'Spurten kostet eine zusätzliche Aktion.';
  return plan.cost>plan.distance+.001?'Gelände kostet zusätzlich '+metres(plan.cost-plan.distance)+'.':
    plan.pins.length+' Wegpunkt'+(plan.pins.length===1?'':'e')+' · Tippen verlängert den Weg.';
}

export function paintValues(box,s){
  const {plan,payment,config}=s;
  const $=q=>box.querySelector(q);
  const set=(name,value)=>{const e=$('['+name+']');if(e.textContent!==value)e.textContent=value};
  set('data-distance',metres(plan.distance));set('data-cost',metres(plan.cost));
  set('data-remain-label',payment.ok?'Übrig':'Fehlen');
  set('data-remaining',s.explore?'∞':metres(Math.abs(payment.remaining)));
  set('data-result',summary(s));
  box.dataset.tone=plan.error||s.aim?.error?'far':plan.reaction&&!s.disengage&&!s.explore?'threat':payment.tone;
  $('.walk-meter div').style.width=Math.min(100,(s.spent+plan.cost)/(config.speed*(payment.sprint?2:1))*100)+'%';
  const step=$('[data-walk=step]');
  step.disabled=!s.pins.length||!!plan.error||!payment.ok||!plan.pins.length;
  step.querySelector('span').textContent=payment.sprint&&s.spent<=config.speed&&payment.ok?'Spurten':'Bewegen';
  $('[data-walk=undo]').disabled=!s.target&&!s.pins.length&&!s.history.length;
  $('[data-walk=clear]').disabled=!s.pins.length&&!plan.error&&!s.target;
}

export function paintPanel(box,bar,s){
  for(const button of [...bar.children,...box.querySelectorAll('.walk-mode button')]){
    button.setAttribute('aria-pressed',String([s.tool,s.config.mode].includes(button.dataset.walk)));
  }
  const {config}=s,weapon=weapons[config.weapon];
  for(const input of box.querySelectorAll('[data-walk-setting]')){
    const key=input.dataset.walkSetting,v=config[key]??s[key]??s.skills[key];
    if(input.type==='checkbox')input.checked=!!v;else input.value=v;
    if(key==='diameter'||key==='snap')input.disabled=config.mode==='hex';
  }
  box.querySelector('[data-walk=remove]').disabled=!s.enemy;
  box.querySelector('[data-guard]').textContent=s.enemy?'Orange zeigt die Reichweite von Gildas.':'Setze über „Gegner“ einen Übungsgegner.';
  box.querySelector('output').textContent=Math.round(config.portrait*100)+' %';
  const label=weapon.radius?' · '+metres(weapon.radius)+' Radius':weapon.far?' / '+metres(weapon.far):'';
  box.querySelector('[data-reach]').textContent=config.mode==='hex'?(weapon.spec.rings?weapon.spec.rings+' Hex im Nahkampf':metres(weapon.range)+label)+' · 1 Hex pro Figur':
    'Gold · '+metres(contactRange(config)||weapon.range)+label+(weapon.reach?' gegen Gildas':'');
  paintValues(box,s);
}
