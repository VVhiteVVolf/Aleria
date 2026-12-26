import {fromTemplate,definition,stampSrc} from './catalog.mjs';
import {snapPoint} from './field.mjs';
import {angle,sizeInMetres,transformable} from './stamp-geometry.mjs';
import {btn,icon} from './icons.mjs';

export function stampBar(){
  return `<div id="stamp-bar" role="group" aria-label="Stamp bearbeiten" hidden>
    <button type="button" data-action="focusStamp" aria-label="Auswahl vergrößern" title="Auswahl vergrößern (Z)"><img draggable="false" alt="">${icon('search')}</button>
    <div>${btn('rotateLeft','turnLeft','15° links drehen (Q)')}
      <label title="Winkel eingeben"><input aria-label="Winkel in Grad" type="number" step="1" data-pose="rotation">°</label>
      ${btn('rotateRight','turnRight','15° rechts drehen (E oder R)')}</div>
    <div>${btn('shrink','minus','Verkleinern (−)')}
      <label title="Größe eingeben"><input aria-label="Größe in Metern" type="number" min=".1" max="1000" step=".01" data-pose="size">m</label>
      ${btn('grow','plus','Vergrößern (+)')}</div>
    ${btn('mirror','flip','Horizontal spiegeln (M)')}
    ${btn('snap','magnet','Auf Hexmitten einrasten (S)','Einrasten')}
    ${btn('repeat','repeat','Serie mit dieser Ausrichtung beginnen oder beenden (I)','Serie')}
    ${btn('clone','clone','Duplizieren (Strg+D)')}
  </div>`;
}

export const stampHelp=()=>`<div class="stamp-help">
  <h3>Setzen und auswählen</h3>
  <p>Wähle ein Motiv. Drehe oder skaliere die Vorschau und klicke zum Setzen. Mit gedrückter Umschalttaste setzt du mehrere. Rechtsklick oder Esc beendet das Werkzeug.</p>
  <p><b>Serie (I)</b> übernimmt Motiv, Größe, Drehung und Spiegelung auch von einem gesetzten Stamp. Beute und Notizen bleiben beim Original. Für eine vollständige Kopie nutze Alt + Ziehen.</p>
  <p>Klicke einen Stamp an und ziehe ihn zum Verschieben. Ziehe am runden Griff zum Drehen, am Eckgriff für die Größe. Halte beim Drehen Umschalt für 15°-Schritte. Esc bricht das Ziehen ab.</p>
  <h3>Auf der Karte</h3>
  <dl>${[
    ['Q / E oder R','15° nach links / rechts'],['Umschalt + Rad','Drehen'],['Alt + Rad oder − / +','Größe ändern'],
    ['M / S','Spiegeln / Hexmitten einrasten'],['Pfeiltasten','1 Pixel bewegen, mit Umschalt 10'],
    ['Alt + Ziehen','Kopie platzieren'],['Strg + D / Entf','Duplizieren / Löschen'],
    ['Strg + Z / Y','Rückgängig / Wiederholen'],['V / H','Auswählen / Karte verschieben'],
    ['Leertaste + Ziehen','Karte verschieben'],['Z / F','Auswahl vergrößern / Karte einpassen'],['Rad','Zoomen'],['G / P','Hexraster / Spieleransicht']
  ].map(([keys,text])=>'<dt>'+keys+'</dt><dd>'+text+'</dd>').join('')}</dl>
  <p>Die Eingabefelder über der Karte übernehmen genaue Grad- und Meterwerte. Die Seitenleiste enthält die Licht-, Beute- und Ebeneneinstellungen.</p>
</div>`;

// A brush holds only the appearance of a future stamp. No entry, contents
// or ID are shared between repeated placements and undo never stores a brush.
export function createStampTools(root,s,{edit,redraw,tool,stampHint}){
  const bar=root.querySelector('#stamp-bar');
  const button=key=>bar.querySelector('[data-action="'+key+'"]');
  const inputs=[...bar.querySelectorAll('[data-pose]')];
  const thumbnail=button('focusStamp').querySelector('img');
  let brush;
  const opts=s.options;
  const pending=()=>brush?.key===opts.tool?brush:null;
  function active(){
    if(!s.map||opts.player)return;
    return pending() || (opts.tool==='select'&&transformable(s.selected)?s.selected:null);
  }
  function prepare(key,pattern){
    const d=s.template(key);
    brush=d?.src?{key,size:pattern?.size??d.size,rotation:pattern?.rotation??0,flipX:!!pattern?.flipX}:null;
  }
  function repeat(){
    if(!active())return;
    if(pending()){opts.repeat=!opts.repeat;update();stampHint();return}
    const item=s.selected;
    const key=item.type==='token'?s.book.tokens.find(t=>t.src===item.src)?.id:item.type;
    if(!key)return;
    opts.repeat=true;
    tool(key,item);redraw();
  }
  function stamp(type,p){
    const pos=opts.snap&&s.template(type)?.src?snapPoint(s.map,p):p;
    const item=fromTemplate(s.template(type),pos.x,pos.y);
    if(item.source&&type!=='glow')item.on=opts.ignite;
    if(brush?.key===type){
      item.size=brush.size;item.rotation=brush.rotation;
      if(brush.flipX)item.flipX=true;
    }
    return item;
  }
  function values(item){
    thumbnail.style.transform='rotate('+item.rotation+'deg) scaleX('+(item.flipX?-1:1)+')';
    for(const input of inputs){
      if(input!==document.activeElement)input.value=item[input.dataset.pose];
    }
  }
  function update(){
    const item=active();
    bar.hidden=!item;
    if(!item)return;
    values(item);
    const path=pending()?stampSrc(s.template(item.key),opts.ignite):stampSrc(definition(item),item.on);
    const src=s.source(path);
    if(thumbnail.getAttribute('src')!==src)thumbnail.src=src;
    button('focusStamp').disabled=!!pending();
    button('clone').hidden=!!pending();
    for(const key of ['repeat','snap'])button(key).setAttribute('aria-pressed',String(!!opts[key]));
    button('mirror').setAttribute('aria-pressed',String(!!item.flipX));
  }
  function change(key,value,group){
    const target=active();
    if(!target||target[key]===value)return;
    if(pending()){
      target[key]=value;update();redraw();
    }else edit(i=>{i[key]=value},target.id,false,group);
  }
  function adjust(key,steps,group){
    const item=active();
    if(!item)return false;
    if(key==='rotation')change(key,angle(item.rotation+steps*15),group);
    if(key==='size')change(key,sizeInMetres(item.size*1.1**steps),group);
    return true;
  }
  bar.addEventListener('change',e=>{
    const key=e.target.dataset.pose;
    if(!key)return;
    const value=e.target.valueAsNumber;
    if(Number.isFinite(value))change(key,key==='rotation'?angle(value):sizeInMetres(value));
    e.target.blur();update();
  });
  bar.addEventListener('keydown',e=>{
    if(!e.target.dataset.pose)return;
    if(e.key==='Escape'){e.preventDefault();e.target.value=active()?.[e.target.dataset.pose]??''}
    if(['Escape','Enter'].includes(e.key)){e.preventDefault();e.target.blur();root.querySelector('canvas').focus({preventScroll:true})}
  });
  const actions={
    rotateLeft:()=>adjust('rotation',-1),rotateRight:()=>adjust('rotation',1),
    shrink:()=>adjust('size',-1),grow:()=>adjust('size',1),
    mirror:()=>change('flipX',!active()?.flipX),
    repeat,
    snap(){opts.snap=!opts.snap;update();redraw()}
  };
  return {active,prepare,stamp,update,values,actions,adjust};
}
