import {alignTerritory,paintedEdges} from '../Kartenwerkstatt/field-features.mjs';
import {roomAt,collectRoom,shiftRoom} from '../Kartenwerkstatt/room-selection.mjs';
import {checkRooms,inspectRay} from '../Kartenwerkstatt/map-diagnostics.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {emptyBook,newMap,stamps,stampAssets,supplementalAssets,shelves,stampSrc,makeItem,createHistory,fromTemplate,templateFor} from '../Kartenwerkstatt/catalog.mjs';
import {checkedProjection,eachHex,fieldPoint,gridWarning,lightField,placeFieldLight,snapPoint} from '../Kartenwerkstatt/field.mjs';
import {checkBook,readArchive,makeArchive} from '../Kartenwerkstatt/project.mjs';
import {lightPolygon} from '../Kartenwerkstatt/lighting.mjs';
import {hitItem,extent} from '../Kartenwerkstatt/scene.mjs';
import {angle,dragTransform,duplicate,stampBounds,transformable,translated} from '../Kartenwerkstatt/stamp-geometry.mjs';
import {gridRange,references,hexWidth,resizeGrid,sizeFromGrip,snapReference} from '../../AleriaAlmanach/modules/battlefield/field-scale-reference.js';
import {coordinate, sight} from '../../AleriaAlmanach/modules/battlefield/field-geometry.js';
import {dimensions,gridLimits,validGrid,imagePoint,metricPoint,onMap,offsetLimits,distance,hexSteps} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {alignAt,translateGrid,gridChanged} from '../../AleriaAlmanach/modules/battlefield/field-grid-alignment.js';
import {readField} from '../../AleriaAlmanach/modules/battlefield/field-state.js';
import {preparedLayout} from '../../AleriaAlmanach/modules/battlefield/field-prepared.js';
import {visibleWater,visibleFluid} from '../../AleriaAlmanach/modules/battlefield/field-atmosphere.js';
import {tickLights} from '../../AleriaAlmanach/modules/battlefield/field-light.js';

const fresh=()=>newMap('Testraum','maps/test.png',1200,850);
const project=map=>({...emptyBook(),maps:[map]});
test('Rasterversatz bleibt an allen Rändern umkehrbar und verändert weder Entfernung noch Größe',()=>{
  const m=fresh(),a={x:2,y:3},b={x:5,y:2};
  for(const [x,y] of [[.31,-.17],[0,0],[1,1],[-1,-1],[1,-1],[-1,1]]){
    const grid=translateGrid(m,x/100,y/100);
    const moved=translateGrid(grid,x,y);
    assert.ok(validGrid(moved));
    assert.equal(gridChanged(m,moved),!!(x||y));
    assert.deepEqual(dimensions(m),dimensions(moved));
    assert.equal(distance(a,b,m),distance(a,b,moved));
    eachHex(moved,(p,u,v)=>{
      assert.ok(u>=0&&v>=0&&u<=1&&v<=1);
      assert.deepEqual(fieldPoint(moved,{x:u,y:v}),p);
      assert.deepEqual(imagePoint(moved,p),snapReference(moved,{x:u,y:v}));
    });
  }
  assert.equal(m.gridOffset,undefined);
  assert.equal(hexSteps(a,b),3);
  for(let rows=gridLimits.minRows;rows<=gridLimits.maxRows;rows++){
    const bottom=translateGrid({...m,rows},0,1);
    assert.equal(imagePoint(bottom,{x:1,y:rows-1}).y,1);
  }
});

test('An Bildpunkt ausrichten und Größe ändern erhalten Bildposition und Metermaß',()=>{
  const m=fresh(),point={x:.37,y:.59};
  m.items=[makeItem('pillar',point.x,point.y),makeItem('torch',.8,.33)];
  const items=structuredClone(m.items),grid=alignAt(m,point);
  const delta=snapPoint(grid,point);
  assert.ok(Math.hypot(point.x-delta.x,point.y-delta.y)<1e-10);
  assert.deepEqual(grid.items,items);
  assert.equal(grid.metresPerHex,m.metresPerHex);
  const {field,bindings}=checkedProjection(grid);
  assert.deepEqual(field.gridOffset,grid.gridOffset);
  assert.deepEqual(field.objects[0],{...fieldPoint(grid,point),traced:true,kind:'wall',feature:'pillar'});
  const lamp=fieldPoint(grid,m.items[1]);
  assert.deepEqual({x:bindings[0].x,y:bindings[0].y},lamp);
  assert.deepEqual(fieldPoint(field,items[1]),lamp);
  assert.deepEqual(preparedLayout(field,readField(field)).gridOffset,grid.gridOffset);
  assert.equal(gridChanged(grid,alignAt(grid,point)),false);
  const resized={...grid,...resizeGrid(m.width/m.height,m.cols-1)};
  assert.notEqual(resized.cols,grid.cols);
  assert.deepEqual(checkedProjection(resized).field.gridOffset,grid.gridOffset);
  assert.deepEqual(resized.items,items);
  assert.equal(resized.metresPerHex,m.metresPerHex);
});

test('Ausrichten warnt vor blockierten oder zusammenfallenden Startfeldern wie der Export',()=>{
  const m=fresh(),p={x:3,y:2},a=imagePoint(m,p),dx=.34/dimensions(m).width;
  m.items=[makeItem('party',a.x+dx,a.y),makeItem('pillar',a.x+2*dx,a.y)];
  assert.equal(gridWarning(m),'');
  const shifted=translateGrid(m,dx,0);
  assert.equal(gridWarning(shifted),checkedProjection(shifted).warnings[0]);
  assert.match(gridWarning(shifted),/Startfeld D3 ist blockiert/);
  shifted.items[1]=makeItem('enemy',a.x+2*dx,a.y);
  assert.match(gridWarning(shifted),/Mehrere Startpunkte auf D3/);
  assert.equal(checkedProjection(shifted).field.entries.length,1);
});

test('Rasterversatz wird in beiden Importwegen geprüft und bleibt bei alten Karten optional',()=>{
  const m=fresh(),{field}=checkedProjection(m);
  assert.ok(!Object.hasOwn(readField(field),'gridOffset'));
  for(const gridOffset of [null,1,[0,0],{}, {x:'1',y:0},{x:NaN,y:0},{x:0,y:Infinity},
    {x:offsetLimits.x+.01,y:0},{x:0,y:-offsetLimits.y-.01}]){
    assert.throws(()=>checkBook(project({...m,gridOffset})));
    assert.throws(()=>readField({...field,gridOffset}));
  }
  assert.deepEqual(readField({...field,gridOffset:{x:.2,y:.1,other:true}}).gridOffset,{x:.2,y:.1});
});
const load=name=>readFile(new URL('../Kartenwerkstatt/'+name,import.meta.url));
test('Säulen bleiben beim Übertragen massive Hindernisse mit eigenem Namen',()=>{
  const m=fresh();
  const item=makeItem('pillar',.5,.5);
  m.items.push(item);
  assert.deepEqual(checkedProjection(m).field.objects,[{...fieldPoint(m,item),traced:true,kind:'wall',feature:'pillar'}]);
  item.obstacle='cover';
  assert.equal(checkedProjection(m).field.objects[0].feature,undefined);
});

test('Halbhohe Abschnitte heben die Schussblockade von Säulen und Mauern in keiner Ebenenfolge auf',()=>{
  const map={...fresh(),movement:'hex'};
  const low=makeItem('wall',.5,.5,{barrier:'low'});
  const p=fieldPoint(map,low), left={...p,x:p.x-1}, right={...p,x:p.x+1};
  map.items=[low];
  assert.ok(sight(checkedProjection(map).field,left,right).cover);
  for(const solid of [makeItem('pillar',.5,.5,{barrier:'solid'}),makeItem('wall',.5,.5)]){
    for(const pair of [[low,solid],[solid,low]]){
      map.items=pair;
      const {field,warnings}=checkedProjection(map);
      assert.equal(field.objects[0].kind,'wall');
      assert.equal(sight(field,left,right).obstacle.kind,solid.type);
      assert.equal(warnings.length,1);
      assert.ok(warnings[0].includes(coordinate(p)));
    }
  }
});

test('Jeder Stamp hat eine eigene transparente PNG und eine gültige Vorgabe',async()=>{
  assert.equal(new Set(stamps.map(d=>d.src)).size,36);
  assert.equal(new Set(stamps.map(d=>d.id)).size,stamps.length);
  const m=fresh();
  for(const entry of stamps){
    assert.ok(Object.hasOwn(shelves,entry.shelf||entry.group));
    const data=await load(entry.src);
    assert.equal(data.toString('ascii',1,4),'PNG');
    assert.equal(data[25],6);
    m.items.push(makeItem(entry.id,.25,.5));
  }
  checkBook(project(m));
  const result=checkedProjection(m);
  assert.equal(result.bindings.length,4);
  assert.equal(result.field.lights.length,4);
});
test('Dungeon-Stamps unterscheiden Behälter, halbhohe Deckung und reine Mechanikmotive',()=>{
  const additions=stamps.filter(d=>supplementalAssets.includes(d.src));
  assert.equal(additions.length,20);
  assert.deepEqual(additions.filter(d=>d.group==='loot').map(d=>d.id),['reliquary','satchel','basket','offering']);
  const placed=additions.map(d=>fromTemplate(d,.2,.4));
  assert.deepEqual(placed.filter(i=>i.casts&&i.barrier==='low'&&i.obstacle==='cover').map(i=>i.type),['column','font','deadfall']);
  assert.ok(placed.every(i=>!i.trigger&&!i.status&&!i.source&&!i.contents.length));
});
test('Wandfackel und Feuerschale schalten ihre eigene Grafik bei gleichbleibendem Stamp',async()=>{
  assert.equal(new Set(stampAssets).size,38);
  const own={id:'custom_torch',src:'tokens/own.png',litSrc:'stamps/torch-lit.png'};
  assert.equal(stampSrc(own,true),own.src);
  for(const stamp of stamps){
    const unlit=stampSrc(stamp,false),lit=stampSrc(stamp,true);
    assert.equal(unlit,stamp.src);
    if(!['torch','brazier'].includes(stamp.id)){
      assert.equal(lit,unlit);
      continue;
    }
    const a=await load(unlit),b=await load(lit);
    assert.notDeepEqual(a,b);
    assert.equal(b.toString('ascii',1,4),'PNG');
    assert.equal(b[25],6);
    assert.equal(a.readUInt32BE(16),b.readUInt32BE(16));
    assert.equal(b.readUInt32BE(20),a.readUInt32BE(20)*(1+(stamp.litExtension||0)));
  }
});
test('Die brennende Spitze einer gedrehten Fackel ist in der Spieleransicht anklickbar',()=>{
  const m=fresh(),item=makeItem('torch',.5,.5,{size:5,rotation:90});
  m.items=[item];
  const tip={x:.5+extent(item,m)*.68/m.width,y:.5};
  assert.equal(hitItem(m,tip,1,true),item);
  item.on=false;
  assert.equal(hitItem(m,tip,1,true),undefined);
});

test('Alle Hexmittelpunkte und die Kartenränder verwenden das Kampfraster',()=>{
  const m=fresh();
  let n=0;
  eachHex(m,(cell,x,y)=>{assert.deepEqual(fieldPoint(m,{x,y}),cell);n++});
  assert.equal(n,m.cols*m.rows);
  assert.deepEqual(fieldPoint(m,{x:1,y:1}),{x:m.cols-1,y:m.rows-1});
  assert.deepEqual(fieldPoint(m,{x:0,y:0}),{x:0,y:0});
});
test('Schalter, Brenndauer und Rohwerte gelten pro Quelle, auch auf demselben Hex',()=>{
  const m={...fresh(),movement:'hex'},torch=makeItem('torch',.5,.5,{seconds:6,radius:14}),lantern=makeItem('lantern',.5,.5,{on:false,seconds:6});
  m.items.push(torch,lantern,makeItem('brazier',.5,.5,{hidden:true}));
  const {field,bindings}=checkedProjection(m);
  assert.equal(bindings.length,2);
  assert.equal(field.lights.length,1);
  const {x,y}=fieldPoint(m,torch);
  const read=lightField(field);
  assert.equal(read.at({x:x+2,y}),'bright');
  assert.equal(read.at({x:x+4,y}),'dim');
  assert.equal(read.at({x:x+5,y}),'dark');
  placeFieldLight(field,lantern,true);placeFieldLight(field,lantern,true);
  assert.equal(field.lights.length,2);
  tickLights(field,6);
  assert.equal(field.lights.length,1);
  assert.equal(field.lights[0].owner,'stamp:'+torch.id);
  assert.equal(field.lights[0].seconds,0);
  assert.equal(bindings.find(b=>b.id===torch.id).seconds,0);
  placeFieldLight(field,torch,false);
  assert.equal(lightField(field).at({x,y}),'dark');
});
test('Freie Karte prüft Fackellicht und Deckung an der genauen Position nach dem Übertragen',()=>{
  const map=fresh(),lamp=makeItem('torch',.326,.5);
  map.items.push(lamp);
  const transfer=()=>readField(JSON.parse(JSON.stringify(checkedProjection(map).field)));
  const field=transfer(),source=field.lights[0],origin=metricPoint(field,source);
  assert.equal(field.movement,'free');
  assert.equal(source.u,lamp.x);
  const at=d=>onMap(field,{...origin,x:origin.x+d});
  const near=at(2.99),far=at(3.01),light=lightField(field);
  assert.equal(coordinate(near),coordinate(far));
  assert.equal(light.at(near),'bright');
  assert.equal(light.at(far),'dim');
  const wall=makeItem('wall',.346,.4,{x2:.346,y2:.6,barrier:'low'});
  map.items.push(wall);
  const low=transfer();
  assert.ok(sight(low,source,near).cover);
  assert.equal(lightField(low).at(near),'dim');
  wall.barrier='solid';
  const full=transfer();
  assert.ok(sight(full,source,near).blocked);
  assert.equal(lightField(full).at(near),'dark');
});
test('Eine Mauer begrenzt Lichtstrahlen und die Sicht im Regelwerk',()=>{
  const m=fresh(),flame=makeItem('torch',.5,.5);
  const here=fieldPoint(m,flame);
  m.items.push(flame);
  eachHex(m,(p,x,y)=>{
    if(p.x===here.x+1&&p.y===here.y)m.items.push(makeItem('wall',x,y-.1,{x2:x,y2:y+.1}));
  });
  for(const movement of ['hex','free'])assert.equal(lightField(checkedProjection({...m,movement}).field).at({x:here.x+2,y:here.y}),'dark');
  const polygon=lightPolygon(0,0,10,[[4,-12,4,12]]);
  assert.ok(polygon.every(([x])=>x<=4.001));
  assert.ok(polygon.some(([x])=>x<-9.9));
  assert.equal(lightPolygon(0,0,5,[[7,-2,7,2]]),null);
});
test('Schatten werden als Zonen übernommen, verborgene Aufgaben sind keine Gegenstände',()=>{
  const m=fresh(),task=makeItem('trap',.5,.5,{secret:true,note:'Nur prüfen'});
  m.ambient='bright';m.items.push(makeItem('shadow',.5,.5),task);
  const {field,notes}=checkedProjection(m);
  assert.equal(lightField(field).at(fieldPoint(m,task)),'dark');
  assert.equal(field.loot.length,0);
  assert.equal(notes[0].note,task.note);
  assert.equal(hitItem(m,task,1,true),undefined);
  assert.equal(hitItem(m,task,1).id,task.id);
  assert.ok(!JSON.stringify(field).includes(task.note));
});
test('Fehlerhafte Positionen, doppelte IDs und externe Pfade werden abgelehnt',()=>{
  const m=fresh();m.items=[makeItem('book',-.5,.2)];
  assert.throws(()=>checkBook(project(m)));
  m.items[0].x=.3;m.items.push({...m.items[0]});
  assert.throws(()=>checkBook(project(m)));
  m.items=[];m.src='maps/../karte.png';
  assert.throws(()=>checkBook(project(m)));
});
test('Rückgängig und Wiederholen bleiben begrenzt, eine Abzweigung löscht den Vorlauf',()=>{
  const h=createHistory(2);
  h.add(1);h.add(2);h.add(3);
  assert.equal(h.restore(4),3);assert.equal(h.restore(3),2);assert.equal(h.undoable,false);
  assert.equal(h.restore(2,true),3);
  h.add(3);assert.equal(h.redoable,false);
});
async function zipLibrary(){
  const code=await readFile(new URL('../../Stammbäume/vendor/jszip/3.10.1/jszip.min.js',import.meta.url),'utf8');
  const scope={setTimeout,clearTimeout,setImmediate,Uint8Array,ArrayBuffer,Promise,TextEncoder,TextDecoder,Buffer};
  runInNewContext(code,scope);
  return scope.JSZip;
}
test('Das Archiv beschreibt beide Schaltbilder und akzeptiert alte Projekte ohne die neuen PNGs',async()=>{
  const m=fresh(),Zip=await zipLibrary();
  m.items=[makeItem('torch',.3,.5),makeItem('brazier',.7,.5,{on:false})];
  const data=await makeArchive(Zip,project(m),key=>load(key===m.src?'stamps/plate.png':key));
  const zip=await Zip.loadAsync(data);
  const catalog=JSON.parse(await zip.file('stamps/catalog.json').async('text'));
  const current=await readArchive(Zip,data);
  for(const entry of catalog.filter(d=>d.litSrc)){
    assert.deepEqual(Buffer.from(await current.files.get(entry.litSrc).arrayBuffer()),await load(entry.litSrc));
    zip.remove(entry.litSrc);
    delete entry.litSrc;
    delete entry.litExtension;
  }
  zip.file('stamps/catalog.json',JSON.stringify(catalog));
  const legacy=await readArchive(Zip,await zip.generateAsync({type:'uint8array'}));
  assert.deepEqual(legacy.book,current.book);
  assert.equal(legacy.files.size,current.files.size-2);
  for(const name of supplementalAssets)zip.remove(name);
  zip.file('stamps/catalog.json',JSON.stringify(catalog.filter(entry=>zip.file(entry.src))));
  const original=await readArchive(Zip,await zip.generateAsync({type:'uint8array'}));
  assert.deepEqual(original.book,current.book);
  assert.equal(original.files.size,current.files.size-22);
  zip.remove('stamps/torch.png');
  await assert.rejects(readArchive(Zip,await zip.generateAsync({type:'uint8array'})),/Bilddatei/);
});

test('Farbintensität bleibt eine Darstellungseinstellung ohne Einfluss auf Sicht und Lichtregelsatz',()=>{
  const m=fresh();
  m.items.push(makeItem('torch',.5,.5));
  const standard=checkedProjection(m).field;
  for(const lightTint of [0,45,100]){
    const map={...m,lightTint};
    checkBook(project(map));
    assert.deepEqual(checkedProjection(map).field,standard);
  }
  for(const lightTint of [-1,101,'50',null,NaN])assert.throws(()=>checkBook(project({...m,lightTint})),/Farbintensität/);
});

test('ZIP bewahrt Originaldateien, Lichtfärbung, Beute, Notizen und ausgeschaltete Lampen',async()=>{
  const m=fresh(),Zip=await zipLibrary();
  m.lightTint=45;
  m.gridOffset={x:.26,y:-.09};
  m.items.push(makeItem('cache',.5,.55,{contents:[{line:'a',id:'objekt',title:'Münze',quantity:7}]}),
    makeItem('riddle',.5,.5,{trigger:'use',note:'Später ausarbeiten.'}),makeItem('torch',.6,.6,{on:false}));
  const doc=project(m);
  const data=await makeArchive(Zip,doc,key=>load(key===m.src?'stamps/plate.png':key));
  const result=await readArchive(Zip,data);
  assert.deepEqual(result.book,doc);
  assert.deepEqual(Buffer.from(await result.files.get(m.src).arrayBuffer()),await load('stamps/plate.png'));
  const zip=await Zip.loadAsync(data);
  const meta=JSON.parse(await zip.file('zuordnung/'+m.id+'.json').async('text'));
  assert.deepEqual(JSON.parse(await zip.file('kampfkarte/'+m.id+'.json').async('text')).gridOffset,m.gridOffset);
  assert.match(await zip.file('CODEX.md').async('text'),/Rasterversatz .*0\.26.*-0\.09/);
  assert.equal(meta.loot[0].definitionId,'objekt');
  assert.equal(meta.loot[0].quantity,7);
  assert.equal(meta.bindings[0].on,false);
  const tasks=JSON.parse(await zip.file('aufgaben.json').async('text'));
  assert.equal(tasks.length,1);
  assert.equal(tasks[0].trigger,'use');
  assert.match(await zip.file('CODEX.md').async('text'),/Später ausarbeiten/);
});
test('Über der Kampfgrenze bleibt die Werkstatt vollständig exportierbar',async()=>{
  const m=fresh(),Zip=await zipLibrary();
  m.items=Array.from({length:129},()=>makeItem('torch',.33,.25));
  const data=await makeArchive(Zip,project(m),()=>new Uint8Array([0]));
  const zip=await Zip.loadAsync(data);
  assert.equal(zip.file('kampfkarte/'+m.id+'.json'),null);
  assert.match(await zip.file('CODEX.md').async('text'),/128 aktive/);
  assert.equal((await readArchive(Zip,data)).book.maps[0].items.length,129);
});
test('Projekteigene Stamps bleiben beim richtigen Projekt und können auf mehreren Karten liegen',async()=>{
  const m=fresh(),doc=project(m),Zip=await zipLibrary();
  const stamp={id:'custom_gold',src:'tokens/gold.png',label:'Gold',size:.4};
  doc.tokens.push(stamp);
  assert.equal(templateFor(project(fresh()),stamp.id),undefined);
  m.items.push({...fromTemplate(templateFor(doc,stamp.id),.25,.25),rotation:75,flipX:true,size:2.35});
  doc.maps.push(newMap('Raum 2','maps/raum2.png',900,880));
  doc.maps[1].items.push(fromTemplate(stamp,.75,.73));
  const result=await readArchive(Zip,await makeArchive(Zip,doc,()=>new Uint8Array([0])));
  assert.deepEqual(result.book,doc);
  assert.ok(result.files.has(stamp.src));
  m.items[0].src='tokens/fremd.png';
  assert.throws(()=>checkBook(doc));
});
test('Ein unlesbares ZIP erhält eine verständliche Fehlermeldung',async()=>{
  await assert.rejects(readArchive(await zipLibrary(),new Uint8Array([0])),/ZIP ist beschädigt/);
});

test('Drehgriff verwendet den Objektmittelpunkt, Umschalt rastet auf volle 15° ein',()=>{
  const item=makeItem('chest',.45,.6,{rotation:170,size:2});
  const pivot={x:100,y:100},start={x:100,y:50};
  assert.deepEqual(dragTransform('rotate',item,pivot,start,{x:150,y:100}),{rotation:-100});
  assert.deepEqual(dragTransform('rotate',item,pivot,start,{x:150,y:100},true),{rotation:-105});
  assert.deepEqual(dragTransform('rotate',item,pivot,start,pivot),{rotation:170});
  assert.deepEqual(dragTransform('resize',item,pivot,start,{x:100,y:25}),{size:3});
  assert.deepEqual(dragTransform('resize',item,pivot,start,pivot),{size:.1});
  assert.equal(item.size,2);
  assert.equal(item.rotation,170);
  assert.equal(angle(-725),-5);
  assert.equal(angle(195),-165);
});

test('Greiffläche und gezeichnete Fackel verwenden dieselbe Drehung und Halterung',()=>{
  const m=fresh(),item=makeItem('torch',.5,.5,{size:6,rotation:90,flipX:true});
  m.items=[item];
  const lit={width:112,height:348},off={width:112,height:274};
  const images=new Map([['stamps/torch-lit.png',lit],['stamps/torch.png',off]]);
  const bounds=stampBounds(item,lit,274);
  assert.equal(bounds.top,-211);
  assert.equal(bounds.top+bounds.height,137);
  const tip={x:.5+extent(item,m)*.68/m.width,y:.5};
  assert.equal(hitItem(m,tip,1,false,images),item);
  assert.equal(hitItem(m,{x:.5,y:.5+extent(item,m)*.4/m.height},1,false,images),undefined);
  item.on=false;
  assert.equal(hitItem(m,tip,1,false,images),undefined);
  assert.equal(stampBounds(item,off,274).top,-137);
});

test('Einrasten nutzt das Kampfraster und Verschieben behält die Wandlänge am Rand',()=>{
  const m=fresh(),item=makeItem('chest',.2,.3);
  const pos=translated(m,item,.413,.255,true);
  const expected=snapPoint(m,{x:.613,y:.555});
  assert.ok(Math.hypot(pos.x-expected.x,pos.y-expected.y)<1e-10);
  assert.deepEqual(fieldPoint(m,pos),fieldPoint(m,{x:.613,y:.555}));
  assert.deepEqual(translated(m,item,-1,1),{x:0,y:1});
  const wall=makeItem('wall',.25,.875,{x2:.75,y2:.625});
  assert.deepEqual(translated(m,wall,1,-1),{x:.5,x2:1,y:.25,y2:0});
  assert.equal(wall.x,.25);
  assert.equal(wall.y,.875);
});

test('Kopien behalten Ausrichtung und eigenen Inhalt. Sperren und Ausblenden verhindern den Zugriff auf Griffe',()=>{
  const m=fresh(),item=makeItem('chest',.5,.6,{rotation:-120,flipX:true,contents:[{line:'a',id:'objekt',title:'Münze',quantity:7}]});
  const copy=duplicate(item);
  assert.notEqual(copy.id,item.id);
  assert.equal(copy.rotation,-120);
  assert.equal(copy.flipX,true);
  copy.contents[0].quantity=1;
  assert.equal(item.contents[0].quantity,7);
  assert.equal(transformable(copy),true);
  assert.equal(transformable({...item,locked:true}),false);
  assert.equal(transformable({...item,hidden:true}),false);
  assert.equal(transformable(makeItem('wall',.1,.4)),false);
  m.items=[copy,item];checkBook(project(m));
  copy.flipX='false';
  assert.throws(()=>checkBook(project(m)));
});

test('Alle fünf Vergleichsfiguren verwenden denselben Rastermaßstab und vorhandene Bilder',async()=>{
  const aspect=1.5,width=1536,cols=47;
  assert.deepEqual(references.map(r=>r.id),['barbas','gawain','bear','troll','giant']);
  assert.equal(references.find(r=>r.id==='gawain').hex,1);
  const target=resizeGrid(aspect,65);
  for(const ref of references){
    assert.ok((await readFile(new URL('../../'+ref.art,import.meta.url))).length>0);
    const start=hexWidth(width,cols)*ref.hex;
    const grid=sizeFromGrip(aspect,width,start*.74,ref);
    assert.ok(grid.cols>cols);
    assert.deepEqual(sizeFromGrip(aspect,width,hexWidth(width,65)*ref.hex,ref),target);
    assert.deepEqual(sizeFromGrip(aspect,width,start,ref),resizeGrid(aspect,cols));
  }
});

test('Raster vergrößern und verkleinern respektiert Bildformat, Feldgrenzen und Koordinaten',()=>{
  for(const aspect of [.6,1,1.5,16/9,2]){
    const {min,max}=gridRange(aspect);
    assert.ok(min<max);
    assert.equal(resizeGrid(aspect,-100).cols,min);
    assert.equal(resizeGrid(aspect,500).cols,max);
    for(let cols=min;cols<=max;cols++){
      const m=resizeGrid(aspect,cols);
      assert.ok(validGrid(m));
      const d=dimensions(m);
      assert.ok(Math.abs(d.width/aspect-d.height)<1);
      const q=fieldPoint(m,{x:.18,y:.84});
      assert.deepEqual(fieldPoint(m,snapReference(m,{x:.18,y:.84})),q);
    }
  }
  assert.equal(coordinate({x:25,y:0}),'Z1');
  assert.equal(coordinate({x:26,y:0}),'AA1');
  assert.equal(coordinate({x:52,y:0}),'BA1');
  assert.equal(coordinate({x:95,y:71}),'CR72');
  assert.ok(!validGrid({cols:gridLimits.maxCols+1,rows:30}));
  assert.ok(!validGrid({cols:30,rows:gridLimits.maxRows+1}));
});

test('Kleinerer Gawain verdichtet ein volles Raster ohne den Spielmaßstab oder die Stamps zu verändern',()=>{
  const m=fresh();
  Object.assign(m,{cols:48,rows:36,metresPerHex:1.5});
  const lamp=makeItem('torch',.8,.4,{rotation:45});
  m.items.push(lamp);
  const saved=structuredClone(m);
  const current=checkedProjection(m).field;
  Object.assign(m,sizeFromGrip(m.width/m.height,m.width,hexWidth(m.width,48)*.7,references[1]));
  checkBook(project(m));
  const result=checkedProjection(m).field;
  assert.ok(result.cols>48&&result.rows>36);
  assert.deepEqual(result.tokens,[]);
  assert.equal(result.metresPerHex,current.metresPerHex);
  assert.deepEqual(m.items,saved.items);
  assert.ok(result.lights[0].x>current.lights[0].x);
  assert.deepEqual(fieldPoint(m,lamp),{x:result.lights[0].x,y:result.lights[0].y});
});

test('Gerichtetes Licht, Wände, Senke, Wasser und leere Eingänge erreichen die Kampfkarte ohne Notizen',()=>{
  const m=fresh();
  Object.assign(m,{period:'night',setting:'outdoor',paintedLight:'night',rain:20,mist:8,wind:30,windBearing:90});
  m.items=[
    makeItem('torch',.5,.5,{rotation:45,angle:45,bearing:45}),
    makeItem('wall',.3,.3,{x2:.3,y2:.45,barrier:'low'}),
    makeItem('height',.2,.7,{z:-3,shape:'box',size:10,aspect:.4}),
    makeItem('water',.68,.7,{shape:'oval',size:9}),
    makeItem('party',.1,.5),makeItem('enemy',.9,.5,{note:'Geheimer Entwurf',party:'B'})
  ];
  checkBook(project(m));
  const {field,notes}=checkedProjection(m);
  assert.equal(field.lights[0].angle,45);
  assert.equal(field.lights[0].bearing,90);
  assert.ok(field.objects.length>1&&field.objects.every(w=>w.feature==='low'&&w.kind==='cover'));
  assert.ok(field.heights.length>1&&field.heights.every(p=>p.z===-3));
  assert.ok(field.ground.length>1&&field.ground.every(p=>p.kind==='wet'));
  assert.deepEqual(field.tokens,[]);
  assert.deepEqual(field.entries.map(p=>p.side),['party','enemy']);
  assert.equal(field.entries[1].party,'B');
  assert.equal(field.windBearing,90);
  assert.equal(field.rain,20);
  assert.equal(notes.at(-1).note,'Geheimer Entwurf');
  assert.ok(!JSON.stringify(field).includes('Geheimer Entwurf'));
});

test('Wände entlang beider Kartenränder bleiben auf alternierenden Hexreihen durchgehend',()=>{
  const m=fresh();
  Object.assign(m,{cols:13,rows:11});
  eachHex(m,(p,x,y)=>{
    if(p.x!==0&&p.x!==m.cols-1)return;
    if(p.y===1)m.items.push(makeItem('wall',x,y));
    if(p.y===9)Object.assign(m.items[Number(p.x!==0)],{x2:x,y2:y});
  });
  const {field}=checkedProjection(m);
  for(const x of [0,m.cols-1])assert.deepEqual(field.objects.filter(p=>p.x===x).map(p=>p.y),[1,2,3,4,5,6,7,8,9]);
});

test('Gemaltes Wasser bleibt nass und lässt die Karte frei, dynamische Effekte bleiben sichtbar',()=>{
  const m=fresh(),water=makeItem('water',.5,.5,{size:8});
  m.items=[water];
  const cells=()=>checkedProjection(m).field.ground;
  const painted=cells();
  assert.ok(painted.length&&painted.every(p=>p.kind==='wet'&&p.painted&& !visibleWater(p)&& !visibleFluid(p)));
  for(const kind of ['ice','lightning'])assert.ok(visibleFluid({...painted[0],kind}));
  for(const value of [false,undefined]){
    water.painted=value;
    assert.ok(cells().every(p=>visibleFluid(p)&&visibleWater(p)));
  }
  water.painted='true';
  assert.throws(()=>checkBook(project(m)));
});

test('Ältere Fackeln leuchten rundum, fehlerhafte Winkel, Wandarten und Flächen werden abgewiesen',()=>{
  const m=fresh(),lamp=makeItem('torch',.4,.4);
  m.items=[lamp];
  assert.ok(!checkedProjection(m).field.lights[0].angle);
  for(const item of [{...lamp,angle:0},makeItem('wall',.3,.3,{barrier:'bad'}),
    makeItem('water',.4,.4,{shape:'bad'}),makeItem('height',.4,.4,{z:-2000})]){
    assert.throws(()=>checkBook(project({...m,items:[item]})));
  }
});
test('Raumkopie enthält eigene Gruppen, Zielkennungen und Geländefelder',()=>{
  const m=fresh(),door=makeItem('trapdoor',.25,.25,{groupId:'g'});
  const lever=makeItem('lever',.2,.25,{groupId:'g',link:door.id,level:m.id});
  m.items=[door,lever,makeItem('lever',.33,.25,{link:'outside',level:'other'})];
  m.terrain=[{...fieldPoint(m,door),kind:'swim'}];m.fog='personal';
  m.exposure={fire:{when:'enter',damage:4}};
  const room=roomAt(m,{x:.1,y:.1},{x:.4,y:.4});
  const part=collectRoom(m,new Set(room.ids),room.tiles);
  const ids=shiftRoom(m,part,.4,.4,true);
  checkBook(project(m));
  const [a,b,c]=m.items.slice(3);
  assert.deepEqual(ids,[a.id,b.id,c.id]);
  assert.equal(a.groupId,b.groupId);
  assert.notEqual(a.groupId,'g');
  assert.equal(b.link,a.id);
  assert.equal(c.link,undefined);
  assert.equal(m.terrain.length,2);
  const {field}=checkedProjection(m);
  assert.equal(field.fog,'personal');
  assert.equal(field.exposure.fire.damage,4);
  assert.equal(field.fixtures.length,6);
  assert.equal(field.ground.filter(t=>t.painted).length,2);
});
test('Wegprüfung findet abgetrennte Beute, Sicht und Schusslinien enden vor der gleichen Wand',()=>{
  const m=fresh();
  m.cols=16;m.rows=12;m.metresPerHex=1;
  m.items=[makeItem('party',.1,.5),makeItem('cache',.75,.5),makeItem('trap',.3,.5,{rule:'trap'})];
  m.terrain=Array.from({length:m.rows},(_,y)=>({x:7,y,kind:'wall'}));
  const {field}=checkedProjection(m);
  assert.equal(field.fixtures.length,1);
  assert.equal(field.fixtures[0].kind,'chest');
  const a=field.entries[0],b=fieldPoint(m,m.items[1]);
  assert.match(checkRooms(m,project(m)).messages[0],/1 unerreichbar/);
  assert.match(inspectRay(m,a,b,'shot',false,40,40).messages.join(' '),/Blockiert/);
  assert.ok(inspectRay(m,a,null,'vision',true).marks.has(b.x+','+b.y));
  m.terrain[5].kind='clear';
  // The adjoining tips of these two staggered wall rows leave less than
  // a metre of physical clearance. Only the classic step fits through it.
  assert.match(checkRooms({...m,movement:'hex'},project(m)).messages[0],/0 unerreichbar/);
  assert.match(checkRooms(m,project(m)).messages[0],/1 unerreichbar/);
  m.terrain[6].kind='clear';
  assert.match(checkRooms(m,project(m)).messages[0],/0 unerreichbar/);
});
test('Kollisionspinsel folgt der Karte beim Skalieren und entfernt innere Schattenkanten',()=>{
  const map=fresh(),solid=[],low=[];
  map.terrain=[{x:3,y:3,kind:'wall'},{x:4,y:3,kind:'wall'},{x:5,y:4,kind:'low'}];
  paintedEdges(map,solid,low);
  assert.equal(solid.length,10);
  assert.equal(low.length,6);
  const larger={...map,cols:map.cols*2,rows:map.rows*2};
  alignTerritory(map,larger);
  assert.ok(larger.terrain.length>3);
  assert.ok(larger.terrain.some(p=>p.kind==='low'&&p.x>=9));
});
