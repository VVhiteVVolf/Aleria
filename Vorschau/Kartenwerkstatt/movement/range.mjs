import {epsilon,length,along,exitPoint,projection} from './clearance.mjs';
import {weapons} from './options.mjs';
import {inTemplate,measureAim,areaAimError} from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';
import {metricPoint,onMap} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {sight,sightObstacle} from '../../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {personalSight} from '../../../AleriaAlmanach/modules/battlefield/field-fog.js';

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
    if(p&&!sight(world.field,onMap(world.field,enemy),onMap(world.field,p)).blocked)return p;
  }
}

// The probe has no party and sees with ordinary eyes, even under work lights.
export function trialAim(field,from,to,spec){
  const check=measureAim(field,spec,from,to);
  const {ray,beyond}=check;
  const eyes=(spec.requiresSight||field.fog==='party'||field.fog==='personal')&&
    personalSight({...field,tokens:[{...from,id:'probe'}]},'probe',{characterId:'probe'});
  const error=spec.shape!=='single'?areaAimError(field,from,spec,to,eyes):
    ray.blocked?'Sichtlinie blockiert · '+sightObstacle(ray.obstacle,field):
      beyond?'Außer Reichweite':eyes&&!eyes.sees(to)?'Ziel außer Sicht':'';
  return {...check,error};
}

export function aimAt(world,from,to,config,enemy){
  const {field}=world;
  const {spec,cone,radius}=weapons[config.weapon];
  const a={...onMap(field,from),diameter:config.diameter},b=onMap(field,to);
  const {ray,reach,required,cover,long,error}=trialAim(field,a,b,spec);
  const heading=Math.atan2(to.y-from.y,to.x-from.x);
  const end=cone?along(from,to,reach/(length(from,to)||1)):to;
  const affected=p=>inTemplate(spec,a,b,p,field)&&!sight(field,radius?b:a,p).blocked;
  const hit=enemy&&!error&&(cone||radius?affected(onMap(field,enemy)):length(enemy,to)<=enemyRadius);
  const stop=ray.blocked?along(from,to,projection(metricPoint(field,ray.obstacle),from,to)):to;
  return {from,to,end,reach,radius,ray:{...ray,cover,end:stop},
    heading,distance:cone?reach:required,hit,cone,error,long,self:!!radius&&!error&&affected(a)};
}
