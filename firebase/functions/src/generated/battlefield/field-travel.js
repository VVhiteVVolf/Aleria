import {activeConditions} from '../combat/combat-movement.js';
import {unit} from './field-hex.js';

export const terrainTypes=Object.freeze({
  swim:'Tiefes Wasser',jump:'Sprungstelle',climb:'Kletterkante',ramp:'Treppe / Rampe',
  fire:'Feuer',poison:'Giftwolke',lightning:'Elektrizität',ice:'Eis',mud:'Matsch',oil:'Öl',
  difficult:'Schwieriges Gelände',blocked:'Gesperrt',low:'Halbhohe Deckung',wall:'Wand'
});
const difficult=new Set(['ice','oil','mud','rough']);
export function travelTraits(profile){
  const conditions=activeConditions(profile);
  const has=(key,...names)=>profile?.combat?.[key]===true || conditions.some(c=>
    c.mechanics?.[key]===true || [c.id,c.presetId,c.sourceConditionId,c.name].some(v=>names.includes(String(v||'').toLowerCase())));
  return {flight:has('flying','flight','fliegend','flying','fliegen'),
    ride:has('mounted','beritten','mounted'), swim:has('swimming','swimming','schwimmen','wasseratmung mit schwimmtempo')||profile?.combat?.swimSpeed>0,
    leap:has('jumping','jump','sprungkraft','sprung'), climb:has('climbing','spider-climb','spinnenklettern'),
    sure:has('ignoreDifficultTerrain','geländegängig','freedom-of-movement','bewegungsfreiheit')};
}
export function crossingCost(map,traits,ground,next,h1,h2,start,end){
  const step=unit(map),dz=Math.abs(h2-h1);
  if (end==='blocked'||end==='wall'||end==='low')return Infinity;
  if (traits.flight)return step;
  const climb=start==='climb'||end==='climb', ramp=start==='ramp'||end==='ramp';
  if(dz>Math.max(3,step)&&!climb&&!ramp)return Infinity;
  if(traits.ride&&climb)return Infinity;
  const slow=!traits.sure&&(difficult.has(ground)||difficult.has(next)||end==='difficult'
    ||end==='swim'&&next!=='ice'&&!traits.swim||end==='jump'&&!traits.leap||climb&&!traits.climb);
  return step*(slow?2:1)+(ramp?Math.max(0,dz-step):dz);
}
