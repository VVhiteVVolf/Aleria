import {decimal,gridRange,hexWidth,references,resizeGrid,sizeFromGrip} from './field-scale-reference.js';
import {comparisonView} from './field-scale-view.js';
import {dimensions} from './field-hex.js';
import {alignAt,alignmentControls,alignmentPanel,gridChanged,translateGrid} from './field-grid-alignment.js';

const act=(key,text,title)=>'<button type="button" data-scale="'+key+'" title="'+title+'" aria-label="'+title+'">'+text+'</button>';
const portrait=r=>'<span class="sc-rim"><span class="sc-face" data-face="'+r.id+'"><img alt="" draggable="false"></span></span>';
function content(all,note,selection){
  return `<div class="sc-heading"><div><small>Hexraster · Maßstab</small><h2 id="sc-heading">Vergleichsfiguren</h2></div>
    ${act('cancel','×','Schließen')}</div>
    <div class="sc-body">
      <div class="sc-board" tabindex="0" aria-label="Maßstabsvorschau">
        <canvas aria-hidden="true"></canvas>
        ${references.map((r,i)=>`<button type="button" class="sc-piece" data-piece="${i}" aria-label="${r.name} verschieben">${portrait(r)}<span class="sc-caption">${r.name}</span></button>`).join('')}
        <button type="button" data-size-grip aria-label="Figur und Hexraster skalieren" title="Nach links kleiner, nach rechts größer">↔</button>
        <div class="sc-zoom">${act('out','−','Herauszoomen')}${act('fit','Einpassen','Ganze Karte zeigen')}${act('in','+','Hineinzoomen')}</div>
        <button type="button" data-scale="arrange">Zentrieren</button>
        <button type="button" data-scale="pan" aria-pressed="false" hidden>Karte bewegen</button>
      </div>
      <div class="sc-panel">
        <div class="sc-modes" role="group" aria-label="Rasterwerkzeug">
          ${act('size','Größe','Hexgröße mit Vergleichsfiguren')}${act('align','Ausrichten','Hexraster verschieben')}
        </div>
        ${alignmentPanel(selection)}
        <section class="sc-sizing">
        <div class="sc-tabs">${references.map((r,i)=>`<button type="button" data-ref="${i}" title="${r.label} · ${decimal(r.hex)} Hex">${portrait(r)}
          <span>${r.name}<small>${r.label}</small></span><b>${decimal(r.hex)} Hex</b></button>`).join('')}</div>
        <label class="sc-toggle"><input type="checkbox" data-show-all ${all?'checked':''}>Alle fünf anzeigen</label>
        <label for="sc-amount">Figur und Hexgröße</label>
        <div class="sc-adjust">${act('smaller','−','Figuren und Hexfelder verkleinern')}<input id="sc-amount" type="range" step="1">${act('larger','+','Figuren und Hexfelder vergrößern')}</div>
        <small data-reference></small>
        <p>Ziehe eine Figur an eine Tür oder neben eine Säule. Mit dem goldenen Griff oder den Tasten − und + passt du das Raster an.</p>
        </section>
        <div class="sc-readout"><strong data-measure></strong><small data-map-size></small></div>
        ${note?'<p class="sc-note"></p>':''}
      </div>
    </div>
    <div class="sc-actions"><span role="status"></span>${act('reset','Zurücksetzen','Ursprüngliches Raster')}${act('cancel','Abbrechen','Abbrechen')}${act('apply','Übernehmen','Maßstab übernehmen')}</div>`;
}

function loadPortraits(root){
  const archive=document.getElementById('scale-portraits');
  const embedded=archive?JSON.parse(archive.textContent):{};
  for(const r of references){
    const src=embedded[r.id]||new URL('../../../'+r.art,import.meta.url).href;
    for(const img of root.querySelectorAll('[data-face="'+r.id+'"] img'))img.src=src;
  }
}

function interactions(board,model,view,{choose,change,step,snap}){
  let drag;
  const point=e=>{
    const r=board.getBoundingClientRect();
    return view.point({x:e.clientX-r.left,y:e.clientY-r.top});
  };
  board.addEventListener('pointerdown',e=>{
    if(drag||e.button>1||e.target.closest('[data-scale]'))return;
    const piece=e.target.closest('[data-piece]');
    if(piece)choose(Number(piece.dataset.piece));
    const grip=e.target.closest('[data-size-grip]');
    const shift=model.align&&!model.pan&&!e.shiftKey&&e.button===0;
    const mode=shift?'align':e.button===1?'pan':grip?'scale':piece?'move':'pan';
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,mode,start:point(e),diameter:view.diameter(model.selected),grid:model.grid};
    board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});e.preventDefault();
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(drag.mode==='align'){
      if(!drag.moved&&Math.hypot(dx,dy)<3)return;
      drag.moved=true;
      const p=point(e);
      change(translateGrid(drag.grid,p.x-drag.start.x,p.y-drag.start.y));return;
    }
    if(drag.mode==='scale'){
      change(sizeFromGrip(model.aspect,view.width(),drag.diameter+2*dx,references[model.selected]));return;
    }
    if(drag.mode==='move')view.move(model.selected,dx,dy);
    else view.pan(dx,dy);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  board.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id||drag.mode!=='align'||drag.moved)return;
    const p=drag.start;
    if(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)snap(p);
  });
  board.addEventListener('pointercancel',e=>{
    if(e.pointerId===drag?.id&&['scale','align'].includes(drag.mode))change(drag.grid);
  });
  board.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null});
  board.addEventListener('wheel',e=>{
    e.preventDefault();if(drag)return;
    if(e.altKey&&!model.align)return step(-Math.sign(e.deltaY));
    const r=board.getBoundingClientRect();
    view.zoom(Math.exp(-e.deltaY*.0017),{x:e.clientX-r.left,y:e.clientY-r.top});
  },{passive:false});
}

// This dialog edits only a transient preview. Callers commit one operation
// to their own history, or can reject a proposed layout before closing.
export function compareScale({map,width,height,drawBackground,apply,note='',align=false,selection,camera,inspectGrid}){
  const original={cols:map.cols,rows:map.rows};
  if(map.gridOffset)original.gridOffset={...map.gridOffset};
  const aspect=width/height;
  const model={width,height,aspect,grid:original,selected:1,all:window.innerWidth>740,align,camera,pan:false};
  const dialog=document.createElement('dialog');
  dialog.className='bf-scale-dialog';dialog.setAttribute('aria-labelledby','sc-heading');
  dialog.innerHTML=content(model.all,note,selection);
  const el=q=>dialog.querySelector(q);
  if(note)el('.sc-note').textContent=note;
  loadPortraits(dialog);
  const {min,max}=gridRange(aspect),slider=el('#sc-amount');
  slider.min=min;slider.max=max;
  const board=el('.sc-board');
  const view=comparisonView(board,model,drawBackground);
  function reflect(){
    const {cols,rows}=model.grid,r=references[model.selected];
    const d=dimensions(model.grid),unit=map.metresPerHex;
    for(const b of dialog.querySelectorAll('[data-ref]'))b.setAttribute('aria-pressed',String(+b.dataset.ref===model.selected));
    slider.value=max+min-cols;
    slider.setAttribute('aria-valuetext',cols+' Spalten, '+rows+' Reihen');
    el('[data-scale=smaller]').disabled=cols>=max;
    el('[data-scale=larger]').disabled=cols<=min;
    el('[data-measure]').textContent=cols+' × '+rows+' Hex';
    el('[data-map-size]').textContent=decimal(d.width*unit)+' × '+decimal(d.height*unit)+' m · '+decimal(unit)+' m pro Hex';
    el('[data-reference]').textContent=r.name+' · '+decimal(r.hex)+' Hex · '+decimal(hexWidth(width,cols)*r.hex)+' px im Original';
    const limitText=model.align?'':cols===max?'Kleinste Hexgröße':cols===min?'Größte Hexgröße':'';
    el('[role=status]').textContent=inspectGrid?.(model.grid)||limitText;
    if(model.align)reflectAlignment();
    view.invalidate();
  }
  const choose=i=>{view.choose(i);reflect()};
  const change=(grid,anchor=null)=>{model.grid={...model.grid,...grid};model.anchor=anchor;reflect()};
  const snap=point=>change(alignAt(model.grid,point),point);
  const reflectAlignment=alignmentControls(dialog,model,change);
  function pan(value){
    model.pan=value;
    board.classList.toggle('sc-shift',model.align&&!value);
    el('[data-scale=pan]').setAttribute('aria-pressed',String(value));
    el('[data-scale=pan]').textContent=value?'Raster bewegen':'Karte bewegen';
  }
  function mode(value){
    model.align=value;pan(false);
    el('.sc-sizing').hidden=value;el('.sc-alignment').hidden=!value;
    el('#sc-heading').textContent=value?'Raster ausrichten':'Vergleichsfiguren';
    el('[data-scale=arrange]').hidden=value;el('[data-scale=pan]').hidden=!value;
    el('[data-scale=size]').setAttribute('aria-pressed',String(!value));
    el('[data-scale=align]').setAttribute('aria-pressed',String(value));
    el('.sc-panel').scrollTop=0;reflect();board.focus({preventScroll:true});
  }
  const step=dir=>change(resizeGrid(aspect,model.grid.cols-dir));
  interactions(board,model,view,{choose,change,step,snap});
  let firstSizeView=align;
  const actions={
    align:()=>mode(true),pan:()=>pan(!model.pan),
    size(){
      mode(false);
      if(firstSizeView){view.arrange();firstSizeView=false}
    },
    zero:()=>change({gridOffset:{x:0,y:0}}),
    anchor(){
      pan(false);snap(selection);view.frame(selection,Math.max(2,camera?.scale??1));
    },
    smaller:()=>step(-1),larger:()=>step(1),in:()=>view.zoom(1.25),out:()=>view.zoom(.8),
    fit:view.fit,arrange:view.arrange,cancel:()=>dialog.close(),
    reset(){model.grid=original;model.anchor=null;reflect();if(!model.align)view.arrange()},
    apply(){
      try{
        if(gridChanged(model.grid,original))apply(model.grid);
        dialog.close();
      }catch(err){el('[role=status]').textContent=err.message}
    }
  };
  slider.addEventListener('input',()=>change(resizeGrid(aspect,max+min-Number(slider.value))));
  el('[data-show-all]').addEventListener('change',e=>{model.all=e.target.checked;view.arrange()});
  dialog.addEventListener('click',e=>{
    const ref=e.target.closest('[data-ref]'),button=e.target.closest('[data-scale]');
    if(ref){choose(+ref.dataset.ref);view.focus()}
    if(button)actions[button.dataset.scale]();
  });
  dialog.addEventListener('keydown',e=>{
    if(model.align||e.ctrlKey||e.metaKey||e.altKey||!['-','+','='].includes(e.key))return;
    e.preventDefault();step(e.key==='-'?-1:1);
  });
  dialog.addEventListener('close',()=>{view.destroy();dialog.remove()},{once:true});
  document.body.append(dialog);dialog.showModal();mode(align);
}
