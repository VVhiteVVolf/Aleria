import {innateNightVision} from '../combat/combat-vision.js';
import {hasPosture} from '../combat/combat-movement.js';
import {getHealthTaskError} from '../character-health/health-trait-policy.js';
import {tokenFor,sight} from './field-geometry.js';
import {lightField} from './field-light.js';

// Map spells are applied separately from a character's own senses. A saved
// observation is replayed with the spell durations of that exact snapshot.
export function perception(actor){
  if(!actor?.characterId||hasPosture(actor,'blinded','unconscious','sleeping')||
    actor.currentHitPoints===0&&!actor.combat?.canActAtZeroHitPoints||getHealthTaskError(actor,{sense:'vision'}))return 'blind';
  return innateNightVision(actor)?'night':'normal';
}
export function nightEyes(map,actor){
  const sense=perception(actor);
  if(sense!=='blind'&&(sense==='night'||map.visions?.some(v=>v.id===actor.characterId&&v.seconds>0)))
    return tokenFor(map,actor.characterId);
}
export function seesInDark(map,actor,p,field){
  const eye=nightEyes(map,actor);
  return !!eye&&!sight(map,eye,p).blocked&&(field||lightField(map)).perceived(p,eye)==='bright';
}
export function grantNightVision(map,id){
  map.visions=[...(map.visions||[]).filter(v=>v.id!==id),{id,seconds:30}];
}
