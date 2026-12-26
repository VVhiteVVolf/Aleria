// Local region controls are authored in metres; the exported footprint
// uses the very same transform as the visual guide.
export const regionShapes={circle:'Kreis',oval:'Ellipse',box:'Rechteck'};
export const isRegion=i=>['shadow','water','height'].includes(i.type);
export const isEntrance=i=>['party','enemy'].includes(i.type);
export const ratio=i=>!i.shape||i.shape==='circle'?1:i.aspect??.5;
export function insideRegion(item,size,dx,dy){
  const a=item.rotation*Math.PI/180;
  const u=(dx*Math.cos(a)+dy*Math.sin(a))*2/size;
  const v=(dy*Math.cos(a)-dx*Math.sin(a))*2/(size*ratio(item));
  return item.shape==='box'?Math.max(Math.abs(u),Math.abs(v))<=1:u*u+v*v<=1;
}
export function regionPath(ctx,item,size){
  const w=size,h=w*ratio(item);
  ctx.beginPath();
  if(item.shape==='box')ctx.rect(-w/2,-h/2,w,h);
  else ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);
}
export function regionGuide(ctx,item,size){
  ctx.save();
  ctx.rotate(item.rotation*Math.PI/180);regionPath(ctx,item,size);
  ctx.strokeStyle=item.type==='water'?'#65ddff':item.type==='height'?(item.z<0?'#99adff':'#ffd584'):'#d9c0ff';
  ctx.setLineDash([6,4]);ctx.stroke();
  if(item.type==='height'){
    ctx.globalAlpha*=.18;ctx.fillStyle=ctx.strokeStyle;ctx.fill();
  }
  ctx.restore();
}
export const regionText=i=>({water:'≈',height:(i.z>0?'+':'')+i.z+' m',party:'E',enemy:'G',shadow:'◐'})[i.type];
