import {cellKey,freeCell,objectAt,routes,sameCell,sight} from '../../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {fieldPoint,imagePoint,neighbours} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {projectField} from '../field.mjs';
import {areaCells,measureAim} from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';
import {contact} from '../../../AleriaAlmanach/modules/battlefield/field-reach.js';
import {weapons} from './options.mjs';
import {hexOutline} from './world.mjs';
import {epsilon} from './clearance.mjs';

// Compare against the actual game search, including gridOffset and step costs.
// In this mode a token occupies one cell, as in the current shared encounter.
export function hexCourse(map,world,enemy,profile){
  const {field}=projectField(map);
  const cell=p=>fieldPoint(map,world.toImage(p)),center=p=>world.toMetres(imagePoint(map,p));
  const sentry=enemy&&cell(enemy);
  if(sentry)field.tokens.push({id:'sentry',...sentry});
  const outline=p=>hexOutline(map,p,world.width,world.height);
  function aim(from,target,config){
    const a=cell(from),b=cell(target),weapon=weapons[config.weapon];
    const {spec,cone,radius}=weapon;
    const {ray,reach,required,cover,long,beyond}=measureAim(field,spec,a,b);
    const error=cone?(sameCell(a,b)?'Richtung wählen':''):
      ray.blocked?'Sichtlinie blockiert':beyond?'Außer Reichweite':'';
    const cells=error?[]:cone||radius?areaCells(field,spec,a,b):[b];
    const hits=p=>cells.some(tile=>sameCell(tile,p));
    return {from,to:center(b),cone,radius,reach,distance:cone?reach:required,error,long,
      hit:sentry&&hits(sentry),self:!!radius&&hits(a),tiles:cone||radius?cells.map(outline):null,
      ray:{blocked:ray.blocked,cover,end:center(ray.obstacle||b)}};
  }
  function threatened(a,b,key){
    return contact(field,a,b,weapons[key].spec.rings)&&!sight(field,a,b).blocked;
  }
  function reaction(points,config){
    if(!sentry)return;
    const threatenedAt=p=>threatened(sentry,cell(p),config.threat);
    for(let i=1;i<points.length;i++){
      if(threatenedAt(points[i-1])&&!threatenedAt(points[i]))return points[i-1];
    }
  }
  function rings(p,key){
    const start=cell(p),n=weapons[key].spec.rings;
    if(!n)return;
    const tiles=new Map([[cellKey(start),start]]);
    for(let i=0;i<n;i++)for(const tile of [...tiles.values()]){
      for(const q of neighbours(tile))if(q.x>=0&&q.y>=0&&q.x<map.cols&&q.y<map.rows)tiles.set(cellKey(q),q);
    }
    tiles.delete(cellKey(start));
    return [...tiles.values()].filter(q=>threatened(start,q,key)).map(outline);
  }
  let last,tree;
  function leg(a,b){
    const start=cell(a),key=cellKey(start);
    if(last!==key){
      tree=routes(field,{id:'probe',...start},Infinity,profile);last=key;
    }
    const finish=tree.get(cellKey(cell(b)));
    if(!finish)return {error:'Kein begehbarer Hexweg zum Ziel.'};
    const points=[center(start)],parts=[];
    let cost=0;
    for(const step of finish.path){
      const end=center(step),next=tree.get(cellKey(step)).cost;
      parts.push({a:points.at(-1),b:end,distance:map.metresPerHex,cost:next-cost,extra:next-cost>map.metresPerHex+epsilon});
      points.push(end);cost=next;
    }
    return {points,parts,cost,distance:parts.length*map.metresPerHex};
  }
  return {snap:p=>center(cell(p)),canStand:p=>freeCell(field,cell(p),'probe'),
    canGuard:(p,from)=>!objectAt(field,cell(p))&&!sameCell(cell(p),cell(from)),
    aim,reaction,rings,leg};
}
