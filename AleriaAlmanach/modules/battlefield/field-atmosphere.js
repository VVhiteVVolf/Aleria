import {centre,dimensions,hexHeight} from './field-hex.js';
import {weatherActive} from './field-environment.js';

export const visibleWater=p=>p.kind==='wet'&&!p.painted;
export const visibleFluid=p=>p.kind==='wet'?visibleWater(p):p.kind!=='rough';

const wrap=n=>n-Math.floor(n);
const unit=(seed,n)=>wrap(Math.sin(seed*73.227+n*211.3)*19248.59);

// Coordinates are relative to the whole map so wind and fog stay fixed
// when the camera moves. Only a small, bounded set of particles is needed.
export function atmosphere(ctx,map,w,h,t){
  if(!weatherActive(map))return;
  const wind=(map.wind||0)/100,angle=(map.windBearing??90)*Math.PI/180;
  const dx=wind*Math.sin(angle),dy=-wind*Math.cos(angle);
  const outdoor=map.setting==='outdoor';
  const scale=Math.min(w,h);
  ctx.save();
  if(map.mist)for(let i=0;i<16;i++){
    const u=unit(i,2)+.04*Math.sin(t*.071+i*5)+t*dx*.018;
    const v=unit(i,3)+.05*Math.cos(t*.052+i*6)+t*dy*.018;
    const x=(wrap(u)*1.6-.3)*w,y=(wrap(v)*1.6-.3)*h,r=(.17+.24*unit(i,4))*scale;
    const cloud=ctx.createRadialGradient(x,y,0,x,y,r);
    cloud.addColorStop(0,'#c7daee');cloud.addColorStop(1,'#adbdd000');
    ctx.fillStyle=cloud;ctx.globalAlpha=map.mist*.0029;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  if(outdoor&&map.rain){
    ctx.fillStyle='#192e44';ctx.globalAlpha=map.rain*.0018;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#d5ecff';ctx.lineWidth=scale*.0013;
    for(let i=0;i<map.rain*5;i++){
      const depth=.35+unit(i,2)*.65,speed=depth*.82;
      const x=w*wrap(unit(i,5)+t*dx*.44*speed),y=h*wrap(unit(i,6)+t*(.9+dy*.39)*speed);
      ctx.globalAlpha=.12+depth*.37;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*.019*scale*depth,y+(.026+.01*dy)*scale*depth);ctx.stroke();
    }
  }
  if(outdoor&&wind){
    ctx.strokeStyle='#ecf3f5';ctx.lineWidth=scale*.00135;
    for(let i=0;i<wind*34;i++){
      const cycle=wrap(t*.27+unit(i,7)),x=wrap(unit(i,1)+dx*t*.071)*w,y=wrap(unit(i,9)+dy*t*.071)*h;
      const a=scale*cycle*.084;
      ctx.globalAlpha=wind*.29*Math.sin(Math.PI*cycle);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+a*dx+dy*a*.09,y+a*dy-dx*a*.09,x+2*a*dx,y+2*a*dy);ctx.stroke();
    }
  }
  ctx.restore();
}

// Paint only inside a water mask. Glints are visual, never illumination.
export function ripples(ctx,x,y,w,h,t,lights=[]){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#118ba333';ctx.fillRect(-w/2,-h/2,w,h);
  ctx.globalCompositeOperation='screen';
  ctx.lineWidth=Math.min(w,h)*.009;
  for(let i=0;i<42;i++){
    const a=unit(i,2)*6.28,level=Math.sin(t*1.65+a);
    const u=(unit(i,5)-.5+.05*level)*w,v=(unit(i,8)-.5+.012*Math.cos(t*2+a))*h;
    ctx.strokeStyle='#a6ecff';ctx.globalAlpha=.13+.1*level;
    ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(u+.04*w,v+.015*h*level,u+.09*w,v);ctx.stroke();
  }
  for(const light of lights){
    const u=light.x-x,v=light.y-y;
    if(Math.abs(u)>w/2+light.r||Math.abs(v)>h/2+light.r)continue;
    ctx.strokeStyle=light.color;ctx.lineWidth=.014*Math.min(w,h);
    for(let i=0;i<24;i++){
      const z=light.r*(i/24-.5),f=Math.sin(t*3+i*8);
      ctx.globalAlpha=(.23+.14*f)*Math.max(0,1-Math.abs(z)*2/light.r);
      ctx.beginPath();ctx.moveTo(u+f*.08*light.r,z+v);ctx.lineTo(u+(.12+f*.11)*light.r,z+v);ctx.stroke();
    }
  }
  ctx.restore();
}

export function paintWeather(canvas,map,t){
  const {width,height}=dimensions(map),scale=1200/Math.max(width,height);
  if(!canvas.width||canvas.width!==Math.ceil(width*scale)){
    canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,width,height);
  const water=map.ground.filter(visibleWater);
  if(water.length){
    ctx.save();ctx.beginPath();
    for(const p of water){
      const c=centre(p,map);
      ctx.moveTo(c.x,c.y-hexHeight/2);
      for(let i=1;i<=6;i++)ctx.lineTo(c.x+Math.sin(i*Math.PI/3)*hexHeight/2,c.y-Math.cos(i*Math.PI/3)*hexHeight/2);
      ctx.closePath();
    }
    ctx.clip();
    const lamps=map.lights.filter(s=>!s.carrier&&s.kind!=='darkness').map(s=>({...centre(s,map),r:3/map.metresPerHex,color:'#ffc568'}));
    ripples(ctx,width/2,height/2,width,height,t,lamps);
    ctx.restore();
  }
  atmosphere(ctx,map,width,height,t);
}
