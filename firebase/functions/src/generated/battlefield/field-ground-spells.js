import {groundAt} from './field-geometry.js';
import {hostile} from './field-tactics.js';
import {automaticArea,eligible} from './field-area-rules.js';
import {visibleToken} from './field-concealment.js';

// Only location-based spells can resolve without a creature. A selected-target
// spell still needs its target, even when its range mentions a radius.
export const permitsGround = spec => spec.magic && spec.shape !== 'single' &&
  !spec.templateOnly && !spec.pattern?.free && (automaticArea(spec) || spec.id === 'schwarze-magie-blutregen');

export function areaCandidate(map,spec,from,token,actor) {
  return eligible(spec,from,token) && !groundTargetError(map,spec,from,token) &&
    (automaticArea(spec) || visibleToken(token,from.id,false,map,actor));
}

export function emptyArea(map,spec,from,actor,inside) {
  return permitsGround(spec) && !map.tokens.some(t=>inside(t) && areaCandidate(map,spec,from,t,actor));
}

export function groundTargetError(map,spec,from,t) {
  if (spec.id==='schwarze-magie-griff-der-verhungerten') {
    if (t.id===from.id) return 'Der Griff kann nur andere Wesen erfassen.';
    if (groundAt(map,t)!=='blood') return t.name+' steht in keiner Blutlache.';
  }
  if (spec.id==='schwarze-magie-blutregen' && !hostile(from,t)) return 'Blutregen erfasst nur Gegner.';
  return '';
}

export function terrainCaster(actor){
  const selectedAction={...actor.selectedAction,nonDamaging:true,formula:'',resolutionMode:'automatic',
    effects:[{type:'narrative',target:'self',on:'always',notes:'Wirkungsfläche'}]};
  return {...actor,fieldAreaOnly:true,selectedAction,actionResolutionMode:'automatic',nonDamaging:true,damageFormula:'',
    weapon:{...actor.weapon,damageFormula:''}};
}
