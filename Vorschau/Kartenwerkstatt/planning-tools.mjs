import {uid} from './catalog.mjs';
import {cellKey,inBounds} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {neighbours,hexSteps,rayCells,imagePosition} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {operateFixture,applyLink} from '../../AleriaAlmanach/modules/battlefield/field-fixtures.js';
import {hitItem} from './scene.mjs';
import {versionStore} from './storage.mjs';
import {fieldPoint,checkedProjection} from './field.mjs';
import {roomAt,shiftRoom,collectRoom} from './room-selection.mjs';
import {drawPlanning} from './planning-overlay.mjs';
import {checkRooms,inspectRay} from './map-diagnostics.mjs';
import {planningSuite,toolNames} from './planning-panel.mjs';

function paint(map,state,p){
  const key=cellKey(p), byKey=new Map((map.terrain||[]).map(t=>[cellKey(t),t]));
  const source=byKey.get(key)?.kind;
  const walls=state.drag.walls;
  const set=q=>state.kind==='erase'?byKey.delete(cellKey(q)):byKey.set(cellKey(q),{...q,kind:state.kind});
  const queue=[p],seen=new Set([key]);
  for(const q of queue){
    if(state.fill&&(walls.has(cellKey(q))||byKey.get(cellKey(q))?.kind!==source))continue;
    set(q);
    for(const n of neighbours(q)){
      if(!inBounds(map,n)||seen.has(cellKey(n))||!state.fill&&hexSteps(p,n)>=state.brush)continue;
      queue.push(n);seen.add(cellKey(n));
    }
  }
  map.terrain=[...byKey.values()];
}

export function planningTools(s,canvas,stage,ui,display){
  const state={tab:'',ids:new Set(),tiles:[],marks:new Map(),kind:'swim',brush:1,test:'rooms',reach:18,radius:3,eyes:false,messages:[],versions:[]};
  const active=()=>!!state.tab&&s.map&&!s.options.player;
  const fresh=()=>{state.start=null;state.end=null;state.marks.clear();state.messages=[];state.paste=false};
  const show=()=>{display();stage.invalidate()};
  const report=(...lines)=>{state.messages=lines;show()};
  const source=()=>s.map.items.find(i=>i.id===state.source);
  const commit=before=>{s.commit(before);ui.refresh(false,true);show()};
  const probePoint=p=>imagePosition({...s.map,movement:s.map.movement??'free'},p.x,p.y);
  function inspect(p){
    if(state.test==='rooms')Object.assign(state,checkRooms(s.map,s.book));
    else{
      if(p){
        if(!state.start||state.test==='vision')state.start=p;
        else state.end=p;
      }
      if(state.start)Object.assign(state,inspectRay(s.map,state.start,state.end,state.test,state.eyes,state.radius,state.reach));
    }
    show();
  }
  function change(key,value){
    const item=source();
    if(key==='when'||key==='damage'){
      const before=s.snapshot(),rules=s.map.exposure??={};
      if(value==='none')delete rules[state.kind];
      else rules[state.kind]={damage:2,...rules[state.kind],[key]:value};
      commit(before);return;
    }
    if(['fog','trigger','rule','link','dc'].includes(key)){
      const before=s.snapshot();
      if(key==='fog')s.map.fog=value;
      else if(item&&!item.locked){
        if(key==='link'){
          if(value){item.link=value;item.level=s.book.maps.find(m=>m.items.some(t=>t.id===value)).id}
          else {delete item.link;delete item.level}
        }else item[key]=value;
        if(key==='rule'&&!['plate','trap','event'].includes(value)&&item.trigger==='enter')item.trigger='use';
      }
      commit(before);return;
    }
    state[key]=value;
    if(key==='test'||key==='actor'){
      fresh();
      const figure=s.map.items.find(i=>i.id===state.actor);
      if(figure)state.start=probePoint(figure);
    }
    if(state.tab==='inspect')inspect();else show();
  }
  const checkpoint=()=>versionStore('write',uid(),{...s.snapshot(),files:s.files});
  async function action(key){
    if(s.options.player||!s.map)return;
    if(Object.hasOwn(toolNames,key)){
      fresh();state.tab=key;
      if(key==='history')state.versions=await versionStore('list');
      if(key==='inspect')return inspect();
    }else if(key==='end'){state.tab='';fresh()}
    else if(key==='clear'){state.ids.clear();state.tiles=[];fresh()}
    else if(key==='copy'){
      state.clip=collectRoom(s.map,state.ids,state.tiles);
      return report(state.clip.items.length+' Objekte und '+state.clip.tiles.length+' Felder kopiert.');
    }else if(key==='paste'){
      if(!state.clip)return report('Zuerst einen Bereich kopieren.');
      state.paste=true;return report('Zielpunkt auf der Karte anklicken.');
    }else if(key==='group'||key==='ungroup'){
      const id=uid(),before=s.snapshot();
      for(const i of s.map.items.filter(i=>state.ids.has(i.id)&&!i.locked)){
        if(key==='group')i.groupId=id;else delete i.groupId;
      }
      commit(before);return report(key==='group'?'Gruppe gespeichert.':'Gruppe aufgelöst.');
    }else if(key==='flood')state.fill=!state.fill;
    else if(key==='reset'){fresh();state.actor=''}
    else if(key==='eyes'||key==='audit'){if(key==='eyes')state.eyes=!state.eyes;return inspect()}
    else if(key==='checkpoint'){await checkpoint();return action('history')}
    else if(key.startsWith('restore-')){
      const data=await versionStore('read',key.slice(8));
      if(!data)throw Error('Speicherstand fehlt.');
      await checkpoint();
      await s.replace(data);state.tab='';ui.refresh(true);ui.toast('Stand geladen · Vorheriger Entwurf gesichert');
    }else if(key==='trial'){
      const map=checkedProjection(s.map).field;
      const result=operateFixture(map,state.source,{gm:true});
      if(result.remote){
        const m=s.book.maps.find(v=>v.id===result.remote.level);
        if(!m)throw Error('Zielebene fehlt.');
        applyLink(checkedProjection(m).field,result.remote.id,result.remote.on);
        return report(m.name+' · Signal geprüft. Der Kartenwechsel erfolgt im Modul.');
      }
      return report(result.pending?'Freigabe erforderlich.':result.transition?'Übergang wartet auf die Spielleitung.':'Schaltung in einer Kopie geprüft.');
    }
    show();
  }
  function down(e,p){
    const map=s.map;
    if(state.tab==='inspect')return inspect(probePoint(p));
    if(state.tab==='history')return;
    const item=hitItem(map,p,stage.scale(),false,s.images);
    if(state.tab==='link'){state.source=item?.id;return report()}
    if(state.paste){
      const before=s.snapshot(),part=state.clip,points=[...part.items,...part.tiles];
      state.paste=false;
      if(!points.length)return;
      const avg=k=>points.reduce((sum,t)=>sum+t[k],0)/points.length;
      state.ids=new Set(shiftRoom(map,part,p.x-avg('x'),p.y-avg('y'),true));state.tiles=[];state.messages=[];
      return commit(before);
    }
    const drag=state.drag={id:e.pointerId,start:p,end:p,before:s.snapshot()};
    canvas.setPointerCapture(e.pointerId);
    if(state.tab==='paint'){
      drag.walls=state.fill?new Set(checkedProjection(map).field.objects.map(cellKey)):new Set();
      paint(map,state,fieldPoint(map,p));
    }else if(item&&!item.locked&&!e.shiftKey){
      const group=map.items.filter(i=>!i.locked&&(i===item||item.groupId&&i.groupId===item.groupId));
      if((e.ctrlKey||e.metaKey)&&state.ids.has(item.id))group.forEach(i=>state.ids.delete(i.id));
      else group.forEach(i=>state.ids.add(i.id));
      drag.part=collectRoom(map,state.ids,state.tiles);
    }else drag.box=true;
    stage.invalidate();
  }
  function move(e,p){
    const d=state.drag;
    if(!d||d.id!==e.pointerId)return;
    if(state.tab==='paint'&&!state.fill){
      const last=fieldPoint(s.map,d.end),next=fieldPoint(s.map,p);
      for(const q of rayCells(last,next))if(inBounds(s.map,q))paint(s.map,state,q);
    }
    d.end=p;stage.invalidate();
  }
  function up(e,p){
    const d=state.drag;if(!d||d.id!==e.pointerId)return;
    move(e,p);state.drag=null;
    if(d.box){
      const room=roomAt(s.map,d.start,p);
      if(!e.shiftKey){state.ids.clear();state.tiles=[]}
      room.ids.forEach(id=>state.ids.add(id));
      state.tiles=[...new Map([...state.tiles,...room.tiles].map(t=>[cellKey(t),t])).values()];
    }else if(d.part&&Math.hypot((p.x-d.start.x)*s.map.width,(p.y-d.start.y)*s.map.height)*stage.scale()>4){
      shiftRoom(s.map,d.part,p.x-d.start.x,p.y-d.start.y);state.tiles=[];commit(d.before);
    }else if(state.tab==='paint')commit(d.before);
    show();
  }
  function cancel(){
    if(state.tab==='paint')s.map.terrain=state.drag.before.book.maps.find(m=>m.id===s.map.id).terrain||[];
    state.drag=null;show();
  }
  for(const [name,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel})){
    canvas.addEventListener(name,e=>{
      if(!active()||e.button>0||e.altKey||e.type!=='pointerdown'&&!state.drag)return;
      e.stopImmediatePropagation();e.preventDefault();
      ui.run(()=>fn(e,stage.location(e)));
    },true);
  }
  document.addEventListener('keydown',e=>{
    if(!active()||e.target.closest('input,textarea,select,dialog'))return;
    const k=e.key.toLowerCase(),op=k==='escape'?'end':(e.ctrlKey||e.metaKey)&&state.tab==='select'&&({c:'copy',v:'paste'})[k];
    if(op){e.stopImmediatePropagation();e.preventDefault();ui.run(()=>action(op))}
  },true);
  const left=document.getElementById('library');
  left.addEventListener('click',e=>{const key=e.target.closest('[data-suite]')?.dataset.suite;if(key)ui.run(()=>action(key))});
  left.addEventListener('change',e=>{
    const f=e.target;if(f.dataset.config)ui.run(()=>change(f.dataset.config,f.type==='number'?Math.max(1,Math.min(+f.max,Math.round(Number(f.value)||1))):f.value));
  });
  function preview(){
    if(!active())return;
    if(state.tab==='inspect'&&state.test==='vision')return {options:{
      clean:true,day:false,vision:state.eyes,ghost:null,suggestions:[],grid:false
    }};
    const d=state.drag;
    if(!d?.part)return {};
    const map={...s.map,items:s.map.items.map(i=>({...i}))};
    shiftRoom(map,d.part,d.end.x-d.start.x,d.end.y-d.start.y);
    return {map};
  }
  return {active,preview,reset(){state.ids.clear();state.tiles=[];fresh()},open(){state.source=s.selected?.id;state.ids=new Set(state.source?[state.source]:[]);state.tiles=[];return action('select')},
    close(){state.tab='';state.drag=null;stage.invalidate()},
    draw:(canvas,map,view)=>{if(active())drawPlanning(canvas,map,view,state)},
    html:()=>planningSuite(s,state)};
}
