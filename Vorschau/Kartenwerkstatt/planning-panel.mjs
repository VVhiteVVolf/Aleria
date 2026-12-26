import {hazardTypes} from '../../AleriaAlmanach/modules/battlefield/field-hazards.js';
import {esc} from './icons.mjs';
import {ruleFor} from './field-features.mjs';
import {terrainTypes} from '../../AleriaAlmanach/modules/battlefield/field-travel.js';
import {fogModes} from '../../AleriaAlmanach/modules/battlefield/field-fog.js';
import {fixtureTypes} from '../../AleriaAlmanach/modules/battlefield/field-fixtures.js';
export const toolNames={select:'Auswahl',paint:'Gebiete',inspect:'Prüfen',link:'Verknüpfen',history:'Verlauf'};
const button=(id,label,active)=>'<button type="button" data-suite="'+id+'" '+(active===undefined?'':'aria-pressed="'+active+'"')+'>'+label+'</button>';
const options=(object,value)=>Object.entries(object).map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('');
const field=(key,label,html)=>'<label class="field">'+label+'<select data-config="'+key+'">'+html+'</select></label>';
const num=(key,label,value,max=100)=>'<label class="field">'+label+'<input type="number" min="1" max="'+max+'" value="'+value+'" data-config="'+key+'"></label>';
export function planningSuite(s,state){
  const {tab,ids,kind,test,eyes,versions,source,actor}=state;
  const item=s.map.items.find(i=>i.id===source);
  const links={};
  for(const m of s.book.maps)for(const obj of m.items){
    if(obj===item||obj.hidden||obj.secret||!ruleFor(obj)||ruleFor(obj)==='none')continue;
    links[obj.id]=m.name+' · '+obj.name;
  }
  let html='<div class="subhead"><h2>Kartenregeln</h2>'+button('end','Fertig')+'</div><div class="atlas-tabs">'+Object.entries(toolNames).map(([k,v])=>button(k,v,k===tab)).join('')+'</div>';
  if(tab==='select')html+='<p>Stamps antippen oder einen Rahmen über einen Raum ziehen. Ausgewählte Objekte gemeinsam ziehen.</p><h3>'+ids.size+' gewählt · '+state.tiles.length+' Felder</h3><div class="atlas-tabs">'+button('group','Gruppieren')+button('ungroup','Trennen')+button('copy','Kopieren')+button('paste','Einfügen')+button('clear','Abwählen')+'</div><p>Strg + Klick wählt ab. Strg + C / V kopiert und fügt ein. Umschalt erweitert den Rahmen. Einfügen wartet auf einen Klick an der Zielposition.</p>';
  if(tab==='paint')html+=field('kind','Gebietspinsel',options({...terrainTypes,clear:'Durchgang freilegen',erase:'Pinselstrich entfernen'},kind))+num('brush','Pinselbreite in Hex',state.brush,6)+'<p>Ziehe über die Karte. Nur die Regeln ändern sich. Wasser bleibt gemalt. Durchgänge heben auch automatisch erkannte Blockaden auf.</p>'+button('flood','Zusammenhängendes Gebiet füllen',state.fill);
  if(tab==='paint'&&Object.hasOwn(hazardTypes,kind)){
    const rule=s.map.exposure?.[kind];
    html+=field('when',hazardTypes[kind]+' auf dieser Karte',options({none:'Nur warnen',enter:'Beim Betreten',end:'Am Wegende'},rule?.when||'none'))+
      (rule?num('damage','Grundschaden in TP',rule.damage)+'<p>Einmal je Figur, Schadensart und Beitrag oder Erkundungsweg. Resistenzen gelten.</p>':'');
  }
  if(tab==='inspect')html+=field('fog','Sicht in der Spielsitzung',options(fogModes,s.map.fog||'open'))+field('test','Prüfwerkzeug',options({rooms:'Wege und Beute',vision:'Figurensicht',shot:'Schusslinie',circle:'Kreis',cone:'Kegel',line:'Linie'},test))+
    (test==='rooms'?button('audit','Alle Räume prüfen'):field('actor','Figur am Startfeld',options({'':'Prüffigur',...Object.fromEntries(s.map.items.filter(i=>['token','party','enemy'].includes(i.type)).map(i=>[i.id,i.name]))},actor))+
    (test==='vision'?button('eyes','Nachtsicht',eyes):num('reach','Reichweite in Metern',state.reach,1000)+(['circle','line'].includes(test)?num('radius',test==='line'?'Breite in Metern':'Radius in Metern',state.radius):''))+
    (test==='vision'?'<p>Klicke auf die Karte, um die Figur zu versetzen.</p>':'<p>Setze den Ausgangspunkt und danach das Ziel auf der Karte.</p>')+button('reset','Start neu setzen'));
  if(tab==='link')html+='<p>Wähle ein Objekt auf der Karte. Geheime Aufgaben bleiben im privaten Projekt. Bereite sie in der Szene vor.</p>'+(item?'<h3>'+esc(item.name)+'</h3>'+
    (item.source?'Lichtquelle':field('rule','Funktion',options({none:'Dekoration',...Object.fromEntries(Object.entries(fixtureTypes).filter(([id])=>id!=='light'))},ruleFor(item)||'none')))+
    (ruleFor(item)==='lock'?num('dc','Schwierigkeit · W20',item.dc||12,30):'')+
    field('trigger','Auslöser',options({use:'Interagieren',manual:'Freigabe der Spielleitung',...(['plate','trap','event'].includes(ruleFor(item))?{enter:'Beim Betreten'}:{})},item.trigger||'use'))+
    field('link','Ziel auf einer Ebene',options({'':'Keine Verknüpfung',...links},item.link))+
    '<p>Ein Hebel schaltet das Ziel mit. Fallen und Ereignisse lösen einmal aus. Übergänge bleiben eine Entscheidung der Spielleitung.</p>'+button('trial','Schaltung testen'):'');
  if(tab==='history')html+='<p>Speicherstände enthalten alle Karten und Bilddateien. Sie bleiben in diesem Browser.</p>'+button('checkpoint','Speicherstand anlegen')+'<div class="atlas-list">'+versions.map(v=>button('restore-'+v.key,esc(v.title)+' · '+new Date(v.date).toLocaleString('de-DE'))).join('')+'</div>';
  return '<section class="atlas-tools">'+html+'<div class="atlas-report" role="status">'+state.messages.map(v=>'<p>'+esc(v)+'</p>').join('')+'</div></section>';
}
