import {vector} from './field-hex.js';
import { activeConditions, hasPosture } from '../combat/combat-movement.js';
import { elevation, hexSteps } from './field-hex.js';
import { sight } from './field-geometry.js';
import { contact } from './field-reach.js';
import {lightField} from './field-light.js';
import {seesInDark} from './field-vision.js';
import { isAmbush } from './field-concealment.js';

const incapacitated = ['paralyzed','stunned','unconscious','sleeping','petrified','festgehalten'];
export { activeConditions, hasPosture };

export function hostile(first, second) {
  return !first.extra && !second.extra && !!first.partyId && !!second.partyId &&
    first.partyId !== 'neutral' && second.partyId !== 'neutral' && first.partyId !== second.partyId;
}

export function canThreaten(map, token, victim, state, rings = 1) {
  return token.active !== false && !token.extra && ((state?.current ?? state?.currentHitPoints) !== 0 || token.canActAtZero) &&
    !hasPosture(state, ...incapacitated, 'blinded') && !activeConditions(state).some(c =>
      c.mechanics?.blocksActions || c.blockedSense === 'vision') &&
    contact(map, token, victim, rings) && !sight(map, token, victim).blocked;
}

function opposite(map,left,center,right){
  if(map.movement!=='free')return hexSteps(left,right)===2&&
    right.x+left.x+((right.y&1)+(left.y&1))/2===2*center.x+(center.y&1)&&right.y+left.y===2*center.y;
  const a=vector(center,left,map),b=vector(center,right,map);
  return a.x*b.x+a.y*b.y<=-Math.cos(Math.PI/6)*Math.hypot(a.x,a.y)*Math.hypot(b.x,b.y);
}
function flanker(map, from, target, states) {
  if (!hostile(from,target) || !contact(map,from,target)) return;
  return map.tokens.find(t => t.id !== from.id && from.partyId === t.partyId && opposite(map,from,target,t) &&
    canThreaten(map,t,target,states?.get(t.id)) && !hasPosture(states?.get(t.id),'prone') );
}

// Every source survives until mergeRestrictedRollModes. Two advantages do not cancel one another's disadvantage.
export function positionEffects(map, info, actor, target, states) {
  const { from, spec, target:to } = info;
  const results = [];
  if (from.id === to.id || ['saving-throw','automatic'].includes(actor.actionResolutionMode || actor.selectedAction?.resolutionMode)) return results;
  const add = (mode,reason) => results.push({mode,reason});
  if (info.long) add('disadvantage','Lange Reichweite');
  if (isAmbush(map,from,spec)&&!seesInDark(map,target,from)) add('advantage','Angriff aus dem Versteck');
  if (spec.ranged) {
    const field=lightField(map);
    if(field.at(to)==='dark'&&!seesInDark(map,actor,to,field))add('disadvantage','Ziel in Dunkelheit');
    const near = map.tokens.find(t => hostile(from,t) &&
      canThreaten(map,t,from,t.id === to.id ? { ...target, current:target.currentHitPoints } : states?.get(t.id)));
    if (near) add('disadvantage',near.concealed ? 'Im Nahkampf bedrängt' : 'Bedrängt durch ' + near.name);
    const delta = elevation(map,from)-elevation(map,to);
    if (Math.abs(delta) >= 3) add(delta > 0 ? 'advantage' : 'disadvantage', delta > 0 ? 'Erhöhte Schussposition' : 'Schuss bergauf');
  } else if (spec.melee && !hasPosture(actor,'blinded','prone')) {
    const ally = flanker(map,from,to,states);
    if (ally) add('advantage',ally.concealed ? 'Flankiert' : 'Flankiert mit ' + ally.name);
  }
  if (hasPosture(actor,'prone')) add('disadvantage','Eigener Angriff im Liegen');
  if (hasPosture(target,'prone')) add(contact(map,from,to) ? 'advantage':'disadvantage','Ziel liegt am Boden');
  if (hasPosture(target,'restrained','blinded',...incapacitated)) add('advantage','Eingeschränkte Abwehr');
  if (hasPosture(actor,'restrained','blinded')) add('disadvantage','Eingeschränkter Angriff');
  return results;
}

export function describePosition(effects) {
  return effects.map(e => (e.mode === 'advantage' ? 'Vorteil · ' : 'Nachteil · ') + e.reason).join(' / ');
}
