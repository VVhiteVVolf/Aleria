// Only explicit senses, traits and active effects count. Merely knowing a
// spell or carrying an unequipped item never grants passive vision.
const sense=/^(?:nachtsicht|dunkelsicht|darkvision|night[- ]?vision|erkenntnis-nachtsicht)$/i;
function grants(value){
  if(typeof value==='string')return sense.test(value.trim());
  if(!value||value.active===false||value.enabled===false||value.disabled===true||value.expired===true||
    value.remainingSeconds===0||value.kind==='spell'||value.type==='spell')return false;
  return value.nightVision===true||value.mechanics?.nightVision===true||
    [value.id,value.name,value.sourceConditionId,value.presetId,value.label].some(v=>typeof v==='string'&&sense.test(v.trim()));
}
export function innateNightVision(profile){
  if(!profile)return false;
  if(profile.nightVision===true||profile.darkvision===true)return true;
  return ['attributes','senses','traits','talents','quirks','abilities','features','conditions','temporaryConditions'].some(key=>{
    const list=profile[key];
    if(Array.isArray(list))return list.some(grants);
    return list&&typeof list==='object'&&Object.entries(list).some(([k,v])=>sense.test(k)&&
      (v===true||Number(v)>0||v?.active===true||v?.enabled===true));
  });
}
