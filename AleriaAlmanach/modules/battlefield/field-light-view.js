import {nightEyes} from './field-vision.js';
import { centre, dimensions, hexHeight, rowPitch } from './field-hex.js';
import { cellKey } from './field-geometry.js';
import { LIGHT_LEVELS, lightField, lightDuration } from './field-light.js';

const pictures = {
  torch:'assets/pendrwn-general-store/goods/fackel.png', lantern:'assets/pendrwn-general-store/goods/laterne.png',
  light:'../Magie/assets/zauberzeichen/verzauberung/vz25-v1.webp',
  flame:'../Magie/assets/zauberzeichen/verzauberung/vz17-v1.webp',
  daylight:'../Magie/assets/zauberzeichen/gebundene-magie/tageslicht-v1.webp',
  darkness:'../Magie/assets/zauberzeichen/zauberausbau/dunkelheit-v1.webp',
  fire:'../Magie/assets/zauberzeichen/elemente/f15-v1.webp', lightning:'../Magie/assets/zauberzeichen/elemente/bl05-v1.webp'
};
export const lightIcon = kind=>'<img class="bf-lamp-icon" alt="" draggable="false" src="'+pictures[kind]+'">';

export function lightProjection(map,actor) {
  const eye=nightEyes(map,actor);
  const field=lightField(map);
  const lamps=new Map(), levels=new Map();
  if (field.active) for (let y=0;y<map.rows;y++) for (let x=0;x<map.cols;x++) {
    const p={x,y};
    levels.set(cellKey(p),field.perceived(p,eye));
  }
  for (const {source,pos,rule} of field.lamps) {
    const k=cellKey(pos), lamp=lamps.get(k) || {labels:[],icon:lightIcon(source.kind),kind:source.kind};
    lamp.labels.push(rule.label+(source.angle?' · '+source.angle+'° nach '+source.bearing+'°':'') + (lightDuration(source.kind,source.seconds) ? ' · '+source.seconds+' s' : ''));
    lamps.set(k,lamp);
  }
  return {levels,lamps,field,eye};
}

export const lightLegend = () => '<div class="bf-light-key" data-bf-legend hidden>' +
  Object.entries(LIGHT_LEVELS).map(([v,name])=>'<span data-tone="'+v+'">'+name+'</span>').join('')+
  '<label><input type="checkbox" data-bf-contrast> Feldgrenzen</label></div>';

const ink={dark:'#0a1029bf',dim:'#25345e67',bright:'#ffcb6b12'};
function hexPath(ctx,c){
  const r=hexHeight*.51;
  ctx.moveTo(c.x,c.y-r);
  for(let i=1;i<6;i++)ctx.lineTo(c.x+r*Math.sin(i*Math.PI/3),c.y-r*Math.cos(i*Math.PI/3));
  ctx.closePath();
}
// Only a small neighbourhood of cells receives the decorative glow. Keep
// its halo on the lit side of barriers, even when both rooms are illuminated.
function clipGlow(ctx,map,field,levels,pos,r){
  const dx=Math.ceil(r+1),dy=Math.ceil(r/rowPitch+1);
  ctx.beginPath();
  for(let y=Math.max(0,pos.y-dy);y<=Math.min(map.rows-1,pos.y+dy);y++){
    for(let x=Math.max(0,pos.x-dx);x<=Math.min(map.cols-1,pos.x+dx);x++){
      const p={x,y};
      if(levels.get(cellKey(p))!=='dark'&&field.transmission(pos,p)===1)hexPath(ctx,centre(p,map));
    }
  }
  ctx.clip();
}
// Draw only the light mask. No readback of user backgrounds and no per-frame rules or terrain sampling.
export function paintLight(host,map,{levels,field}) {
  const canvas=host.querySelector('.bf-light-layer');
  if (!canvas) return;
  const {width,height}=dimensions(map), scale=36;
  const ctx=canvas.getContext('2d');
  canvas.width=Math.ceil(width*scale);
  canvas.height=Math.ceil(height*scale);
  ctx.scale(scale,scale);
  const base=Number.isFinite(map.darkness)?'rgba(7,13,35,'+map.darkness/100+')':ink[map.ambient];
  ctx.fillStyle=base;
  ctx.fillRect(0,0,width,height);
  for (let y=0;y<map.rows;y++) for (let x=0;x<map.cols;x++) {
    const p={x,y},level=levels.get(cellKey(p));
    if (level===map.ambient) continue;
    const c=centre(p,map);
    ctx.beginPath();hexPath(ctx,c);
    ctx.save(); ctx.clip(); ctx.clearRect(c.x-1,c.y-1,2,2);
    ctx.fillStyle=ink[level];
    ctx.fillRect(c.x-1,c.y-1,2,2);
    ctx.restore();
  }
  for (const {source,pos} of field.sources) {
    if (source.kind==='darkness' || levels.get(cellKey(pos))==='dark') continue;
    const c=centre(pos,map),r=Math.min(2.4,2.4/map.metresPerHex);
    const glow=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,r);
    const cool=['light','lightning'].includes(source.kind);
    glow.addColorStop(0,cool ? '#c1faffab' : '#ffe792c2');
    glow.addColorStop(.42,cool ? '#65bffa55' : '#ffae364a');
    glow.addColorStop(1,'transparent');
    ctx.save();
    if(map.objects.length||map.heights?.length||map.lightZones?.length)clipGlow(ctx,map,field,levels,pos,r);
    if(source.angle&&source.angle<360){
      const a=(source.bearing-90)*Math.PI/180,half=source.angle*Math.PI/360;
      ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.arc(c.x,c.y,r,a-half,a+half);ctx.closePath();ctx.clip();
    }
    ctx.fillStyle=glow;
    ctx.fillRect(c.x-r,c.y-r,2*r,2*r);ctx.restore();
  }
}
