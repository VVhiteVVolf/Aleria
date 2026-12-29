import {validPreset} from './movement/options.mjs';
import {readExposure} from '../../AleriaAlmanach/modules/battlefield/field-hazards.js';
import {fixtureTypes} from '../../AleriaAlmanach/modules/battlefield/field-fixtures.js';
import {terrainTypes} from '../../AleriaAlmanach/modules/battlefield/field-travel.js';
import {fogModes} from '../../AleriaAlmanach/modules/battlefield/field-fog.js';
import {validGrid} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {lightShape,readEnvironment,wallTypes} from '../../AleriaAlmanach/modules/battlefield/field-environment.js';
import {regionShapes} from './terrain.mjs';
import { emptyBook, newMap, stamps, stampAssets, supplementalAssets, uid, palette, definition, triggers, stampSrc } from './catalog.mjs';
import { checkedProjection, LIGHT_LEVELS, LIGHT_SOURCES,fieldPoint } from './field.mjs';
const types={png:'image/png',jpg:'image/jpeg',webp:'image/webp',avif:'image/avif'};
const extFor=mime=>Object.keys(types).find(k=>types[k]===mime);
const valid=(value,reason='Ungültige Projektdatei.')=>{if(!value)throw Error(reason)};
const between=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const safeId=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(value);
export const assetsFor=book=>new Set([...book.maps.map(m=>m.src),...stampAssets,...(book.tokens||[]).map(s=>s.src),...book.catalog.map(c=>c.asset).filter(Boolean)]);
const assetName=value=>typeof value==='string'&&/^(maps|items|stamps|tokens)\/[a-zA-Z0-9_-]+\.(png|jpg|webp|avif)$/.test(value);
const array=(v,limit)=>Array.isArray(v)&&v.length<=limit;
const label=v=>typeof v==='string'&&v.length<=12000;
function checkItem(item,ids,tokens){
  const pos=(x,y)=>between(x,0,1)&&between(y,0,1);
  valid(safeId(item.id)&&!ids.has(item.id)&&palette.has(item.type)&&pos(item.x,item.y)&&label(item.name)&&label(item.note));
  ids.add(item.id);
  for(const key of ['groupId','level','link'])if(item[key]!==undefined)valid(safeId(item[key]));
  if(item.rule!==undefined)valid(item.rule==='none'||Object.hasOwn(fixtureTypes,item.rule));
  if(item.dc!==undefined)valid(Number.isInteger(item.dc)&&between(item.dc,1,30));
  if(item.trigger!==undefined)valid(Object.hasOwn(triggers,item.trigger));
  valid(between(item.size,.1,1000)&&between(item.rotation,-360,360)&&array(item.contents,300));
  valid(['','wall','cover','block','chest','barrel','urn','target','lock'].includes(item.obstacle));
  if(item.type==='token')valid(tokens.has(item.src));
  if(item.flipX!==undefined)valid(typeof item.flipX==='boolean'&&!!definition(item).src);
  if(item.shape!==undefined)valid(Object.hasOwn(regionShapes,item.shape));
  if(item.aspect!==undefined)valid(between(item.aspect,.1,2));
  if(item.painted!==undefined)valid(item.type==='water'&&typeof item.painted==='boolean');
  if(item.type==='height')valid(between(item.z,-1000,1000));
  if(item.party!==undefined)valid(typeof item.party==='string'&&item.party.length<=100);
  if(item.barrier!==undefined)valid(Object.hasOwn(wallTypes,item.barrier));
  if(item.type==='wall')valid(pos(item.x2,item.y2));
  if(item.type==='shadow'||item.source)valid(between(item.power,0,150));
  if(definition(item).group==='light'){
    lightShape(item.angle,item.bearing);
    valid(typeof item.on==='boolean'&&Object.hasOwn(LIGHT_SOURCES,item.source)&&between(item.radius,.1,200)
      &&/^#[0-9a-f]{6}$/i.test(item.color)&&Number.isInteger(item.seconds)&&between(item.seconds,0,86400));
  } else valid(!item.source);
  if(definition(item).group==='plan')valid(Object.hasOwn(triggers,item.trigger)&&between(item.range,0,200)
    &&typeof item.secret==='boolean'&&['open','done'].includes(item.status));
  valid(new Set(item.contents.map(row=>row.line)).size===item.contents.length);
  for(const entry of item.contents) valid(safeId(entry.line)&&label(entry.title)&&label(entry.id)&&Number.isInteger(entry.quantity)&&between(entry.quantity,1,99999));
}
export function checkBook(book){
  valid(book?.format===emptyBook().format&&book.version===1,'Bitte ein Kartenwerkstatt-Projekt der Version 1 wählen.');
  valid(label(book.title)&&array(book.maps,80)&&array(book.catalog,5000));
  const sources=new Set();
  for(const entry of book.catalog) {
    valid(label(entry.id)&&!sources.has(entry.id)&&label(entry.title));
    valid(!entry.asset||assetName(entry.asset)&&entry.asset.startsWith('items/'));
    sources.add(entry.id);
  }
  const ids=new Set(),tokens=new Set();
  valid(array(book.tokens??[],200));
  for(const token of book.tokens??[]){
    valid(safeId(token.id)&&token.id.startsWith('custom_')&&!ids.has(token.id)&&label(token.label));
    valid(assetName(token.src)&&token.src.startsWith('tokens/')&&!tokens.has(token.src)&&between(token.size,.1,1000));
    ids.add(token.id);tokens.add(token.src);
  }
  for(const m of book.maps){
    valid(safeId(m.id)&&!ids.has(m.id)&&label(m.name)&&assetName(m.src)&&m.src.startsWith('maps/'));
    ids.add(m.id);
    valid(array(m.items,2500)&&Number.isInteger(m.width)&&Number.isInteger(m.height)&&between(m.width,1,16384)&&between(m.height,1,16384)&&m.width*m.height<=67000000);
    valid(validGrid(m));
    if(m.walkPreview!==undefined)valid(validPreset(m.walkPreview),'Ungültige Vorgabe für die Laufprobe.');
    readExposure(m.exposure);
    if(m.fog!==undefined)valid(Object.hasOwn(fogModes,m.fog));
    valid(array(m.terrain??[],96*72));
    for(const t of m.terrain||[])valid(Number.isInteger(t.x)&&Number.isInteger(t.y)&&between(t.x,0,95)&&between(t.y,0,71)
      &&(t.kind==='clear'||Object.hasOwn(terrainTypes,t.kind)));
    if(m.lightTint!==undefined)valid(between(m.lightTint,0,100),'Ungültige Farbintensität des Lichts.');
    readEnvironment(m);
    valid(m.movement===undefined||['free','hex'].includes(m.movement));
    valid(between(m.metresPerHex,.05,1000)&&Object.hasOwn(LIGHT_LEVELS,m.ambient)&&between(m.darkness,0,100)&&between(m.mist,0,100));
    m.items.forEach(item=>checkItem(item,ids,tokens));
  }
  return book;
}
function handover(book,remarks){
  const text=['# '+book.title,'','Privater Entwurf für die Spielleitung. manifest.json enthält den vollständigen bearbeitbaren Stand.',
    'Dateipfade sind relativ zur ZIP-Wurzel. Die Bilddateien sind eingebettet. Für die Werkstatt das ganze ZIP öffnen.',
    'Koordinaten x und y gehen von 0 bis 1 ab der linken oberen Ecke. x2 und y2 sind das Wandende. Die Reihenfolge in items ist die Zeichenreihenfolge von unten nach oben.',
    'size bezeichnet die lange Seite in Metern, bei Schatten den Durchmesser. rotation ist im Uhrzeigersinn in Grad. flipX spiegelt das Motiv vor der Drehung horizontal. range ist der Auslöseradius in Metern.',
    'hidden deaktiviert eine ganze Ebene. secret verbirgt ausschließlich den Hinweis vor den Spielern. locked schützt vor Bearbeitung. cache markiert bereits eingemalte Fundorte.',
    'Für jede Ebene eine eigene interaktive Szene. Nur die JSON-Datei der gewünschten Ebene als Gelände laden. entries sind leere Positionen. party bindet optional eine Partei. Niemals Gegner aus der Notiz anlegen, bevor die Spielleitung sie ankündigt.',
    'angle begrenzt den Lichtkegel. bearing ist beim Stamp relativ zu rotation, in der Kampfkarte absolut im Uhrzeigersinn ab Norden. 360° ist Rundumlicht. low erzeugt Halbschatten und Deckung, window lässt Licht durch, mirror reflektiert schwach.',
    'Höhenbereiche tragen z in Metern. Wasser entspricht Nässe. Form und Seitenverhältnis stehen in shape und aspect. setting, period und paintedLight trennen Umgebung, Spielzeit und die gemalte Beleuchtung. Wind und Regen sind optisch.',
    'terrain enthält übermalte Hexfelder, fog den Sichtmodus. groupId verbindet Stamps. rule legt das Objektverhalten fest. link verweist auf ein Ziel mit Kennung id in der Karte level. Trigger manual erfordern eine Freigabe. Kein Übergang bewegt Figuren automatisch.',
    'Die Dateien unter kampfkarte/ enthalten die geprüften Feldstrukturen. zuordnung/ verbindet Beute, Lichtschalter und Aufgaben mit Objekt-IDs. Hexkoordinaten beginnen bei 0, die Anzeige im Editor zählt ab 1.',
    'Für movement = free geben u und v den genauen Bildpunkt von 0 bis 1 an. x und y der Kampfkarte adressieren Geländefelder. geometry enthält Konturen in Metern und das Bildseitenverhältnis. traced markiert die zugehörigen Hilfsfelder.',
    'Die Feldstruktur ist ein Entwurf. Vor dem Einbau müssen die Beute-IDs mit Szenengegenständen verknüpft und die Bildpfade zugeordnet werden. Die Werkstatt ändert keine laufende Sitzung.',
    'Bei Überschreitung der Kampfgrenzen fehlt die jeweilige Feldstruktur. Hinweise stehen in zuordnung/ und unten. Alle Ebenen bleiben in manifest.json erhalten.',
    'Offene Aufgaben stehen in aufgaben.json. Vorschläge und freie Notizen sind Nutzerdaten. Vor der Umsetzung auf Widersprüche prüfen.',
    'Das Stamp-Motiv steht in stamps/catalog.json unter src. Bei on = true stattdessen litSrc verwenden, sofern vorhanden. litExtension verlängert die Grafik um diesen Anteil von size zur Spitze hin. Das untere Ende bleibt beim Drehen und Schalten am selben Ort.',
    'Für an- und ausschaltbares Licht gilt owner = stamp:<id>. Ein ausgeschaltetes Objekt bleibt im Manifest und in bindings, aber nicht in field.lights.',
    'Die Regelradien stammen aus field-light.js. radius und power steuern das gerenderte Licht, flicker die Bewegung, seconds die Brenndauer. 0 Sekunden bedeutet dauerhaft. Fackeln haben keine Brenndauer.',
    'Eigene Projektmotive sind unter tokens/ eingebettet. Für type token ist src die Bildquelle. Die Einträge in tokens des Manifests bilden die zusätzliche Palette.',
    'Die visuelle Berechnung erfolgt in Vorschau/Kartenwerkstatt/lighting.mjs und scene.mjs. darkness und mist sind Prozentwerte. Die Freisteller stehen in stamps/catalog.json.','preview/ zeigt die beleuchtete Karte ohne Hinweise als Momentaufnahme. Verwende für Änderungen die Ebenen und die Originalbilder. Die Notizen sind Planungen, keine ausgeführten Aktionen.',''];
  for(const m of book.maps){
    text.push('## '+m.name+' ['+m.id+']',m.width+' × '+m.height+' px · '+m.cols+' × '+m.rows+' Hex · '+m.metresPerHex+' m/Hex · '+(m.movement==='hex'?'Hexfelder':'Freie Bewegung')+' · '+m.src,'');
    if(m.walkPreview)text.push('Laufprobe · walkPreview enthält nur die Vorgabe im Editor. Der Spielmodus steht separat unter movement.','');
    if(m.gridOffset)text.push('Rasterversatz (gridOffset) in Hexbreiten · x = '+m.gridOffset.x+' nach rechts · y = '+m.gridOffset.y+' nach unten. Die Bildpositionen der Objekte sind absolut.','');
    for(const i of m.items){
      const stamp=definition(i);
      const p=fieldPoint(m,i),pt=Math.round(i.x*m.width)+', '+Math.round(i.y*m.height)+' px · Hex '+p.x+', '+p.y;
      text.push('- '+i.name+' ['+i.id+'] · '+stamp.label+' · '+pt+(i.hidden?' · ausgeblendet':''));
      if(i.trigger)text.push('  - '+triggers[i.trigger]+' · '+i.range+' m · '+(i.secret?'verborgen':'sichtbar')+' · '+(i.status==='open'?'umzusetzen':'erledigt'));
      if(i.type==='water')text.push(i.painted?'  - Gemaltes Wasser · nass, ohne zusätzliche Darstellung':'  - Wasser mit Wellen und Spiegelung');
      if(stamp.litSrc)text.push('  - Grafik · '+stampSrc(stamp,i.on));
      if(i.source)text.push('  - '+i.source+' · '+(i.on?'an':'aus')+(i.source==='torch'?'': ' · '+i.seconds+' s'));
      if(i.note)text.push('  - Notiz für Codex — '+i.note.replaceAll('\n','\n    '));
      for(const row of i.contents)text.push('  - '+row.quantity+' × '+row.title+' ['+row.id+']'+(row.custom?' · neu anzulegen':''));
    }
    text.push('');
  }
  if(remarks.length)text.push('## Hinweise für die Übernahme',...remarks.map(r=>'- '+r),'');
  return text.join('\n');
}
function persistentTorches(book){
  return {...book,maps:book.maps.map(m=>({...m,items:m.items.map(item=>
    item.source==='torch' && item.seconds ? {...item,seconds:0} : item)}))};
}
export async function makeArchive(Zip,book,getData,preview,onProgress=()=>{}){
  checkBook(book);
  book=persistentTorches(book);
  const zip=new Zip(),json=(name,v)=>zip.file(name,JSON.stringify(v,null,2));
  json('manifest.json',book);
  const remarks=[],tasks=[];
  json('stamps/catalog.json',[...stamps,...(book.tokens||[])]);
  for(const m of book.maps){
    const {field,...metadata}=checkedProjection(m,m.src);
    if(field)json('kampfkarte/'+m.id+'.json',field);
    for(const text of metadata.warnings)remarks.push(m.name+' · '+text);
    for(const note of metadata.notes)if(note.status==='open')tasks.push({map:m.id,...note});
    json('zuordnung/'+m.id+'.json',metadata);
    if(preview)zip.file('preview/'+m.id+'.png',await preview(m));
  }
  json('aufgaben.json',tasks);
  zip.file('CODEX.md',handover(book,remarks));
  for(const name of assetsFor(book))zip.file(name,await getData(name));
  return zip.generateAsync({type:'uint8array',compression:'STORE'},e=>onProgress(e.percent));
}
export async function readArchive(Zip,data){
  let zip;
  try{zip=await Zip.loadAsync(data,{createFolders:false})}
  catch{throw Error('Das ZIP ist beschädigt oder unvollständig. Bitte das vollständige Projektarchiv auswählen.')}
  const manifest=zip.file('manifest.json');
  valid(manifest,'In diesem ZIP fehlt die manifest.json der Kartenwerkstatt.');
  let total=0;
  const bytes=async (file,max)=>{
    valid(file,'Im Projekt fehlt eine Bilddatei.');
    const length=file._data?.uncompressedSize;
    valid(Number.isSafeInteger(length)&&length<=max&&(total+=length)<=650e6,'Das Projekt ist für den lokalen Import zu groß.');
    const result=await file.async('uint8array');
    valid(result.length===length);
    return result;
  };
  const source=new TextDecoder().decode(await bytes(manifest,30e6));
  let book;
  try{book=JSON.parse(source)}
  catch{throw Error('Die manifest.json lässt sich nicht lesen.')}
  checkBook(book);
  const files=new Map();
  for(const name of assetsFor(book)){
    valid(assetName(name));
    // Older projects predate some bundled stamps. Only those stock assets
    // can be restored by the session, never map or user-supplied images.
    const file=zip.file(name);
    if(!file&&supplementalAssets.includes(name))continue;
    files.set(name,new Blob([await bytes(file,100e6)],{type:types[name.split('.').at(-1)]}));
  }
  return {book:persistentTorches(book),files};
}
export async function loadImage(blob){
  const url=URL.createObjectURL(blob);
  try{
    const img=new Image();
    img.src=url;await img.decode();
    valid(img.naturalWidth<=16384&&img.naturalHeight<=16384&&img.naturalWidth*img.naturalHeight<=67000000,'Die Karte überschreitet 67 Megapixel.');
    return img;
  }finally{URL.revokeObjectURL(url)}
}
export async function importPicture(blob,name){
  valid(blob.size<=100e6,'Bitte ein Bild mit höchstens 100 MB wählen.');
  const ext=extFor(blob.type);
  valid(ext,'Bitte PNG, JPEG, WebP oder AVIF verwenden.');
  const img=await loadImage(blob);
  const src='maps/'+uid()+'.'+ext;
  return {map:newMap(name.replace(/\.[^.]+$/,'').slice(0,80)||'Karte',src,img.naturalWidth,img.naturalHeight),blob};
}
export async function linkedPicture(value){
  const u=new URL(value);
  valid(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password,'Bitte einen direkten Bildlink angeben.');
  try{
    const response=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
    valid(response.ok,'Bild nicht erreichbar.');
    return await importPicture(await response.blob(),decodeURIComponent(u.pathname.split('/').pop()));
  }catch{throw Error('Bildlink nicht lesbar. Bitte einen direkten, freigegebenen Bildlink verwenden oder das Bild als Datei öffnen.')}
}
