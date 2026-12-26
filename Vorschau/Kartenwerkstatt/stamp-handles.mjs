import {stampSrc,definition} from './catalog.mjs';
import {extent} from './scene.mjs';
import {stampBounds,transformable} from './stamp-geometry.mjs';
import {icon} from './icons.mjs';

// This overlay belongs only to the editor. It never enters the scene canvas,
// exported pictures or the player copy of the map.
export const frameMarkup=()=>`<div id="stamp-frame" hidden aria-hidden="true">
  <span data-grip="rotate" title="Drehen · Umschalt rastet alle 15° ein">${icon('turnRight')}</span>
  <span data-grip="resize" title="Größe durch Ziehen ändern">${icon('resize')}</span>
</div>`;

export function positionFrame(el,map,item,images,view){
  el.hidden=!transformable(item);
  if(el.hidden)return;
  const img=images.get(stampSrc(definition(item),item.on));
  if(!img){el.hidden=true;return}
  const {width,height,extra}=stampBounds(item,img,extent(item,map)*view.s);
  const w=Math.max(36,width+12),h=Math.max(36,height-extra+12)+extra;
  const x=view.x+item.x*map.width*view.s,y=view.y+item.y*map.height*view.s;
  const cy=(h+extra)/2;
  el.style.width=w+'px';el.style.height=h+'px';
  el.style.left=(x-w/2)+'px';el.style.top=(y-cy)+'px';
  el.style.transformOrigin='50% '+cy+'px';
  el.style.transform='rotate('+item.rotation+'deg)';
}
