import {groundAt,point} from './field-geometry.js';
import {travelTraits} from './field-travel.js';
export const hazardTypes={fire:'Feuer',poison:'Gift',lightning:'Blitz'};
export function readExposure(input){
  if(!input)return;
  const rules={};
  for(const [kind,rule] of Object.entries(input)){
    if(!Object.hasOwn(hazardTypes,kind)||!['enter','end'].includes(rule?.when)||!Number.isInteger(rule.damage)||rule.damage<1||rule.damage>100)
      throw Error('Ungültige Bodengefahr.');
    rules[kind]={when:rule.when,damage:rule.damage};
  }
  return rules;
}
// Opt in per map. Old maps with manually resolved hazards remain warning-only.
export function exposures(map,move,actor,spent=new Set()){
  const out=[];
  if(!map.exposure)return out;
  const flight=travelTraits(actor).flight;
  for(const [step,p] of move.path.entries()){
    const kind=groundAt(map,p),rule=map.exposure[kind],key=move.id+'|'+kind;
    if(!rule||spent.has(key)||flight&&kind!=='poison')continue;
    if(rule.when==='end'&&step!==move.path.length-1)continue;
    if(rule.when==='enter'&&groundAt(map,step?move.path[step-1]:move.from)===kind)continue;
    if(out.some(t=>t.kind===kind))continue;
    out.push({...point(p),step,kind,key,damage:rule.damage,damageType:hazardTypes[kind]});
  }
  return out;
}
