import {gridLimits} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {locations,seasonsOfDay,paintedLight,wallTypes,apertures} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {regionShapes,isRegion,isEntrance} from './terrain.mjs';
import { icon,esc,btn } from './icons.mjs';
import { definition, groups, triggers, stampSrc } from './catalog.mjs';
import { LIGHT_SOURCES, LIGHT_LEVELS, fieldPoint, units } from './field.mjs';
import { dialogBody } from './workbench.mjs';

const titleField=item=>`<label class="field">Name<input data-prop="name" maxlength="80" value="${esc(item.name)}"></label>`;
const noteField=i=>`<label class="field">Notiz für Codex<textarea maxlength="12000" rows="4" data-prop="note" placeholder="Was soll hier passieren? Was fehlt noch?">${esc(i.note)}</textarea></label>`;
const select=(key,label,value,list)=>`<label class="field">${label}<select data-prop="${key}">${Object.entries(list).map(([v,n])=>`<option value="${v}" ${v===String(value)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const toggle=(key,label,yes)=>`<label class="switch"><span>${label}</span><input type="checkbox" data-prop="${key}" ${yes?'checked':''}></label>`;
const number=(key,label,value,min,max,step=1)=>`<label class="field">${label}<input type="number" min="${min}" max="${max}" step="${step}" data-prop="${key}" value="${value}"></label>`;
function slider(key,label,value,min,max,suffix=' %',step=1){
  return `<label class="slider"><span>${label}</span><output>${Number(value).toLocaleString('de-DE')}${suffix}</output><input data-prop="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${suffix}"></label>`;
}
export function positionLabel(map,item){
  if(!item)return map.width+' × '+map.height+' px · '+units(map).toLocaleString('de-DE',{maximumFractionDigits:2})+' m Breite';
  const p=fieldPoint(map,item);
  return groups[definition(item).group]+' · Hex '+(p.x+1)+' / '+(p.y+1);
}
export function scenePanel(book,map){
  if(!map)return '<section><h2>Kartentisch</h2><p class="muted">Lade deine Karte oder öffne eine gespeicherte Projektdatei. Entwürfe bleiben im aktuellen Browser.</p></section>';
  return `<section class="headline"><small>Grundebene</small><h2>${esc(map.name)}</h2><p>${positionLabel(map)}</p></section>
   <section>${titleField(map)}
     <label class="field">Projektname<input maxlength="80" data-prop="title" value="${esc(book.title)}"></label>
   </section>
   <section><h3>${icon('move')} Bewegung</h3>
     ${select('movement','Spielmodus',map.movement??'free',{free:'Frei · Meter',hex:'Hexfelder'})}
     <p class="muted">Im freien Modus setzt du Wegpunkte direkt auf das Bild. Das einblendbare Raster dient zur Orientierung.</p>
   </section>
   <section><h3>${icon('moon')} Atmosphäre</h3>
     ${select('setting','Umgebung',map.setting??'dungeon',locations)}
     ${select('paintedLight','Originalbild',map.paintedLight??'day',paintedLight)}
     ${select('period','Tageszeit',map.period??'manual',seasonsOfDay)}
     ${select('ambient','Grundlicht der Kampfkarte',map.ambient,LIGHT_LEVELS)}
     ${slider('darkness','Dunkelheit',map.darkness,0,100)}
     ${slider('lightTint','Farbintensität des Lichts',map.lightTint??100,0,100)}
     ${slider('mist','Nebel',map.mist,0,100)}
     ${slider('wind','Wind',map.wind??0,0,100)}
     ${slider('windBearing','Windrichtung',map.windBearing??90,0,360,'°')}
     ${map.setting==='outdoor'?slider('rain','Regen',map.rain??0,0,100):'<p class="muted">Im Dungeon bewegt Wind nur den Nebel. Regen bleibt draußen.</p>'}
     ${btn('vision','eye','Nachtsicht auf der Karte simulieren','Nachtsicht testen','class="wide"')}
     <p class="muted">Nur die Vorschau ändert sich. Die Kampfkarte nutzt das Profil der handelnden Figur.</p>
   </section>
   <section><h3>${icon('hex')} Maßstab &amp; Hilfsraster</h3>
     <div class="columns">${number('cols','Spalten',map.cols,gridLimits.minCols,gridLimits.maxCols)}${number('rows','Reihen',map.rows,gridLimits.minRows,gridLimits.maxRows)}</div>
     ${number('metresPerHex','Meter pro Hex',map.metresPerHex,.05,1000,'any')}
     ${btn('scaleFigures','hex','Hexgröße mit Vergleichsfiguren einstellen','Vergleichsfiguren','class="wide"')}
     ${btn('alignGrid','move','Hexraster verschieben','Raster ausrichten','class="wide"')}
     ${btn('tool','measure','Zwei Punkte wählen','Maßstab kalibrieren','data-tool="measure" class="wide"')}
   </section><section>${btn('removeMap','trash','Diese Karte entfernen','Karte entfernen','class="danger wide"')}</section>`;
}
const sourceTypes=Object.fromEntries(['light','flame','daylight','lightning','fire'].map(k=>[k,LIGHT_SOURCES[k].label]));
function lightPanel(item){
  const rule=LIGHT_SOURCES[item.source];
  return `<section><h3>${icon('light')} Lichtquelle</h3>
    ${toggle('on',item.on?'Eingeschaltet':'Ausgeschaltet',item.on)}
    ${item.type==='glow'?select('source','Lichtregel',item.source,sourceTypes):''}
    ${select('angle','Lichtform',item.angle??360,Object.fromEntries(apertures.map(a=>[a,a===360?'Rundum · 360°':a+'° · '+(a<60?'schmal':a<120?'Kegel':a===180?'Halbkreis':'breit')])))}
    ${slider('bearing','Richtung am Motiv',item.bearing??0,-180,180,'°')}
    <small>0° zeigt nach oben. Der Kegel dreht sich mit dem Motiv.</small>
    ${toggle('flicker','Flackern und bewegte Schatten',item.flicker)}
    <label class="switch">Lichtfarbe<input type="color" data-prop="color" value="${esc(item.color)}"></label>
    ${slider('power','Leuchtkraft',item.power,0,150)}
    ${slider('radius','Schein im Bild',item.radius,.5,Math.max(20,item.radius),' m',.25)}
    ${item.source==='torch'?'<small>Die Fackel brennt, bis sie gelöscht wird.</small>':number('seconds','Brenndauer in Sekunden',item.seconds,0,86400)}
    <p class="muted">0 = dauerhaft · Kampfregel für ${rule.label} mit ${rule.inner} m Licht und bis ${rule.outer} m Halblicht.</p>
  </section>`;
}
function thumb(entry,source){
  return entry?.asset?'<img class="goods-art" src="'+source(entry.asset)+'" alt="">':'';
}
function contents(item,source,catalog){
  return `<section><h3>${icon('cache')} Inhalt <small>${item.contents.length}</small></h3>
   ${item.contents.map(row=>`<div class="lootline"><span>${thumb(catalog.find(e=>e.id===row.id),source)}${esc(row.title)}${row.custom?'<small>Neu anzulegen</small>':''}</span>
   <input type="number" aria-label="Menge" data-line="${row.line}" min="1" max="99999" value="${row.quantity}">
   ${btn('discard','close','Aus Behälter entfernen','','data-id="'+row.line+'"')}</div>`).join('')}
   ${btn('goods','plus','Gegenstand hinzufügen','Gegenstand hinzufügen','class="wide"')}
  </section>`;
}
export function itemPanel(map,item,source,catalog){
  const d=definition(item);
  const plan=d.group==='plan';
  return `<section class="item-head">
    <div class="identity">${d.src?'<img alt="" src="'+source(stampSrc(d,item.on))+'">':icon(plan?'plan':item.type)}
      <div><small>${positionLabel(map,item)}</small><h2>${esc(item.name)}</h2></div></div>
    <div class="actions">${btn('clone','clone','Duplizieren (Strg+D)')}${btn('raise','up','Nach vorne')}${btn('lower','down','Nach hinten')}${btn('visibility',item.hidden?'blind':'eye','Ein- oder ausblenden')}${btn('lock',item.locked?'lock':'unlock','Ebene sperren oder freigeben')}${btn('delete','trash','Entfernen (Entf)','','class="danger" '+(item.locked?'disabled':''))}</div>
    ${item.locked?'<p class="muted">Ebene gesperrt. Zum Bearbeiten das Schloss öffnen.</p>':''}</section>
  <fieldset ${item.locked?'disabled':''}>
    ${item.source?lightPanel(item):''}
    <section>${titleField(item)}
    ${plan?select('trigger','Auslöser',item.trigger,triggers)+slider('range','Bereich',item.range,0,Math.max(15,item.range),' m',.25)
      +toggle('secret','Für Spieler unsichtbar',item.secret)+select('status','Umsetzung',item.status,{open:'Für Codex vormerken',done:'Erledigt'})+noteField(item):''}
    ${item.type==='cache'?toggle('secret','Fundstelle für Spieler verbergen',item.secret):''}
    ${isEntrance(item)?'<label class="field">Partei aus der Kampfliste (optional)<input data-prop="party" maxlength="100" value="'+esc(item.party||'')+'"></label><p class="muted">Eine passende Partei hat Vorrang. Zuletzt erreichte Positionen bleiben erhalten. Gegner werden erst mit der Ankündigung aufgestellt. Namen und Pläne nur in der Notiz festhalten.</p>':''}
    ${isRegion(item)?select('shape','Form',item.shape||'circle',regionShapes)+(item.shape&&item.shape!=='circle'?slider('aspect','Höhe / Breite',item.aspect??.5,.1,2,' ×',.05):''):''}
    ${item.type==='height'?number('z','Geländehöhe in Metern (auch negativ)',item.z,-1000,1000,.5):''}
    ${item.type==='water'?toggle('painted','Wasser bereits gemalt',item.painted)+'<p class="muted">Gemaltes Wasser bleibt ohne zusätzliche Wellen und Färbung. Beide Varianten zählen als nasser Boden.</p>':''}
    ${item.type==='wall'||item.type==='occluder'||item.casts?select('barrier','Licht und Deckung',item.barrier||'solid',wallTypes)+'<small>Öffnungen lassen Licht durch. Wege und Schüsse bleiben gesperrt. Halbhohe Wände geben Deckung.</small>':''}
    ${item.type==='shadow'?slider('power','Schattendichte',item.power,0,100):''}
    ${d.src||isRegion(item)||item.type==='occluder'?slider('size',item.type==='shadow'?'Durchmesser':'Größe',item.size,.1,Math.max(item.size,isRegion(item)?60:8),' m',.01):''}
    ${d.src||isRegion(item)?slider('rotation','Drehung',item.rotation,-180,180,'°'):''}
    </section>
    ${['prop','loot'].includes(d.group)?contents(item,source,catalog):''}
    ${!plan?'<section>'+noteField(item)+'</section>':''}
    <section><h3>${icon('move')} Lage</h3><div class="columns">${number('x','X in Pixeln',Math.round(item.x*map.width),0,map.width)}${number('y','Y in Pixeln',Math.round(item.y*map.height),0,map.height)}</div>
    ${item.type==='wall'?'<div class="columns">'+number('x2','Ende X',Math.round(item.x2*map.width),0,map.width)+number('y2','Ende Y',Math.round(item.y2*map.height),0,map.height)+'</div>':''}
    ${['loot','prop'].includes(d.group)?select('obstacle','Kampfkarte',item.obstacle,{'':'Begehbar',wall:'Mauer',cover:'Deckung',block:'Hindernis',chest:'Truhe',urn:'Urne',barrel:'Fass'})+toggle('casts','Wirft Schatten',item.casts):''}
    </section>
  </fieldset>`;
}
export function goodsDialog(){
  return dialogBody('Beute hinzufügen',`<label class="filter">${icon('search')}<input type="search" id="goods-search" placeholder="Güter und Projektgegenstände suchen" autofocus></label>
    <div class="columns"><label class="field">Quelle<select id="goods-source"><option value="">Alle</option><option value="local">Dieses Projekt</option><option value="goods">Güterverzeichnis</option></select></label>
    <label class="field">Menge<input id="amount" type="number" value="1" min="1" max="99999"></label></div>
    <div id="results"></div>
    <div class="custom"><input type="text" placeholder="Neuen Gegenstand benennen" id="custom" maxlength="120">${btn('custom','plus','Vormerken','Vormerken')}</div>`);
}
export function goodsList(entries,term,filter,source){
  const terms=term.trim().toLocaleLowerCase('de').split(/\s+/);
  const matches=entries.map((item,index)=>({item,index})).filter(({item})=>(!filter||item.origin===filter)
    &&terms.every(t=>(item.title+' '+(item.category||'')).toLocaleLowerCase('de').includes(t)));
  return `<p class="muted">${matches.length} Treffer${matches.length>90?' · erste 90 angezeigt':''}</p>`+
    matches.slice(0,90).map(({item,index})=>`<button data-action="take" data-id="${index}"><span>${thumb(item,source)}${esc(item.title)}<small>${item.origin==='local'?'Projekt':'Güterverzeichnis'} · ${esc(item.type||item.category||'Fundstück')}</small></span>${icon('plus')}</button>`).join('');
}
