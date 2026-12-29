import {imagePosition,isFree,metricPoint,metricSize,onMap} from './field-hex.js';
import {metres,tokenFor} from './field-geometry.js';
import {reachMetres,bodySize} from './field-metric.js';
import {tracePath} from './field-walk.js';
import {exitThreats} from './field-opportunity.js';
import {movementBudget} from './field-turn.js';
import {observerView} from './field-fog.js';
import {visibleToken} from './field-concealment.js';

export function cursorPoint(board,map,event){
  const box=board.getBoundingClientRect();
  const u=(event.clientX-box.left)/box.width,v=(event.clientY-box.top)/box.height;
  if(u>=0&&u<=1&&v>=0&&v<=1)return imagePosition(map,u,v);
}
const circle=(p,r,style)=>`<circle cx="${p.x}" cy="${p.y}" r="${r}" ${style}/>`;
const line=(a,b,color)=>`<line class="bf-line" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}"/>`;
const template='class="bf-template"';
function area(spec,a,b){
  if(!b||!spec)return '';
  const sub=spec.pattern,theta=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  if(sub?.side||sub?.strip){
    const fixed=!sub.directional&&!sub.strip;
    const origin=fixed?b:a;
    const w=sub.wave?sub.length:sub.strip?Math.hypot(b.x-a.x,b.y-a.y):sub.side;
    const h=sub.width||sub.side;
    return `<path ${template} transform="translate(${origin.x} ${origin.y}) rotate(${fixed?0:theta})" d="M${fixed?-w/2:0} ${-h/2}h${w}v${h}h-${w}Z"/>`;
  }
  if(spec.shape==='circle'&&spec.radius)return circle(b,spec.radius,template)+circle(b,.09,'fill="#ffdf94" stroke="#57361c"');
  if(!spec.reach||!['cone','line'].includes(spec.shape))return circle(b,.15,template);
  const angle=theta,r=spec.reach;
  const h=spec.shape==='cone'?r/Math.sqrt(5):Math.min(spec.width/2,r);
  const x=Math.sqrt(r*r-h*h);
  const start=spec.shape==='cone'?'M0 0':'M0 '+h+'V'+(-h);
  return `<path ${template} transform="translate(${a.x} ${a.y}) rotate(${angle})" d="${start} L${x} ${-h} A${r} ${r} 0 0 1 ${x} ${h} Z"/>`;
}

function journey(view,state,actor,p,options){
  const {map,free,remaining,exploration}=view;
  const a=metricPoint(map,actor),b=metricPoint(map,p);
  const route=free.route(p);
  const red='#ff7969',green='#65edb1',gold='#ffd050',orange='#ff892d';
  if(!route)return {svg:line(a,b,red)+circle(b,free.diameter/2,'fill="#d12d2828" stroke="'+red+'"'),hint:'Hier ist kein freier Weg für diese Standfläche.'};
  const can=exploration||route.cost<=remaining+1e-8;
  const dash=!can&&route.cost<=remaining+movementBudget(view.actor)+1e-8;
  const color=can?green:dash?gold:red;
  const risk=exploration||view.protected||state.disengage||!options.profileFor?[]:
    exitThreats(map,actor,tracePath(map,actor,route.path),options.profileFor)
      .filter(q=>visibleToken(tokenFor(map,q.id),actor.id,false,map,view.actor)&&observerView(map,actor.id,view.actor).sees(tokenFor(map,q.id)));
  let svg=(route.parts||[]).map(part=>line(part.a,part.b,part.extra?'#6dcaff':color)).join('');
  for(const q of risk)svg+=circle(metricPoint(map,q.from),.22,'fill="#632b16" stroke="'+orange+'"');
  svg+=circle(b,free.diameter/2,'fill="'+color+'25" stroke="'+color+'"');
  const hint=[metres(route.cost)+' Wegkosten',
    !exploration && (can ? metres(Math.max(0,remaining-route.cost))+' übrig' :
      metres(route.cost-remaining)+' fehlen' + (dash?' · Spurten nötig':'')),
    route.parts?.some(part=>part.extra)&&'Geländezuschlag',
    risk.length&&'Gelegenheitsangriff möglich · '+risk.map(q=>q.name).join(', ')].filter(Boolean).join(' · ');
  return {svg,hint};
}

// During a drag, stop just inside striking range. A click on a portrait still
// selects the target, and precise free waypoints are never pulled off course.
function approach(map,actor,other,rings){
  const a=metricPoint(map,actor),b=metricPoint(map,other);
  const d=Math.hypot(a.x-b.x,a.y-b.y);
  const stop=Math.max((bodySize(actor)+bodySize(other))/2,reachMetres(map,actor,other,rings)-.03);
  if(d<=stop)return actor;
  return onMap(map,{x:b.x+(a.x-b.x)*stop/d,y:b.y+(a.y-b.y)*stop/d});
}

export function freeInput(board,detail,state,options,cell){
  let view,svg,base,drag,frame;
  const token=()=>tokenFor(view.map,state.selected);
  function paint(cursor){
    if(!svg)return;
    const {map}=view,actor=token(),spec=state.spec,shapes=[];
    if(actor){
      const a=metricPoint(map,actor);
      if(spec){
        const wave=spec.pattern?.wave&&view.aim;
        const r=wave?spec.pattern.length:spec.rings?reachMetres(map,actor,{},spec.rings):spec.reach;
        if(r>0&&Number.isFinite(r))shapes.push(circle(wave?metricPoint(map,view.aim):a,r,'class="bf-radius"'));
      }
      if(state.tool==='walk'&&view.free){
        const preview=cursor&&journey(view,state,actor,cursor,options);
        if(preview)shapes.push(preview.svg);
        detail.textContent=preview?.hint||base;
      }else if(state.tool==='aim'||state.policy?.centered||view.aim){
        const marked=view.aim&&(!cursor||spec?.pattern?.max>1)?[view.aim,...state.additionalAims]:[];
        if(cursor&&(!marked.length||marked.length<(spec?.pattern?.max||1)))marked.push(cursor);
        if(state.policy?.centered)shapes.push(area(spec,a,a));
        else if(spec?.pattern?.strip){
          if(marked.length>1)shapes.push(area(spec,metricPoint(map,marked[0]),metricPoint(map,marked[1])));
          else if(marked.length)shapes.push(circle(metricPoint(map,marked[0]),.16,template));
        }else for(const p of marked)shapes.push(area(spec,a,metricPoint(map,p)));
      }
    }
    if(!spec?.pattern)for(const mark of view.marks||[])shapes.push(circle(metricPoint(map,mark),.15,template));
    svg.innerHTML=shapes.join('');
  }
  function pointer(e,moving){
    const map=view.map,p=cursorPoint(board,map,e);
    if(!p)return;
    const el=moving?document.elementFromPoint(e.clientX,e.clientY):e.target;
    const id=el?.closest('[data-bf-actor]')?.dataset.bfActor;
    const target=id&&tokenFor(map,id);
    if(target&&moving&&state.tool==='walk'&&id!==state.selected)return approach(map,token(),target,state.spec?.rings||1);
    return target&&!moving&&['walk','target','figure'].includes(state.tool)?target:p;
  }
  function schedule(p){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>paint(p));
  }
  board.addEventListener('pointerdown',e=>{
    if(!svg||!e.isPrimary||e.button!==0)return;
    const p=pointer(e,false);
    if(!p)return;
    const move=p.id&&(state.tool==='figure'||state.tool==='walk'&&p.id===state.selected);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:move?p:null,p};
    if(move)board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove',e=>{
    if(!svg||!e.isPrimary||!['walk','aim'].includes(state.tool))return;
    if(e.pointerType==='touch'&&!drag?.start)return;
    schedule(pointer(e,!!drag?.start));
  });
  board.addEventListener('pointerleave',()=>{if(svg&&!drag)schedule()});
  board.addEventListener('pointercancel',()=>{drag=null;if(svg)schedule()});
  board.addEventListener('pointerup',e=>{
    if(!svg||drag?.id!==e.pointerId)return;
    const start=drag;drag=null;
    const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y)>5;
    if(moved&&!start.start&&e.pointerType!=='mouse')return;
    const end=moved?pointer(e,!!start.start):start.p;
    if(end)cell(end,moved?start.start:null);
  });
  return next=>{
    cancelAnimationFrame(frame);
    view=next;drag=null;svg=null;
    if(!isFree(next.map))return;
    base=detail.textContent;
    const {width,height}=metricSize(next.map);
    svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','bf-free-guide');
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    board.append(svg);
    paint();
  };
}
