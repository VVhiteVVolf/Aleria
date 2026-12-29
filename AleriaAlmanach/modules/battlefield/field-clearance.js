// Coordinates are in metres. Only the image adapter knows about pixels and hexes.
export const epsilon=1e-7;
export const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const along=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export const around=(p,r,a)=>({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});
const cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
const square=(x,y)=>x*x+y*y;

export function projection(p,a,b){
  const u=b.x-a.x,v=b.y-a.y;
  return Math.max(0,Math.min(1,((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1)));
}
function squaredDistance(p,a,b){
  const t=projection(p,a,b);
  return square(a.x+(b.x-a.x)*t-p.x,a.y+(b.y-a.y)*t-p.y);
}

export function obstacle(a,b=a,radius=0,kind='solid'){
  return {a,b,radius,kind,left:Math.min(a.x,b.x)-radius,right:Math.max(a.x,b.x)+radius,
    top:Math.min(a.y,b.y)-radius,bottom:Math.max(a.y,b.y)+radius};
}

// Exact distance between the swept disc and a wall segment or circular base.
// Tangencies are allowed. A crossing must also be caught between two clear endpoints.
export function touches(a,b,shape,radius){
  const {a:c,b:d}=shape;
  const r=Math.max(epsilon,radius+shape.radius-epsilon),r2=r*r;
  if(squaredDistance(c,a,b)<r2)return true;
  if(c===d)return false;
  return squaredDistance(d,a,b)<r2||squaredDistance(a,c,d)<r2||squaredDistance(b,c,d)<r2||
    cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;
}

export function firstContact(a,b,shape){
  if(!touches(a,b,shape,0))return Infinity;
  if(!shape.radius)return cross(shape.a,shape.b,a)/(cross(shape.a,shape.b,a)-cross(shape.a,shape.b,b))||0;
  const t=projection(shape.a,a,b),gap=squaredDistance(shape.a,a,b);
  return Math.max(0,t-Math.sqrt(Math.max(0,shape.radius**2-gap))/(length(a,b)||1));
}

export function obstacleIndex(obstacles,width,height){
  // A local uniform index prunes the exact tests. It never rounds a game position.
  const scale=24/Math.max(width,height), bins=Array.from({length:576},()=>[]);
  const bin=x=>Math.min(23,Math.max(0,Math.floor(x*scale)));
  for(const item of obstacles){
    for(let y=bin(item.top);y<=bin(item.bottom);y++)for(let x=bin(item.left);x<=bin(item.right);x++)
      bins[y*24+x].push(item);
  }
  return (a,b,r)=>{
    if(Math.min(a.x,b.x)<r-epsilon||Math.max(a.x,b.x)>width-r+epsilon||
      Math.min(a.y,b.y)<r-epsilon||Math.max(a.y,b.y)>height-r+epsilon)return false;
    const left=Math.min(a.x,b.x)-r,right=Math.max(a.x,b.x)+r,top=Math.min(a.y,b.y)-r,bottom=Math.max(a.y,b.y)+r;
    const x0=bin(left),x1=bin(right),y1=bin(bottom);
    for(let y=bin(top);y<=y1;y++)for(let x=x0;x<=x1;x++){
      for(const shape of bins[y*24+x]){
        if(shape.right<left||shape.left>right||shape.bottom<top||shape.top>bottom)continue;
        if(touches(a,b,shape,r))return false;
      }
    }
    return true;
  };
}

export function traceShot(obstacles,from,to){
  let low=Infinity,t=Infinity,feature;
  for(const shape of obstacles){
    if(shape.kind==='window'||shape.kind==='body')continue;
    const d=firstContact(from,to,shape);
    if(shape.kind==='low')low=Math.min(low,d);
    else if(d<t){t=d;feature=shape.feature}
  }
  return {...(feature?{feature}:{}),cover:low<=1,...(low<=1?{coverAt:along(from,to,low)}:{}),blocked:t<=1,end:t<=1?along(from,to,t):to};
}

export function exitPoint(a,b,center,radius){
  // A single straight segment may enter and leave the threatened area.
  if(length(b,center)<=radius+epsilon)return;
  const x=b.x-a.x,y=b.y-a.y,dx=a.x-center.x,dy=a.y-center.y;
  const dot=dx*x+dy*y,n=x*x+y*y;
  const d=dot*dot+n*(radius*radius-dx*dx-dy*dy);
  if(n<=epsilon*epsilon||d<=epsilon*epsilon*n)return;
  const exit=(-dot+Math.sqrt(d))/n;
  if(exit< -epsilon||exit>1)return;
  return along(a,b,Math.max(0,exit));
}
