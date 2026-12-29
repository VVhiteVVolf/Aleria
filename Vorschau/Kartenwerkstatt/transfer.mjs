import { importPicture, linkedPicture, makeArchive, readArchive } from './project.mjs';
import {checkedProjection,projectField} from './field.mjs';
import {picture} from './scene.mjs';
import {dialogBody,ioMenu} from './workbench.mjs';
import {btn,esc} from './icons.mjs';

// Optional, self-contained file edition. The regular page has no embedded project.
export function embeddedProject(){
  const pack=document.getElementById('workshop-project');
  if(!pack||location.protocol!=='file:')return null;
  return ()=>{
    const encoded=pack.textContent.trim();
    const data=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    pack.remove();
    return readArchive(window.JSZip,data);
  };
}
function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name.replace(/[\\/:*?"<>|]/g,'-');a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function transfers(ui,s){
  const files=document.querySelector('#pictures'),archive=document.querySelector('#archive');
  const tokens=document.querySelector('#tokens');
  let pending;
  async function addTokens(list){
    if(!list.length)return;
    if((s.book.tokens?.length||0)+list.length>200)throw Error('Bis zu 200 eigene Stamps pro Projekt.');
    const extra=[],files=[];
    for(const file of list){
      const {map,blob}=await importPicture(file,file.name);
      if(map.width*map.height>4200000)throw Error('Bitte Stamps bis etwa 2.048 × 2.048 Pixel verwenden.');
      const src=map.src.replace('maps/','tokens/');
      extra.push({id:'custom_'+map.id,src,label:map.name,size:1.5});files.push([src,blob]);
    }
    const before=s.snapshot();
    await s.attach(files);
    (s.book.tokens??=[]).push(...extra);
    s.commit(before);ui.side();ui.refresh();
    if(s.map)ui.tool(extra[0].id);
  }
  tokens.addEventListener('change',()=>{
    const list=[...tokens.files];tokens.value='';ui.run(()=>ui.busy('Stamps werden eingelesen …',()=>addTokens(list)));
  });
  async function append(images){
    if(!images.length)return;
    if(s.book.maps.length+images.length>80)throw Error('Bis zu 80 Karten pro Projekt.');
    const before=s.snapshot();
    await s.attach(images.map(({map,blob})=>[map.src,blob]));
    s.book.maps.push(...images.map(row=>row.map));
    await s.switchMap(images[0].map.id);
    s.options.tool='select';s.commit(before);ui.refresh(true);
  }
  async function switchProject(destination){
    if(!await s.save())throw Error('Sichere deinen Entwurf als ZIP, bevor du das Projekt wechselst.');
    location.assign(destination);
  }
  async function openFiles(list){
    if(!list.length)return;
    if(list.length===1&&/\.zip$/i.test(list[0].name)){
      pending=list[0];
      if(!s.map&&!s.book.tokens?.length&&!s.book.catalog.length)return importZip();
      return ui.dialog(dialogBody('Projekt wechseln?',`<p>„${esc(pending.name)}“ ersetzt den lokalen Entwurf. Sichere ihn zuvor als ZIP, wenn du ihn behalten möchtest.</p>
      ${btn('download','save','Entwurf sichern','Bisheriges Projekt exportieren','class="wide"')}
      ${btn('replace','open','Projekt laden','Projekt ersetzen','class="wide primary"')}`));
    }
    await ui.busy('Karten werden eingelesen …',async()=>{
      const images=[];
      for(const file of list)images.push(await importPicture(file,file.name));
      await append(images);
    });
  }
  async function importZip(){
    await ui.busy('Projekt wird geprüft …',async()=>{
      const data=await readArchive(window.JSZip,await pending.arrayBuffer());
      await s.replace(data);pending=null;ui.refresh(true);
      ui.toast('Projekt geöffnet · '+s.book.maps.length+' Karten');
    });
  }
  async function exportZip(){
    await ui.busy('Projekt wird gepackt …',async progress=>{
      const book=structuredClone(s.book);
      const buffer=await makeArchive(window.JSZip,book,async name=>s.files.get(name).arrayBuffer(),async m=>{
        await s.imageFor(m);
        const preview=await picture(m,s.images,1400,false,s.options.lightPaint);
        s.trimImages();
        return preview.arrayBuffer();
      },progress);
      download(new Blob([buffer],{type:'application/zip'}),book.title+'.aleria.zip');
      ui.toast('Projekt-ZIP mit '+book.maps.length+' Karten erstellt');
    });
  }
  for(const field of [files,archive])field.addEventListener('change',()=>{
    const list=[...field.files];field.value='';ui.run(()=>openFiles(list));
  });
  const workspace=document.querySelector('#workspace');
  workspace.addEventListener('dragover',e=>{e.preventDefault();workspace.classList.add('drop')});
  workspace.addEventListener('dragleave',()=>workspace.classList.remove('drop'));
  workspace.addEventListener('drop',e=>{
    e.preventDefault();workspace.classList.remove('drop');
    if(e.dataTransfer.files.length&&!s.options.player&&!workspace.closest('.probing'))ui.run(()=>openFiles([...e.dataTransfer.files]));
  });
  return {
    tokens:()=>tokens.click(),
    workshop:()=>switchProject('./index.html'),
    dungeons:()=>switchProject('./index.html?projekt=dungeons'),
    newProject:()=>ui.dialog(dialogBody('Neues Projekt beginnen?',`<p>Der lokale Entwurf wird ersetzt. Sichere ihn zuerst als ZIP, wenn du später daran weiterarbeiten möchtest.</p>
      ${s.map?btn('download','save','Entwurf sichern','Bisheriges Projekt exportieren','class="wide"'):''}
      ${btn('resetBook','plus','Arbeitsfläche leeren','Leeres Projekt beginnen','class="wide primary"')}`)),
    resetBook:async()=>{await s.newProject();ui.close();ui.refresh(true)},
    add:()=>ui.dialog(ioMenu('add',true)),open:()=>ui.dialog(ioMenu('open',true)),
    export:()=>ui.dialog(ioMenu('export',!!s.map,s.map?projectField(s.map).warnings:[])),download:exportZip,
    photos:()=>{ui.close();files.click()},import:()=>{ui.close();archive.click()},replace:importZip,
    url:()=>ui.dialog(dialogBody('Bildlink laden',`<p>Das Bild wird einmalig abgerufen. Der Link und seine Zugangsparameter werden nicht gespeichert.</p><input type="url" aria-label="Bildlink" id="url" placeholder="https://…" autofocus>${btn('fetch','link','Bild holen','Karte laden','class="wide primary"')}`)),
    fetch:()=>{const url=document.querySelector('#url').value;return ui.busy('Bild wird geladen …',async()=>append([await linkedPicture(url)]))},
    terrainJson(){
      const {field,warnings}=checkedProjection({...s.map,items:s.map.items.map(i=>({...i,contents:[]}))});
      if(!field)throw Error('Zu viele Lichtquellen für die Kampfkarte.');
      const json=new Blob([JSON.stringify(field,null,2)],{type:'application/json'});
      download(json,s.map.name+'.kampfkarte.json');ui.close();
      if(warnings.length)ui.toast(warnings[0]);
    },
    baseImage:()=>ui.busy('Grundbild wird gerendert …',async()=>{
      const map={...s.map,items:s.map.items.map(i=>i.source?{...i,on:false}:i)};
      download(await picture(map,s.images,Infinity,true),s.map.name+'.grundbild.png');
    }),
    png:()=>ui.busy('Kartenbild wird gerendert …',async()=>download(await picture(s.map,s.images,Infinity,false,s.options.lightPaint),s.map.name+'.png'))
  };
}
