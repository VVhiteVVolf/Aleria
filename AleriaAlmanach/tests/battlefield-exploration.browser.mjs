import assert from 'node:assert/strict';
import { database } from '../../firebase/functions/tests/fixtures/combat-transaction-database.js';
import { commitHerausforderungOperation } from '../../firebase/functions/src/mechanics/commit-herausforderung.js';
import { commitSceneElementOperation } from '../../firebase/functions/src/scene-elements/commit-scene-element.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const entryId='test::session:erkundung';
const auth={uid:'spieler',token:{aleriaRole:'player'}};
const actor={name:'Gawain Draig',id:'a',ownerUid:auth.uid,inventory:{items:[]},
  combatProfile:{progression:{level:4},hitPoints:{current:40,maximumOverride:40}}};
const map=trainingYard();
map.metresPerHex=1.5;
map.tokens=[{id:'a',x:2,y:6,extra:true,name:actor.name}];
map.objects.push({kind:'urn',x:11,y:5});
map.loot=[{id:'find',x:11,y:5}];
map.fixtures=[{id:'handle',kind:'lever',x:2,y:5,link:'gate'},{id:'gate',kind:'door',x:3,y:5,on:true}];
const db=database({'characters/a':actor,'comments/start':{entryId,orderKey:1,serverValidatedMechanics:true,battlefield:map,
  sceneItemEvent:{sceneItemId:'find',operation:'place',item:{id:'silver',name:'Silberring',quantity:'1'}}}});
const entry=await commitHerausforderungOperation({auth:{uid:'gm',token:{aleriaRole:'admin'}},data:{entryId,text:'Windstoß',metadata:{
  operationId:'author-narration',herausforderung:{elementType:'narration',title:'Windstoß',publicDescription:'Die Tür fällt zu.',
    approaches:[],activation:{enabled:true,mode:'any',field:{mode:'enter',x:12,y:6,radius:1},
      conditions:[{type:'interaction',sourceId:''}]}}}}},{database:db,now:20});
const preview=await openVenueBrowserPreview('kampfkarte-erkundung',{localOnly:true});
const {page,output}=preview;
console.log(output);
page.setDefaultTimeout(7500);
try {
  await page.setViewportSize({width:1440,height:940});
  await page.exposeFunction('testRead',()=>[...db.data].filter(([key])=>key.startsWith('comments/'))
    .map(([key,data])=>({...data,id:key.slice(9)})).sort((a,b)=>a.orderKey-b.orderKey));
  await page.exposeFunction('testMove',data=>commitSceneElementOperation({auth,data},{database:db,now:100}));
  await page.evaluate(async ({entryId,actor})=>{
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:10px;padding:8px;overflow:auto;background:ivory;z-index:2000';
    document.body.prepend(host);
    const scroll=document.createElement('div');
    scroll.className='comments-scroll';
    scroll.dataset.commentThreadId=entryId;
    host.innerHTML='<header><b id="cf-actor-heading">Gawain</b></header><div id="cf-segment-list"><article data-segment-id="go" class="comment-segment-card"></article></div>';
    host.append(scroll);
    const list=host.querySelector('#cf-segment-list');
    const segment={id:'go',kind:'interact',actorId:'a',text:'Ich sehe mich um.'};
    const config={threadId:entryId,segments:[segment],selectedCharacterId:'a',sceneActors:[],onFieldChange:mount};
    function mount(){AleriaCombat.mountComposer(list,config);AleriaInventoryUse.mountComposer(list,config)}
    let history=[];
    Object.assign(window,{
      getCurrentCommentThread:()=>({threadId:entryId,kind:'session',formTitle:'Sitzung fortführen'}),
      getCurrentCommentThreadId:()=>entryId,getCachedCommentsForThread:()=>history,
      getAvailableCommentCharacters:()=>[actor],getAvailableCommentCharacterById:()=>actor,
      _fbAuth:{getAccess:()=>({role:'user',uid:'spieler',canModerate:false})},
      getCommentBackend:async()=>({sceneElements:data=>testMove(data)}),
      loadCommentsIntoPage:async()=>{history=await testRead();renderCommentsToScroll(scroll,history)},
      openCommentFormForField:request=>{window.testFieldRequest=request;return true}
    });
    await loadCommentsIntoPage();mount();
  },{entryId,actor});
  const q=s=>page.locator(s).first();
  const switchButton=q('.bf-discoveries').getByRole('button',{name:/Hebel/});
  await switchButton.click();
  await q('[data-field-choice=fixture]').click();
  await page.waitForFunction(()=>getCachedCommentsForThread().at(-1)?.fieldFixture?.id==='handle');
  assert.ok([...db.data.values()].some(e=>e.fieldFixture?.id==='handle'&&e.battlefield.fixtures[0].on));
  const loot=q('.bf-discoveries').getByRole('button',{name:/Silberring/});
  await loot.click();
  assert.equal(await page.locator('[data-field-choice=pickup]').count(),0);
  await q('[data-field-choice=speech]').waitFor();
  await q('.bf-interaction [data-dismiss]').click();
  await q('.bf-quick button').click();
  assert.match(await q('[data-bf-stats]').innerText(),/Freie Bewegung/);
  assert.equal(await page.locator('.bf-pin:not(.bf-object-pin)').count(),0);
  assert.equal(await page.locator('.bf-object-pin').count(),1);
  assert.equal(await page.locator('.bf-loot img').count(),1);
  await q('[data-bf-cell="15,6"]').click();
  await preview.decodeImages('.bf-dialog img');
  await preview.capture('01-freier-weg');
  await q('[data-bf-action="apply"]').click();
  await q('#scene-elements-overlay').waitFor({state:'visible'});
  assert.match(await q('#scene-elements-overlay').innerText(),/Windstoß/);
  assert.equal(db.data.get('comments/reveal-'+entry.sceneElementId).herausforderung.elementType,'narration');
  await preview.capture('02-ausgeloest');
  await page.evaluate(()=>AleriaSceneElements.close());
  assert.equal(await loot.isEnabled(),true);
  await loot.click();
  await q('[data-field-choice=pickup]').click();
  const picked=await page.evaluate(()=>window.testFieldRequest);
  assert.equal(picked.action,'pickup');
  assert.equal(picked.actorId,actor.id);
  assert.equal(picked.sceneItemId,'find');
  await page.setViewportSize({width:390,height:844});
  await preview.capture('03-interagieren');
  await q('.bf-quick button').click();
  await q('[data-bf-cell="11,6"]').waitFor({state:'visible'});
  await preview.capture('04-mobil');
  await q('[data-bf-action="close"]').click();
  await page.setViewportSize({width:1440,height:940});
  await page.exposeFunction('testAuthor', data => commitHerausforderungOperation({
    auth:{uid:'gm',token:{aleriaRole:'admin'}},data},{database:db,now:210}));
  await page.evaluate(()=>{
    window._fbAuth.getAccess=()=>({role:'admin',uid:'gm',canModerate:true});
    window.getCommentBackend=async()=>({sceneElements:data=>testMove(data),
      addHerausforderung:(entryId,text,code,metadata)=>testAuthor({entryId,text,metadata})});
    AleriaHerausforderung.open();
  });
  const root=page.locator('#herausforderung-overlay');
  await root.locator('[data-se-field="elementType"][value="danger"]').check({force:true});
  await root.locator('.bf-trap-samples summary').click();
  await root.locator('[data-trap="plate"]').click();
  await q('[data-bf-cell="8,6"]').click();
  assert.ok(await root.locator('[data-bf-visible]').isChecked());
  assert.equal(await root.locator('[data-herausforderung-field="title"]').inputValue(),'Lose Druckplatte');
  await root.locator('[data-bf-radius]').selectOption('2');
  await root.locator('[data-bf-choose]').click();
  await q('[data-bf-cell="8,6"]').hover();
  assert.equal(await page.locator('.bf-cell.aim').count(),19);
  await preview.capture('05-bereich');
  await q('[data-bf-cell="8,6"]').click();
  await root.locator('[data-bf-choose]').scrollIntoViewIfNeeded();
  await preview.capture('06-sichtbar');
  await root.locator('[data-herausforderung-action="submit"]').click();
  await root.waitFor({state:'hidden'});
  const defs=()=>[...db.data].filter(([key])=>key.startsWith('scene_elements/')).map(([,d])=>d.event);
  assert.deepEqual(defs().find(d=>d.title==='Lose Druckplatte').activation.field,{x:8,y:6,mode:'enter',radius:2,visible:true});
  await page.evaluate(()=>AleriaHerausforderung.open());
  await root.locator('[data-se-field="elementType"][value="danger"]').check({force:true});
  await root.locator('.bf-trap-samples summary').click();
  await root.locator('[data-trap="wire"]').click();
  await q('[data-bf-cell="3,5"]').click();
  assert.equal(await root.locator('[data-bf-visible]').isChecked(),false);
  await root.locator('[data-herausforderung-action="submit"]').click();
  await root.waitFor({state:'hidden'});
  assert.deepEqual(defs().find(d=>d.title==='Stolperdraht').activation.field,{x:3,y:5,mode:'enter'});
  await page.exposeFunction('testDirector',data=>commitSceneElementOperation({auth:{uid:'gm',token:{aleriaRole:'admin'}},data},{database:db,now:300}));
  await page.evaluate(async()=>{
    window.getCommentBackend=async()=>({sceneElements:data=>testDirector(data)});
    await loadCommentsIntoPage();
  });
  const button=op=>q('[data-session-op="'+op+'"]');
  await q('[data-combat-encounter-action=session-access]').click();
  await button('create').click();
  await button('notes').waitFor();
  await button('lock').click();
  await button('unlock').waitFor();
  assert.equal(await button('hold').count(),0);
  await preview.capture('07-leitung-gesperrt');
  await button('exit').click();
  await q('[data-combat-encounter-action=edit-field]').click();
  await button('unlock').waitFor();
  assert.equal(await page.locator('.bf-dialog[open]').count(),0);
  await button('rotate').click();
  await button('notes').waitFor();
  await q('.bf-director textarea').fill('Erst nach Absprache.');
  await button('notes').click();
  await page.locator('.bf-director [role=status]').filter({hasText:'Privat gespeichert'}).waitFor();
  await button('hold').click();
  await button('release').waitFor();
  await preview.capture('08-spielleitung');
  await page.setViewportSize({width:390,height:844});
  await preview.capture('09-leitung-mobil');
  await button('exit').click();
  assert.deepEqual(preview.errors,[]);
  console.log('Erkundung, Auslöser und Interagieren bestanden.');
} catch(err) {
  await preview.capture('fehler');
  console.log(preview.errors.slice(0,3));
  throw err;
} finally { await preview.close(); }
