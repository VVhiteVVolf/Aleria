import {projectField} from '../field.mjs';
import {freeProjection} from './export.mjs';
import {weapons,models} from './options.mjs';
import {charge} from './course.mjs';
import {along,around,length,epsilon} from './clearance.mjs';
import {imagePoint,imagePosition,isFree,metricPoint,onMap,neighbours,unit} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {cellKey,distance,freeCell,inBounds,routes} from '../../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {reachMetres,walkSpace,bodySize} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {freeRoutes,walkCost} from '../../../AleriaAlmanach/modules/battlefield/field-walk.js';
import {measureAim} from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';

function legalAim(field,from,to,spec){
  const check=measureAim(field,spec,from,to);
  if(!check.beyond&&!check.ray.blocked)return check;
}

// Sample the rim facing the start first. Each candidate must pass both the
// attack and the actual movement rules. No path is claimed to be optimal.
function freeApproach(field,actor,enemy,profile,weapon){
  const origin=metricPoint(field,actor),dest=metricPoint(field,enemy);
  const theta=Math.atan2(origin.y-dest.y,origin.x-dest.x);
  const reach=reachMetres(field,actor,enemy,weapon.rings);
  const search=freeRoutes(field,actor,profile);
  const minimum=length(origin,dest)-reach;
  let best;
  const inner=(bodySize(actor)+bodySize(enemy))/2+.01;
  for(const radius of [reach,inner]){
    for(const n of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
      const cell=onMap(field,around(dest,radius,theta+n*Math.PI/6));
      if(!inBounds(field,cell)||!legalAim(field,{...actor,...cell},enemy,weapon))continue;
      const route=search.route(cell);
      if(!route||route.cost>=(best?.cost??Infinity))continue;
      best=route;
      if(best.cost<=minimum+epsilon)return best;
    }
    if(best)break;
  }
  return best;
}

function hexApproach(field,actor,enemy,profile,weapon){
  const tree=routes(field,actor,Infinity,profile);
  let cells=[enemy];
  for(let i=0;i<weapon.rings;i++)cells=cells.flatMap(neighbours);
  const candidates=cells.map(cell=>tree.get(cellKey(cell))).filter(Boolean).sort((a,b)=>a.cost-b.cost);
  const best=candidates.find(p=>legalAim(field,p,enemy,weapon));
  return best&&{...best,costAt:p=>tree.get(cellKey(p)).cost};
}

// First legal bow shot on this particular approach. In free movement check
// the bends and each 20 cm, refining the first change of visibility.
function firstShot(field,actor,enemy,profile,route){
  const aim=p=>legalAim(field,p,enemy,weapons.bow.spec);
  const atStart=aim(actor);
  if(atStart)return {point:actor,cost:0,...atStart};
  const walked=[];
  let from=metricPoint(field,actor);
  for(const p of route?.path||[]){
    if(!isFree(field)){
      const hit=aim(p);
      if(hit)return {point:p,cost:route.costAt(p),...hit};
      continue;
    }
    const to=metricPoint(field,p);
    const count=Math.max(1,Math.min(1024,Math.ceil(length(from,to)/.2)));
    const point=t=>onMap(field,along(from,to,t));
    for(let i=1;i<=count;i++){
      if(!aim(point(i/count)))continue;
      let lo=(i-1)/count,hi=i/count;
      for(let j=0;j<12;j++){
        const mid=(lo+hi)/2;
        if(aim(point(mid)))hi=mid;else lo=mid;
      }
      const found=point(hi);
      return {point:found,cost:walkCost(field,actor,[...walked,found],profile),...aim(found)};
    }
    walked.push(p);from=to;
  }
}

function inspectFigure(field,actor,enemy,model,skills,weapon){
  actor.diameter=model.diameter;
  const profile={combat:{...skills,mounted:model.mounted}};
  actor.diameter=bodySize(actor,profile);
  if(!freeCell(field,actor,actor.id))return {error:'Start zu eng'};
  const contact=legalAim(field,actor,enemy,weapon);
  const route=contact?{cost:0,path:[]}:isFree(field)?freeApproach(field,actor,enemy,profile,weapon):
    hexApproach(field,actor,enemy,profile,weapon);
  const shot=firstShot(field,actor,enemy,profile,route);
  if(!route)return {shot,error:'Kein Zugang gefunden'};
  const points=[actor,...route.path];
  const metres=isFree(field)?points.slice(1).reduce((s,p,i)=>s+length(metricPoint(field,points[i]),metricPoint(field,p)),0):
    route.path.length*unit(field);
  return {points,cost:route.cost,extra:Math.max(0,route.cost-metres),shot,
    tone:contact?'contact':charge(route.cost,0,model.speed).tone};
}

// Find where a wider model first fails on the highlighted path, ignoring
// Gildas himself. A different route can still be valid for this model.
function pinch(field,points,diameter){
  const space=walkSpace({...field,tokens:[]},{id:'probe',diameter});
  let a=metricPoint(field,points[0]);
  if(!space.canStand(a))return a;
  for(const p of points.slice(1)){
    const b=metricPoint(field,p);
    if(!space.clear(a,b)){
      let lo=0,hi=1;
      for(let k=0;k<14;k++){
        const mid=(lo+hi)/2;
        if(space.clear(a,along(a,b,mid)))lo=mid;else hi=mid;
      }
      return along(a,b,lo);
    }
    a=b;
  }
}

export function inspectEncounter(map,state){
  const {world,config,skills,start,sentry}=state;
  if(!sentry)return {error:'Setze zuerst über „Gegner“ einen Übungsgegner.'};
  const {field}=projectField(map);
  if(config.mode!=='hex')freeProjection(field,map);
  const position=p=>imagePosition(field,p.x/world.width,p.y/world.height);
  const draw=p=>isFree(field)?metricPoint(field,p):world.toMetres(imagePoint(field,p));
  const enemy={...position(sentry),id:'gildas',diameter:1};
  if(!freeCell(field,enemy,enemy.id))return {error:'Am Gegnerpunkt ist zu wenig Platz.'};
  const melee=weapons[config.weapon].reach?weapons[config.weapon]:weapons.sword;
  const active={...models[config.model],diameter:config.diameter,speed:config.speed};
  const comparisons=[[config.model,active],...Object.entries(models).filter(([id])=>id!==config.model)];
  const rows=comparisons.map(([id,model],index)=>{
    const actor={...position(start),id:'probe',diameter:model.diameter};
    field.tokens=[actor,enemy];
    const result=inspectFigure(field,actor,enemy,{...model,mounted:id==='mounted'},index?{}:skills,melee.spec);
    return {...model,...result,diameter:actor.diameter};
  });
  const primary=rows[0];
  const starts=map.items.filter(item=>item.type==='party'&&!item.hidden).map((item,i)=>{
    const p=imagePosition(field,item.x,item.y);
    const actor={...p,id:'probe',diameter:primary.diameter};
    field.tokens=[actor,enemy];
    return {n:i+1,point:draw(p),blocked:!freeCell(field,actor,actor.id),
      immediate:!!legalAim(field,actor,enemy,melee.spec)};
  });
  const path=primary.points||rows.find(row=>row.points)?.points;
  let bottleneck;
  if(path&&isFree(field)){
    for(const diameter of [...new Set(rows.map(r=>r.diameter))].sort((a,b)=>a-b)){
      if(diameter<=path[0].diameter)continue;
      const point=pinch(field,path,diameter);
      if(point){bottleneck={point,diameter};break}
    }
  }
  return {rows,starts,bottleneck,weapon:melee.name,separation:distance(position(start),enemy,field),
    path:path?.map(draw)||[],reference:rows.find(row=>row.points)?.name,
    shot:primary.shot&&draw(primary.shot.point),target:draw(enemy),hex:!isFree(field)};
}
