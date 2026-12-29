import {createTrial} from './trial.mjs';
import {panel,toolbar,paintPanel,paintValues} from './panel.mjs';
import {paintTrial} from './drawing.mjs';
import {loadFaces} from './portraits.mjs';
import {models,modes} from './options.mjs';
import {length} from './clearance.mjs';
import {encounterPanel} from './encounter-panel.mjs';

export function movementProbe(root,session,stage,ui){
  const area=root.querySelector('.layout'),workspace=root.querySelector('#workspace');
  const box=document.createElement('section'),bar=document.createElement('div');
  box.id='walk-panel';bar.id='walk-tools';box.hidden=bar.hidden=true;
  box.className='scroll';box.innerHTML=panel();bar.innerHTML=toolbar();
  area.append(box);workspace.append(bar);
  root.querySelector('.mast').append(box.querySelector('.walk-legend'));
  const control=root.querySelector('[data-action=walk]');
  const canvas=workspace.querySelector('canvas');
  let trial,images,camera,drag,frame,comparison;
  const repaint=()=>{paintPanel(box,bar,trial.state);stage.invalidate()};
  const show=()=>{comparison.clear();repaint()};
  const locked=['.history','.files','[data-action=add]'];
  function display(on){
    root.classList.toggle('probing',on);
    box.hidden=bar.hidden=!on;
    for(const selector of locked)root.querySelector(selector).inert=on;
    control.setAttribute('aria-pressed',String(on));
    control.querySelector('span').textContent=on?'Zurück zum Bearbeiten':'Laufprobe';
    control.title=on?'Zurück zum Bearbeiten (Esc)':'Laufprobe · freie Bewegung ausprobieren';
    control.setAttribute('aria-label',control.title);
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;drag=null;
  }
  function open(){
    if(!session.map||session.options.player||trial)return;
    const next=createTrial(session.map);
    images??=loadFaces(stage.invalidate);
    camera=stage.camera();trial=next;
    comparison=encounterPanel(box,trial,session.map,ui,repaint);
    display(true);
    root.querySelector('#coordinates').textContent='';
    root.querySelector('#summary').textContent='Laufprobe · ohne Buchung';
    box.scrollTop=0;show();
    const {world,start}=trial.state,focus=world.toImage(start);
    ui.toast(world.warnings[0]||'');
    // Keep an entrance near the edge visible together with the route ahead.
    const mobile=canvas.clientWidth<600;
    const shift=(v,inset)=>Math.min(1-inset,Math.max(inset,v));
    stage.restoreCamera({focus:{x:shift(focus.x,mobile ? .14 : .24),y:shift(focus.y,mobile ? .19 : .25)},
      scale:mobile?2.45:1.55});
    canvas.focus({preventScroll:true});
  }
  function close(){
    if(!trial)return;
    stop();comparison.close();comparison=null;stage.reset();trial=null;display(false);
    ui.refresh(false,true);
    stage.restoreCamera(camera);
    control.focus({preventScroll:true});
  }
  function action(key){
    if(!trial)return;
    if(key==='exit')return close();
    if(key==='step'&&drag)return;
    if(key==='preset'){
      const before=session.snapshot();
      session.map.walkPreview={...trial.state.config};
      session.commit(before);
      ui.toast('Vorgabe für diese Karte gespeichert. Testfiguren und Wege bleiben in der Probe.');
    }else if(key==='center'){
      stage.center(trial.state.world.toImage(trial.state.plan.points[0]));
    }else if(Object.hasOwn(modes,key))trial.set('mode',key);
    else if(['path','start','enemy','aim','pan'].includes(key))trial.set('tool',key);
    else trial.action(key);
    show();
  }
  for(const target of [box,bar])target.addEventListener('click',e=>{
    const button=e.target.closest('button[data-walk]');
    if(button&&!button.disabled)ui.run(()=>action(button.dataset.walk));
  });
  function setting(e){
    const t=e.target,key=t.dataset.walkSetting;
    if(!trial||!key)return;
    const n=Number(t.value);
    const value=t.type==='checkbox'?t.checked:['number','range'].includes(t.type)?
      Math.min(+t.max,Math.max(+t.min,n)):t.value;
    trial.set(key,value);show();
    if(key==='model')ui.toast(models[value].name+' · Testwerte anpassbar');
  }
  box.addEventListener('change',setting);
  box.addEventListener('input',e=>{if(e.target.type==='range')setting(e)});
  function down(p,scale){
    const s=trial.state,q=s.world.toMetres(p);
    if(s.tool==='pan')return false;
    const unit=scale*session.map.width/s.world.width;
    if(box.scrollTop>0)box.scrollTop=0;
    drag={q};
    if(s.tool==='path'&&s.sentry){
      const d=length(q,s.sentry);
      drag.enemy=d<=Math.max(16/unit,.72)&&d<length(q,s.plan.points[0]);
    }
    return true;
  }
  function hover(p){
    if(trial.state.tool!=='aim'||trial.state.target||drag)return;
    trial.refresh(p?trial.state.world.toMetres(p):undefined);
    paintValues(box,trial.state);stage.invalidate();
  }
  function move(p){
    if(!drag)return;
    if(drag.enemy){drag.q=trial.state.world.toMetres(p);stage.invalidate();return}
    drag.q=trial.state.world.toMetres(p);
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;if(!drag)return;
      trial.refresh(drag.q);paintValues(box,trial.state);stage.invalidate();
    });
  }
  function up(p,moved){
    if(!drag)return;
    const guard=drag.enemy&&moved;
    const q=trial.state.world.toMetres(p);
    stop();
    if(guard)trial.set('tool','enemy');
    const message=trial.place(q);
    if(message)ui.toast(message);
    show();
  }
  function cancel(){
    if(!drag)return;
    stop();trial.refresh();show();
  }
  function keys(e){
    if(!trial)return false;
    const key=e.key.toLowerCase();
    if(key==='escape'){e.preventDefault();close();return true}
    if(e.target.closest('input,select,button'))return true;
    if(key===' '||key==='f')return false;
    if(key==='g')action(trial.state.config.mode==='overlay'?'free':'overlay');
    else if(key==='backspace'||(e.ctrlKey||e.metaKey)&&key==='z')action('undo');
    else if(key==='enter')action('step');
    else if(key==='h')action(trial.state.tool==='pan'?'path':'pan');
    else if((e.metaKey||e.ctrlKey)&&!['s','y','d'].includes(key))return true;
    e.preventDefault();return true;
  }
  return {open,close,action,keys,down,move,up,cancel,hover,
    get active(){return !!trial},
    draw:(canvas,map,view)=>paintTrial(canvas,map,view,trial.state,images,drag?.enemy?drag.q:null),
    options:()=>({options:{clean:true,day:trial.state.light,grid:trial.state.config.mode!=='free',ghost:null,suggestions:[]}}),
    status(p){
      const q=trial.state.world.toMetres(p);
      return [q.x,q.y].map(n=>n.toLocaleString('de-DE',{maximumFractionDigits:2})+' m').join(' / ');
    }};
}
