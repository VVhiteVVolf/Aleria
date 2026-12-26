import {imageCalibration} from './movement/world.mjs';
import {clamp,makeItem} from './catalog.mjs';
import {positionFrame} from './stamp-handles.mjs';
import {dragTransform,translated,duplicate,hasArt,transformable} from './stamp-geometry.mjs';
import {drawScene,hitItem,extent} from './scene.mjs';
import {fieldPoint,lightField,LIGHT_LEVELS,checkedProjection,projectField} from './field.mjs';
import {calibrate,imagePosition,metricPoint} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';

const coords=(e,rect)=>({x:e.clientX-rect.left,y:e.clientY-rect.top});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createStage(canvas,api){
  const mask=document.createElement('canvas'),view={s:1,x:0,y:0,dpr:1};
  const pointers=new Map();
  let drag,anchor,ghost,field,space=false,last=0,dirty=true,width=0,height=0,base=1,pinch;
  const point=({x,y})=>({x:(x-view.x)/(api.map.width*view.s),y:(y-view.y)/(api.map.height*view.s)});
  const within=p=>p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
  const bounded=p=>({x:clamp(p.x,0,1),y:clamp(p.y,0,1)});
  const local=e=>coords(e,canvas.getBoundingClientRect());
  const frame=canvas.parentElement.querySelector('#stamp-frame');
  const stamp=api.stamps.stamp;
  let cursor,suggestions=[];
  function refreshBrush(){
    const tool=api.options.tool;
    if(cursor&&!drag&&api.template(tool)?.src&&!api.options.player){
      const p=point(cursor);
      ghost=within(p)?stamp(tool,p):null;
    }
    dirty=true;
  }
  function invalidate(){dirty=true;field=null}
  function cancel(){
    if(!drag&&!pointers.size)return false;
    api.probe?.cancel();
    drag=null;pinch=null;ghost=null;
    for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    pointers.clear();api.stamps.update();invalidate();return true;
  }
  function reset(){
    cancel();anchor=null;ghost=null;canvas.classList.remove('grab');api.hover('');invalidate();
  }
  function fit(){
    if(!api.map)return;
    const inset=width>520?40:10;
    base=Math.max(.001,Math.min((width-inset*2)/api.map.width,(height-24)/api.map.height));
    view.s=base;view.x=(width-api.map.width*base)/2;view.y=(height-api.map.height*base)/2;
    invalidate();refreshBrush();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.7);
    // A view change can size the canvas synchronously before the observer
    // runs. Fitting the same dimensions again would discard its camera.
    if(width===w&&height===h&&view.dpr===dpr)return;
    width=w;height=h;view.dpr=dpr;
    canvas.width=Math.round(width*view.dpr);canvas.height=Math.round(height*view.dpr);
    fit();
  }
  function zoom(factor,pivot={x:width/2,y:height/2}){
    if(!api.map)return;
    api.hover('');
    const s=clamp(view.s*factor,base*.35,base*22);
    view.x=pivot.x-(pivot.x-view.x)*s/view.s;view.y=pivot.y-(pivot.y-view.y)*s/view.s;
    view.s=s;refreshBrush();
  }
  function center(item,detail=false){
    const target=detail?Math.min(135,height*.22,width*.25)/extent(item,api.map):base*1.25;
    view.s=clamp(Math.max(view.s,target),base*.35,base*22);
    view.x=width/2-item.x*api.map.width*view.s;view.y=height/2-item.y*api.map.height*view.s;dirty=true;
  }
  function draw(time){
    requestAnimationFrame(draw);
    const m=api.map,opts=api.options;
    if(canvas.inert||!m||!width||!height){frame.hidden=true;return}
    if(!dirty&&(!opts.animate||time-last<48||(!m.mist&&!m.wind&&!m.rain&&!m.items.some(i=>i.on&&i.flicker||i.type==='water'&&!i.painted&&!i.hidden))))return;
    const plan=api.planning?.();
    const preview=drag?.preview,selected=plan?null:preview||api.selected;
    if(dirty){
      api.zoom(Math.round(view.s/base*100)+' %');
      if(cursor&&!drag)status(point(cursor));
      positionFrame(frame,m,!opts.player&&opts.tool==='select'?selected:null,api.images,view);
    }
    // Render edits against a temporary scene so shadows follow the preview.
    // The session, autosave and undo only receive the finished gesture.
    const shown=plan?.map||(!preview?m:{...m,items:drag.copy?[...m.items,preview]:m.items.map(i=>i===drag.item?preview:i)});
    drawScene(canvas,mask,shown,api.images,view,opts.animate?time/1000:0,{...opts,selected:selected?.id,ghost,start:anchor,suggestions,...plan?.options});
    api.overlay?.(canvas,shown,view);
    dirty=false;last=time;
  }
  function status(p){
    if(!within(p)){api.status(api.map.width+' × '+api.map.height+' px');return}
    if(api.probe)return api.status(api.probe.status(p));
    if(!field){
      const map=checkedProjection(api.map).field||projectField(api.map).field;
      field={map,...lightField(map)};
    }
    const cell=imagePosition(field.map,p.x,p.y);
    if(field.map.movement==='free'){
      const m=metricPoint(field.map,cell);
      return api.status(m.x.toFixed(2)+' m / '+m.y.toFixed(2)+' m · '+LIGHT_LEVELS[api.options.vision?'bright':field.at(cell)]+(api.options.vision?' · Nachtsicht':''));
    }
    api.status('Hex '+(cell.x+1)+' / '+(cell.y+1)+' · '+LIGHT_LEVELS[api.options.vision?'bright':field.at(cell)]+(api.options.vision?' · Nachtsicht':''));
  }
  function hover(p,pos){
    const preview=api.options.player;
    const show=!space&&api.options.tool==='select'&&within(p);
    const item=show&&hitItem(api.map,p,view.s,preview,api.images);
    canvas.classList.toggle('grab',!!item&&!item.locked&&!preview);
    if(!item||item.hidden||item.secret&&preview||item.type==='occluder')return api.hover('');
    const name=preview?'Lichtquelle':item.name;
    const suffix=item.source?(item.on?' · An':' · Aus'):(item.contents.length?' · Beute':'');
    api.hover(name+suffix,pos);
  }
  function down(e){
    if(!api.map||e.button>1)return;
    api.hover('');e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    const pos=local(e),p=point(pos),tool=api.options.tool;
    pointers.set(e.pointerId,pos);
    if(pointers.size>=2){
      api.probe?.cancel();
      pinch=gap(...pointers.values());drag=null;ghost=null;api.stamps.update();dirty=true;return;
    }
    const grip=e.target.closest('[data-grip]')?.dataset.grip;
    const pan=space||tool==='move'||e.button===1||!grip&&!within(p);
    if(api.probe){
      drag={pos,p,kind:!pan&&api.probe.down(p,view.s)?'probe':'move'};return;
    }
    const item=pan?null:grip?api.selected:(tool==='select'||api.options.player)&&hitItem(api.map,p,view.s,api.options.player,api.images);
    if(grip&&!pan&&(api.options.player||!transformable(item)))return;
    const pivot=item&&{x:view.x+item.x*api.map.width*view.s,y:view.y+item.y*api.map.height*view.s};
    const copy=!!(!grip&&item&&e.altKey&&transformable(item)&&!api.options.player);
    drag={pos,p,item,pivot,copy,kind:pan?'move':api.options.player?'test':grip||tool};
    if(pan)ghost=null;
    if(tool==='wall'&&!pan)ghost=makeItem('wall',p.x,p.y);
  }
  function move(e){
    if(!api.map)return;
    const pos=local(e),p=point(pos),tool=api.options.tool;
    cursor=pos;
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,pos);
    if(pointers.size>1){
      const [a,b]=pointers.values(),dist=gap(a,b);
      if(pinch>0)zoom(dist/pinch,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});
      pinch=dist;return;
    }
    if(!drag){
      if(pointers.size)return;
      status(p);
      if(api.probe){if(e.pointerType==='mouse')api.probe.hover(within(p)?p:null);return}
      if(e.pointerType==='mouse')hover(p,pos);
      if(api.template(tool)&&tool!=='wall'&&!api.options.player){
        ghost=within(p)?stamp(tool,p):null;dirty=true;
      }
      return;
    }
    if(gap(pos,drag.pos)<3&&!drag.moved)return;
    drag.moved=true;
    const {item,kind}=drag;
    if(kind==='probe'){api.probe?.move(bounded(p));return}
    if(kind==='move'||kind==='test'||kind==='select'&&!item){
      view.x+=pos.x-drag.pos.x;view.y+=pos.y-drag.pos.y;drag.pos=pos;
    }else if(item&&!item.locked){
      drag.preview??=drag.copy?duplicate(item):{...item};
      const patch=kind==='select'
        ?translated(api.map,item,p.x-drag.p.x,p.y-drag.p.y,api.options.snap&&hasArt(item))
        :dragTransform(kind,item,drag.pivot,drag.pos,pos,e.shiftKey);
      Object.assign(drag.preview,patch);
      if(kind!=='select')api.stamps.values(drag.preview);
    }else if(kind==='wall'&&ghost){ghost.x2=bounded(p).x;ghost.y2=bounded(p).y}
    else if(api.template(kind)?.src)ghost=stamp(kind,bounded(p));
    dirty=true;
  }
  function up(e){
    pointers.delete(e.pointerId);
    if(!drag||!api.map)return;
    const {item,kind,p,moved,preview,copy}=drag;
    const end=bounded(point(local(e)));
    drag=null;ghost=null;dirty=true;
    if(kind==='probe'){api.probe?.up(end,moved);return}
    if(kind==='move')return;
    if(kind==='test'){if(!moved&&item?.source){item.on=!item.on;invalidate()}return}
    if(preview){
      if(copy)api.insert(preview);
      else if(Object.keys(preview).some(key=>preview[key]!==item[key])){
        const before=api.snapshot();
        Object.assign(item,preview);api.commit(before,item.id);
      }else api.stamps.update();
      return;
    }
    if(kind==='rotate'||kind==='resize')return;
    if(kind==='select'){
      if(!moved)api.select(item?.id||'');
      return;
    }
    if(kind==='measure'){
      if(!anchor){anchor=p;api.hint('Jetzt zweiten Messpunkt wählen');return}
      const start=anchor,map=api.map;anchor=null;
      api.calibration((metres,exact)=>exact?imageCalibration(map,start,end,metres)
        :calibrate(fieldPoint(map,start),fieldPoint(map,end),metres));
      return;
    }
    if(kind==='wall'){
      if(moved)api.insert(makeItem(kind,p.x,p.y,{x2:end.x,y2:end.y}));
      else api.hint('Wand mit gedrückter Maustaste ziehen');
    }else if(api.template(kind))api.insert(stamp(kind,end),api.options.repeat||e.shiftKey);
  }
  function wheel(e){
    e.preventDefault();
    if(!api.map||drag)return;
    const delta=e.deltaY||e.deltaX;
    if(!delta)return;
    if(!api.probe&&(e.shiftKey||e.altKey)){
      const key=e.shiftKey?'rotation':'size';
      if(api.stamps.adjust(key,-Math.sign(delta),'wheel-'+key))return;
    }
    zoom(Math.exp(-delta*.0017),local(e));
  }
  for(const surface of [canvas,frame]){
    surface.addEventListener('pointerdown',down);
    surface.addEventListener('wheel',wheel,{passive:false});
    surface.addEventListener('contextmenu',e=>{e.preventDefault();if(!api.probe)api.tool('select')});
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))cancel()});
  canvas.addEventListener('pointerleave',()=>{api.hover('');cursor=null;if(!drag){api.probe?.hover(null);ghost=null;dirty=true}});
  canvas.addEventListener('drop',e=>{
    const type=e.dataTransfer.getData('application/x-aleria-stamp');
    if(!api.map||api.options.player||api.probe||!api.template(type))return;
    e.preventDefault();const p=point(local(e));
    if(within(p)){
      if((api.options.repeat||e.shiftKey)&&api.options.tool!==type)api.tool(type);
      api.insert(stamp(type,p),api.options.repeat||e.shiftKey);
    }
  });
  new ResizeObserver(resize).observe(canvas);
  requestAnimationFrame(draw);
  return {fit,center,scale:()=>view.s,location:e=>bounded(point(local(e))),zoom,invalidate,reset,cancel,refreshBrush,
    camera(){return {focus:point({x:width/2,y:height/2}),scale:view.s/base}},
    restoreCamera({focus,scale}){
      resize();view.s=base*scale;
      view.x=width/2-focus.x*api.map.width*view.s;
      view.y=height/2-focus.y*api.map.height*view.s;
      invalidate();
    },
    suggest(lines){suggestions=lines;dirty=true},get suggestions(){return suggestions},
    get busy(){return !!pointers.size},space(v){space=v;canvas.classList.toggle('pan',space||api.options.tool==='move')}};
}
