// Independent moving light, particles, and fluid detail in world units. No raster sprites.
const tau = Math.PI * 2;
const fract = x => x - Math.floor(x);
const sample = i => fract(Math.sin(i * 42.713 + 16.94) * 43758.545);
const pulse = x => Math.sin(x * Math.PI);
const wrap = (t, seed) => fract(t + sample(seed));

function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, colour + '00');
  ctx.fillStyle = gradient;
  ctx.globalAlpha = alpha;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function arc(ctx, x, y, radius, width, colour, opacity, start = 0, length = tau) {
  ctx.beginPath();
  ctx.arc(x, y, radius, start, start + length);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.globalAlpha = opacity;
  ctx.stroke();
}

function star(ctx, x, y, size, colour, alpha) {
  ctx.fillStyle = colour;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y-size);
  ctx.lineTo(x+size*.2, y-size*.19);
  ctx.lineTo(x+size, y);
  ctx.lineTo(x+size*.2, y+size*.19);
  ctx.lineTo(x, y+size);
  ctx.lineTo(x-size*.2, y+size*.19);
  ctx.lineTo(x-size, y);
  ctx.lineTo(x-size*.2, y-size*.19);
  ctx.closePath();
  ctx.fill();
}

function flames(ctx, t, seed, count) {
  glow(ctx,0,0,.74,'#ff4400',.20 + .07 * Math.sin(10*t));
  for (let i=0; i<count; i++) {
    const k=seed + i * 7, life=wrap(t * (.9 + sample(k)*1.3), k+1);
    const a=sample(k+2)*tau, r=.33 * sample(k+3), x=r*Math.cos(a), y=r*Math.sin(a);
    const h=(.13 + .22 * sample(k+4))*life, w=.022 + .075*pulse(life), sw=.12*Math.sin(a + 6*life);
    ctx.globalAlpha=.63*pulse(life);
    ctx.fillStyle=i%3 === 0 ? '#fff892' : '#ff9027';
    ctx.beginPath();
    ctx.moveTo(x-w,y);
    ctx.bezierCurveTo(x-w,y-h*.85,x+sw,y-h*.45,x-sw*.64,y-h);
    ctx.bezierCurveTo(x+sw*.79,y-h*.72,x+w*1.6,y-h*.17,x+w,y);
    ctx.quadraticCurveTo(x,y+w,x-w,y);
    ctx.fill();
    const drift = wrap(t*.68,k+5);
    const sx = x + drift * (.26 * Math.sin(t*3 + k) + .13), sy=y - drift*.68;
    ctx.globalAlpha = pulse(drift);
    ctx.fillStyle='#ffed72';
    ctx.fillRect(sx,sy,.022,.04);
  }
}

function electricity(ctx,t,seed,count,edges) {
  const phase = t*1.6 + sample(seed);
  const energy = Math.pow(1-fract(phase),2);
  if (energy < .05) return;
  const k = Math.floor(phase)*117 + seed;
  const flash = new Path2D();
  for (let i=0; i<Math.min(count,4); i++) {
    const direction = sample(k+i+3)*tau, dx = edges[i]?.[0] ?? .5 * Math.cos(direction);
    const dy = edges[i]?.[1] ?? .5 * Math.sin(direction);
    flash.moveTo(0,0);
    for(let n=1;n<=9;n++) {
      const offset = (sample(k + i*119 + n + Math.floor(t*13))-.5)*.37*pulse(n/9);
      const x = n*dx/9 - dy*offset, y = n*dy/9 + dx*offset;
      flash.lineTo(x,y);
      if (n===4 || n===6) {
        flash.lineTo(x + dy*.17 + dx*.12,y - dx*.17 + dy*.12);
        flash.lineTo(x + dy*.26 + dx*.38,y - dx*.26 + dy*.38);
        flash.moveTo(x,y);
      }
    }
  }
  ctx.globalAlpha=energy;
  for (const [width,colour] of [[.08,'#406cff66'],[.035,'#71e7ff'],[.014,'#f8ffff']]) {
    ctx.strokeStyle=colour; ctx.lineWidth=width; ctx.stroke(flash);
  }
  glow(ctx,0,0,.24,'#c7ffff',energy);
}

function fog(ctx,t,seed,count) {
  for (let i=0;i<count;i++) {
    const k=seed+11*i, life=wrap(t*.32,k);
    const x=(sample(k+1)-.5)*.68 + Math.sin(4*life+k)*.13;
    const y=(sample(k+2)-.5)*.55 - .34*life;
    glow(ctx,x,y,.12+.23*life,i%3 ? '#bbf331' : '#275b15',.6*pulse(life));
    if (i%2 === 0) {
      const r=.015+.047*pulse(life);
      arc(ctx,x,y,r,.014,'#e1ff53',.85*pulse(life));
      arc(ctx,x,y,r*.79,.016,'#ffffdd',pulse(life),3.7,1.3);
    }
  }
}

function water(ctx,t,seed,count) {
  for (let i=0;i<Math.min(count,3);i++) {
    const cycle=t*.63+sample(seed)+i/3, life=fract(cycle), k=seed+i*37+Math.floor(cycle);
    const x=(sample(k+8)-.5)*.49, y=(sample(k)-.5)*.51;
    const r=.015 + .28*life;
    arc(ctx,x,y,r,.011,'#d7ffff',.76*pulse(life));
    arc(ctx,x,y,r*.73,.015,'#f5fff9',pulse(life),k+life*3,1.9);
  }
}

function gleam(ctx,t,seed,count,kind) {
  for(let i=0;i<Math.min(5,count);i++) {
    const cycle=t*.64+i*.37+sample(seed), life=fract(cycle), k=seed+23*i+Math.floor(cycle);
    const x=(sample(k)-.5)*.65,y=(sample(k+32)-.5)*.55;
    const peak = pulse(life)**7;
    const colour = {oil:'#f19bf3', blood:'#ff8771'}[kind] || '#e5ffff';
    if (peak > .1) star(ctx,x,y,.025+peak*.052,colour,peak*.94);
  }
}

export function paintParticles(ctx,tiles,seconds,scale) {
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  const density = Math.max(2, Math.min(7, Math.floor(400 / tiles.length)));
  for (const {x,y,kind,seed,edges} of tiles) {
    ctx.setTransform(scale,0,0,scale,scale*x,scale*y);
    const time=seconds*.8+sample(seed)*6;
    if (kind==='lightning') electricity(ctx,time,seed,density,edges);
    if (kind==='fire') flames(ctx,time,seed,density);
    if (kind==='poison') fog(ctx,time,seed,density);
    if (kind==='mud') {
      const life=wrap(time*.53,seed);
      arc(ctx,.2*Math.sin(seed),.23*Math.cos(seed),.035+.09*life,.022,'#f3bb76',pulse(life)*.8,3,2.4);
      arc(ctx,.2*Math.sin(seed),.23*Math.cos(seed),.04+.08*life,.03,'#402015',pulse(life)*.8,0,2.8);
    }
    if (kind==='wet') water(ctx,time,seed,density);
    if (['wet','ice','oil','blood'].includes(kind)) gleam(ctx,time,seed,kind==='blood'?1:density,kind);
  }
  ctx.resetTransform();
}
