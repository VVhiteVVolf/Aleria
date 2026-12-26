import {hexCourse} from './hex-course.mjs';
import {length,epsilon,obstacle} from './clearance.mjs';
import {navigatorFor} from './navigation.mjs';
import {measurePath} from './terrain.mjs';
import {enemyRadius,approach,reaction,aimAt} from './range.mjs';

function freeCourse(world,config,enemy,profile){
  const shapes=enemy?[...world.obstacles,obstacle(enemy,enemy,enemyRadius,'body')]:world.obstacles;
  const nav=navigatorFor(world,config.diameter/2,shapes);
  return {snap:p=>p,canStand:nav.canStand,leg(a,b){
    const steps=nav.route(a,b);
    if(!steps)return {error:nav.canStand(b)?'Kein durchgängiger Weg für diese Standfläche.':'Am Ziel ist zu wenig Platz.'};
    const points=[a,...steps];
    return {...measurePath(world,points,profile),points};
  }};
}

export function courseFor(map,world,config,enemy,skills={}){
  const profile={combat:{...skills,mounted:config.model==='mounted'}};
  const hex=config.mode==='hex';
  const base=hex?hexCourse(map,world,enemy,profile):freeCourse(world,config,enemy,profile);
  const cache=[];
  function plan(start,waypoints){
    const points=[base.snap(start)],parts=[],pins=[];
    let distance=0,cost=0;
    const failure=(p,error)=>({points,parts,pins,cost,distance,error,failed:p});
    if(!base.canStand(start))return failure(start,'Start belegt. Wähle mit „Start“ einen freien Punkt.');
    for(const [index,p] of waypoints.entries()){
      const a=points.at(-1);
      const b=hex?base.snap(p):approach(a,p,enemy,config);
      if(length(a,b)<epsilon)continue;
      let leg=cache[index];
      if(!leg||length(leg.a,a)>epsilon||length(leg.b,b)>epsilon){
        leg=cache[index]={a,b,...base.leg(a,b)};
      }
      if(leg.error)return failure(b,leg.error);
      points.push(...leg.points.slice(1));parts.push(...leg.parts);
      distance+=leg.distance;cost+=leg.cost;pins.push(b);
    }
    const end=points.at(-1);
    return {points,parts,pins,distance,cost,
      contactTiles:base.rings?.(end,config.weapon),
      threatTiles:enemy&&base.rings?.(enemy,config.threat),
      reaction:hex?base.reaction(points,config):reaction(world,points,enemy,config)};
  }
  function aim(from,target){
    return hex?base.aim(from,target,config):aimAt(world,from,target,config,enemy);
  }
  return {...base,plan,aim};
}

export function freeStart(course,p,world){
  if(course.canStand(p))return course.snap(p);
  for(let i=1;i<=30;i++)for(let j=0;j<20;j++){
    const angle=Math.PI*j/10,r=i*Math.min(.2,world.width/60);
    const q={x:p.x+r*Math.cos(angle),y:p.y+r*Math.sin(angle)};
    if(q.x>=0&&q.y>=0&&q.x<=world.width&&q.y<=world.height&&course.canStand(q))return course.snap(q);
  }
  return p;
}

export function charge(cost,spent,limit,explore=false){
  if(explore)return {tone:'walk',remaining:Infinity,ok:true};
  const total=cost+spent,sprint=total>limit+epsilon,ok=total<=2*limit+epsilon;
  return {tone:!ok?'far':sprint?'sprint':'walk',sprint,ok,remaining:limit*(sprint?2:1)-total};
}
