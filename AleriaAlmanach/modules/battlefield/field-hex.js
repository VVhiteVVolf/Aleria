// Point-up hexagons in odd-row offset coordinates. One unit is the centre spacing,
// not a circumradius. Renderer, pointer, particle layer and server share this projection.
export const rowPitch = Math.sqrt(3) / 2;
export const hexHeight = 1 / rowPitch;
export const unit = map => map?.metresPerHex ?? 1;
export const centre = p => ({ x: p.x + .5 + (p.y & 1) * .5, y: p.y * rowPitch + hexHeight / 2 });
export const dimensions = map => ({ width: map.cols + .5, height: (map.rows - 1) * rowPitch + hexHeight });
export const neighbours = p => {
  const x = p.x + (p.y & 1), y = p.y;
  return [{x:p.x-1,y},{x:p.x+1,y},{x:x-1,y:y-1},{x,y:y-1},{x:x-1,y:y+1},{x,y:y+1}];
};
export function vector(from, to, map) {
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
  const scale = Number(metres) / distance(a,b);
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
