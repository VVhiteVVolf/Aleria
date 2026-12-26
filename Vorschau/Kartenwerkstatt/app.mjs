import {dungeonSlot,dungeonProject} from './dungeon-project.mjs';
import {movementProbe} from './movement/controller.mjs';
import {planningTools} from './planning-tools.mjs';
import {compareScale} from '../../AleriaAlmanach/modules/battlefield/field-scale-dialog.js';
import {gridWarning} from './field.mjs';
import {drawScene} from './scene.mjs';
import {wallSearch} from './wall-scan.mjs';
import {createStampTools,stampHelp} from './stamp-tools.mjs';
import {hasArt,duplicate,translated} from './stamp-geometry.mjs';
import { clamp,definition } from './catalog.mjs';
import { btn,esc } from './icons.mjs';
import { shell,library,layers,planning,tabs,dialogBody,tools,reflectIgnition } from './workbench.mjs';
import { scenePanel,itemPanel,positionLabel } from './inspector.mjs';
import { createSession } from './session.mjs';
import { createStage } from './stage.mjs';
import { transfers,embeddedProject } from './transfer.mjs';
import { properties,shortcuts,containerActions } from './controls.mjs';

const $=q=>document.querySelector(q),root=$('#atelier'),modal=$('#dialog');
root.innerHTML=shell();
const s=createSession((text,dirty)=>{$('#state').textContent=text;$('#state').dataset.dirty=dirty});
const opts=s.options,canvas=$('canvas'),mobile=()=>matchMedia('(max-width:880px)').matches;
let probe,suite,tab='library',timer,confirm,calibrator,busyState=false,playtest;
function toast(message){
  const el=$('#toast');el.textContent=message;el.hidden=!message;clearTimeout(timer);
  timer=setTimeout(()=>el.hidden=true,4200);
}
function close(){modal.close();confirm=null}
function dialog(html){
  modal.innerHTML=html;if(!modal.open)modal.showModal();
  modal.querySelector('[autofocus]')?.focus();
}
function ask(title,message,callback){
  confirm=callback;dialog(dialogBody(title,'<p>'+esc(message)+'</p>'+btn('accept','check','Entfernen','Entfernen','class="wide danger"')));
}
async function run(fn){
  if(busyState)return;
  try{await fn()}catch(error){dialog(dialogBody('Bitte prüfen','<p>'+esc(error.message)+'</p>'+btn('cancel','back','Schließen','Zurück','class="wide"')))}
}
async function busy(label,action){
  busyState=true;
  dialog('<h2>'+esc(label)+'</h2><p id="progress"></p>');
  try{await action(n=>{$('#progress').textContent=Math.round(n)+' %'})}
  finally{busyState=false;close()}
}
modal.addEventListener('cancel',e=>{if(busyState)e.preventDefault()});
function hint(text=''){$('#hint').textContent=text}
function calibration(fn){
  calibrator=fn;
  const exact=s.map.movement!=='hex';
  const form='<label class="field">Messpunkte<select id="measure-mode"><option value="hex">Hexmittelpunkte</option><option value="image" '+(exact?'selected':'')+'>Bildpunkte · exakt</option></select></label>';
  dialog(dialogBody('Maßstab festlegen',form+'<p>Der Maßstab gilt für beide Bewegungsarten.</p><label class="field">Entfernung in Metern<input type="number" id="metres" autofocus min="0.05" step="0.05" value="6"></label>'+btn('calibrate','check','Maßstab übernehmen','Übernehmen','class="wide primary"')));
}
const stamps=createStampTools(root,s,{edit,tool,stampHint,redraw:()=>stage.refreshBrush()});
const stage=createStage(canvas,{
  get probe(){return probe?.active?probe:null},
  overlay:(...args)=>probe?.active?probe.draw(...args):suite?.draw(...args),
  planning:()=>probe?.active?probe.options():suite?.preview(),stamps,get selected(){return s.selected},
  get map(){return s.map},template:s.template,images:s.images,options:opts,snapshot:s.snapshot,commit,select,tool,insert,calibration,hint,
  hover(text,pos){
    const box=$('#hover');
    box.hidden=!text;
    if(!text)return;
    if(box.textContent!==text)box.textContent=text;
    box.style.left=clamp(pos.x+16,4,canvas.clientWidth-box.offsetWidth-5)+'px';
    box.style.top=Math.max(4,pos.y-box.offsetHeight-13)+'px';
  },
  zoom:text=>$('#zoom').textContent=text,status:text=>$('#coordinates').textContent=text
});
function panel(name=''){
  root.classList.toggle('show-left',name==='left');root.classList.toggle('show-right',name==='right');
}
function pressed(){
  root.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===opts.tool)));
  root.querySelectorAll('.sections button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===tab)));
  root.querySelectorAll('.view-actions button').forEach(b=>{
    if(Object.hasOwn(opts,b.dataset.action))b.setAttribute('aria-pressed',String(opts[b.dataset.action]));
  });
  root.querySelectorAll('.layer').forEach(b=>b.classList.toggle('chosen',b.dataset.row===opts.selected));
  canvas.classList.toggle('paint',!['select','move'].includes(opts.tool));
  stage.space(false);
}
function side(){
  const left=$('#library'),top=left.scrollTop;
  left.innerHTML=suite?.active()?suite.html():tab==='library'?library(s.source,opts.ignite,s.book.tokens):tab==='planning'?planning(s.map):layers(s.map,s.source);
  left.scrollTop=top;pressed();
}
function refresh(fit=false,keep=false,field=null){
  const m=s.map;
  root.classList.toggle('empty',!m);root.classList.toggle('player',opts.player);
  $('#welcome').hidden=!!m;$('#player-tip').hidden=!opts.player;
  const tabsEl=$('#maps'),x=tabsEl.scrollLeft;
  if(!field){tabsEl.innerHTML=tabs(s.book,m);tabsEl.scrollLeft=x}
  else if(field==='name'&&!s.selected)tabsEl.querySelector('[aria-pressed=true]').lastChild.textContent=' '+m.name;
  const right=$('#inspector'),y=right.scrollTop;
  // A blur may be followed by a click on the next field. Keep those controls alive.
  if(!field||['ambient','on','source','setting','period','paintedLight','shape','casts','obstacle','barrier','darkness'].includes(field)){
    right.innerHTML=s.selected?itemPanel(m,s.selected,s.source,s.book.catalog):scenePanel(s.book,m);
    right.scrollTop=keep?y:0;
  }else if(field==='name')right.querySelector('h2').textContent=(s.selected||m).name;
  else if(['x','y','cols','rows','metresPerHex'].includes(field)){
    const header=right.querySelector('.identity small,.headline p');
    header.textContent=positionLabel(m,s.selected);
  }
  root.querySelector('[data-action="undo"]').disabled=!s.history.undoable||opts.player;
  root.querySelector('[data-action="redo"]').disabled=!s.history.redoable||opts.player;
  for(const key of ['add','open','save','export','day'])root.querySelector('[data-action="'+key+'"]').disabled=opts.player;
  for(const key of ['scaleFigures','alignGrid','walk'])root.querySelector('[data-action="'+key+'"]').disabled=opts.player||!m;
  if(fit||!$('#library').children.length||tab!=='library'&&(!field||field==='status'||field==='on'))side();
  else if(field==='name'&&s.selected){
    const row=$('#library .chosen [data-action=pick] span');if(row)row.textContent=s.selected.name;
  }
  const lamps=m?.items.filter(i=>i.source&&!i.hidden&&i.on).length;
  const tasks=m?.items.filter(i=>i.status==='open'&&!i.hidden).length;
  $('#summary').textContent=m&&!opts.player?
    lamps+(lamps===1?' Lichtquelle an · ':' Lichtquellen an · ')+tasks+(tasks===1?' offene Aufgabe':' offene Aufgaben'):'';
  if(fit){
    actions.cancelWalls();stage.reset();stage.fit();hint();panel();$('#coordinates').textContent=m?m.width+' × '+m.height+' px':'';
    tabsEl.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  const vision=right.querySelector('[data-action=vision]');
  if(vision)vision.setAttribute('aria-pressed',String(!!opts.vision));
  stamps.update();pressed();stage.invalidate();
  playtest?.sync();
}
function stampHint(){
  if(opts.repeat)hint(mobile()?'Serie aktiv · Zum Beenden das Auswahlwerkzeug antippen.':'Serie aktiv · Mit Esc oder Rechtsklick beenden');
  else hint(mobile()?'Zum Setzen auf die Karte tippen. Die zwei Pfeile rechts schalten den Serienmodus ein.':'Q / E drehen · Alt + Rad skaliert · Umschalt setzt mehrfach');
}
function tool(key,pattern){
  if(opts.player)return;
  if(!s.map){toast('Bitte zuerst eine Karte laden.');return}
  if(suite?.active()){suite.close();side()}
  actions.cancelWalls();stage.reset();opts.tool=key;panel();
  if(key==='select')opts.repeat=false;
  stamps.prepare(key,pattern);
  const entry=s.template(key);
  const clear=key!=='select'&&!!opts.selected;
  if(clear)opts.selected='';
  if(entry?.src)stampHint();
  else if(entry)hint(key==='wall'?'Wand ziehen · Esc beendet das Werkzeug':entry.label+' platzieren · Esc beendet das Werkzeug');
  else hint(key==='measure'?'Ersten Messpunkt wählen':'');
  if(clear)refresh();
  else {stamps.update();pressed()}
}
function select(id){
  opts.selected=id;tool('select');refresh();
  if(mobile()&&id&&!hasArt(s.selected))panel('right');
}
function commit(before,id=opts.selected){
  opts.selected=id;s.commit(before);refresh();
}
function insert(item,repeat=false){
  if(s.map.items.length>=2500){toast('Bis zu 2.500 Ebenen pro Karte.');return}
  const before=s.snapshot();s.map.items.push(item);
  if(hasArt(item)){
    if(!repeat)tool('select');
    commit(before,repeat?'':item.id);
    return;
  }
  commit(before,item.id);
  if(['plan','loot','terrain'].includes(definition(item).group)||mobile()){select(item.id)}
}
function edit(mutate,id=opts.selected,allowLocked=false,group){
  const item=s.map?.items.find(i=>i.id===id);
  if(!item||item.locked&&!allowLocked||opts.player)return;
  const before=s.snapshot();mutate(item);s.commit(before,group);refresh(false,true);
}
async function restoreEdit(redo=false){
  if(opts.player||!(redo?s.history.redoable:s.history.undoable))return;
  stage.reset();
  const changed=await s.undo(redo);
  if(s.map&&(!suite.active()||changed))tool('select');
  suite?.reset();
  refresh(changed);side();
}
function reorder(delta){
  edit(i=>{const a=s.map.items,index=a.indexOf(i);a.splice(index,1);a.splice(clamp(index+delta,0,a.length),0,i)});
}
const ui={refresh,run,toast,dialog,close,busy,select,tool,edit,side,stamps};
suite=planningTools(s,canvas,stage,ui,side);
probe=movementProbe(root,s,stage,ui);
const actions={
  walk(){
    if(probe.active)return probe.close();
    if(!s.map||opts.player)return;
    tool('select');panel();probe.open();
  },
  suite(){if(!s.map||opts.player)return;const id=opts.selected;tool('select');opts.selected=id;tab='planning';suite.open();side();panel('left')},
  ...stamps.actions,...wallSearch(root,s,stage,{tool,toast,commit}),
  vision(){opts.vision=!opts.vision;refresh(false,true);toast(opts.vision?'Nachtsicht aktiv · nur Vorschau':'Normale Sicht')},
  focusStamp:()=>{if(!opts.player&&hasArt(s.selected))stage.center(s.selected,true)},
  help:()=>dialog(dialogBody('Stamps bearbeiten',stampHelp())),
  ...transfers(ui,s),...containerActions(ui,s),
  cancel:close,accept(){const fn=confirm;close();return fn?.()},
  async save(){toast(await s.save()?'Entwurf in diesem Browser gespeichert.':'Speichern fehlgeschlagen. Bitte ZIP exportieren.')},
  async map(id){
    const testing=probe.active,preview=opts.player;
    if(testing)probe.close();
    await s.switchMap(id);if(preview)s.player();tool('select');refresh(true);
    if(testing)probe.open();
  },
  undo:()=>restoreEdit(),redo:()=>restoreEdit(true),
  library(){suite.close();tab='library';side()},planning(){suite.close();tab='planning';side()},layers(){suite.close();tab='layers';side()},
  dismiss(){if(!mobile())select('');panel()},scene(){select('');if(mobile())panel('right')},
  showInspector(){panel(root.classList.contains('show-right')?'':'right')},
  showLibrary(){panel(root.classList.contains('show-left')?'':'left')},
  tool,stamp:tool,fit:()=>playtest?.active?playtest.fit():stage.fit(),minus:()=>stage.zoom(.8),plus:()=>stage.zoom(1.25),
  guides(){opts.guides=!opts.guides;pressed();stage.invalidate()},
  grid(){opts.grid=!opts.grid;pressed();stage.invalidate();playtest?.sync()},
  day(){opts.day=!opts.day;pressed();stage.invalidate()},
  animate(){
    opts.animate=!opts.animate;
    const b=root.querySelector('[data-action=animate]');b.outerHTML=btn('animate',opts.animate?'pause':'play',opts.animate?'Animation pausieren':'Animation abspielen');
    pressed();stage.invalidate();playtest?.sync();
  },
  player(){if(s.map){suite.close();playtest?.beforeToggle();s.player();refresh(true)}},
  pick(id){select(id);stage.center(s.selected);if(mobile())panel('right')},
  lock:id=>edit(i=>i.locked=!i.locked,id||opts.selected,true),
  visibility:id=>edit(i=>i.hidden=!i.hidden,id||opts.selected,true),
  raise:()=>reorder(1),lower:()=>reorder(-1),
  clone(){
    if(!s.selected||opts.player)return;
    const item=duplicate(s.selected);
    Object.assign(item,translated(s.map,item,item.x>.95?-.025:.025,item.y>.95?-.025:.025));
    insert(item);
  },
  delete(){
    if(!s.selected||s.selected.locked||opts.player)return;
    stage.reset();
    const before=s.snapshot();s.map.items.splice(s.map.items.indexOf(s.selected),1);commit(before,'');panel();
  },
  removeMap(){
    if(!s.map)return;
    ask('Karte entfernen?',s.map.name+' und alle ihre Ebenen aus dem Projekt entfernen?',async()=>{
      const before=s.snapshot();s.book.maps.splice(s.book.maps.indexOf(s.map),1);
      s.changedAssets();await s.switchMap(s.book.maps[0]?.id||'');s.commit(before);refresh(true);
    });
  },
  alignGrid:()=>actions.scaleFigures(true),
  scaleFigures(align=false){
    const map=s.map;
    if(!map||opts.player)return;
    actions.cancelWalls();stage.reset();panel();
    const mask=document.createElement('canvas');
    compareScale({map,width:map.width,height:map.height,align,camera:stage.camera(),selection:s.selected,
      inspectGrid:grid=>gridWarning({...map,...grid}),
      note:'Stamps bleiben auf dem Bild an Ort und Stelle. Prüfe danach, welche Felder von Wänden und Säulen belegt sind.',
      drawBackground:(target,grid,view)=>drawScene(target,mask,{...map,...grid},s.images,view,0,{day:true,clean:true}),
      apply(grid){
        const before=s.snapshot();
        Object.assign(map,grid);opts.grid=true;
        tool('select');commit(before);
        toast(grid.cols+' × '+grid.rows+' Hex · '+map.metresPerHex.toLocaleString('de-DE')+' m pro Hex');
      }
    });
  },
  calibrate(){
    const n=calibrator(Number($('#metres').value),$('#measure-mode').value==='image'),before=s.snapshot();
    s.map.metresPerHex=n;close();tool('select');commit(before,'');toast('Maßstab übernommen · '+n.toLocaleString('de-DE')+' m pro Hex');
  }
};
for(const el of [root,modal])el.addEventListener('click',e=>{
  const button=e.target.closest('button[data-action]');
  if(!button||button.disabled)return;
  const {action,id,tool}=button.dataset;
  if(Object.hasOwn(actions,action))run(()=>actions[action](id||tool));
  if(e.detail&&s.map&&(button.closest('#stamp-bar')||action==='stamp'))canvas.focus({preventScroll:true});
});
$('#library').addEventListener('input',e=>{
  if(e.target.id==='ignite'){
    opts.ignite=e.target.checked;
    reflectIgnition($('#library'),s.source,opts.ignite);
    stage.reset();stamps.update();
    return;
  }
  if(e.target.id!=='filter')return;
  const term=e.target.value.toLocaleLowerCase('de');
  for(const group of root.querySelectorAll('.category')){
    for(const tile of group.querySelectorAll('button'))tile.hidden=!tile.textContent.toLocaleLowerCase('de').includes(term);
    group.hidden=!group.querySelector('button:not([hidden])');if(term)group.open=true;
  }
});
root.addEventListener('dragstart',e=>{
  const stamp=e.target.closest('[data-action=stamp]');
  if(stamp)e.dataTransfer.setData('application/x-aleria-stamp',stamp.dataset.tool);
});
properties(ui,s,stage);shortcuts(ui,s,stage,actions,probe);
modal.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('#url,#metres,#custom')){
    e.preventDefault();run(actions[{url:'fetch',metres:'calibrate',custom:'custom'}[e.target.id]]);
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.pending)s.save()});
root.inert=true;
await run(async()=>{
  const starter=dungeonSlot()?dungeonProject:embeddedProject();
  if(starter)await busy('Kartentisch wird vorbereitet …',()=>s.initialize(starter));
  else await s.initialize();
});
refresh(true);
root.inert=false;

// An offline edition can supply an interactive playtest for a supported
// project. The ordinary light test stays available for every other project.
export function registerPlaytest(create){
  playtest=create({
    workspace:$('#workspace'),session:s,stage,toast,
    switchMap:id=>run(()=>actions.map(id)),
    editItem(id){
      if(opts.player)actions.player();
      if(id&&s.map?.items.some(item=>item.id===id))actions.pick(id);
    },
    grid:actions.grid
  });
  playtest.sync();
}
