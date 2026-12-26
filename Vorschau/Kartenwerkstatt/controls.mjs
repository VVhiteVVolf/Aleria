import { clamp,uid } from './catalog.mjs';
import {setPeriod} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {translated} from './stamp-geometry.mjs';
import {LIGHT_SOURCES} from './field.mjs';
import {goodsDialog,goodsList} from './inspector.mjs';

// Resolve only the read-only, versioned goods list. Never open a live inventory.
async function goods(){
  const local=document.getElementById('workshop-goods');
  const data=local?JSON.parse(local.textContent):await goodsFromCatalog();
  return data.items.map(item=>({...item,origin:'goods'}));
}
async function goodsFromCatalog(){
  const url=new URL('../../Anzeigetafeln/assets/data/notice-reward-catalog.json',import.meta.url);
  const response=await fetch(url);
  if(!response.ok)throw Error('Güterverzeichnis nicht verfügbar.');
  return response.json();
}
export function containerActions(ui,s){
  let loaded,entries=[];
  const dialog=document.querySelector('#dialog');
  function search(){
    const results=dialog.querySelector('#results');
    if(!results)return;
    const term=dialog.querySelector('#goods-search').value,filter=dialog.querySelector('#goods-source').value;
    results.innerHTML=goodsList(entries,term,filter,s.source);
    results.scrollTop=0;
  }
  function take(entry,custom=false){
    const quantity=clamp(Math.round(Number(dialog.querySelector('#amount').value)||1),1,99999);
    const {id,title,definitionRef,category,type,moduleId,sourceRevision}=entry;
    if(s.selected.contents.length>=300&&!s.selected.contents.some(c=>c.id===id)){
      ui.close();ui.toast('Bis zu 300 verschiedene Gegenstände pro Behälter.');return;
    }
    ui.edit(item=>{
      const found=item.contents.find(c=>c.id===id);
      if(found)found.quantity=Math.min(99999,found.quantity+quantity);
      else item.contents.push({line:uid(),id,title,quantity,definitionRef,category,type,moduleId,sourceRevision,custom});
    });
    ui.close();ui.toast(quantity+' × '+title+' hinzugefügt');
  }
  dialog.addEventListener('input',e=>{if(['goods-search','goods-source'].includes(e.target.id))search()});
  return {
    async goods(){
      ui.dialog(goodsDialog());
      entries=s.book.catalog.map(item=>({...item,origin:'local'}));
      search();
      try{loaded??=await goods();entries.push(...loaded);search()}
      catch{dialog.querySelector('#results')?.insertAdjacentHTML('beforebegin','<p>Güterverzeichnis derzeit offline. Projektbeute und eigene Einträge bleiben verfügbar.</p>')}
    },
    take:id=>take(entries[Number(id)]),
    custom:()=>{
      const title=dialog.querySelector('#custom').value.trim();
      if(title)take({title,id:'entwurf:'+uid()},true);
      else dialog.querySelector('#custom').focus();
    },
    discard:id=>ui.edit(item=>{item.contents=item.contents.filter(c=>c.line!==id)})
  };
}
export function properties(ui,s,stage){
  const panel=document.querySelector('#inspector');
  let before;
  function change(e){
    const t=e.target,key=t.dataset.prop;
    if(!s.map||(!key&&!t.dataset.line)||s.selected?.locked)return;
    let v=t.value;
    if(t.type==='checkbox')v=t.checked;
    if(key==='angle')v=Number(v);
    if(['range','number'].includes(t.type)){
      if(v===''&&e.type==='input')return;
      v=clamp(Number(v),Number(t.min),Number(t.max));
      if(t.step==='1')v=Math.round(v);
    }
    const target=key==='title'?s.book:s.selected||s.map;
    before??=s.snapshot();
    if(t.dataset.line)target.contents.find(i=>i.line===t.dataset.line).quantity=v;
    else if(key==='x'||key==='x2')target[key]=v/s.map.width;
    else if(key==='y'||key==='y2')target[key]=v/s.map.height;
    else target[key]=v;
    if(t.type==='range')t.previousElementSibling.textContent=v.toLocaleString('de-DE')+t.dataset.unit;
    if(key==='source'){
      const rule=LIGHT_SOURCES[v];target.radius=rule.outer;target.seconds=rule.seconds||0;
    }
    if(key==='ambient'){s.map.period='manual';s.map.darkness={bright:8,dim:39,dark:65}[v]}
    if(key==='period'||key==='paintedLight')setPeriod(s.map,s.map.period||'manual');
    if(key==='darkness')s.map.period='manual';
    if((key==='casts'&&!v)||key==='obstacle')delete target.barrier;
    if((key==='casts'||key==='obstacle')&&target.casts&&target.obstacle==='cover')target.barrier='low';
    if(key==='barrier'&&target.casts)target.obstacle=v==='low'?'cover':'wall';
    if(key==='rotation'||key==='size')ui.stamps.update();
    stage.invalidate();
    if(e.type==='input')s.schedule();
    if(e.type==='change'){
      if((key==='name'||key==='title')&&!v.trim())target[key]='Unbenannt';
      if(t.type==='number')t.value=String(v);
      if(key==='name'||key==='title')t.value=target[key];
      s.commit(before);before=null;
      ui.refresh(false,true,key||'quantity');
    }
  }
  panel.addEventListener('input',change);
  panel.addEventListener('change',change);
}
const directions={arrowright:[1,0],arrowleft:[-1,0],arrowup:[0,-1],arrowdown:[0,1]};
export function shortcuts(ui,s,stage,actions,probe){
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||document.querySelector('dialog[open]'))return;
    if(probe?.keys(e))return;
    if(e.target.closest('input:not([type=checkbox]),textarea,select,[contenteditable=true]'))return;
    const key=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;
    if(stage.busy){
      if(key==='escape')stage.cancel();
      if(ctrl&&['s','z','y','d'].includes(key))e.preventDefault();
      return;
    }
    if(ctrl&&['s','z','y','d'].includes(key)){
      e.preventDefault();
      if(!s.options.player)ui.run(actions[{s:'save',z:e.shiftKey?'redo':'undo',y:'redo',d:'clone'}[key]]);
      return;
    }
    if(ctrl||e.altKey||!s.map)return;
    if(key==='escape'){s.options.player?actions.player():ui.select('');return}
    if(key==='?'){actions.help();return}
    if(key==='p'){actions.player();return}
    if(key==='f'){actions.fit();return}
    if(key==='g'){actions.grid();return}
    if(key===' '&&!e.target.closest('button,input')){e.preventDefault();stage.space(true)}
    if(s.options.player)return;
    if(key==='delete'||key==='backspace'){e.preventDefault();actions.delete();return}
    const tools={v:'select',h:'move',w:'wall',b:'cache'};
    if(tools[key])ui.tool(tools[key]);
    if(['q','e','r'].includes(key)){
      const left=key==='q'||key==='r'&&e.shiftKey;
      ui.stamps.adjust('rotation',left?-1:1,'key-'+key);
    }
    if(['+','=','-'].includes(key)&&ui.stamps.adjust('size',key==='-'?-1:1,'key-'+key))e.preventDefault();
    if(!e.repeat&&key==='i')actions.repeat();
    if(!e.repeat&&key==='z')actions.focusStamp();
    if(!e.repeat&&key==='m')actions.mirror();
    if(!e.repeat&&key==='s'&&ui.stamps.active())actions.snap();
    if(s.selected&&!s.selected.locked&&directions[key]){
      e.preventDefault();
      const [x,y]=directions[key],step=e.shiftKey?10:1;
      const delta=translated(s.map,s.selected,x*step/s.map.width,y*step/s.map.height);
      ui.edit(i=>Object.assign(i,delta),s.selected.id,false,'key-'+key);
    }
  });
  window.addEventListener('keyup',e=>{if(e.key===' ')stage.space(false)});
  window.addEventListener('blur',()=>{stage.cancel();stage.space(false)});
}
