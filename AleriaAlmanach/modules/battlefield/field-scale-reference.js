import {gridLimits,hexHeight,rowPitch} from './field-hex.js';
export {snapToHex as snapReference} from './field-hex.js';

// Visual diameters in hexes, not creature statistics or combat footprints.
// The comparison pieces themselves never enter the saved map.
export const references=[
  {id:'barbas',name:'Barbas',label:'Klein',hex:.6,art:'Stammbäume/assets/images/barbas/barbas-sprites.webp'},
  {id:'gawain',name:'Gawain',label:'Mensch',hex:1,art:'Stammbäume/assets/images/portraits/haus-draig/gawain-draig.jpg'},
  {id:'bear',name:'Bär',label:'Mittelgroß',hex:1.5,art:'Bestiarium/assets/predators/groups/baeren/broan.webp'},
  {id:'troll',name:'Troll',label:'Groß',hex:2,art:'Bestiarium/assets/creature-group-profiles/trolle-hoehlentroll.webp'},
  {id:'giant',name:'Riese',label:'Riesig',hex:3,art:'Bestiarium/assets/creature-group-profiles/riesen-joetun.webp'}
];
export const limit=(v,min,max)=>Math.max(min,Math.min(v,max));
export const decimal=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
export const hexWidth=(width,cols)=>width/(cols+.5);

// A point-up board has a half-column offset and two half-hex end caps.
// Derive rows from the original aspect on every update to avoid rounding drift.
export function gridRange(aspect){
  const {minCols,maxCols,minRows,maxRows}=gridLimits;
  const colsFor=rows=>((rows-1)*rowPitch+hexHeight)*aspect-.5;
  return {min:limit(Math.round(colsFor(minRows)),minCols,maxCols),
    max:limit(Math.round(colsFor(maxRows)),minCols,maxCols)};
}
export function resizeGrid(aspect,desiredCols){
  const {min,max}=gridRange(aspect);
  const cols=limit(Math.round(desiredCols),min,max);
  const rows=limit(Math.round(((cols+.5)/aspect-hexHeight)/rowPitch+1),gridLimits.minRows,gridLimits.maxRows);
  return {cols,rows};
}
export function sizeFromGrip(aspect,width,diameter,reference){
  return resizeGrid(aspect,width*reference.hex/Math.max(1,diameter)-.5);
}
