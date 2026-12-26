import {epsilon,length,along,traceShot,exitPoint} from './clearance.mjs';
import {surfaceAt} from './terrain.mjs';
import {weapons} from './options.mjs';

export const enemyRadius=.5;
export function contactRange(config,enemy=false){
  const weapon=weapons[enemy?config.threat:config.weapon];
  // Catalogue ranges are centre distances for two one-metre figures.
  return weapon.reach==null?0:weapon.reach+(config.diameter-1)/2;
}

export function approach(actor,destination,enemy,config){
  const reach=contactRange(config);
  if(!config.snap||!reach||!enemy)return destination;
  const d=length(enemy,destination),contact=config.diameter/2+enemyRadius;
  if(d>reach+.18||d>=contact&&d<=reach)return destination;
  const direct=d<enemyRadius;
  if(direct&&length(actor,enemy)<=reach)return actor;
  const toward=direct?actor:destination;
  const r=direct||d>reach?reach-.08:contact+.01;
  return along(enemy,toward,r/(length(enemy,toward)||1));
}

export function reaction(world,points,enemy,config){
  if(!enemy)return;
  const r=contactRange(config,true);
  for(let i=1;i<points.length;i++){
    const p=exitPoint(points[i-1],points[i],enemy,r);
    if(p&&!traceShot(world.obstacles,enemy,p).blocked)return p;
  }
}

export function aimAt(world,from,to,config,enemy){
  const weapon=weapons[config.weapon];
  const distance=length(from,to),radius=weapon.radius||0;
  const reach=contactRange(config)||weapon.far||weapon.range;
  const end=weapon.cone?along(from,to,reach/(distance||1)):to;
  const ray=traceShot(world.obstacles,from,end);
  const height=p=>surfaceAt(world.areas,p).z;
  const measured=weapon.cone?reach:Math.hypot(distance,height(from)-height(to));
  const tooFar=measured>reach+epsilon;
  const error=weapon.cone?(distance<epsilon?'Richtung wählen':''):
    ray.blocked?'Sichtlinie blockiert':tooFar?'Außer Reichweite':'';
  const heading=Math.atan2(to.y-from.y,to.x-from.x);
  const inCone=p=>{
    const delta=Math.atan2(p.y-from.y,p.x-from.x)-heading;
    return length(from,p)<=reach+epsilon&&Math.cos(delta)>=Math.cos(Math.atan(.5))&&
      !traceShot(world.obstacles,from,p).blocked;
  };
  const inBlast=p=>length(to,p)<=radius+epsilon&&!traceShot(world.obstacles,to,p).blocked;
  const hit=enemy&&!error&&(weapon.cone?inCone(enemy):radius?inBlast(enemy):length(enemy,to)<=enemyRadius);
  return {from,to,end,reach,radius,ray,heading,distance:measured,hit,cone:weapon.cone,error,
    long:!!weapon.far&&measured>weapon.range&&!tooFar,self:radius>0&&!error&&inBlast(from)};
}
