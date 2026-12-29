import { database } from './combat-transaction-database.js';
import { createField } from '../../src/generated/battlefield/field-state.js';

export const auth = { uid:'a', token:{aleriaRole:'player'} }, entryId = 'cave::session:one';
export function game() {
  const comment = (orderKey,event) => ({entryId,orderKey,serverValidatedMechanics:true,...event});
  const found = (id,name) => ({operation:'place',sceneItemId:id,item:{id:'item:'+id,name,quantity:'1'}});
  const character = name => ({name,ownerUid:'a',inventory:{items:[],moneyState:{copper:1},revision:3}});
  const enemy = (actorId,status) => ({actorId,name:actorId,partyId:'foes',status,persistence:{kind:'scene-creature',sourceCreatureId:'beast'}});
  const map = {...createField(),fog:'personal',tokens:[{id:'one',x:0,y:0,partyId:'party'}],
    ambient:'dark',loot:[{id:'torch',x:1,y:0},{id:'ring',x:13,y:4}]};
  return database({
    'characters/one':character('Aron'),'characters/two':character('Bela'),
    'creatures/beast':{loot:{currency:'2 Silber, 5 Kupfer',items:[{id:'feather',name:'Feder',quantity:6}]}},
    'comments/drop1':comment(1,{sceneItemEvent:found('torch','Fackel')}),
    'comments/drop2':comment(2,{sceneItemEvent:found('ring','Ring')}),
    'comments/other':comment(3,{entryId:'cave::session:two',sceneItemEvent:found('extra','Falsch')}),
    'comments/map':comment(4,{battlefield:map}),
    'comments/start':comment(5,{combatEncounter:{operation:'start',encounterId:'fight',participants:[
      {actorId:'one',partyId:'party',persistence:{kind:'character',recordId:'one'}},
      enemy('wolf','defeated'),enemy('bear','active')
    ]}})
  });
}
