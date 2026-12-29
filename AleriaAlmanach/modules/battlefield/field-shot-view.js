import {cursorPoint} from './field-free-view.js';
import { centre, dimensions, isFree } from './field-hex.js';
import { cellKey } from './field-geometry.js';

// The SVG shares the board's hex units. Zoom and scroll therefore never change
// the measured range or require any pointer-to-screen calibration.
const line=(a,b,style)=>`<line class="${style}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
const shift=(p,delta,k)=>({ x:p.x+delta.x*k,y:p.y+delta.y*k });
const move=p=>'translate('+p.x+' '+p.y+')';

function marker(shot,end,map) {
  if (shot.mode==='blocked' || shot.mode==='range') {
    const key=shot.obstacle ? 'data-bf-obstacle="'+cellKey(shot.obstacle)+'"' : '';
    return `<g transform="${move(end)}" ${key} class="bf-shot-stop">
      <circle r=".235"/><path d="M-.095 -.095 .095 .095 M-.095 .095 .095 -.095"/></g>`;
  }
  if (!shot.coverAt) return '';
  return `<g transform="${move(centre(shot.coverAt,map))}" class="bf-shot-shield">
    <path d="M-.19 -.14 0 -.22 .19 -.14V0Q.18 .15 0 .24Q-.18 .15 -.19 0Z"/><path d="M0 -.11V.12 M-.10 0H.10"/></g>`;
}

// Keep the target name clear below the portrait.
const reticle='M-.33 .41A.526 .526 0 1 1 .33 .41 M0 -.62V-.45 M-.62 0H-.45 M.62 0H.45';
function trajectory(shot,map) {
  const a=centre(shot.from,map), b=centre(shot.to,map);
  const delta={x:b.x-a.x,y:b.y-a.y};
  const length=Math.hypot(delta.x,delta.y);
  const blocked=shot.obstacle;
  // A corner belongs to both sides of the ray. Project the stop onto the
  // straight shaft; place the cross on the exact obstructing hex.
  const mark=blocked ? centre(blocked,map) : shot.mode==='range' ? shift(a,delta,shot.reach/shot.required) : b;
  const fraction=((mark.x-a.x)*delta.x+(mark.y-a.y)*delta.y)/(length*length);
  const start=shift(a,delta,.42/length);
  const stop=shift(a,delta,Math.min(fraction,1-.48/length));
  const shaft=fraction*length>.42 ? line(start,stop,'bf-shot-rim')+line(start,stop,'bf-shot-ray') : '';
  const pointed=shot.mode!=='blocked' && shot.mode!=='range' && length>1.3;
  const head=pointed ? `<path class="bf-shot-arrow" d="M0 0l-.26 -.115.07 .115-.07 .115Z" transform="${move(stop)} rotate(${Math.atan2(delta.y,delta.x)*180/Math.PI})"/>` : '';
  return shaft+head+`<g class="bf-shot-reticle" transform="${move(b)}">
    <path d="${reticle}" class="bf-shot-rim"/><path d="${reticle}" class="bf-shot-ray"/></g>`+marker(shot,mark,map);
}

// On a narrow screen, frame both ends when possible. For a longer shot
// keep the obstruction or destination visible without changing the user's zoom.
export function shotFocus(view,board,viewport) {
  const shot=view.shots?.target(view.targetIds.at(-1));
  if (!shot) return null;
  const a=centre(shot.from,view.map), b=centre(shot.to,view.map), size=dimensions(view.map);
  const xRoom=viewport.clientWidth*size.width/board.clientWidth;
  const yRoom=viewport.clientHeight*size.height/board.clientHeight;
  if (Math.abs(b.x-a.x)+1>xRoom || Math.abs(b.y-a.y)+1.2>yRoom) return centre(shot.obstacle || shot.to,view.map);
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};
}

const choice='[data-bf-cell],[data-bf-person]';
export function attachShotPreview(root,board,state) {
  const detail=root.querySelector('[data-bf-detail]');
  let svg,shots,base,selected,shown,map;

  function show(shot) {
    if (shot===shown) return;
    shown=shot;
    svg.innerHTML=shot ? trajectory(shot,map) : '';
    if (shot) {
      svg.dataset.shot=detail.dataset.shot=shot.mode;
      detail.textContent=(selected && shot!==selected ? 'Vorschau · ' : '')+shot.detail;
    } else {
      delete svg.dataset.shot;
      delete detail.dataset.shot;
      detail.textContent=base;
    }
  }

  function preview(e) {
    if (!shots || e.pointerType==='touch') return;
    const el=e.target.closest(choice);
    if (!el || el.contains(e.relatedTarget)) return;
    const id=el.dataset.bfPerson || el.dataset.bfActor;
    if (id) return show(shots.target(id) || selected);
    if (state.tool!=='target') return show(selected);
    if(isFree(map)&&e.type.startsWith('pointer')){
      const p=cursorPoint(board,map,e);
      return show(p&&shots.cell(p)||selected);
    }
    const [x,y]=el.dataset.bfCell.split(',').map(Number);
    show(shots.cell({x,y}) || selected);
  }
  function restore(e) {
    const el=e.target.closest(choice);
    if (el && shots && !el.contains(e.relatedTarget) && !e.relatedTarget?.closest?.(choice)) show(selected);
  }
  board.addEventListener('pointermove',e=>{if(isFree(map))preview(e)});
  for (const type of ['pointerover','focusin']) root.addEventListener(type,preview);
  for (const type of ['pointerout','focusout']) root.addEventListener(type,restore);
  // Rebuild only when the actual plan changes. Hover never updates the draft,
  // profiles, effects, movement, payment, or the choice of targets.
  return view=>{
    map=view.map;
    shots=view.shots;
    if (!shots) { delete detail.dataset.shot; return; }
    const {width,height}=dimensions(view.map);
    svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','bf-shot');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.setAttribute('aria-hidden','true');
    board.append(svg);
    base=detail.textContent;
    selected=shots.target(view.targetIds.at(-1));
    shown=undefined;
    show(selected);
  };
}
