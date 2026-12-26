import {checkBook,assetsFor} from './project.mjs';

export const dungeonSlot=()=>location.protocol!=='file:'&&new URLSearchParams(location.search).get('projekt')==='dungeons';

// The template has its own local draft. Public geometry and artwork only.
async function resource(path){
  const response=await fetch(path);
  if(!response.ok)throw Error('Die Kartenwerkstatt konnte '+path+' nicht laden.');
  return response;
}
export async function dungeonProject(){
  const book=checkBook(await (await resource('dungeons/projekt.json')).json());
  const files=new Map();
  await Promise.all([...assetsFor(book)].map(async path=>{
    const url=path.startsWith('maps/')?'dungeons/'+path:path;
    files.set(path,await (await resource(url)).blob());
  }));
  return {book,files};
}
