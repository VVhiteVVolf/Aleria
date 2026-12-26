// Point-up hexagons in odd-row offset coordinates. One unit is the centre spacing,
// not a circumradius. Renderer, pointer, particle layer and server share this projection.
export const rowPitch = Math.sqrt(3) / 2;
export const hexHeight = 1 / rowPitch;
export const unit = map => map?.metresPerHex ?? 1;
// Artwork registration is in centre spacings, independent of resolution and
// zoom. Logical vectors and distances deliberately use unshifted centres.
export const offsetLimits = Object.freeze({x:.5, y:hexHeight/2});
// Free points retain a cell index solely for the existing terrain/trigger masks.
export const isFree = map=>map?.movement==='free';
export const precise = p=>p?.u!==undefined||p?.v!==undefined;
export const centre = (p,map) => isFree(map)&&precise(p)
  ? {x:p.u*dimensions(map).width,y:p.v*dimensions(map).height} : ({
  x:p.x + .5 + (p.y & 1) * .5 + (map?.gridOffset?.x ?? 0),
  y:p.y * rowPitch + (hexHeight / 2 + (map?.gridOffset?.y ?? 0))
});
export const dimensions = map => ({ width: map.cols + .5, height: (map.rows - 1) * rowPitch + hexHeight });
// The map editors and encounter validator must agree on the raster.
export const gridLimits=Object.freeze({minCols:6,maxCols:96,minRows:5,maxRows:72});
export function validGrid({cols,rows,gridOffset}){
  const {minCols,maxCols,minRows,maxRows}=gridLimits;
  if(gridOffset!==undefined && (!gridOffset || typeof gridOffset!=='object' || Array.isArray(gridOffset)
    || !Number.isFinite(gridOffset.x) || Math.abs(gridOffset.x)>offsetLimits.x
    || !Number.isFinite(gridOffset.y) || Math.abs(gridOffset.y)>offsetLimits.y))return false;
  return Number.isInteger(cols)&&cols>=minCols&&cols<=maxCols&&Number.isInteger(rows)&&rows>=minRows&&rows<=maxRows;
}

export function eachHex(map,fn){
  const size=dimensions(map);
  for(let y=0;y<map.rows;y++) for(let x=0;x<map.cols;x++){
    const pt=centre({x,y},map);
    fn({x,y},pt.x/size.width,pt.y/size.height,.5/size.width,hexHeight*.5/size.height);
  }
}

export const neighbours = p => {
  const x = p.x + (p.y & 1), y = p.y;
  return [{x:p.x-1,y},{x:p.x+1,y},{x:x-1,y:y-1},{x,y:y-1},{x:x-1,y:y+1},{x,y:y+1}];
};
export function vector(from, to, map) {
  if(isFree(map)){
    const a=metricPoint(map,from),b=metricPoint(map,to);
    return {x:b.x-a.x,y:b.y-a.y};
  }
  const a=centre(from), b=centre(to), scale=unit(map);
  return { x:(b.x-a.x)*scale, y:(b.y-a.y)*scale };
}
// Movement and ranged effects use metres. Melee uses the shortest number of hex edges.
export function hexSteps(a,b) {
  const x = axial(a), y = axial(b);
  const q = y.q-x.q, r = y.r-x.r;
  return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
}

export function elevation(map,p) {
  return map?.heights?.find(o => o.x === p.x && o.y === p.y)?.z || 0;
}

export function distance(a,b,map) {
  const v=vector(a,b,map);
  return Math.round(Math.hypot(v.x,v.y,elevation(map,b)-elevation(map,a))*1e9)/1e9;
}
export function calibrate(a,b,metres) {
  return scaleFromDistance(distance(a,b),metres);
}

export function scaleFromDistance(steps,metres) {
  const scale = Number(metres) / steps;
  if (!Number.isFinite(scale) || scale < .05 || scale > 1000) throw new Error('Zwei verschiedene Punkte und einen Maßstab von 0,05 bis 1000 m pro Hexfeld wählen.');
  return Number(scale.toFixed(7));
}

function axial(p) { return { q:p.x-Math.floor(p.y/2), r:p.y }; }
function rounded(q,r) {
  const s=-q-r;
  let a=Math.round(q), b=Math.round(r);
  const c=Math.round(s);
  const u=Math.abs(a-q), v=Math.abs(b-r), w=Math.abs(c-s);
  if (u>v && u>w) a=-b-c;
  else if (v>w) b=-a-c;
  return { x:a+Math.floor(b/2), y:b };
}

// Nudge both ways for rays exactly on a shared edge. Sight is blocked only if both routes are blocked.
export function rayCells(from,to,bias=1e-6) {
  const a=axial(from), b=axial(to), dq=b.q-a.q, dr=b.r-a.r;
  const count=Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dr+dq));
  return Array.from({length:count},(_,i)=>rounded(a.q+dq*(i+1)/count+bias,a.r+dr*(i+1)/count+bias));
}

// Normalised image position to the closest hex centre in both editors.
export function fieldPoint(map,pos){
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const size=dimensions(map);
  const x=pos.x*size.width-(map.gridOffset?.x??0), y=pos.y*size.height-(map.gridOffset?.y??0);
  const row=clamp(Math.round((y-hexHeight/2)/rowPitch),0,map.rows-1);
  let min=Infinity,cell;
  for(let j=Math.max(row-1,0);j<=Math.min(row+1,map.rows-1);j++){
    const i=clamp(Math.round(x-.5-(j%2)*.5),0,map.cols-1);
    const p={x:i,y:j},c=centre(p),d=(x-c.x)**2+(y-c.y)**2;
    if(d<min){cell=p;min=d}
  }
  return cell;
}

export function imagePoint(map,cell){
  const p=centre(cell,map),size=dimensions(map);
  return {x:p.x/size.width,y:p.y/size.height};
}

export function metricSize(map){
  const grid=dimensions(map),width=grid.width*unit(map);
  return {width,height:map.geometry?width*map.geometry.aspect:grid.height*unit(map)};
}
export function metricPoint(map,p){
  const {width,height}=metricSize(map);
  if(precise(p))return {x:p.u*width,y:p.v*height};
  const image=imagePoint(map,p);
  return {x:image.x*width,y:image.y*height};
}
export function imagePosition(map,u,v){
  const cell=fieldPoint(map,{x:u,y:v});
  return isFree(map)?{...cell,u,v}:cell;
}
export function onMap(map,p){
  const {width,height}=metricSize(map);
  return imagePosition(map,p.x/width,p.y/height);
}
export function validPosition(map,p){
  if(!precise(p))return true;
  if(!isFree(map)||!Number.isFinite(p.u)||!Number.isFinite(p.v)||p.u<0||p.u>1||p.v<0||p.v>1)return false;
  const cell=fieldPoint(map,{x:p.u,y:p.v});
  return p.x===cell.x&&p.y===cell.y;
}
export const snapToHex=(map,pos)=>imagePoint(map,fieldPoint(map,pos));
