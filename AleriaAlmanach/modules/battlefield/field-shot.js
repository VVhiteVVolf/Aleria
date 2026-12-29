import { actionGeometry, measureAim } from './field-actions.js';
import { positionLabel, inBounds, metres, point, sameCell, sightObstacle, tokenAt, tokenFor } from './field-geometry.js';
import { visibleToken } from './field-concealment.js';
import { personalSight } from './field-fog.js';

// Only direct ranged attacks use a single ray. Ground targets, chained spells
// and templates keep their own targeting and confirmation rules.
export function directShot(spec) {
  return !!spec?.ranged && spec.shape==='single' && !spec.remote && !spec.jump &&
    !spec.pattern && !spec.delivery?.point && !spec.self;
}

function shotTo(map,spec,from,to,name,vision) {
  const { ray, cover, long, beyond, required, reach }=measureAim(map,spec,from,to);
  const obstacle=ray.obstacle, coverAt=cover ? ray.coverAt : null;
  const unseen=vision && !vision.visual(to);
  const mode=obstacle || unseen ? 'blocked' : beyond ? 'range' : cover ? 'cover' : long ? 'long' : 'clear';
  const hints=[];
  if (obstacle) hints.push('Blockiert · '+sightObstacle(obstacle,map));
  else if (unseen) hints.push('Blockiert · Für diesen Zauber brauchst du eigene Sicht.');
  if (beyond) hints.push('Zu weit · maximal '+metres(reach));
  if (cover) hints.push('Deckung +'+cover+' RK auf '+positionLabel(map,coverAt));
  if (long && !obstacle) hints.push('Lange Reichweite · Nachteil');
  const label=hints.join(' · ') || 'Freie Schussbahn';
  const detail=[name || positionLabel(map,to),metres(required),label].join(' · ');
  return { from,to,mode,obstacle,coverAt,required,reach,label,detail };
}

// One lookup per map projection. The projected actor has already moved.
// A free cursor on a concealed token gets exactly the same data as on empty terrain.
export function shotPreview(map,actor,spec) {
  if (!map?.enabled || !actor) return null;
  spec ??= actionGeometry(actor.selectedAction);
  if (!directShot(spec)) return null;
  const from=tokenFor(map,actor?.characterId);
  if (!from) return null;
  const byId=new Map();
  const vision=spec.requiresSight && personalSight(map,from.id,actor);
  function target(id) {
    const t=tokenFor(map,id);
    if (!t || t===from || !visibleToken(t,from.id,false,map,actor)) return null;
    if (!byId.has(id)) byId.set(id,shotTo(map,spec,from,t,t.name,vision));
    return byId.get(id);
  }
  function cell(p) {
    if (!inBounds(map,p) || (p.u==null&&sameCell(p,from))) return null;
    return target(tokenAt(map,p)?.id) || shotTo(map,spec,from,point(p),'',vision);
  }
  return { target,cell };
}
