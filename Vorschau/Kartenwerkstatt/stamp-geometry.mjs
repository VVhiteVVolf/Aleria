import {clamp,definition,uid} from './catalog.mjs';
import {snapPoint} from './field.mjs';

export const angle=value=>((Math.round(value)+180)%360+360)%360-180;
export const sizeInMetres=value=>clamp(Math.round(value*100)/100,.1,1000);
export const hasArt=item=>!!item&&!!definition(item)?.src;
export const transformable=item=>hasArt(item)&&!item.hidden&&!item.locked;
const radians=Math.PI/180;

// Use the physical center as pivot, even when the burning variant extends
// past the top of the original image. Drawing and handles use the same bounds.
export const overhang=(item,size)=>item.on?(definition(item).litExtension||0)*size:0;
export function stampBounds(item,img,size){
  const extra=overhang(item,size);
  const scale=(size+extra)/Math.max(img.width,img.height);
  const w=img.width*scale,h=img.height*scale;
  return {left:-w/2,top:-(h+extra)/2,width:w,height:h,extra};
}

export function translated(map,original,dx,dy,snap=false){
  if(snap){
    const target=snapPoint(map,{x:original.x+dx,y:original.y+dy});
    dx=target.x-original.x;dy=target.y-original.y;
  }
  // Clamp the delta, not the endpoints. Walls must retain their length.
  const wall=original.type==='wall';
  const x2=wall?original.x2:original.x,y2=wall?original.y2:original.y;
  const x=clamp(dx,-Math.min(original.x,x2),1-Math.max(original.x,x2));
  const y=clamp(dy,-Math.min(original.y,y2),1-Math.max(original.y,y2));
  return {x:original.x+x,y:original.y+y,...(wall?{x2:x2+x,y2:y2+y}:{})};
}

export function duplicate(item){
  const next=structuredClone(item);
  next.id=uid();
  next.locked=false;
  next.name=item.name.slice(0,72)+' · Kopie';
  return next;
}

export function dragTransform(kind,original,pivot,start,now,snap=false){
  const x=now.x-pivot.x,y=now.y-pivot.y;
  const a=start.x-pivot.x,b=start.y-pivot.y;
  if(kind==='rotate'){
    if(Math.hypot(x,y)<3)return {rotation:original.rotation};
    const value=original.rotation+(Math.atan2(y,x)-Math.atan2(b,a))/radians;
    return {rotation:angle(snap?Math.round(value/15)*15:value)};
  }
  const value=original.size*Math.hypot(x,y)/Math.max(1,Math.hypot(a,b));
  return {size:sizeInMetres(value)};
}
