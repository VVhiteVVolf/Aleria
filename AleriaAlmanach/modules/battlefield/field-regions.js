import {crossingCost,travelTraits} from './field-travel.js';
import {along,epsilon,length} from './field-clearance.js';

// A convex area is either a rotated ellipse or a list of half planes.
// Cutting the line at its true entry/exit yields the exact length on each ground.
export function polygon(points,data){
  const planes=points.map((a,i)=>{
    const b=points[(i+1)%points.length],x=b.y-a.y,y=a.x-b.x;
    return {x,y,c:x*a.x+y*a.y};
  });
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  return {...data,points,interval(a,b){
    if(Math.max(a.x,b.x)<x0||Math.min(a.x,b.x)>x1||Math.max(a.y,b.y)<y0||Math.min(a.y,b.y)>y1)return;
    let lo=0,hi=1;
    for(const {x,y,c} of planes){
      const offset=c-x*a.x-y*a.y,d=x*(b.x-a.x)+y*(b.y-a.y);
      if(Math.abs(d)<epsilon){if(offset < -epsilon)return}
      else if(d>0)hi=Math.min(hi,offset/d);
      else lo=Math.max(lo,offset/d);
      if(lo>hi)return;
    }
    return [lo,hi];
  }};
}

export function region(center,width,height,degrees,box,data){
  const angle=degrees*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  if(box)return polygon([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({
    x:center.x+(c*width*u-s*height*v)/2,y:center.y+(s*width*u+c*height*v)/2
  })),data);
  function local(p){
    const x=p.x-center.x,y=p.y-center.y;
    return {x:2*(x*c+y*s)/width,y:2*(y*c-x*s)/height};
  }
  return {...data,interval(a,b){
    const u=local(a),v=local(b),x=v.x-u.x,y=v.y-u.y;
    const k=x*x+y*y,d=u.x*x+u.y*y,g=u.x*u.x+u.y*u.y-1;
    if(k<1e-16)return g<=0?[0,1]:undefined;
    const disc=d*d-k*g;
    if(disc<0)return;
    const r=Math.sqrt(disc),lo=Math.max(0,(-d-r)/k),hi=Math.min(1,(-d+r)/k);
    if(hi>=lo)return [lo,hi];
  }};
}

export function surfaceAt(areas,p){
  let z=0,kind='',ground='';
  for(const area of areas){
    if(!area.interval(p,p))continue;
    if(area.z!=null)z=area.z;
    if(area.kind)kind=area.kind;
    if(area.ground)ground=area.ground;
  }
  return {z,kind,ground};
}

export function boundaries(areas,a,b){
  const cuts=[0,1];
  for(const area of areas){
    const span=area.interval(a,b);
    if(span)cuts.push(...span);
  }
  return cuts.sort((u,v)=>u-v).filter((t,i,v)=>!i||t-v[i-1]>1e-9);
}

export function measurePath(world,points,profile){
  const traits=travelTraits(profile),areas=world.areas,parts=[];
  const step={metresPerHex:1};
  let previous=surfaceAt(areas,points[0]),distance=0,cost=0;
  function travel(a,b,zone){
    const d=length(a,b);
    const rate=crossingCost(step,traits,zone.ground,zone.ground,0,0,zone.kind,zone.kind);
    const rise=crossingCost(step,traits,'','',previous.z,zone.z,previous.kind,zone.kind)
      -crossingCost(step,traits,'','',0,0,previous.kind,zone.kind);
    if(!Number.isFinite(rate+rise))return false;
    const spent=d*rate+rise;
    if(d>epsilon||spent>epsilon)parts.push({a,b,distance:d,cost:spent,extra:spent>d+epsilon,kind:zone.kind});
    previous=zone;distance+=d;cost+=spent;
    return true;
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],cuts=boundaries(areas,a,b);
    for(let j=1;j<cuts.length;j++){
      const lo=cuts[j-1],hi=cuts[j];
      if(!travel(along(a,b,lo),along(a,b,hi),surfaceAt(areas,along(a,b,(lo+hi)/2))))
        return {parts,distance,cost,error:'Höhe oder Gelände versperrt diesen Weg.'};
    }
  }
  const last=points.at(-1);
  if(!travel(last,last,surfaceAt(areas,last)))return {parts,distance,cost,error:'Die Zielhöhe ist nicht erreichbar.'};
  return {parts,distance,cost};
}
