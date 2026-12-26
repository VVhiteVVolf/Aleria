// Contrast-based suggestions only. A painted shadow or the edge of a
// chest can also be a line, so the GM always reviews the overlay first.
export function scanEdges({width:w,height:h,data},threshold=52){
  const tone=new Float32Array(w*h);
  for(let i=0;i<tone.length;i++)tone[i]=(data[i*4]*.21+data[i*4+1]*.72+data[i*4+2]*.07)*data[i*4+3]/255;
  const lines=[],limit=Math.max(9,Math.min(w,h)*.078);
  function trace(x,y,u,v){
    let start,count=0,gap=0,end;
    function finish(){
      if(start&&count>=limit){
        lines.push({x:start.x,y:start.y,x2:end.x,y2:end.y,count});
      }
      start=null;count=0;gap=0;
    }
    for(;x>=0&&x<w&&y>=0&&y<h;x+=u,y+=v){
      if(x<3||x>=w-3||y<3||y>=h-3)continue;
      const i=y*w+x,step=v-u*w;
      const dark=tone[i],a=tone[i+step*3],b=tone[i-step*3];
      if(Math.max(a,b)-dark>=threshold&&dark<=Math.min(tone[i+step],tone[i-step])+12){
        start??={x,y};end={x,y};count++;gap=0;
      }else if(start&&++gap>2)finish();
    }
    finish();
  }
  for(let y=0;y<h;y++){trace(0,y,1,0);trace(0,y,1,1);trace(0,y,1,-1)}
  for(let x=0;x<w;x++){
    trace(x,0,0,1);
    if(x){trace(x,0,1,1);trace(x,h-1,1,-1)}
  }
  const picked=[];
  for(const l of lines.sort((a,b)=>b.count-a.count)){
    const x=(l.x+l.x2)/2,y=(l.y+l.y2)/2;
    if(picked.some(p=>{
      const dx=p.x2-p.x,dy=p.y2-p.y;
      const t=((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy);
      return t>=-.05&&t<=1.05&&Math.hypot(x-p.x-t*dx,y-p.y-t*dy)<6;
    }))continue;
    picked.push(l);
    if(picked.length>=48)break;
  }
  return picked.map(l=>({x:(l.x+.5)/w,y:(l.y+.5)/h,x2:(l.x2+.5)/w,y2:(l.y2+.5)/h}));
}
export function findWalls(image,threshold){
  if(!image?.naturalWidth)throw Error('Lade zuerst ein Kartenbild.');
  const canvas=document.createElement('canvas'),s=Math.min(1,420/Math.max(image.naturalWidth,image.naturalHeight));
  canvas.width=Math.max(1,Math.round(image.naturalWidth*s));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*s));
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  try{return scanEdges(ctx.getImageData(0,0,canvas.width,canvas.height),threshold)}
  catch{throw Error('Dieses Bild erlaubt keine Pixelanalyse. Nutze eine lokale Kopie in der Werkstatt oder zeichne die Wände von Hand.')}
}
