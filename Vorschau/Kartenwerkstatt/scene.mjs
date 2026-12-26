import {definition,stampSrc} from './catalog.mjs';
import {pixelsPerMetre} from './field.mjs';
import {paintHexGrid} from '../../AleriaAlmanach/modules/battlefield/field-scale-view.js';
import {stampBounds,overhang,transformable} from './stamp-geometry.mjs';
import {paintSuggestions} from './wall-scan.mjs';
import {atmosphere} from '../../AleriaAlmanach/modules/battlefield/field-atmosphere.js';
import {brightnessFilter} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {isRegion,isEntrance,regionGuide,regionText} from './terrain.mjs';
import {illumination,flame} from './lighting.mjs';

export const extent=(item,map)=>item.size*pixelsPerMetre(map);
export function distanceToLine(x,y,a,b,c,d){
  const dx=c-a,dy=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-a-dx*k,y-b-dy*k);
}
export function hitItem(map,p,scale,player=false,images){
  const x=p.x*map.width,y=p.y*map.height;
  return map.items.findLast(i=>{
    if(i.hidden||(player&&!i.source))return false;
    const a=i.x*map.width,b=i.y*map.height;
    if(i.type==='wall')return distanceToLine(x,y,a,b,i.x2*map.width,i.y2*map.height)<9/scale;
    const size=extent(i,map),extra=overhang(i,size);
    const img=images?.get(stampSrc(definition(i),i.on));
    if(img){
      const bounds=stampBounds(i,img,size),angle=i.rotation*Math.PI/180;
      // Convert the pointer into the rotated sprite's local coordinates.
      const u=(x-a)*Math.cos(angle)+(y-b)*Math.sin(angle);
      const v=(y-b)*Math.cos(angle)-(x-a)*Math.sin(angle);
      const pad=14/scale;
      return Math.abs(u)<=Math.max(pad,bounds.width/2)
        && v>=Math.min(-pad,bounds.top)&&v<=Math.max(pad,bounds.top+bounds.height);
    }
    if(extra){
      const angle=i.rotation*Math.PI/180,head=(size+extra)/2;
      if(Math.hypot(x-a-Math.sin(angle)*head,y-b+Math.cos(angle)*head)<size*.21)return true;
    }
    return Math.hypot(x-a,y-b)<Math.max(14/scale,isRegion(i)?Math.min(19/scale,size*.14):size*.54);
  });
}
function outline(ctx,x,y,r,fill=false){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill)ctx.fill();ctx.stroke();
}
function drawCoffer(ctx,tint){
  ctx.strokeStyle=tint;ctx.lineWidth=1.2;ctx.lineJoin='round';
  ctx.beginPath();ctx.roundRect(-5.6,-4,11.2,8.5,1.3);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-5.6,-.6);ctx.lineTo(5.6,-.6);ctx.stroke();
  ctx.fillStyle=tint;ctx.fillRect(-1,-1.7,2,3.8);
}
function annotation(ctx,item,map,zoom,{selected,player,tool}){
  const d=definition(item);
  if(item.hidden||player&&(isRegion(item)||isEntrance(item)||item.secret||item.type==='wall'||item.type==='shadow'||item.type==='occluder'||item.type==='glow'||item.type==='note'))return;
  const x=item.x*map.width,y=item.y*map.height;
  const active=item.id===selected&&!player;
  const tint=item.type==='cache'?'#ffcd79':item.secret?'#d8b8ff':'#8de1e0';
  ctx.save();ctx.translate(x,y);ctx.scale(1/zoom,1/zoom);
  ctx.strokeStyle=active?'#ffe9a8':tint;ctx.lineWidth=1.6;
  if(isRegion(item)){
    // A pile of overlapping altitude badges can cover the loot on a raised platform.
    const detail=active||tool===item.type;
    if(!detail)ctx.globalAlpha=.55;
    regionGuide(ctx,item,extent(item,map)*zoom);
    if(!detail){ctx.restore();return}
  }
  if(item.type==='wall'){
    if(!active)ctx.strokeStyle=({low:'#fdd386',window:'#aeefff',mirror:'#d7aeff'})[item.barrier]||tint;
    ctx.setLineDash([6,3]);ctx.beginPath();ctx.moveTo(0,0);
    ctx.lineTo((item.x2-item.x)*map.width*zoom,(item.y2-item.y)*map.height*zoom);ctx.stroke();ctx.setLineDash([]);
    outline(ctx,0,0,3);
  }
  if(!d.src&&item.type!=='occluder'){
    const symbol=regionText(item)||(item.type==='note'?'✎':item.type==='glow'?'✧':'?');
    if(item.type!=='wall'){
      ctx.fillStyle='#16141ff0';outline(ctx,0,0,item.type==='height'?22:10,true);ctx.fillStyle=tint;ctx.textAlign='center';ctx.textBaseline='middle';
      if(item.type==='cache')drawCoffer(ctx,tint);
      else {ctx.font='bold 15px Georgia';ctx.fillText(symbol,0,1)}
    }
  }
  if(active||item.type==='occluder'){
    const r=Math.max(14,extent(item,map)*zoom*.62);
    ctx.strokeStyle='#ffdb90';ctx.lineWidth=1.8;ctx.setLineDash([6,4]);
    if(!transformable(item)&&!isRegion(item))outline(ctx,0,0,r);
    if(item.range||item.radius){
      ctx.strokeStyle='#f6cc73c0';ctx.fillStyle='#ffdf850a';
      const radius=(item.range||item.radius)*pixelsPerMetre(map)*zoom;
      if(item.angle&&item.angle<360){
        const a=(item.rotation+(item.bearing??0)-90)*Math.PI/180,half=item.angle*Math.PI/360;
        ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,a-half,a+half);ctx.closePath();ctx.fill();ctx.stroke();
      }else outline(ctx,0,0,radius,true);
    }
  }
  ctx.restore();
}
export function drawScene(canvas,mask,map,images,view,time,opts={}){
  const ctx=canvas.getContext('2d'),image=images.get(map.src);
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!image)return;
  const {x,y,s,dpr=1}=view;
  ctx.save();ctx.scale(dpr,dpr);ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.rect(0,0,map.width,map.height);ctx.clip();
  ctx.imageSmoothingQuality='high';
  if(!opts.day)ctx.filter=brightnessFilter(map,opts.vision);
  ctx.drawImage(image,0,0,map.width,map.height);ctx.filter='none';
  const items=map.items.filter(i=>!i.hidden);
  function paint(item,onTop=false){
    const d=definition(item),img=images.get(stampSrc(d,item.on)),size=extent(item,map);
    ctx.save();ctx.translate(item.x*map.width,item.y*map.height);ctx.rotate(item.rotation*Math.PI/180);
    if(item.flipX)ctx.scale(-1,1);
    if(img&&!onTop){
      const {left,top,width,height}=stampBounds(item,img,size);
      ctx.drawImage(img,left,top,width,height);
    }
    if(onTop&&item.source)flame(ctx,item,size,time+item.x*43);
    ctx.restore();
  }
  for(const i of items)paint(i);
  if(!opts.day)illumination(ctx,mask,map,time,opts.vision,opts.lightPaint);
  for(const i of items)if(i.on)paint(i,true);
  if(!opts.day)atmosphere(ctx,map,map.width,map.height,time);
  if(opts.grid)paintHexGrid(ctx,map,s);
  if(!opts.player)paintSuggestions(ctx,map,opts.suggestions,s);
  if(!opts.clean)for(const i of items){
    if((i.type==='occluder'||i.type==='water')&&opts.selected!==i.id&&opts.tool!==i.type)continue;
    if(opts.guides||opts.player||opts.selected===i.id)annotation(ctx,i,map,s,opts);
  }
  if(opts.ghost&&!opts.player){ctx.globalAlpha=.7;paint(opts.ghost);paint(opts.ghost,true);annotation(ctx,opts.ghost,map,s,opts)}
  if(opts.start){ctx.lineWidth=2/s;ctx.strokeStyle='#ffd786';outline(ctx,opts.start.x*map.width,opts.start.y*map.height,5/s)}
  ctx.restore();
}
export async function picture(map,images,max=Infinity,day=false,lightPaint){
  const canvas=document.createElement('canvas'),s=Math.min(1,max/Math.max(map.width,map.height));
  canvas.width=Math.round(map.width*s);canvas.height=Math.round(map.height*s);
  drawScene(canvas,document.createElement('canvas'),map,images,{x:0,y:0,s},0,{clean:true,day,lightPaint});
  const result=await new Promise(r=>canvas.toBlob(r,'image/png'));
  if(!result)throw Error('PNG konnte nicht erzeugt werden.');
  return result;
}
