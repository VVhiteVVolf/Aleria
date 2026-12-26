import {groundAt} from './field-geometry.js';
import {hostile} from './field-tactics.js';

// Only spells with a defined surface interaction can anchor payment at an unoccupied point.
const permitted=new Set(['schwarze-magie-blutregen','elementarismus-eisgleit','elemente-erdbruch','elemente-feuerball','elementarismus-feuerball','elemente-regen','elemente-fossilienschlag',
  'elemente-druckspitze','elemente-eisbluete','elemente-frostkugel','elemente-blitzbluete']);
export const permitsGround=spec=>spec.magic&&permitted.has(spec.id);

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
    effects:[{type:'narrative',target:'self',on:'always',notes:'Nur Gelände'}]};
  return {...actor,selectedAction,actionResolutionMode:'automatic',nonDamaging:true,damageFormula:'',
    weapon:{...actor.weapon,damageFormula:''}};
}
