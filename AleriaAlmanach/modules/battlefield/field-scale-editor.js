import {resizeMemory} from './field-fog.js';
import {centre,dimensions} from './field-hex.js';
import {readField} from './field-state.js';
import {compareScale} from './field-scale-dialog.js';

// In a scene the saved positions and event bindings are hex coordinates.
// Keep them on their hex, just like the manual row and column controls.
export function compareFieldScale(board,map,pins,commit,align=false){
  const image=board.querySelector('.bf-custom-map');
  if(map.background&&!image?.naturalWidth)throw Error('Das Kartenbild muss zuerst vollständig geladen sein.');
  const size=dimensions(map);
  const fields=[...map.objects,...map.tokens,...map.entries,...map.loot,...pins];
  compareScale({
    map,align,width:image?.naturalWidth||size.width*50,height:image?.naturalHeight||size.height*50,
    note:'Im Schlachtfeld behalten Marker und Figuren ihre Hexkoordinaten. Prüfe die Lage vor dem Speichern.',
    drawBackground(canvas,grid,{x,y,s,dpr}){
      const ctx=canvas.getContext('2d'),d=dimensions(grid);
      ctx.save();ctx.setTransform(s*dpr,0,0,s*dpr,x*dpr,y*dpr);
      if(image)ctx.drawImage(image,0,0,grid.width,grid.height);
      else{ctx.fillStyle='#755f45';ctx.fillRect(0,0,grid.width,grid.height)}
      const unit=grid.width/d.width;
      for(const field of fields){
        const c=centre(field,grid);
        if(!Number.isFinite(c.x+c.y))continue;
        ctx.fillStyle=field.kind?'#241710ac':'#a2ecd8';
        ctx.beginPath();ctx.arc(c.x*unit,c.y*grid.height/d.height,unit*.27,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    },
    apply(grid){
      if(pins.some(p=>p.x>=grid.cols||p.y>=grid.rows))throw Error('Ein Szenenmarker läge außerhalb.');
      const next=map.discovered?{...grid,discovered:resizeMemory(map,grid)}:grid;
      try{readField({...map,...next})}
      catch{throw Error('Alle belegten Hexfelder müssen auf der Karte bleiben.')}
      commit(next);
    }
  });
}
