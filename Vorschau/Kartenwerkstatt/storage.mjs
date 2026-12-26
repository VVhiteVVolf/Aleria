import {dungeonSlot} from './dungeon-project.mjs';
// Store binary assets separately. Moving a stamp only writes the small scene description.
let connection;
function database(){
  return connection??=new Promise((resolve,reject)=>{
    const suffix=location.protocol==='file:'?':'+location.pathname:dungeonSlot()?':dungeons':'';
    const req=indexedDB.open('aleria-kartenwerkstatt'+suffix,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('session');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
export async function restore(){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('session','readonly'),store=tx.objectStore('session');
    const doc=store.get('draft'),files=store.get('assets');
    tx.oncomplete=()=>resolve(doc.result&&{...doc.result,files:files.result});
    tx.onabort=()=>reject(tx.error);
  });
}
export async function persist(draft,files){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('session','readwrite'),store=tx.objectStore('session');
    store.put(draft,'draft');
    if(files)store.put(files,'assets');
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error);
  });
}

// Same origin and file scope as the draft. Checkpoints include the binary dependencies,
// so restoring also works after switching projects or replacing a background.
export async function versionStore(action,key,value){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('session',action==='write'?'readwrite':'readonly');
    const store=tx.objectStore('session');
    const index=store.get('versions');
    let result;
    index.onsuccess=()=>{
      const list=index.result||[];
      if(action==='write'){
        store.add(value,'version:'+key);
        store.put([{key,title:value.book.title,date:Date.now()},...list],'versions');
      }else if(action==='read'){
        const request=store.get('version:'+key);
        request.onsuccess=()=>{result=request.result};
      }else result=list;
    };
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(tx.error);
  });
}
