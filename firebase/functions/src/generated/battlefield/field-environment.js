// Authoring and runtime share these units, bounds and clock presets.
// Weather is presentation only. Painted water is the existing wet surface.
export const seasonsOfDay={manual:'Eigene Werte',day:'Tag',dusk:'Dämmerung',night:'Nacht'};
export const locations={dungeon:'Innenraum / Dungeon',outdoor:'Freiland'};
export const paintedLight={day:'Bei Tag gemalt',night:'Bei Nacht gemalt'};
export const apertures=[15,30,45,60,90,120,180,270,360];
export const bearing=n=>((n%360)+360)%360;
export const lightShape=(angle=360,direction=0)=>{
  if(!Number.isFinite(angle)||angle<1||angle>360||!Number.isFinite(direction)||Math.abs(direction)>360)
    throw Error('Ungültiger Lichtwinkel.');
  return angle===360?{}:{angle,bearing:bearing(direction)};
};
export function inBeam(source,x,y){
  if(!source.angle||source.angle===360||!x&&!y)return true;
  const a=(source.bearing||0)*Math.PI/180;
  return x*Math.sin(a)-y*Math.cos(a)+1e-8>=Math.hypot(x,y)*Math.cos(source.angle*Math.PI/360);
}
export function readEnvironment(input){
  const result={};
  for(const [key,allowed] of Object.entries({period:seasonsOfDay,setting:locations,paintedLight})){
    if(input[key]===undefined)continue;
    if(typeof input[key]!=='string'||!Object.hasOwn(allowed,input[key]))throw Error('Ungültiges Kartenklima.');
    result[key]=input[key];
  }
  for(const key of ['darkness','mist','wind','rain','windBearing']){
    const n=input[key];
    if(n===undefined)continue;
    if(!Number.isFinite(n)||n<0||n>(key==='windBearing'?360:100))throw Error('Ungültiger Wert für Wetter oder Licht.');
    result[key]=n;
  }
  return result;
}
export function setPeriod(map,period){
  map.period=period;
  if(period==='manual')return;
  map.ambient=({day:'bright',dusk:'dim',night:'dark'})[period];
  const painted=map.paintedLight==='night';
  map.darkness=(painted?{day:0,dusk:10,night:24}:{day:0,dusk:34,night:70})[period];
}
export const brightnessFilter=(map,nightSight=false)=>map.paintedLight==='night'
  ? (nightSight||map.period==='day'?'brightness(1.7) saturate(1.1)':map.period==='dusk'?'brightness(1.24)':'none')
  : 'none';
export const weatherActive=map=>!!(map.wind||map.mist||map.rain);
export const wallTypes={solid:'Massiv',low:'Halbhoch · Deckung',window:'Lichtöffnung',mirror:'Spiegelnde Wand'};
export function barrier(p,mode='solid'){
  if(!Object.hasOwn(wallTypes,mode))throw Error('Unbekannte Wandart.');
  const pos={x:p.x,y:p.y};
  if(mode==='low')return {...pos,kind:'cover',feature:'low'};
  return {...pos,kind:'wall',...(mode==='solid'?{}:{feature:mode})};
}
export function readBarrier(o){
  if(o.feature==='low'&&o.kind==='cover')return barrier(o,'low');
  if(['window','mirror'].includes(o.feature)&&o.kind==='wall')return barrier(o,o.feature);
  return {kind:o.kind};
}
