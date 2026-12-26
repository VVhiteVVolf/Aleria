import {centre, dimensions, fieldPoint, offsetLimits} from './field-hex.js';
import {decimal, limit} from './field-scale-reference.js';

// Keep even the outermost cell centres inside the drawing. Moving to a
// neighbouring cell covers the next repetition of the same hex pattern.
const origin=Object.freeze({x:0,y:0});
const bounded=(x,y)=>({
  x:limit(x,-offsetLimits.x,offsetLimits.x),
  y:limit(y,-offsetLimits.y,offsetLimits.y)
});
export function translateGrid(grid,dx,dy){
  const {width,height}=dimensions(grid),offset=grid.gridOffset??origin;
  return {...grid,gridOffset:bounded(offset.x+dx*width,offset.y+dy*height)};
}
export function alignAt(grid,point){
  const {cols,rows}=grid,base={cols,rows},size=dimensions(grid);
  const target=fieldPoint(base,point),c=centre(target);
  return {...grid,gridOffset:bounded(point.x*size.width-c.x,point.y*size.height-c.y)};
}
export function gridChanged(a,b){
  const left=a.gridOffset??origin,right=b.gridOffset??origin;
  return a.cols!==b.cols||a.rows!==b.rows||left.x!==right.x||left.y!==right.y;
}

function axis(key,title,negative,positive){
  return `<div class="sc-axis"><label for="sc-${key}">${title}</label><output for="sc-${key}"></output>
    <div class="sc-adjust">
      <button type="button" data-nudge="${key}" data-step="-1" aria-label="${negative}">−</button>
      <input id="sc-${key}" data-offset="${key}" type="range" min="-1000" max="1000" step="1">
      <button type="button" data-nudge="${key}" data-step="1" aria-label="${positive}">+</button>
    </div></div>`;
}

export function alignmentPanel(selection){
  return `<section class="sc-alignment" hidden>
    <p>Ziehe das Raster oder tippe auf eine Säulenmitte. Dort rastet die nächste Hexmitte ein.</p>
    ${selection?'<button type="button" data-scale="anchor">Auf ausgewähltes Objekt ausrichten</button>':''}
    ${axis('x','Horizontal','Ein Pixel nach links','Ein Pixel nach rechts')}
    ${axis('y','Vertikal','Ein Pixel nach oben','Ein Pixel nach unten')}
    <button type="button" data-scale="zero">Versatz auf null</button>
    <small>Werte im Originalbild. Pfeiltasten verschieben um 1 Pixel, mit Umschalt um 10 Pixel.</small>
  </section>`;
}

export function alignmentControls(dialog,model,change){
  const sliders=Array.from(dialog.querySelectorAll('[data-offset]'));
  const nudge=(axis,step)=>change(translateGrid(model.grid,
    axis==='x'?step/model.width:0,axis==='y'?step/model.height:0));
  function reflect(){
    const offset=model.grid.gridOffset??origin,size=dimensions(model.grid);
    for(const slider of sliders){
      const axis=slider.dataset.offset;
      const pixels=axis==='x'?model.width/size.width:model.height/size.height;
      const label=decimal(offset[axis]*pixels)+' px';
      slider.value=String(Math.round(offset[axis]/offsetLimits[axis]*1000));
      slider.setAttribute('aria-valuetext',label);
      slider.closest('.sc-axis').querySelector('output').textContent=label;
    }
  }
  for(const slider of sliders)slider.addEventListener('input',()=>{
    const axis=slider.dataset.offset,offset=model.grid.gridOffset??origin;
    change({...model.grid,gridOffset:{...offset,[axis]:Number(slider.value)/1000*offsetLimits[axis]}});
  });
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('[data-nudge]');
    if(button)nudge(button.dataset.nudge,Number(button.dataset.step));
  });
  const arrows={ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]};
  dialog.addEventListener('keydown',event=>{
    if(!model.align||event.altKey||event.metaKey||event.ctrlKey||!Object.hasOwn(arrows,event.key))return;
    event.preventDefault();
    const [axis,direction]=arrows[event.key];
    nudge(axis,direction*(event.shiftKey?10:1));
  });
  return reflect;
}
