import {lightPolygon} from '../lighting.mjs';
import {models,weapons} from './options.mjs';
import {enemyRadius,contactRange} from './range.mjs';
import {charge} from './course.mjs';
import {along,around,length} from './clearance.mjs';

export const colors={walk:'#6fe89e',sprint:'#ffda66',far:'#ff756a',threat:'#ff933f',extra:'#5ac9ff'};
const tau=Math.PI*2;
const gold='#ffdc98',dark='#15171fd9';

function disk(c,p,r,edge,fill,width){
  c.beginPath();c.arc(p.x,p.y,r,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function line(c,a,b,color,width){
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}

function face(c,at,r,image,outline,px,initial){
  c.save();
  c.beginPath();
  for(let i=0;i<6;i++){
    const p=around(at,r,Math.PI/3*i-Math.PI/2);
    c.lineTo(p.x,p.y);
  }
  c.closePath();
  c.fillStyle='#372822';c.fill();
  c.strokeStyle='#1a120d';c.lineWidth=6*px;c.stroke();
  c.save();c.clip();
  if(image?.naturalWidth){
    const side=Math.min(image.naturalWidth,image.naturalHeight);
    c.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)*.1,side,side,at.x-r,at.y-r,r*2,r*2);
  }else{
    c.translate(at.x,at.y);c.scale(px,px);
    c.fillStyle=gold;c.font='bold 14px Georgia';c.textAlign='center';c.fillText(initial,0,5);
  }
  c.restore();c.lineWidth=2.7*px;c.strokeStyle=outline;c.stroke();
  c.restore();
}

function drawTrack(c,state,px,r){
  const {plan,config,spent,explore}=state;
  c.lineJoin='round';c.lineCap='round';
  let total=spent;
  for(const part of plan.parts){
    line(c,part.a,part.b,dark,part.extra?10*px:7*px);
    if(part.extra)line(c,part.a,part.b,colors.extra,8*px);
    const stops=[0,1];
    if(!explore)for(const edge of [config.speed,config.speed*2]){
      if(edge>total&&edge<total+part.cost)stops.splice(-1,0,(edge-total)/part.cost);
    }
    for(let i=1;i<stops.length;i++){
      const lo=stops[i-1],hi=stops[i];
      const tone=charge(hi*part.cost,total,config.speed,explore).tone;
      line(c,along(part.a,part.b,lo),along(part.a,part.b,hi),colors[tone],3.7*px);
    }
    total+=part.cost;
  }
  for(const p of plan.pins)disk(c,p,4.5*px,'#fff0c8',dark,2*px);
  const last=plan.points.at(-1);
  if(plan.pins.length){
    const color=colors[state.payment.tone];
    disk(c,last,r,color,color+'36',2*px);
    disk(c,last,4*px,dark,color,1.5*px);
  }
  if(plan.failed){
    const p=plan.failed;
    c.setLineDash([4*px,5*px]);line(c,last,p,colors.far,2*px);c.setLineDash([]);
    for(const i of [1,-1])line(c,around(p,9*px,i*.79),around(p,-9*px,i*.79),colors.far,3*px);
  }
}

function drawReaction(c,{plan,explore,disengage},px){
  if(plan.reaction&&!explore&&!disengage){
    const p=plan.reaction;
    disk(c,p,10*px,dark,colors.threat,2*px);
    c.save();c.translate(p.x,p.y);c.scale(px,px);c.font='bold 15px sans-serif';c.textAlign='center';c.fillStyle='#241809';c.fillText('!',0,5);c.restore();
  }
}

function sightMask(c,world,at,r){
  const edges=[];
  for(const {a,b,radius,kind} of world.obstacles){
    if(kind==='window'||kind==='low')continue;
    if(!radius)edges.push([a.x,a.y,b.x,b.y]);
    else if(length(at,a)<r+radius)for(let i=0;i<24;i++){
      const u=around(a,radius,i*tau/24),v=around(a,radius,(i+1)*tau/24);
      edges.push([u.x,u.y,v.x,v.y]);
    }
  }
  const polygon=lightPolygon(at.x,at.y,r,edges);
  if(!polygon)return;
  c.beginPath();for(const [x,y] of polygon)c.lineTo(x,y);c.closePath();c.clip();
}
function drawCells(c,cells,fill,edge,px){
  c.save();
  c.setLineDash([]);
  c.strokeStyle=edge;c.fillStyle=fill;c.lineWidth=px;
  for(const path of cells){
    c.beginPath();
    for(const p of path)c.lineTo(p.x,p.y);
    c.closePath();c.fill();c.stroke();
  }
  c.restore();
}
function drawAim(c,state,px){
  const {aim,world}=state;
  const {from,to,cone,radius,ray}=aim;
  const hue=aim.error?colors.far:ray.cover||aim.long?colors.sprint:gold;
  c.save();
  if(aim.tiles)drawCells(c,aim.tiles,'#ff994546',gold,px);
  else if(!aim.error&&(radius||cone)){
    const center=radius?to:from,r=radius||aim.reach;
    sightMask(c,world,center,r);
    if(cone){
      c.beginPath();c.moveTo(from.x,from.y);const half=Math.atan(.5);
      c.arc(from.x,from.y,r,aim.heading-half,aim.heading+half);c.closePath();
      c.fillStyle='#ffae3455';c.fill();c.strokeStyle=gold;c.lineWidth=2*px;c.stroke();
    }else disk(c,center,r,gold,'#ff994546',2*px);
  }
  c.restore();
  if(!cone){
    line(c,from,ray.end,dark,5*px);line(c,from,ray.end,hue,2*px);
    if(ray.blocked){disk(c,ray.end,5*px,dark,colors.far,2*px);
      c.setLineDash([4*px,4*px]);line(c,ray.end,to,colors.far,2*px);c.setLineDash([])}
    disk(c,to,6*px,hue,dark,2*px);
  }
}

function drawEncounter(c,result,px){
  const {path,target,shot}=result;
  c.save();
  for(let i=1;i<path.length;i++){
    line(c,path[i-1],path[i],dark,6*px);
    line(c,path[i-1],path[i],gold,3*px);
  }
  if(path.length)disk(c,path.at(-1),5*px,gold,dark,2*px);
  if(shot){
    c.setLineDash([6*px,4*px]);
    line(c,shot,target,'#73f4ec',2.4*px);c.setLineDash([]);
    disk(c,shot,8*px,'#73f4ec',dark,2*px);
  }
  c.restore();
}

function drawIndicators(c,{starts,bottleneck},px){
  c.save();
  if(bottleneck){
    const p=bottleneck.point;
    disk(c,p,10*px,colors.far,dark,2*px);
    for(const angle of [.79,-.79])line(c,around(p,6*px,angle),around(p,-6*px,angle),colors.far,2*px);
  }
  c.scale(px,px);c.font='bold 11px sans-serif';c.textAlign='center';
  for(const entry of starts){
    const p={x:entry.point.x/px+18,y:entry.point.y/px-18};
    const hue=entry.blocked?colors.far:entry.immediate?colors.walk:gold;
    disk(c,p,10,hue,dark,1.5);
    c.fillStyle=hue;
    c.fillText(String(entry.n),p.x,p.y+4);
  }
  c.restore();
}

export function paintTrial(canvas,map,view,state,images,movingEnemy){
  const {world,config,sentry:enemy,plan}=state;
  const c=canvas.getContext('2d'),s=view.s*map.width/world.width,px=1/s;
  const radius=config.mode==='hex'?map.metresPerHex/2:config.diameter/2;
  c.save();c.setTransform(view.dpr*s,0,0,view.dpr*s,view.dpr*view.x,view.dpr*view.y);
  c.beginPath();c.rect(0,0,world.width,world.height);c.clip();
  if(state.showWalls||state.encounter?.rows)for(const {a,b,radius:r,kind} of world.obstacles){
    const color=kind==='low'?gold:'#78e5eb';
    if(r)disk(c,a,r,color,color+'30',1.8*px);
    else line(c,a,b,color,2*px);
  }
  const from=plan.points[0],end=plan.points.at(-1),comparison=state.encounter?.rows;
  c.setLineDash([6*px,5*px]);
  if(!state.explore&&!comparison){
    const budget=config.speed-state.spent;
    if(budget>0)disk(c,from,budget,'#55e4aa93',null,1.4*px);
    if(plan.threatTiles)drawCells(c,plan.threatTiles,'#f57e2519',colors.threat,px);
    else if(enemy)disk(c,enemy,contactRange(config,true),colors.threat,'#f57e2519',1.6*px);
  }
  const attack=weapons[config.weapon];
  if(!comparison){
    if(plan.contactTiles)drawCells(c,plan.contactTiles,'#f9dc930f','#ffe3a7af',px);
    else disk(c,end,contactRange(config)||attack.range,'#ffe3a7d0','#f9dc930b',1.5*px);
  }
  c.setLineDash([]);
  if(comparison)drawEncounter(c,state.encounter,px);
  else{
    if(state.aim)drawAim(c,state,px);
    drawTrack(c,state,px,radius);
  }
  if(enemy)face(c,enemy,Math.max(14*px,enemyRadius*1.35),images.gildas,state.aim?.hit?gold:'#fd7665',px,'G');
  if(movingEnemy&&enemy){
    line(c,enemy,movingEnemy,'#ffc091ad',1.8*px);
    face(c,movingEnemy,Math.max(14*px,enemyRadius*1.35),images.gildas,'#fd7665',px,'G');
  }
  const model=models[config.model],size=Math.max(15*px,.5*config.portrait);
  // Target checks start at the planned end. Leave an origin marker instead
  // of showing the actor in an area they would already have left.
  const projected=!comparison&&state.tool==='aim'&&plan.pins.length&&!plan.error;
  const position=projected?end:from;
  if(projected){
    disk(c,from,6*px,gold,dark,2*px);
    disk(c,from,2*px,null,gold);
  }
  const portrait=()=>face(c,position,size,images[model.face||config.model],gold,px,model.name[0]);
  if(state.showWalls)portrait();
  disk(c,position,radius,'#142130a8',null,3*px);
  disk(c,position,radius,'#96edffb8',null,1.4*px);
  if(!state.showWalls)portrait();
  if(comparison)drawIndicators(c,state.encounter,px);
  else drawReaction(c,state,px);
  c.restore();
}
