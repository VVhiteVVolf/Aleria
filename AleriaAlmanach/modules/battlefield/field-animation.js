import {paintWeather,visibleFluid} from './field-atmosphere.js';
import { centre, dimensions, neighbours, vector } from './field-hex.js';
import { cellKey } from './field-geometry.js';
import { makeFluidLayer } from './field-fluid.js';
import { paintParticles } from './field-particles.js';

export function animateField(board,map) {
  const bed=board.querySelector('.bf-fluid'), top=board.querySelector('.bf-particles');
  const weather=board.querySelector('.bf-weather');
  if ((!bed || !top)&&!weather) return () => {};
  const {width,height}=dimensions(map), scale=Math.min(116,Math.floor(2048/Math.max(width,height)));
  const surfaces=map.ground.filter(visibleFluid);
  const byCell=new Map(surfaces.map(tile=>[cellKey(tile),tile.kind]));
  const tiles=surfaces.map(p=>{
    const edges=[],outside=[];
    for (const q of neighbours(p)) {
      const v=vector(p,q);
      (byCell.get(cellKey(q))===p.kind ? edges : outside).push([v.x,v.y]);
    }
    return { ...centre(p,map), seed:p.x*119+p.y*17, kind:p.kind, edges, outside };
  });
  const fluid=bed&&top?makeFluidLayer(bed,tiles,width,height):null;
  if(top){top.width=Math.ceil(width*scale); top.height=Math.ceil(height*scale)}
  const ctx=top?.getContext('2d'), motion=matchMedia('(prefers-reduced-motion: reduce)');
  let last=0, frame;
  function paint(now) {
    if (!last || !motion.matches && now-last>=1000/26) {
      const seconds=now/1000;
      if(weather)paintWeather(weather,map,seconds);
      if(fluid){fluid(seconds);paintParticles(ctx,tiles,seconds,scale)}
      last=now;
    }
    if (!motion.matches && board.isConnected) frame=requestAnimationFrame(paint);
  }
  function refresh() { cancelAnimationFrame(frame); last=0; paint(performance.now()); }
  frame=requestAnimationFrame(paint);
  motion.addEventListener('change',refresh);
  return () => { cancelAnimationFrame(frame); motion.removeEventListener('change',refresh); };
}
