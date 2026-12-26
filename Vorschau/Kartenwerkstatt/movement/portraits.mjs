import {references} from '../../../AleriaAlmanach/modules/battlefield/field-scale-reference.js';
export const faces=[...references,
  {id:'gildas',art:'Stammbäume/assets/images/portraits/haus-gafyr/gildas-gafyr.jpg'},
  {id:'dragon',art:'Bestiarium/assets/icons/drachen.webp'}
];
export function loadFaces(redraw){
  const archive=document.getElementById('scale-portraits');
  const embedded=archive?JSON.parse(archive.textContent):{};
  const images={};
  for(const {id,art} of faces){
    const path=embedded[id]||(!archive&&new URL('../../../'+art,import.meta.url).href);
    if(!path)continue;
    const image=new Image();
    image.addEventListener('load',redraw);
    image.src=path;images[id]=image;
  }
  return images;
}
