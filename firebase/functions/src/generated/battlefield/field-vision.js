import {innateNightVision} from '../combat/combat-vision.js';
import {hasPosture,activeConditions} from '../combat/combat-movement.js';
import {tokenFor,sight} from './field-geometry.js';
import {lightField} from './field-light.js';

export function nightEyes(map,actor){
  if(!actor?.characterId||hasPosture(actor,'blinded')||activeConditions(actor).some(c=>c.blockedSense==='vision'))return;
  if(innateNightVision(actor)||map.visions?.some(v=>v.id===actor.characterId&&v.seconds>0))
    return tokenFor(map,actor.characterId);
}
export function seesInDark(map,actor,p,field){
  const eye=nightEyes(map,actor);
  return !!eye&&!sight(map,eye,p).blocked&&(field||lightField(map)).perceived(p,eye)==='bright';
}
export function grantNightVision(map,id){
  map.visions=[...(map.visions||[]).filter(v=>v.id!==id),{id,seconds:30}];
}
