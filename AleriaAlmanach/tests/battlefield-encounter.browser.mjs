import assert from 'node:assert/strict';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { database } from '../../firebase/functions/tests/fixtures/combat-transaction-database.js';
import { commitCombatEncounterOperation } from '../../firebase/functions/src/mechanics/commit-combat-encounter.js';
import { commitCombatCommentOperation } from '../../firebase/functions/src/mechanics/commit-combat-comment.js';
import { getActiveCombatEncounter } from '../modules/combat/combat-encounter-model.js';
import { createField, fieldFromHistory } from '../modules/battlefield/field-state.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const entryId='test::session:spielzug';
const player={uid:'spieler',token:{aleriaRole:'player'}};
const director={uid:'leitung',token:{aleriaRole:'moderator'}};
const people=['Gawain Draig','Gildas Gafyr','Wache'].map((name,i)=>({
  id:['a','b','c'][i],name,ownerUid:player.uid,
  inventory:{items:[{id:'blade',name:'Schwert',quantity:'1',category:'weapon',
    equipmentLink:{kind:'weapon',combatEntryId:'sword'},combatDefinition:{kind:'weapon',damageFormula:'1d8'}}]},
  combatProfile:{progression:{level:3},hitPoints:{current:40,maximumOverride:40},armorClass:{override:12},
    weapons:[{id:'sword',inventoryItemId:'blade',name:'Schwert',range:'Nahkampf',weaponType:'sword',damageFormula:'1d8',equipped:true}]}
}));
Object.assign(people[0].combatProfile,{progression:{level:20},magic:{enabled:true,casterTier:'full',
  castingAttribute:'charisma',spells:[createCatalogSpell('elemente-feuerball'),createCatalogSpell('toene-donnerwoge')]}});
const db=database(Object.fromEntries(people.map(person=>['characters/'+person.id,person])));
const history=()=>[...db.data].filter(([key])=>key.startsWith('comments/'))
  .map(([key,data])=>({...data,id:key.slice(9)})).sort((a,b)=>a.orderKey-b.orderKey);
const current=()=>getActiveCombatEncounter(history());
const field=()=>fieldFromHistory(history(),current());
const preview=await openVenueBrowserPreview('kampfkarte-spielzug',{localOnly:true});
const {page}=preview;
const q=s=>page.locator(s).first();
const eventButton=name=>q('#combat-encounter-overlay [data-combat-encounter-action="'+name+'"]');
const fieldButton=name=>q('.bf-dialog [data-bf-action="'+name+'"]');
const open=op=>page.evaluate(operation=>AleriaCombatEncounter.open(operation),op);
let clock=100;
const event=async()=> {
  const count=history().length;
  await eventButton('submit').click();
  await page.waitForFunction(count=>getCachedCommentsForThread().length>count,count);
};
const send=data=>commitCombatCommentOperation({auth:player,data},{database:db,nowClient:clock+=100});
page.setDefaultTimeout(5800);
console.log(preview.output);
try {
  await page.setViewportSize({width:1440,height:940});
  await page.exposeFunction('testRead',history);
  await page.exposeFunction('testEncounter',data=>commitCombatEncounterOperation({auth:director,data},{database:db,now:clock+=100}));
  await page.evaluate(async ({entryId,people})=>{
    if(!window.AleriaCombatEncounter)await import('./modules/combat-encounter/combat-encounter-controller.js');
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:2%;padding:12px;overflow:auto;background:ivory;z-index:101;color:#30271f';
    host.innerHTML='<header><b id="cf-actor-heading">Gawain Draig</b></header><div id="cf-segment-list"></div>';
    document.body.prepend(host);
    const list=host.querySelector('#cf-segment-list');
    let segment={id:'attack',kind:'combataction',mechanicMode:'combat',actorId:'a',text:'Ich schlage mit dem Schwert zu.',
      combatActionId:'weapon:sword',combatTargetId:'b',combatTargetIds:['b']};
    let history=[], gm=true;
    const mount=()=>{
      list.innerHTML='<section class="comment-segment-card" data-segment-id="attack"><div data-segment-mechanics-host></div></section>';
      AleriaCombat.mountComposer(list,{segments:[segment],threadId:entryId,selectedCharacterId:'a',sceneActors:[],onFieldChange:mount});
    };
    Object.assign(window,{
      _fbAuth:{getAccess:()=>({uid:gm?'leitung':'spieler',role:gm?'moderator':'user',canModerate:gm})},
      getCurrentCommentThread:()=>({threadId:entryId,kind:'session',formTitle:'Sitzung fortführen'}),
      getCurrentCommentThreadId:()=>entryId,getCachedCommentsForThread:()=>history,
      getAvailableCommentCharacters:()=>people,getAvailableCommentCharacterById:id=>people.find(p=>p.id===id),
      getCurrentCommentCastIds:()=>people.map(p=>p.id),
      getCommentBackend:async()=>({sceneElements:()=>({allowed:true}),addCombatEncounter:(entryId,text,key,metadata)=>testEncounter({entryId,text,metadata})}),
      loadCommentsIntoPage:async()=>{history=await testRead()},
      testPlayer:()=>{gm=false;mount()},testDirector:()=>{gm=true;list.innerHTML=''},
      testAction:()=>AleriaCombat.handleSubmission({threadId:entryId,characterId:'a',commentSegments:[{...segment,characterId:'a'}]}),
      testSpell:(id='elemente-feuerball')=>{
        const spell=people[0].combatProfile.magic.spells.find(s=>s.id===id);
        segment={id:'attack',kind:'spell',mechanicMode:'magic',actorId:'a',text:'Ich wirke '+spell.name+'.',
          combatActionId:'spell:'+id,combatCastLevel:spell.level,combatTargetIds:[]};
        mount();
      },
      testPlan:()=>segment
    });
  },{entryId,people});
  // No battlefield is the default even if the participant has a weapon.
  await page.evaluate(()=>testPlayer());
  assert.equal(await page.locator('.bf-quick, [data-bf-open]').count(),0);
  await page.evaluate(()=>testDirector());
  await open('start');
  await eventButton('draig-field').click();
  await fieldButton('apply').click();
  assert.equal(history().length,0);
  await page.evaluate(()=>showAppStatus('Verbindung unterbrochen. Der Entwurf bleibt erhalten.', 'error', {timeout:0}));
  await q('#app-status-toast.visible').waitFor();
  await preview.capture('01-aufstellung');
  await eventButton('submit').click({trial:true});
  await page.setViewportSize({width:390,height:844});
  await eventButton('submit').click({trial:true});
  await preview.capture('01-aufstellung-mobil');
  await page.setViewportSize({width:1440,height:940});
  await q('#app-status-toast .app-status-close').click();
  // A second GM updates the layout before anyone has entered combat.
  const story=q('[data-combat-encounter-field="body"]');
  await story.fill('Die Wache weicht zurück.');
  await commitCombatEncounterOperation({auth:director,data:{entryId,text:'Karte korrigiert',
    metadata:{commentMode:'battlefield',battlefield:createField()}}},{database:db,now:clock+=100});
  await page.evaluate(async()=>{
    await loadCommentsIntoPage();
    document.dispatchEvent(new CustomEvent('aleria:comments-updated',{detail:{threadId:getCurrentCommentThreadId(),comments:getCachedCommentsForThread()}}));
  });
  assert.ok(await eventButton('submit').isDisabled());
  await eventButton('refresh').click();
  await page.waitForFunction(()=>!document.querySelector('[data-combat-encounter-action="submit"]').disabled);
  assert.equal(await story.inputValue(),'Die Wache weicht zurück.');
  assert.equal(await page.locator('[data-combat-encounter-field="participant"]:checked').count(),2);
  assert.equal(current(),null);
  await eventButton('draig-field').click();
  await fieldButton('apply').click();
  await event();
  assert.equal(current().participants.size,2);
  assert.equal(field().tokens.find(t=>t.id==='a').x,7);
  console.log('Start OK');
  await page.evaluate(()=>testPlayer());
  await q('.bf-quick button').click();
  await q('[data-bf-cell="8,6"]').click();
  await fieldButton('close').click();
  assert.ok(!(await page.evaluate(()=>testPlan())).battlefieldOrder);
  await q('.bf-quick button').click();
  await q('[data-bf-cell="10,6"]').click();
  await preview.capture('02-plan');
  await fieldButton('apply').click();
  const path=(await page.evaluate(()=>testPlan())).battlefieldOrder.path;
  assert.equal(field().movement,'free');
  assert.equal(path.length,1);
  assert.ok(Number.isFinite(path[0].u)&&Number.isFinite(path[0].v));
  assert.equal(field().tokens.find(t=>t.id==='a').x,7);
  await q('[data-combat-controller-action="confirm-payment"]').click();
  const result=await page.evaluate(()=>testAction());
  const data={entryId,text:'Übung',metadata:{...result.commentMetadata,characterId:'a',operationId:'test-schwert-0001'}};
  const committed=await send(data);
  assert.equal(field().tokens.find(t=>t.id==='a').x,10);
  assert.equal((await send(data)).id,committed.id);
  assert.equal(history().length,3);
  assert.ok(Math.abs(history().at(-1).battlefieldMoves[0].cost-3)<.04);
  assert.equal(field().tokens.find(t=>t.id==='a').u,path[0].u);
  const stale={characterId:'a',kind:'speech',text:'Noch einmal.',
    battlefieldOrder:data.metadata.commentSegments[0].battlefieldOrder};
  await assert.rejects(send({entryId,text:stale.text,metadata:{
    characterId:'a',operationId:'test-veraltet-01',commentSegments:[stale]
  }}),/Kampfkarte hat sich geändert/);
  assert.equal(history().length,3);
  console.log('Schwert, Bewegung, veralteter Weg und erneute Zustellung OK');
  await page.evaluate(async()=>{await loadCommentsIntoPage();testSpell('toene-donnerwoge')});
  const confirm=q('[data-combat-controller-action="confirm-payment"]');
  await confirm.click();
  await q('[data-bf-actor="b"]').click();
  await preview.capture('03-donnerwoge');
  await fieldButton('apply').click();
  const wave=await page.evaluate(()=>testPlan());
  assert.deepEqual(wave.combatTargetIds,['b']);
  assert.equal(wave.battlefieldOrder.aim.x,11);
  assert.equal(wave.battlefieldOrder.aim.y,6);
  assert.ok(Number.isFinite(wave.battlefieldOrder.aim.u)&&Number.isFinite(wave.battlefieldOrder.aim.v));
  assert.equal(history().length,3);
  assert.equal(field().tokens.find(t=>t.id==='b').x,11);
  console.log('Donnerwoge, gerichteter Würfel und unveränderter Entwurf OK');
  await page.evaluate(()=>testSpell());
  await confirm.click();
  await q('[data-bf-cell="12,6"]').click();
  await preview.capture('03-feuerball');
  await fieldButton('apply').click();
  const cast=await page.evaluate(()=>testPlan());
  assert.equal(cast.battlefieldOrder.aim.x,12);
  assert.equal(cast.battlefieldOrder.aim.y,6);
  assert.ok(Number.isFinite(cast.battlefieldOrder.aim.u)&&Number.isFinite(cast.battlefieldOrder.aim.v));
  assert.deepEqual(cast.combatTargetIds.slice().sort(),['a','b']);
  const spell=await page.evaluate(()=>testAction());
  const fire={entryId,text:cast.text,metadata:{...spell.commentMetadata,characterId:'a',operationId:'test-feuer-0001'}};
  const hit=await send(fire);
  const receipts=hit.mechanics.commentSegments[0].combatResolutions;
  assert.deepEqual(receipts.map(r=>r.targetId),cast.combatTargetIds);
  assert.ok(receipts[0].resourceCosts.length>0);
  assert.equal(receipts[1].resourceCosts.length,0);
  assert.equal((await send(fire)).id,hit.id);
  assert.equal(history().length,4);
  console.log('Feuerball, zwei Ziele und einmalige Kosten OK');
  await page.evaluate(async()=>{testDirector();await loadCommentsIntoPage()});
  await open('add');
  await q('[data-actor-id="c"] [data-combat-encounter-field="participant"]').check();
  await eventButton('setup-field').click();
  await fieldButton('apply').click();
  await event();
  assert.equal(current().participants.size,3);
  assert.equal(field().tokens.find(t=>t.id==='a').x,10);
  console.log('Verstärkung OK');
  await open('end');
  await q('[data-combat-encounter-field="outcome"]').selectOption('draw');
  await event();
  assert.ok(!current());
  assert.equal(field().tokens.find(t=>t.id==='a').x,10);
  assert.deepEqual(preview.errors,[]);
  console.log('Abschluss und gespeicherter Standort OK');
} catch(error) {
  console.error(preview.errors);
  await preview.capture('fehler');
  throw error;
} finally { await preview.close(); }
