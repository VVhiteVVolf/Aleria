import {isFree,imagePosition,precise} from './field-hex.js';
import { cellKey, freeCell, relocate, sameCell } from './field-geometry.js';
import { createField } from './field-state.js';
import { setSource } from './field-light.js';

// Coordinates are the silhouettes of the two pillars and the cave rim in the 3:2 ground painting.
const background = 'assets/kampfkarte/kalksteinhoehle-v1.webp';
const rockRows = [
  '0-4 7-8 12-13 16-23', '0-2 20-23', '0-1 22-23', '0 22-23', '0 23',
  '0 6-7 23','0 6-8 23','6-7','','','0 15-16 23','0 15-16 23','0 23','0 22-23',
  '0 22-23','0-1 21-23','0-3 6 11-12 17-23','0-23'
];
const rocks = rockRows.flatMap((row,y)=>row ? row.split(' ').flatMap(span=>{
  const [a,b=a]=span.split('-').map(Number);
  return Array.from({length:b-a+1},(_,i)=>({x:a+i,y,kind:'wall'}));
}) : []);
const outlines = new Set(rocks.map(cellKey));
export const caveRock = (map,obj) => map.background===background && obj?.kind==='wall' && outlines.has(cellKey(obj));

export function limestoneCave(revision='') {
  const map = { ...createField(), name:'Kalksteinhöhle', background, revision, cols:24, rows:18,
    ambient:'dark', objects:rocks.map(o=>({...o})) };
  // Daylight coming through both mouths is authored terrain, independent of movable torches.
  for (let y=6;y<=11;y++) for (const entrance of [0,23]) for (let dx=0;dx<4;dx++) {
    const p={x:entrance ? entrance-dx : dx,y};
    const depth=dx + Math.max(0,Math.abs(y-8.5)-.5);
    if (!outlines.has(cellKey(p)) && depth<=3) map.lightZones.push({...p,level:depth<=1 ? 'bright':'dim'});
  }
  setSource(map,'torch',{x:5,y:10});
  setSource(map,'torch',{x:17,y:5});
  return map;
}

// Called only in the editor draft. Keep actor, item and revision identities on a template change.
export function caveLayout(previous) {
  const map=limestoneCave(previous.revision);
  if(isFree(previous))map.movement='free';
  const position=p=>precise(p)?imagePosition(map,p.u,p.v):p;
  const cells=Array.from({length:map.cols*map.rows},(_,i)=>({x:i%map.cols,y:Math.floor(i/map.cols)}));
  for (const token of previous.tokens) {
    const pos = freeCell(map,position(token)) ? position(token) : cells.filter(p=>freeCell(map,p))
      .sort((a,b)=>Math.hypot(a.x-token.x,a.y-token.y)-Math.hypot(b.x-token.x,b.y-token.y))[0];
    if (!pos) throw Error('Die Aufstellung passt nicht in diese Höhle.');
    map.tokens.push(relocate({...token},pos));
  }
  map.loot=previous.loot.map(original=>{
    const item=relocate({...original},position(original));
    if (!cells.some(p=>sameCell(p,item)) || outlines.has(cellKey(item))) throw Error('Versetze zuerst die Beute auf ein freies Feld der Höhle.');
    return {...item};
  });
  return map;
}
