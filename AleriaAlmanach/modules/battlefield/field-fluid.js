// A tileable lattice, shared across the whole field. The opacity mask follows the union
// of painted hexes, so moving turbulence crosses internal seams without drawing sprites.
const noise = new Float32Array(256*256);
for (let i=0;i<noise.length;i++) {
  const v=Math.sin(i*12.9898 + 78.233)*43758.5453;
  noise[i]=v-Math.floor(v);
}
function sample(x,y) {
  const a=Math.floor(x), b=Math.floor(y), u=a&255, v=(a+1)&255, j=(b&255)*256, k=((b+1)&255)*256;
  let p=x-a, q=y-b;
  p=p*p*(3-2*p); q=q*q*(3-2*q);
  return ((1-p)*noise[u+j]+p*noise[v+j])*(1-q) + ((1-p)*noise[u+k]+p*noise[v+k])*q;
}
function flow(x,y,t) {
  return .54*sample(x+t,y-t)+.27*sample(y*2.15,x*2.15+t*2)+
    .135*sample(x*4.38-t*2,y*4.38+t)+.055*sample(y*10,x*10+t);
}
const clamp = x => Math.max(0,Math.min(1,x));
const ridge = (n,k) => 1/(1+k*n*n);

function crystal(x,y) {
  const gx=Math.floor(x), gy=Math.floor(y);
  let nearest=5, second=5;
  for(let ix=gx-1;ix<=gx+1;ix++) for(let iy=gy-1;iy<=gy+1;iy++) {
    const n=(ix+iy*256)&65535;
    const dx=x-ix-noise[n], dy=y-iy-noise[(n+1869)&65535];
    const d=dx*dx+dy*dy;
    if (d<nearest) { second=nearest; nearest=d; }
    else if (d<second) second=d;
  }
  return ridge(second-nearest,610);
}

function shade(buffer,i,kind,x,y,inside,t,ice) {
  t*=kind==='blood' || kind==='mud' || kind==='ice' ? .17 : kind==='fire' ? .83 : .46;
  const warp=flow(x*2.8,y*2.8,t*.38);
  const a=flow(x*5.2+warp*2,y*5.2+warp,t*.72);
  const b=flow(x*9+a*1.6,y*9+warp*3,t*-.48);
  const shore=inside+.34*(warp-.5)+.11*(b-.5);
  let alpha=clamp(.08+shore*3.4), r,g,blue;
  if (kind==='fire') {
    const plume=flow(x*4+warp*4,y*2.8+t*2.7,a+t*.6);
    const heat=clamp(.24+1.85*(plume-.5)+.81*(a-.5)+Math.min(.33,shore*1.25)+.36*(b-.5));
    const core=ridge(heat-.72,58);
    r=51+463*heat; g=7+292*heat*heat+40*core; blue=10+220*heat**5;
    alpha=clamp(.21+shore*2.9+1.6*(plume-.53))*(.59+.42*heat);
  } else if (kind==='poison') {
    const curl=flow(x*2.5+3*a-t*.28,y*2.5-2*warp,t*.23);
    const density=clamp((curl-.32)*2.1+.36*(b-.5));
    const mist=ridge(a-.56,220);
    r=29+115*density+39*mist; g=55+158*density+27*mist; blue=21+54*mist;
    alpha=clamp(.34+shore*2.6+(a-.5)*1.2)*(.51+.45*curl);
  } else if (kind==='wet' || kind==='lightning') {
    const caustic=ridge(a-.50,2350)*ridge(b-.5,54)+.35*ridge(b-.55,2000);
    const light=caustic*123+46*ridge(shore-.045,1800);
    const charge=kind==='lightning';
    r=10+light+24*b; g=(charge ? 42:108)+light+87*warp; blue=(charge ? 165:142)+light+95*a;
    alpha*=charge ? .74 : .52+.36*a;
  } else if (kind==='ice') {
    const shimmer=ridge(Math.sin(4*x-3*y+t*1.8+warp*2),28);
    const frost=94*ice+50*shimmer+42*b+60*ridge(shore-.02,65);
    r=43+frost+52*warp; g=117+frost+69*warp; blue=175+frost+49*warp;
    alpha*=.78;
  } else {
    const oil=kind==='oil', mud=kind==='mud';
    const light=ridge(b-.62,600)*46 + ridge(shore-.026,4100)*56;
    const film=41*(a+warp)+t;
    const amount=oil ? warp**3*127 : 0;
    r=(mud ? 56+95*a : oil ? 19 : 74+105*a)+light+amount*(1+Math.sin(film));
    g=(mud ? 29+67*a : oil ? 16 : 4)+light+amount*(1+Math.sin(film+2.1));
    blue=(mud ? 17+36*a : oil ? 29 : 14)+light+amount*(1+Math.sin(film+4.2));
    alpha*=.78;
  }
  const sat=kind==='fire' ? .92 : .78, grey=.27*r+.55*g+.18*blue;
  r=grey+(r-grey)*sat; g=grey+(g-grey)*sat; blue=grey+(blue-grey)*sat;
  buffer[i]=r; buffer[i+1]=g; buffer[i+2]=blue; buffer[i+3]=255*alpha;
}

// Only active tiles are sampled. Reduce sample density on large, flooded battlefields.
export function makeFluidLayer(canvas,tiles,width,height) {
  const scale=Math.min(68,Math.max(9,Math.floor(Math.sqrt(82000/tiles.length))));
  canvas.width=Math.ceil(width*scale); canvas.height=Math.ceil(height*scale);
  const ctx=canvas.getContext('2d'), frame=ctx.createImageData(canvas.width,canvas.height);
  const pixels=new Map();
  for(const tile of tiles) {
    const size=.68*scale, cx=tile.x*scale, cy=tile.y*scale;
    for(let py=Math.max(0,Math.floor(cy-size));py<Math.min(cy+size,canvas.height);py++)
      for(let px=Math.max(0,Math.floor(cx-size));px<Math.min(cx+size,canvas.width);px++) {
        const dx=(px+.5-cx)/scale, dy=(py+.5-cy)/scale;
        const edge=.5-Math.max(Math.abs(dx),Math.abs(dx)*.5+Math.abs(dy)*.8660254);
        if (edge<-.145) continue;
        const i=4*(py*canvas.width+px), old=pixels.get(i);
        if (old && old.edge>=edge) continue;
        let inside=.51;
        for (const [ax,ay] of tile.outside) inside=Math.min(inside,.5-dx*ax-dy*ay);
        const x=px/scale,y=py/scale;
        pixels.set(i,{ i, kind:tile.kind, x,y,edge,inside,ice:tile.kind==='ice' ? crystal(4*x,4*y) : 0 });
      }
  }
  const visible=[...pixels.values()];
  return t=>{
    for(const p of visible) shade(frame.data,p.i,p.kind,p.x,p.y,p.inside,t,p.ice);
    ctx.putImageData(frame,0,0);
  };
}
