import { elevation, unit, vector, isFree } from './field-hex.js';
import { cellKey, cellsIn, distance, inBounds, objectAt, sameCell, sight, freeCell } from './field-geometry.js';

// The first centre remains order.aim so single-area drafts keep their original format.
const patterns = new Map([
  ['elementarismus-schlammbrand', { min:1, max:1, label:'Quadratmitte', side:6, automatic:true }],
  ['elemente-erdbruch', { min:1, max:1, label:'Quadratmitte', side:6, automatic:true }],
  ['schwarze-magie-verdorren', { min:1, max:1, label:'Würfelmitte', side:9 }],
  ['toene-donnerwoge', { min:1, max:1, label:'Richtung', side:4.5, directional:true, automatic:true }],
  ['elemente-meteorschwarm', { min:4, max:4, label:'Einschläge', automatic:true }],
  ['elemente-feuersturm', { min:1, max:6, label:'Flammenwürfel', side:3, automatic:true }],
  ['beschwoerung-elementarschwarm', { min:3, max:3, label:'Freie Felder', free:true, automatic:true }],
  ['illusion-hypnotisches-muster', { min:1, max:1, label:'Würfelmitte', side:9 }],
  ['illusion-feenfeuer', { min:1, max:1, label:'Würfelmitte', side:6 }],
  ['bezauberung-verlangsamen', { min:1, max:1, label:'Würfelmitte', side:12 }]
]);

// Strip length and width are independent of casting range. Slots key off the actual cast level.
const strips = new Map([
  ['elemente-glutbruecke', {base:[6,1]}],
  ['elemente-sturmwand', {base:[9,1.5]}],
  ['elemente-windwall', {base:[12,1],selective:true}],
  ['elementarismus-schotterpfad', {base:[9,3],3:[15,3],4:[18,6]}],
  ['elementarismus-eisgleit', {base:[6,3],3:[9,3],4:[12,3]}],
  ['elementarismus-stroemungsgriff', {base:[12,6],4:[18,9],selective:true}],
  ['elementarismus-magmabett', {base:[6,3]}],
  ['elementarismus-flammenwall', {base:[12,1]}]
]);

export function spellPattern(id,level) {
  const options = strips.get(id);
  if (!options) return patterns.get(id);
  const [length,width] = options[level] || options.base;
  return {min:2,max:2,strip:true,selective:!!options.selective,length,width,label:'Anfang und Ende',automatic:!options.selective};
}

// A 3 m square rarely translates to whole hex centres. Snap one full side to the nearest
// row or column of this map. A shared corner does not connect two cubes.
function nextCube(map, previous, p, side) {
  const scale = unit(map);
  const delta = vector(previous,p,map);
  const width = isFree(map)?side:Math.max(scale,side);
  const along = Math.max(Math.abs(delta.x),Math.abs(delta.y));
  const across = Math.min(Math.abs(delta.x),Math.abs(delta.y));
  const tolerance=isFree(map)?.15:scale*.51;
  return Math.abs(along-width) <= tolerance && across <= tolerance && elevation(map,previous) === elevation(map,p);
}

export function patternError(map, from, spec, centres, p) {
  const pattern = spec.pattern;
  const same=q=>isFree(map)?distance(q,p,map)<1e-7:sameCell(q,p);
  if (!inBounds(map,p) || centres.some(same)) return 'Wähle ein weiteres, anderes Feld.';
  if (pattern.directional && same(from)) return 'Wähle die Richtung außerhalb des eigenen Feldes.';
  if (distance(from,p,map) > spec.reach) return 'Das Feld ist zu weit entfernt.';
  if (!isFree(map)&&objectAt(map,p)?.kind === 'wall' || sight(map,from,p).blocked) return 'Die Sichtlinie zum Feld ist blockiert.';
  if (pattern.strip && centres.length) {
    if (distance(centres[0],p,map)>pattern.length) return 'Der Streifen darf höchstens '+pattern.length+' m lang sein.';
    if (sight(map,centres[0],p).blocked) return 'Der Streifen ist unterbrochen.';
  }
  if (pattern.free && (!freeCell(map,p)||isFree(map)&&centres.some(c=>distance(c,p,map)<1))) return 'Wähle ein freies sichtbares Feld.';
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

// Local axes allow a cube cast from its front face and a strip between two chosen points
// to share the same projection. Keep the two end caps distinct from the spell's casting range.
function orientedArea(map,from,aim,pattern) {
  const axis = vector(from,aim,map);
  const length = Math.hypot(axis.x,axis.y);
  const depthLimit = pattern.strip ? length : pattern.side;
  const halfWidth = (pattern.strip ? pattern.width : pattern.side)/2;
  const inside=p=>{
    const v = vector(from,p,map);
    const depth = (axis.x*v.x+axis.y*v.y)/length;
    const lateral = Math.abs(axis.x*v.y-axis.y*v.x)/length;
    return (pattern.strip ? depth>=-1e-8 : depth>1e-8) && depth<=depthLimit+1e-8 && lateral<=halfWidth+1e-8 &&
      (pattern.strip || Math.abs(elevation(map,from)-elevation(map,p))<=halfWidth) && !sight(map,from,p).blocked;
  };
  return {inside,area:cellsIn(map,from,Math.hypot(depthLimit,halfWidth,halfWidth)+1e-8,inside)};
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
  if (spec.pattern.strip && centres.length<2) return {centres,area:[aim],cells,error:'Wähle das Ende des Streifens.'};
  if (spec.pattern.directional || spec.pattern.strip) {
    const {area,inside} = spec.pattern.strip ? orientedArea(map,aim,centres[1],spec.pattern) : orientedArea(map,from,aim,spec.pattern);
    for (const p of area) cells.set(cellKey(p),p);
    return {centres,area,cells,inside,rank:t=>distance(from,t,map),error:''};
  }
  for (const c of centres) {
    if (free) cells.set(cellKey(c),c);
    else for (const p of cellsIn(map,c,side || spec.radius,t=>covers(map,spec,c,t) && !sight(map,c,t).blocked))
      cells.set(cellKey(p),p);
  }
  const rank = t => side ? distance(aim,t,map) : Math.min(...centres.map(c=>distance(c,t,map)));
  const inside=t=>centres.some(c=>covers(map,spec,c,t)&&!sight(map,c,t).blocked);
  return { centres, rank, cells, inside, area:[...cells.values()], error:centres.length < min ? label + ' · ' + centres.length + ' von ' + min + ' gewählt.' : '' };
}
