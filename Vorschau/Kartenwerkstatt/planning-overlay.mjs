import {eachHex} from './field.mjs';
import {cellKey} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
const colors={fire:'#ff703ed6',poison:'#8eeb48a4',lightning:'#7f9dffcc',ice:'#9befffc4',oil:'#48365dcc',mud:'#825030cc',clear:'#85f6cd88',wall:'#c73535c4',low:'#d19742ac',blocked:'#852842b5',swim:'#35a2ccb5',jump:'#ce8becc7',climb:'#de8448bf',ramp:'#a9bd65ab',difficult:'#8b6951aa'};
export function drawPlanning(canvas,map,view,state){
  const ctx=canvas.getContext('2d'),{dpr,s,x,y}=view;
  ctx.save();ctx.scale(dpr,dpr);ctx.translate(x,y);ctx.scale(s,s);
  const painted=new Map((map.terrain||[]).map(t=>[cellKey(t),t.kind]));
  const areas=new Set(state.tab==='select'?state.tiles.map(cellKey):[]);
  eachHex(map,(p,x,y,w,h)=>{
    const key=cellKey(p);
    const color=state.marks.get(key)||(areas.has(key)&&'#ffcc5e66')||(state.tab==='paint'&&colors[painted.get(key)]);
    if(!color)return;
    ctx.fillStyle=color;ctx.beginPath();
    for(const [a,b] of [[0,-1],[1,-.5],[1,.5],[0,1],[-1,.5],[-1,-.5]])ctx.lineTo((x+w*a)*map.width,(y+h*b)*map.height);
    ctx.closePath();ctx.fill();
  });
  ctx.strokeStyle='#ffcb70';ctx.lineWidth=2/s;
  for(const i of map.items){
    if(state.tab==='link'?state.source!==i.id:state.tab!=='select'||!state.ids.has(i.id))continue;
    ctx.beginPath();ctx.arc(i.x*map.width,i.y*map.height,13/s,0,Math.PI*2);ctx.stroke();
    if(i.link){
      const target=map.items.find(t=>t.id===i.link);
      if(target){ctx.beginPath();ctx.moveTo(i.x*map.width,i.y*map.height);ctx.lineTo(target.x*map.width,target.y*map.height);ctx.stroke()}
    }
  }
  const d=state.drag;
  if(d?.box){
    ctx.fillStyle='#ffcf611f'; const args=[d.start.x*map.width,d.start.y*map.height,(d.end.x-d.start.x)*map.width,(d.end.y-d.start.y)*map.height];
    ctx.fillRect(...args);ctx.strokeRect(...args);
  }
  ctx.restore();
}
