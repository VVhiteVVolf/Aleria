import {dimensions,scaleFromDistance} from '../../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {metricWorld} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';
import {costAreas} from '../../../AleriaAlmanach/modules/battlefield/field-walk.js';
import {projectField} from '../field.mjs';
import {freeProjection} from './export.mjs';
export {cellOutline as hexOutline} from '../../../AleriaAlmanach/modules/battlefield/field-metric.js';

export function imageCalibration(map,a,b,metres){
  const pixels=Math.hypot((b.x-a.x)*map.width,(b.y-a.y)*map.height);
  return scaleFromDistance(pixels*dimensions(map).width/map.width,metres);
}

// Use the very same obstacles and painted masks the exported game will use.
// The source image alone does not determine the cost of crossing a region.
export function buildWorld(map){
  const {field,warnings}=projectField(map);
  freeProjection(field,map);
  const world=metricWorld(field),{width,height}=world;
  const toMetres=p=>({x:p.x*width,y:p.y*height}),toImage=p=>({x:p.x/width,y:p.y/height});
  const entry=field.entries.find(i=>i.side==='party');
  return {...world,field,warnings,toMetres,toImage,areas:costAreas(field),
    entry:toMetres(entry?{x:entry.u,y:entry.v}:{x:.5,y:.5})};
}
