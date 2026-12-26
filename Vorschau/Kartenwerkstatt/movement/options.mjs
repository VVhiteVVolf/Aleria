import {baseMetres} from '../../../AleriaAlmanach/modules/combat/combat-pace.js';
import {actionGeometry} from '../../../AleriaAlmanach/modules/battlefield/field-actions.js';
import {createCatalogSpell} from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';

export const models={
  gawain:{name:'Gawain',diameter:1,speed:baseMetres()},
  barbas:{name:'Barbas',diameter:.5,speed:6},
  mounted:{name:'Gawain · beritten',diameter:2,speed:baseMetres(15),face:'gawain'},
  bear:{name:'Bär',diameter:2,speed:9},
  troll:{name:'Troll',diameter:3,speed:8},
  giant:{name:'Riese',diameter:5,speed:9},
  dragon:{name:'Drache',diameter:6,speed:12}
};
export const modes={free:'Frei',overlay:'Frei + Hex',hex:'Hex'};
// Use the same attack profiles and spell forms as the encounter. The trial
// changes the ruler and body size, never the source of a weapon's reach.
function weapon(weaponType,name){
  const spec=actionGeometry({kind:'weapon',weapon:{weaponType,name}});
  return spec.melee?{name,spec,reach:spec.reach}:{name,spec,range:spec.normal,far:spec.reach};
}
function spell(id){
  const entry=createCatalogSpell(id,{revision:2});
  const spec=actionGeometry({...entry,kind:'spell'});
  return {name:entry.name,spec,range:spec.reach,radius:spec.radius,cone:spec.shape==='cone'};
}
export const weapons={
  sword:weapon('sword','Schwert'),dagger:weapon('dagger','Dolch'),
  spear:weapon('spear','Speer'),polearm:weapon('polearm','Stangenwaffe'),
  bow:weapon('bow','Kurzbogen'),fireball:spell('elemente-feuerball'),hands:spell('elemente-brennende-haende')
};
export const defaults={mode:'free',model:'gawain',diameter:1,speed:models.gawain.speed,portrait:1.85,
  weapon:'sword',threat:'sword',snap:true};
const within=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
export function validPreset(v){
  return !!v&&Object.keys(v).every(k=>Object.hasOwn(defaults,k))&&
    Object.hasOwn(modes,v.mode)&&Object.hasOwn(models,v.model)&&Object.hasOwn(weapons,v.weapon)&&
    ['sword','spear'].includes(v.threat)&&typeof v.snap==='boolean'&&
    within(v.diameter,.25,10)&&within(v.speed,1,100)&&within(v.portrait,.8,3);
}
