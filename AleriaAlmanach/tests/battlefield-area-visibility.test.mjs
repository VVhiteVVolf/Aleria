import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createField} from '../modules/battlefield/field-state.js';
import {onMap} from '../modules/battlefield/field-hex.js';
import {createCatalogSpell} from '../modules/spell-catalog/spell-catalog.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';
import {areaPolicy,checkAreaSelection,projectArea} from '../modules/battlefield/field-targets.js';
import {areaReceipt,visibleSelection} from '../modules/battlefield/field-area-receipt.js';
import {visibleFieldResults} from '../modules/battlefield/field-board.js';
import {planView,startPlan} from '../modules/battlefield/field-planner.js';

function caster(id) {
  const spell=createCatalogSpell(id);
  const character={id:'a',name:'Wache',inventory:{items:[]},combatProfile:{
    progression:{level:20},magic:{enabled:true,casterTier:'full',spells:[spell]}
  }};
  return resolveCombatProfile(character,{actionId:'spell:'+id,segmentKind:'spell',castLevel:spell.level});
}

for(const movement of ['hex','free']) for(const id of ['elemente-feuerball','elemente-hagelschauer']) {
  test(movement+' · '+id+' has identical public previews, including the caster marker, with and without a hidden target',()=>{
    const actor=caster(id),policy=areaPolicy(actor.selectedAction);
    const map={...createField(),movement,revision:'r',ambient:'dark',fog:'personal'};
    const pos=(x,y)=>movement==='free'?onMap(map,{x,y}):{x,y};
    const aim=pos(10,5),order={actorId:'a',revision:'r',path:[],aim};
    const from={id:'a',name:'Wache',partyId:'a',...pos(3,5)};
    map.lightZones=[{x:aim.x,y:aim.y,level:'dim'}];
    const previews=[];
    for(const inside of [false,true]) {
      map.tokens=[from,{id:'b',partyId:'b',name:'Wolf',concealed:true,...pos(12,inside?5:9)}];
      const options={actor,order,combat:true,profileFor:()=>null};
      const state=startPlan(map,options);
      const view=planView(map,state,options);
      const segment={battlefieldOrder:order,combatTargetIds:view.targetIds};
      assert.deepEqual(view.targetIds,[inside?'b':'a']);
      assert.deepEqual(view.indicated,[]);
      assert.equal(view.info.some(i=>i.error),false);
      assert.equal(view.error,'');
      assert.deepEqual(visibleSelection(map,actor,segment),[]);
      assert.equal(!!view.info[0].terrainOnly,!inside);
      assert.equal(checkAreaSelection(map,actor,order,view.targetIds),undefined);
      assert.throws(()=>checkAreaSelection(map,actor,order,[inside?'a':'b']));
      const text=areaReceipt(map,actor,policy,order,view.targetIds,view);
      assert.match(text,/Wirkungsfläche gewählt/);
      assert.doesNotMatch(text,/Wolf|Nur Gelände|Wache/);
      previews.push(text);
      const rolls=[{actorId:'a',targetId:inside?'b':'a',fieldAreaOnly:!inside}];
      assert.deepEqual(visibleFieldResults(map,rolls),[]);
    }
    assert.equal(previews[0],previews[1]);
    map.tokens.push({id:'c',partyId:'a',name:'Verbündete',...aim});
    const area=projectArea(map,from,policy,aim,[],actor);
    assert.deepEqual(area.ids,['c','b']);
    const receipt=areaReceipt(map,actor,policy,order,area.ids);
    assert.match(receipt,/Mitbetroffen · Verbündete/);
    assert.doesNotMatch(receipt,/Wolf/);
  });
}

test('A spell requiring individually selected creatures cannot use the empty area payment anchor',()=>{
  const actor=caster('bezauberung-verlangsamen');
  const map=createField(),from={id:'a',x:1,y:4};
  map.tokens=[from,{id:'b',x:13,y:4,concealed:true}];
  map.ambient='dark';
  const order={actorId:'a',revision:map.revision,path:[],aim:{x:12,y:4}};
  map.lightZones=[{...order.aim,level:'bright'}];
  const result=projectArea(map,from,areaPolicy(actor.selectedAction),order.aim,[],actor);
  assert.deepEqual(result.possible,[]);
  assert.throws(()=>checkAreaSelection(map,actor,order,['b']));
  assert.throws(()=>checkAreaSelection(map,actor,order,['a']));
});
