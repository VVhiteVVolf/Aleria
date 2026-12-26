import {around,epsilon,length,obstacleIndex} from './field-clearance.js';

// Circumscribed arcs provide candidate detours. The straight edges of the
// resulting polyline are all tested against the original, unrounded obstacles.
function corners(shapes,radius,clear){
  const ends=new Map(),vertices=new Map();
  function add(p){
    if(clear(p,p))vertices.set(p.x.toFixed(5)+','+p.y.toFixed(5),p);
  }
  function ring(p,r,n){
    const outside=(r+epsilon)/Math.cos(Math.PI/n);
    for(let i=0;i<n;i++)add(around(p,outside,(2*i+1)*Math.PI/n));
  }
  for(const s of shapes){
    if(s.radius){ring(s.a,s.radius+radius,24);continue}
    const angle=Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x);
    for(const p of [s.a,s.b]){
      const key=p.x+','+p.y;
      if(!ends.has(key))ends.set(key,{p,angles:[]});
      ends.get(key).angles.push(p===s.a?angle:angle+Math.PI);
    }
  }
  for(const {p,angles} of ends.values()){
    const directions=angles.map(a=>(a+2*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b);
    for(let i=0;i<directions.length;i++){
      const a=directions[i],b=directions[i+1]??directions[0]+2*Math.PI,sector=b-a;
      if(Math.abs(sector-Math.PI)<epsilon||sector<epsilon)continue;
      if(sector<Math.PI){
        // Interior corner of two connected walls.
        add(around(p,radius/Math.sin(sector/2),a+sector/2));
      }else{
        const arc=sector-Math.PI,steps=Math.ceil(arc/(Math.PI/8)),step=arc/steps;
        for(let j=0;j<steps;j++)add(around(p,(radius+epsilon)/Math.cos(step/2),a+Math.PI/2+step*(j+.5)));
      }
    }
  }
  return [...vertices.values()];
}

function reconstruct(nodes,parent,i){
  const path=[];
  while(i>0){path.push(nodes[i]);i=parent[i]}
  return path.reverse();
}

// A* on a visibility graph. Test direct moves first, then open only corners
// that could improve the route. Edges remain valid only for this exact body.
function detour(from,to,points,clear,visible){
  const nodes=[from,...points];
  const parent=new Int32Array(nodes.length);
  const closed=new Uint8Array(nodes.length);
  const cost=new Float64Array(nodes.length).fill(Infinity);
  const estimate=new Float64Array(nodes.length).fill(Infinity);
  const left=nodes.map(p=>length(p,to));
  cost[0]=estimate[0]=0;
  while(true){
    let best=Infinity,index=-1;
    for(let i=0;i<nodes.length;i++)if(!closed[i]&&estimate[i]<best){best=estimate[i];index=i}
    if(index<0)return null;
    closed[index]=1;
    const here=nodes[index];
    if(clear(here,to))return [...reconstruct(nodes,parent,index),to];
    for(let j=1;j<nodes.length;j++){
      if(closed[j]||cost[j]<=cost[index])continue;
      const d=cost[index]+length(here,nodes[j]);
      if(d+epsilon>=cost[j]||!(index===0?clear(here,nodes[j]):visible(index-1,j-1)))continue;
      cost[j]=d;parent[j]=index;estimate[j]=d+left[j];
    }
  }
}

export function navigatorFor(world,radius,shapes=world.obstacles){
  const test=obstacleIndex(shapes,world.width,world.height);
  // Every interior test is needed only once per endpoint. Between valid
  // endpoints a closed polygon can only be entered by crossing a boundary.
  const inside=p=>world.forbidden?.(p);
  const swept=(a,b)=>test(a,b,radius);
  const clear=(a,b)=>swept(a,b)&&!inside(a)&&!inside(b);
  // Cache only connections between fixed corners, never the moving cursor.
  // Limit memory on unusually dense maps and discard it with this course.
  const edges=[];
  let vertices;
  function visible(i,j){
    if(vertices.length>2400)return swept(vertices[i],vertices[j]);
    const high=Math.max(i,j),low=Math.min(i,j);
    const row=edges[high]??=new Uint8Array(high);
    if(!row[low])row[low]=swept(vertices[i],vertices[j])?1:2;
    return row[low]===1;
  }
  function route(from,to){
    if(clear(from,to))return [to];
    if(!clear(to,to)||!clear(from,from))return null;
    vertices??=corners(shapes,radius,clear);
    return detour(from,to,vertices,swept,visible);
  }
  return {clear,route,canStand:p=>clear(p,p)};
}
