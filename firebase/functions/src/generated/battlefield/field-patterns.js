import { elevation, unit, vector } from './field-hex.js';
import { cellKey, cellsIn, distance, inBounds, objectAt, sameCell, sight, tokenAt } from './field-geometry.js';

// The first centre remains order.aim so single-area drafts keep their original format.
const patterns = new Map([
  ['elemente-meteorschwarm', { min:4, max:4, label:'Einschläge', automatic:true }],
  ['elemente-feuersturm', { min:1, max:6, label:'Flammenwürfel', side:3, automatic:true }],
  ['beschwoerung-elementarschwarm', { min:3, max:3, label:'Freie Felder', free:true, automatic:true }],
  ['illusion-hypnotisches-muster', { min:1, max:1, label:'Würfelmitte', side:9 }],
  ['illusion-feenfeuer', { min:1, max:1, label:'Würfelmitte', side:6 }],
  ['bezauberung-verlangsamen', { min:1, max:1, label:'Würfelmitte', side:12 }]
]);

export const spellPattern = id => patterns.get(id);

// A 3 m square rarely translates to whole hex centres. Snap one full side to the nearest
// row or column of this map. A shared corner does not connect two cubes.
function nextCube(map, previous, p, side) {
  const scale = unit(map);
  const delta = vector(previous,p,map);
  const width = Math.max(scale,side);
  const along = Math.max(Math.abs(delta.x),Math.abs(delta.y));
  const across = Math.min(Math.abs(delta.x),Math.abs(delta.y));
  return Math.abs(along-width) <= scale*.51 && across <= scale*.51 && elevation(map,previous) === elevation(map,p);
}

export function patternError(map, from, spec, centres, p) {
  const pattern = spec.pattern;
  if (!inBounds(map,p) || centres.some(c=>sameCell(c,p))) return 'Wähle ein weiteres, anderes Feld.';
  if (distance(from,p,map) > spec.reach) return 'Das Feld ist zu weit entfernt.';
  if (objectAt(map,p)?.kind === 'wall' || sight(map,from,p).blocked) return 'Die Sichtlinie zum Feld ist blockiert.';
  if (pattern.free && (objectAt(map,p) || tokenAt(map,p))) return 'Wähle ein freies sichtbares Feld.';
  if (pattern.side && centres.length && !centres.some(c=>nextCube(map,c,p,pattern.side)))
    return 'Schließe den nächsten Würfel an eine freie Seite an.';
  return '';
}

function covers(map, spec, c, p) {
  const { side, free } = spec.pattern;
  if (free) return sameCell(c,p);
  if (!side) return distance(c,p,map) <= spec.radius;
  const {x,y} = vector(c,p,map);
  return Math.max(Math.abs(x),Math.abs(y),Math.abs(elevation(map,c)-elevation(map,p))) <= side/2;
}

export function patternSelection(map, from, spec, aim, additional=[]) {
  const { max, min, label, side, free } = spec.pattern;
  const centres = [], cells = new Map();
  if (!Array.isArray(additional) || additional.length >= max) return { error:'Zu viele Zielfelder.' };
  for (const p of [aim,...additional]) {
    const error = patternError(map,from,spec,centres,p);
    if (error) return {error};
    centres.push(p);
  }
  for (const c of centres) {
    if (free) cells.set(cellKey(c),c);
    else for (const p of cellsIn(map,c,side || spec.radius,t=>covers(map,spec,c,t) && !sight(map,c,t).blocked))
      cells.set(cellKey(p),p);
  }
  const rank = t => side ? distance(aim,t,map) : Math.min(...centres.map(c=>distance(c,t,map)));
  return { centres, rank, cells, area:[...cells.values()], error:centres.length < min ? label + ' · ' + centres.length + ' von ' + min + ' gewählt.' : '' };
}
