import {paintedEdges} from './field-features.mjs';
import {ripples} from '../../AleriaAlmanach/modules/battlefield/field-atmosphere.js';
import {inBeam} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {ratio,regionPath} from './terrain.mjs';
import { clamp } from './catalog.mjs';
import { pixelsPerMetre } from './field.mjs';

const tau=Math.PI*2;
const cross=(x,y,u,v)=>x*v-y*u;
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
function haze(ctx,x,y,r,color,strength){
  if(r<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.38,color+'99');g.addColorStop(.77,color+'27');g.addColorStop(1,color+'00');
  ctx.globalAlpha=clamp(strength,0,1);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}
function segments(map,ppm){
  const solid=[],low=[],mirrors=[];
  paintedEdges(map,solid,low);
  for(const item of map.items){
    if(item.hidden||item.barrier==='window')continue;
    const edges=item.barrier==='low'?low:solid;
    const x=item.x*map.width,y=item.y*map.height;
    if(item.type==='wall'){
      const line=[x,y,item.x2*map.width,item.y2*map.height];
      edges.push(line);
      if(item.barrier==='mirror')mirrors.push(line);
      continue;
    }
    if(item.rule==='door'&&item.on)continue;
    if(!item.casts&&item.rule!=='door'&&item.type!=='trapdoor')continue;
    const radius=item.size*ppm*.41;
    for(let i=0;i<12;i++){
      const a=i/12*tau,b=(i+1)/12*tau;
      edges.push([x+radius*Math.cos(a),y+radius*Math.sin(a),x+radius*Math.cos(b),y+radius*Math.sin(b)]);
    }
  }
  return {solid,mirrors,all:low.length?solid.concat(low):solid};
}
// Boundary rays on both sides of each obstacle endpoint keep shadows attached
// to their occluder even when the flame moves or the viewport is zoomed.
export function lightPolygon(x,y,r,edges){
  const near=edges.filter(([a,b,c,d])=>Math.max(a,c)>=x-r&&Math.min(a,c)<=x+r&&Math.max(b,d)>=y-r&&Math.min(b,d)<=y+r);
  if(!near.length)return null;
  const angles=Array.from({length:72},(_,i)=>i*tau/72-Math.PI);
  for(const [a,b,c,d] of near){
    for(const angle of [Math.atan2(b-y,a-x),Math.atan2(d-y,c-x)])angles.push(angle-.0001,angle,angle+.0001);
  }
  return angles.sort((a,b)=>a-b).map(angle=>{
    const u=Math.cos(angle),v=Math.sin(angle);
    let distance=r;
    for(const [a,b,c,d] of near){
      const dx=c-a,dy=d-b,det=cross(u,v,dx,dy);
      if(Math.abs(det)<.000001)continue;
      const t=cross(a-x,b-y,dx,dy)/det,along=cross(a-x,b-y,u,v)/det;
      if(t>0&&t<distance&&along>=0&&along<=1)distance=t;
    }
    return [x+u*distance,y+v*distance];
  });
}
function clip(ctx,poly){
  if(!poly)return;
  ctx.beginPath();for(const [x,y] of poly)ctx.lineTo(x,y);ctx.closePath();ctx.clip();
}
function fire(ctx,x,y,size,t){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  const sway=.12*Math.sin(6*t)+.06*Math.sin(17*t);
  for(const [scale,color] of [[1.07,'#722309'],[1,'#e45c13'],[.76,'#ffa927'],[.47,'#fff6b8']]){
    ctx.save();ctx.scale(scale,scale);ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(-.04,.22);
    ctx.bezierCurveTo(-.55,.15,-.32,-.34,-.16,-.52);
    ctx.quadraticCurveTo(-.18,-.34,-.08,-.32);
    ctx.bezierCurveTo(-.13,-.65,.18+sway,-.66,.08+sway,-1-.12*Math.sin(t*9));
    ctx.bezierCurveTo(.47+sway,-.69,.2,-.44,.27,-.32);
    ctx.lineTo(.38,-.46);ctx.bezierCurveTo(.59,-.04,.3,.28,-.04,.22);
    ctx.fill();ctx.restore();
  }
  for(let n=0;n<4;n++){
    const v=(t*.57+n*.31+1)%1;
    ctx.fillStyle='#ffcc64';ctx.globalAlpha=1-v;circle(ctx,.4*Math.sin(n+v*6),-.55-v*1.1,.035);
  }
  ctx.restore();
}
export function flame(ctx,item,size,time){
  if(!item.on)return;
  const t=item.flicker?time:0;
  if(item.type==='lantern'||item.type==='glow'){
    ctx.save();ctx.globalCompositeOperation='lighter';
    haze(ctx,0,0,size*.75,item.color,.5+.05*Math.sin(t*7));
    haze(ctx,0,0,size*.25,'#ffed97',.9);
    ctx.restore();
  }else if(item.type==='candles'){
    for(const [x,y] of [[.015,-.22],[-.2,.09],[.2,.12]])fire(ctx,x*size,y*size,size*.16,t+x);
  }else if(item.type==='brazier'||item.type==='torch'){
    // Fire and coals are painted into the lit sprite. Animate only their
    // reflections and a few small embers so the brushwork stays visible.
    const torch=item.type==='torch',y=torch?-.47*size:0;
    ctx.save();ctx.translate(0,y);
    ctx.globalCompositeOperation='lighter';
    haze(ctx,0,0,size*(torch?.32:.44),'#ffb341',.10+.055*Math.sin(t*9));
    if(item.flicker)for(let i=0;i<4;i++){
      const v=(t*.59+i*.27)%1;
      ctx.fillStyle='#ffdd8a';ctx.globalAlpha=.82*Math.sin(v*Math.PI);
      const drift=(torch?.11:.26)*Math.sin(i*2.7+v);
      circle(ctx,drift*size,-size*(.09+v*.39),size*.014);
    }
    ctx.restore();
  }
}
function movingSources(map,ppm,time){
  const edges=segments(map,ppm);
  const output=[];
  for(const item of map.items.filter(i=>i.source&&!i.hidden&&i.on)){
    const t=item.x*44+item.y*13+time;
    const wave=item.flicker?.53*Math.sin(8*t)+.26*Math.sin(14.5*t)+.21*Math.sin(4.4*t):0;
    const offset=item.type==='torch'?-.27*item.size*ppm:0;
    const a=item.rotation*Math.PI/180;
    const x=item.x*map.width-offset*Math.sin(a)+wave*ppm*.082,y=item.y*map.height+offset*Math.cos(a)+wave*ppm*.032;
    const r=item.radius*ppm*(1+wave*.036);
    const primary={x,y,r,power:item.power/100*(1+wave*.085),color:item.color,item,
      angle:item.angle??360,bearing:item.rotation+(item.bearing??0)};
    const poly=lightPolygon(x,y,r,edges.solid);
    if(edges.all!==edges.solid){
      output.push({...primary,poly,power:primary.power*.39});
      output.push({...primary,poly:lightPolygon(x,y,r,edges.all),power:primary.power*.61});
    }else output.push({...primary,poly});
    for(const mirror of edges.mirrors){
      const bounce=reflection(primary,mirror,edges.all);
      if(bounce)output.push(bounce);
    }
  }
  return output;
}
function reflection(light,line,edges){
  const [x,y,a,b]=line,u=a-x,v=b-y;
  const f=clamp(((light.x-x)*u+(light.y-y)*v)/(u*u+v*v||1),0,1);
  const px=x+u*f,py=y+v*f,dx=light.x-px,dy=light.y-py;
  const d=Math.hypot(dx,dy),r=(light.r-d)*.65;
  if(r<=0||d<1||!inBeam(light,-dx,-dy))return;
  for(const edge of edges){
    if(edge===line)continue;
    const [ex,ey,bx,by]=edge,m=bx-ex,n=by-ey,det=cross(dx,dy,m,n);
    if(Math.abs(det)<1e-8)continue;
    const t=cross(ex-px,ey-py,m,n)/det,s=cross(ex-px,ey-py,dx,dy)/det;
    if(t>0&&t<1&&s>=0&&s<=1)return;
  }
  return {x:px,y:py,r,angle:140,bearing:Math.atan2(dx,-dy)*180/Math.PI,color:light.color,
    power:light.power*.36,poly:lightPolygon(px,py,r,edges.filter(e=>e!==line))};
}
function clipLight(ctx,light){
  clip(ctx,light.poly);
  if(light.angle>=360)return;
  const a=(light.bearing-90)*Math.PI/180,b=light.angle*Math.PI/360;
  ctx.beginPath();ctx.moveTo(light.x,light.y);ctx.arc(light.x,light.y,light.r,a-b,a+b);ctx.closePath();ctx.clip();
}
export function illumination(ctx,mask,map,time,vision=false,lightPaint){
  const ppm=pixelsPerMetre(map),lights=movingSources(map,ppm,time);
  // Draw only the visible viewport, never an oversized zoomed copy of the map.
  const transform=ctx.getTransform(),w=ctx.canvas.width,h=ctx.canvas.height;
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const shade=mask.getContext('2d');
  shade.save();shade.clearRect(0,0,w,h);shade.setTransform(transform);
  shade.fillStyle='#040615';shade.globalAlpha=vision?0:map.darkness*.0097;shade.fillRect(0,0,map.width,map.height);
  shade.globalAlpha=1;
  for(const item of map.items)if(item.type==='shadow'&&!item.hidden&&!vision){
    const size=item.size*ppm;
    shade.save();shade.translate(item.x*map.width,item.y*map.height);shade.rotate(item.rotation*Math.PI/180);
    if(item.shape==='box'){
      regionPath(shade,item,size);shade.fillStyle='#010416';shade.globalAlpha=item.power/100;shade.fill();
    }else{
      shade.scale(1,ratio(item));haze(shade,0,0,size*.5,'#010416',item.power/100);
    }
    shade.restore();
  }
  shade.globalCompositeOperation='destination-out';
  for(const l of lights){
    shade.save();clipLight(shade,l);
    haze(shade,l.x,l.y,l.r,'#ffffff',l.power*1.36);
    haze(shade,l.x,l.y,l.r*.72,'#ffffff',l.power);
    shade.restore();
  }
  shade.restore();
  ctx.save();ctx.resetTransform();ctx.drawImage(mask,0,0);ctx.restore();
  // Tint affects reflected colour only. The visibility mask, light radius
  // and play rules do not change when an artist tones down the wash.
  const tint=(map.lightTint??100)/100;
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const l of lights){
    ctx.save();clipLight(ctx,l);
    // Custom colour passes stay inside the same wall, cover and beam masks.
    if(!lightPaint?.(ctx,l,ppm,time,tint)){
      haze(ctx,l.x,l.y,l.r,l.color,l.power*.39*tint);
      haze(ctx,l.x,l.y,l.r*.4,l.color,l.power*.58*tint);
      haze(ctx,l.x,l.y,l.r*.12,l.color,l.power*.8*tint);
    }
    ctx.restore();
  }
  ctx.restore();
  for(const item of map.items)if(item.type==='water'&&!item.hidden&&!item.painted){
    const size=item.size*ppm,x=item.x*map.width,y=item.y*map.height;
    ctx.save();ctx.translate(x,y);ctx.rotate(item.rotation*Math.PI/180);
    regionPath(ctx,item,size);ctx.clip();ctx.rotate(-item.rotation*Math.PI/180);ctx.translate(-x,-y);
    const square=size*Math.hypot(1,ratio(item));
    ripples(ctx,x,y,square,square,time,lights.filter(l=>inBeam(l,x-l.x,y-l.y)));
    ctx.restore();
  }
}
