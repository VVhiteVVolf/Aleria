import {eachHex} from './field-hex.js';
import {references,hexWidth,limit,snapReference} from './field-scale-reference.js';

// The preview and normal workshop renderer share exactly the same cell edges.
export function paintHexGrid(ctx,map,s,strong=false,centres=false){
  ctx.save();
  ctx.beginPath();
  eachHex(map,(_,x,y,a,b)=>{
    for(let i=0;i<6;i++){
      const angle=Math.PI/3*i;
      const px=(x+Math.sin(angle)*a*2/Math.sqrt(3))*map.width,py=(y+Math.cos(angle)*b)*map.height;
      if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
    }
    ctx.closePath();
  });
  if(strong){ctx.strokeStyle='#160f08ac';ctx.lineWidth=2/s;ctx.stroke()}
  ctx.strokeStyle=strong?'#ffe9b680':'#e2d3bb80';
  ctx.lineWidth=.85/s;
  ctx.stroke();
  if(centres&&map.width*s/(map.cols+.5)>13){
    ctx.beginPath();
    eachHex(map,(_,x,y)=>{
      ctx.moveTo(x*map.width+1.65/s,y*map.height);
      ctx.arc(x*map.width,y*map.height,1.65/s,0,Math.PI*2);
    });
    ctx.strokeStyle='#120f0dd9';ctx.lineWidth=1.6/s;ctx.stroke();
    ctx.fillStyle='#ffdc96';ctx.fill();
  }
  ctx.restore();
}

export function comparisonView(surface,model,drawBackground){
  const canvas=surface.querySelector('canvas'),ctx=canvas.getContext('2d');
  const pieces=Array.from(surface.querySelectorAll('[data-piece]'));
  const grip=surface.querySelector('[data-size-grip]');
  const view={x:0,y:0,s:1,dpr:1};
  const anchors=references.map(()=>({x:.5,y:.5}));
  let w=0,h=0,base=1,request=0;
  const width=()=>model.width*view.s;
  const height=()=>model.height*view.s;
  const point=({x,y})=>({x:(x-view.x)/width(),y:(y-view.y)/height()});
  const centre=()=>({x:w/2,y:h/2});
  const screen=p=>({x:view.x+p.x*width(),y:view.y+p.y*height()});
  const diameter=i=>hexWidth(width(),model.grid.cols)*references[i].hex;
  const pos=i=>screen(snapReference(model.grid,anchors[i]));
  const pin=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'};
  function draw(){
    request=0;
    const map={width:model.width,height:model.height,...model.grid};
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    drawBackground(canvas,map,view);
    ctx.save();
    const d=view.dpr;
    ctx.setTransform(d*view.s,0,0,d*view.s,d*view.x,d*view.y);
    ctx.beginPath();ctx.rect(0,0,map.width,map.height);ctx.clip();
    ctx.fillStyle='#120e0c30';ctx.fillRect(0,0,map.width,map.height);
    paintHexGrid(ctx,map,view.s,true,model.align);
    if(model.align&&model.anchor){
      const {x,y}=snapReference(map,model.anchor);
      ctx.beginPath();
      ctx.arc(x*map.width,y*map.height,Math.max(5/view.s,hexWidth(map.width,map.cols)*.26),0,2*Math.PI);
      ctx.strokeStyle='#211400';ctx.lineWidth=4/view.s;ctx.stroke();
      ctx.strokeStyle='#ffe393';ctx.lineWidth=2/view.s;ctx.stroke();
    }
    ctx.restore();
    grip.hidden=model.align;
    pieces.forEach((el,i)=>{
      const selected=i===model.selected;
      el.hidden=model.align||!model.all&&!selected;
      if(el.hidden)return;
      el.setAttribute('aria-pressed',String(selected));
      const {x,y}=pos(i),size=diameter(i);
      pin(el,x,y);
      el.style.setProperty('--diameter',size+'px');
      el.classList.toggle('sc-compact',size<26&&!selected);
      if(selected){
        const offset=Math.max(32,size/2+21);
        pin(grip,x+offset,y);
        grip.style.setProperty('--tail',offset-size/2+'px');
      }
    });
  }
  function invalidate(){if(!request)request=requestAnimationFrame(draw)}
  function constrain(){
    view.x=limit(view.x,Math.min(w-width()-28,w/2-width()/2),Math.max(28,w/2-width()/2));
    view.y=limit(view.y,Math.min(h-height()-28,h/2-height()/2),Math.max(28,h/2-height()/2));
    invalidate();
  }
  function zoom(factor,pivot=centre()){
    const s=limit(view.s*factor,base,base*22);
    view.x=pivot.x-(pivot.x-view.x)*s/view.s;view.y=pivot.y-(pivot.y-view.y)*s/view.s;
    view.s=s;constrain();
  }
  function fit(){
    view.s=base;view.x=(w-width())/2;view.y=(h-height())/2;invalidate();
  }
  function frame(anchor,scale){
    view.s=limit(scale,1,22)*base;
    view.x=w/2-anchor.x*width();view.y=h/2-anchor.y*height();constrain();
  }
  function arrange(){
    fit();
    const px=model.all?Math.min(w/18,h/6,54):Math.min(w/5,h/5,76);
    zoom(px/hexWidth(width(),model.grid.cols));
    const span=Math.min(width()*.89,w*.90);
    // Reserve room for the grip on the right of the largest comparison.
    const offsets=[-.43,-.25,-.06,.14,.35];
    const y=snapReference(model.grid,{x:.5,y:.5}).y;
    anchors.forEach((_,i)=>anchors[i]={x:.5+(model.all?span*offsets[i]/width():0),y});
    invalidate();
  }
  function focus(){
    const i=model.selected,a=anchors[i],{x,y}=pos(i),r=diameter(i)/2;
    if(model.all&&x>r&&x+r+40<w&&y>r*1.16&&y+r*1.16<h-50)return;
    view.x=w/2-a.x*width();view.y=h/2-a.y*height();constrain();
  }
  function resize(){
    const old=w&&h?{anchor:point(centre()),scale:view.s/base}:null;
    w=surface.clientWidth;h=surface.clientHeight;
    if(!w||!h)return;
    view.dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*view.dpr);canvas.height=Math.round(h*view.dpr);
    base=Math.min((w-16)/model.width,(h-16)/model.height);
    if(old)frame(old.anchor,old.scale);
    else if(model.align)frame(model.camera?.focus??{x:.5,y:.5},model.camera?.scale??1);
    else arrange();
  }
  const observer=new ResizeObserver(resize);observer.observe(surface);
  return {invalidate,width,diameter,zoom,fit,arrange,focus,point,frame,
    choose(i){if(!model.all)anchors[i]={...anchors[model.selected]};model.selected=i;invalidate()},
    pan(dx,dy){view.x+=dx;view.y+=dy;constrain()},
    move(i,dx,dy){
      const p=anchors[i];
      anchors[i]={x:limit(p.x+dx/width(),0,1),y:limit(p.y+dy/height(),0,1)};
      invalidate();
    },
    destroy(){observer.disconnect();cancelAnimationFrame(request)}
  };
}
