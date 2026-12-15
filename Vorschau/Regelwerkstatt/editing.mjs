import { newEffect } from './effects.mjs';
import { newRules, normalizeRules } from './rules.mjs';
import { needsDc } from './rule-options.mjs';
import { newEntry } from './entries.mjs';

// Retain edited rules when reclassifying. Only untouched defaults follow the new template.
function reclassify(d,kind) {
  const prior=newRules(d.kind), next=newEntry(kind);
  const rules={...next.rules};
  for (const [k,v] of Object.entries(d.rules)) if (v!==prior[k]) rules[k]=v;
  if (needsDc(d.rules)) rules.dcMode=d.rules.dcMode;
  if (d.effects.length) rules.resolutionType=d.rules.resolutionType;
  const level=d.kind==='spell' && d.level==='0' ? '' : d.level || next.level;
  return {...d,kind,group:'',section:'',customGroup:'',customSection:'',level,rules:normalizeRules(rules,kind)};
}
function fieldChange(d,key,value) {
  if (key==='kind') return reclassify(d,value);
  if (key==='group') {
    const activation = {active:'action',passive:'passive',reaction:'reaction'}[value];
    const rules=d.kind==='ability' && activation ? {...d.rules,activationType:activation} : d.rules;
    return {...d,group:value,section:'',rules};
  }
  return {...d,[key]:value};
}
export function editEntry(d,{field,rule,effectIndex,effectField},value) {
  if (field) return fieldChange(d,field,value);
  if (rule) return {...d,rules:{...d.rules,[rule]:value}};
  const effects=d.effects.map((effect,i)=>i===Number(effectIndex) ? {...effect,[effectField]:value} : effect);
  return {...d,effects};
}
export function editEffects(d,action,index,type) {
  const effects=d.effects.slice();
  if (action==='add-effect') {
    const effect=newEffect(type);
    const mode=d.rules.resolutionType;
    if (type==='damage' || type==='apply-condition') {
      effect.on=mode==='saving-throw'?'save-failure':mode.endsWith('-attack')?'hit':'always';
      if (type==='damage') effect.magical=d.kind==='spell';
    }
    effects.push(effect);
  } else if (action==='copy-effect') effects.splice(index+1,0,{...effects[index]});
  else if (action==='remove-effect') effects.splice(index,1);
  return {...d,effects};
}
