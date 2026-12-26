import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { createField, assignRoster, readField } from '../modules/battlefield/field-state.js';
const preview=await openVenueBrowserPreview('kampfkarte-licht',{localOnly:true});
const {page,output}=preview;
console.log(output);
page.setDefaultTimeout(5800);
const participants=['Gawain Draig','Gildas Gafyr'].map((name,i)=>({actorId:'p'+i,partyId:'p'+i,status:'active',name}));
const thread='test::session:hoehlentest';
const history=[{id:'scene',entryId:thread,orderKey:1,serverValidatedMechanics:true,
  battlefield:assignRoster(createField(),participants),combatEncounter:{operation:'start',encounterId:'battle',participants}}];
const q=selector=>page.locator(selector).first();
const tool=name=>q('[data-bf-tool="'+name+'"]').click();
const cell=(x,y)=>q('[data-bf-cell="'+x+','+y+'"]');
const status=q('.bf-dialog [role=status]');
const close=()=>q('.bf-dialog [data-bf-action="close"]').click();
const edit=()=>q('[data-combat-encounter-action="edit-field"]').click();
const apply=()=>q('.bf-dialog [data-bf-action="apply"]').click();
const decode=()=>preview.decodeImages('.bf-dialog img');
const checkSize=async()=>{
  const sizes=await q('.bf-dialog').evaluate(el=>[el,el.querySelector('.bf-sidebar'),el.querySelector('.bf-stage')].map(e=>[e.className,e.scrollWidth-e.clientWidth]));
  assert.ok(sizes.every(([,delta])=>delta<=2),JSON.stringify(sizes));
};
try {
  await page.setViewportSize({width:1440,height:940});
  await page.exposeFunction('saveFieldFixture',async metadata=>{
    const battlefield=readField(metadata.battlefield);
    history.push({id:'layout',entryId:thread,serverValidatedMechanics:true,battlefield,commentMode:'battlefield'});
    return history;
  });
  await page.evaluate(async ({thread,history,participants})=>{
    const { fieldButtons }=await import('./modules/battlefield/field-encounter.js');
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:30px;background:ivory;z-index:2000';
    document.body.append(host);
    Object.assign(window,{
      _fbAuth:{getAccess:()=>({role:'admin',canModerate:true})},
      getCurrentCommentThreadId:()=>thread, getCachedCommentsForThread:()=>history,
      getAvailableCommentCharacters:()=>participants.map(p=>({id:p.actorId,name:p.name})),
      getCommentBackend:async()=>({sceneElements:async data=>{
        if(data.action!=='fieldSession'||data.mode!=='status')throw Error('Unerwarteter Sitzungsaufruf.');
        return {allowed:true};
      },addCombatEncounter:async (thread,text,code,metadata)=>{history=await saveFieldFixture(metadata);}}),
      loadCommentsIntoPage:async()=>{}
    });
    host.innerHTML=fieldButtons(history,null,thread);
  },{thread,history,participants});
  await edit();
  await q('.bf-cave summary').click(); await q('[data-bf-action="cave"]').click();
  await decode();
  assert.equal(await q('.bf-custom-map').evaluate(i=>i.naturalWidth),1536);
  assert.equal(await page.locator('.bf-cell').count(),432);
  await q('[data-bf-person="p0"]').click();
  await cell(12,9).click();
  await q('[data-bf-person="p1"]').click();
  await cell(9,8).click();
  await tool('hide'); await cell(12,9).click();
  assert.match(await status.textContent(),/verborgen/);
  await tool('lamp-torch'); await cell(9,8).click();
  assert.equal(await page.locator('.bf-hidden').count(),0);
  assert.equal(await page.locator('.bf-lamp.carried').count(),1);
  await tool('figure'); await cell(9,8).click(); await cell(4,8).click();
  assert.equal(await cell(12,9).getAttribute('data-light'),'dark');
  await tool('zone-dim'); await cell(12,9).click();
  await tool('hide'); await cell(12,9).click();
  assert.match(await status.textContent(),/Halblicht/);
  await tool('zone-erase'); await cell(12,9).click();
  await tool('hide'); await cell(12,9).click();
  await decode(); await checkSize();
  await preview.capture('editor-1440');
  await apply();
  await q('[data-combat-encounter-action="view-field"]').click();
  await decode();
  assert.equal(await page.locator('[data-bf-actor="p0"]').count(),0);
  assert.equal(await page.locator('[data-bf-person="p0"]').count(),0);
  assert.equal(await q('[data-bf-person="p1"] b').innerText(),'Ausgewählt');
  assert.doesNotMatch(await cell(12,9).getAttribute('aria-label'),/Gawain/);
  await preview.capture('sicht-1440');
  await close();
  await page.evaluate(async history=>{
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const {createCatalogSpell}=await import('./modules/spell-catalog/spell-catalog.js');
    const map=history.at(-1).battlefield;
    const actor={characterId:'p1',name:'Gildas',currentHitPoints:20,movement:9,
      selectedAction:{...createCatalogSpell('verzauberung-licht',{revision:2}),kind:'spell'}};
    openField({map,actor,combat:true,targetIds:[],onApply(){}});
  },history);
  await cell(5,8).click();
  assert.match(await q('[data-bf-stats]').innerText(),/Halblicht bis 12 m/);
  assert.equal(await cell(12,9).getAttribute('data-light'),'dim');
  await decode();
  await preview.capture('zaubervorschau-1440');
  await close();
  await edit(); await tool('lamp-light'); await cell(13,9).click();
  assert.equal(await page.locator('.bf-hidden').count(),0);
  await q('[data-bf-contrast]').check(); await decode(); await preview.capture('lichtzauber-1440');
  await close();
  await page.setViewportSize({width:390,height:844}); await edit();
  assert.equal(await page.locator('.bf-hidden').count(),1);
  await q('[data-bf-contrast]').check(); await decode(); await checkSize(); await preview.capture('karte-390');
  await tool('lamp-lantern'); await cell(12,9).click();
  assert.equal(await page.locator('.bf-hidden').count(),0);
  await decode(); await checkSize(); await preview.capture('laterne-390');
  await close();
  await page.setViewportSize({width:1720,height:1120});
  await page.evaluate(async()=>{
    const {paintBoard}=await import('./modules/battlefield/field-board.js');
    const {limestoneCave}=await import('./modules/battlefield/field-cavern.js');
    const board=document.createElement('div');
    board.className='bf-board';
    const map=limestoneCave();
    board.style.cssText='position:fixed;left:40px;top:48px;z-index:3000;--unit:62px';
    document.body.append(board);
    paintBoard(board,map,{}, {selected:'',targetIds:[],path:[],area:[],range:[],paths:new Map()});
  });
  await preview.decodeImages('.bf-board img');
  await page.mouse.move(0,0);
  await q('.bf-board').screenshot({path:resolve(output,'Kalksteinhoehle.png')});
  assert.deepEqual(preview.errors,[]);
  console.log('OK · GM template, painted light, concealment, carried torch, save, spectator, cancel, phone');
} catch(error) {
  console.error(preview.errors);
  await preview.capture('fehler');
  throw error;
} finally { await preview.close(); }
