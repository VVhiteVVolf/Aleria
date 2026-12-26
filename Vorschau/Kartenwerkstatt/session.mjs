import {alignTerritory} from './field-features.mjs';
import {gridChanged} from '../../AleriaAlmanach/modules/battlefield/field-grid-alignment.js';
import {createHistory,emptyBook,stampAssets,supplementalAssets,templateFor} from './catalog.mjs';
import {checkBook,loadImage,assetsFor} from './project.mjs';
import {restore,persist} from './storage.mjs';

const isStamp=path=>path.startsWith('stamps/')||path.startsWith('tokens/');
async function stockImage(path){
  const response=await fetch(path);
  if(!response.ok)throw Error('Fehlender Stamp '+path);
  return response.blob();
}
async function completeCatalog(assets,current,starter){
  const missing=supplementalAssets.filter(path=>!assets.has(path));
  if(!missing.length)return false;
  // A file:// edition has no stamp directory. Its starting ZIP is also
  // the source of the new images for previously saved local drafts.
  const stock=starter?(await starter()).files:current;
  for(const path of missing)assets.set(path,stock.get(path)??await stockImage(path));
  return true;
}
export function createSession(notify){
  const history=createHistory(),images=new Map(),urls=new Map();
  const options={snap:false,repeat:false,ignite:true,tool:'select',selected:'',day:false,grid:false,guides:true,animate:true,player:false};
  let book=emptyBook(),files=new Map(),active='',testMap,timer,sequence=0,assetsDirty=true;
  let gesture;
  function commit(before,group){
    const previous=before.book.maps.find(m=>m.id===active);
    if(previous&&getMap()&&gridChanged(previous,getMap()))alignTerritory(previous,getMap());
    const time=Date.now();
    const id=options.selected;
    if(!group||!gesture||gesture.id!==id||gesture.key!==group||time-gesture.time>380)history.add(before);
    gesture=group?{id,key:group,time}:null;
    schedule();
  }
  const snapshot=()=>structuredClone({book,active,selected:options.selected});
  const getMap=()=>testMap||book.maps.find(m=>m.id===active);
  async function save(){
    clearTimeout(timer);timer=null;
    const version=++sequence;
    const validAssets=assetsFor(book);
    const data=assetsDirty?new Map([...files].filter(([key])=>validAssets.has(key))):null;
    try{
      await persist({book,active},data);
      if(version===sequence){assetsDirty=false;notify('Lokal gespeichert',false)}
      return true;
    }catch{notify('Speicher voll oder gesperrt · ZIP sichern',true);return false}
  }
  function schedule(){
    sequence++;clearTimeout(timer);notify('Speichert …',true);
    timer=setTimeout(save,400);
  }
  async function attach(newFiles){
    for(const [path,file] of newFiles){
      files.set(path,file);
      if(isStamp(path)){
        images.set(path,await loadImage(file));
        if(urls.has(path))URL.revokeObjectURL(urls.get(path));
        urls.set(path,URL.createObjectURL(file));
      }
    }
    assetsDirty=true;
  }
  async function imageFor(map){
    if(!images.has(map.src))images.set(map.src,await loadImage(files.get(map.src)));
    const img=images.get(map.src);
    if(img.naturalWidth!==map.width||img.naturalHeight!==map.height)throw Error('Kartenmaße stimmen nicht mit dem Projekt überein.');
    return img;
  }
  function trimImages(){
    for(const key of images.keys())if(key.startsWith('maps/')&&key!==getMap()?.src)images.delete(key);
  }
  async function replace(data,restored=false,starter){
    gesture=null;
    const candidate=checkBook(data.book);
    const upgraded=await completeCatalog(data.files,files,starter);
    const id=candidate.maps.find(m=>m.id===data.active)?.id||candidate.maps[0]?.id||'';
    const prepared=new Map();
    for(const path of assetsFor(candidate)){
      if(!data.files.has(path))throw Error('Projekt unvollständig. '+path+' fehlt.');
      const m=candidate.maps.find(map=>map.src===path);
      if(!m&&!isStamp(path))continue;
      const image=await loadImage(data.files.get(path));
      if(m&&(image.naturalWidth!==m.width||image.naturalHeight!==m.height))throw Error('Die Bildmaße für '+m.name+' stimmen nicht.');
      if(!m||m.id===id)prepared.set(path,image);
    }
    for(const value of urls.values())URL.revokeObjectURL(value);
    urls.clear();images.clear();
    for(const [path,img] of prepared){
      images.set(path,img);
      if(isStamp(path))urls.set(path,URL.createObjectURL(data.files.get(path)));
    }
    for(const entry of candidate.catalog){
      if(entry.asset&&!urls.has(entry.asset))urls.set(entry.asset,URL.createObjectURL(data.files.get(entry.asset)));
    }
    files=data.files;book=candidate;active=id;history.clear();testMap=null;assetsDirty=true;
    Object.assign(options,{player:false,selected:'',tool:'select',day:false,vision:false});
    if(restored){assetsDirty=upgraded;notify('Lokal gespeichert',false)}
    else schedule();
  }
  async function initialize(starter){
    const saved=await restore().catch(()=>null);
    if(saved?.book&&saved.files){await replace(saved,true,starter);return}
    if(starter){await replace(await starter());return}
    const defaults=await Promise.all(stampAssets.map(async path=>[path,await stockImage(path)]));
    await attach(defaults);notify('Lokaler Entwurf',false);
  }
  async function newProject(){
    const base=stampAssets.map(path=>[path,files.get(path)]);
    await replace({book:emptyBook(),files:new Map(base)});
  }
  async function switchMap(id){
    gesture=null;
    const m=book.maps.find(m=>m.id===id);
    if(m)await imageFor(m);
    active=id;options.selected='';testMap=null;options.player=false;options.vision=false;trimImages();schedule();
  }
  async function undo(redo=false){
    const data=history.restore(snapshot(),redo);
    if(!data)return;
    const changed=active!==data.active;
    book=data.book;assetsDirty=true;
    await switchMap(data.active);
    options.selected=data.selected;
    return changed;
  }
  function player(){
    options.player=!options.player;
    testMap=options.player?structuredClone(getMap()):null;
    options.selected='';options.tool='select';options.day=false;
  }
  return {images,options,history,snapshot,save,initialize,replace,newProject,switchMap,undo,player,schedule,imageFor,trimImages,attach,
    template:key=>templateFor(book,key),get pending(){return Boolean(timer)},get book(){return book},get files(){return files},get map(){return getMap()},
    get selected(){return getMap()?.items.find(i=>i.id===options.selected)},
    source:key=>urls.get(key)||key,
    commit,
    changedAssets(){assetsDirty=true}
  };
}
