import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { createField } from '../modules/battlefield/field-state.js';
import { ARENA_ID, arenaSandThread as threadId } from '../modules/gwynthor-arena/arena-map.js';
import { actorId, person } from './fixtures/graded-challenge-fixtures.mjs';

const actor = { ...person(actorId), ownerUid:'spieler' };
const map = createField();
map.name = 'Torhaus';
map.tokens.push({id:actorId, name:actor.name, x:3,y:4,extra:true});
map.loot = [{id:'key',x:4,y:4},{id:'sealed',x:3,y:5,container:'chest'}];
map.fixtures = [{kind:'chest',id:'chest',x:3,y:5,on:false}];
map.objects.push({kind:'wall',x:6,y:4});
const records = [
  {id:'start',battlefield:map,commentMode:'battlefield'},
  ...[['key','Messingschlüssel'],['sealed','Verborgenes Pergament']].map(([id,name]) =>
    ({id,sceneItemEvent:{sceneItemId:id, operation:'place',item:{id,name,quantity:'1'}}})),
  {id:'secret', sceneElementSignal:{id:'hidden',state:'armed',marker:'danger',title:'Geheimfalle',visible:false,
    field:{mode:'enter',x:2,y:4}}},
  {id:'beyond', sceneElementSignal:{id:'far',state:'armed',marker:'item',visible:false,
    field:{mode:'inspect',x:9,y:4}}},
  {id:'plate', herausforderung:{elementType:'item',title:'Gravierte Platte',approaches:[],
    activation:{field:{mode:'pin',x:5,y:4}}}},
  {id:'lock',herausforderung:{elementType:'item',title:'Runenschloss',publicDescription:'Die Siegel sind unversehrt.',
    activation:{field:{mode:'pin',x:3,y:3}},
    approaches:[{approachId:'pick',label:'Öffnen',difficulty:12,preferredSkills:['sleight-of-hand'],insight:'Offen.'}]}}
].map((c,i) => ({...c,entryId:threadId,orderKey:i+1,serverValidatedMechanics:true}));
const preview = await openVenueBrowserPreview('kampfkarte-objekte',{entryId:ARENA_ID,localOnly:true});
const {page,output} = preview;
console.log(output);
page.setDefaultTimeout(7500);
const sizes = [{width:1440,height:960},{width:390,height:844}];
const board = page.locator('.bf-dialog[open]');
const form = page.locator('#comment-form-overlay');
const choose = id => page.locator('.bf-interaction[open] [data-field-choice="'+id+'"]');
const card = form.locator('.comment-segment-card').first();
const text = card.locator('textarea.comment-segment-textarea');
const hint = card.locator('.bf-discoveries');
const tag = name => hint.locator('[data-field-discovery]').filter({hasText:name});
const snapshot = () => page.evaluate(() => _commentSegments.map(s => [s.kind,s.mechanicMode,s.sceneItemId,s.skillId,s.skillTargetChallengeId]));
try {
  await page.evaluate(({actor,records,threadId}) => {
    window._fb = {...getLocalCommentBackend(), _localFallback:false,
      loadComments:async entry => entry === threadId ? records : [] };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    Object.assign(window,{
      _fbAuth:{getAccess:()=>({uid:'spieler',authenticated:true,role:'user',canModerate:false})},
      getAvailableCommentCharacters:()=>[actor],getAvailableCommentCharacterById:id=>id===actor.id?actor:null,
      loadSceneActorData:async()=>{}
    });
  },{actor,records,threadId});
  await page.locator('#modal-overlay .modal-page-tab').nth(1).click();
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.locator('[data-session-map] [data-combat-encounter-action="view-field"]').click();
    assert.equal(await board.locator('[data-bf-pin="beyond"]').count(),0);
    await board.locator('[data-bf-action="enter"]').click();
    await board.locator('[data-bf-action="apply"]').waitFor();
    assert.doesNotMatch(await board.innerText(),/Geheimfalle|Verborgenes Pergament|Gegenstand untersuchen/);
    await board.locator('[data-bf-cell="5,4"]').click();
    await choose('speech').waitFor();
    assert.equal(await choose('inspect').count(),0);
    await choose('walk').click();
    assert.ok(await board.locator('[data-bf-action="apply"]').isEnabled());
    await board.locator('[data-bf-action="reset"]').click();
    await board.locator('[data-bf-cell="4,4"]').click();
    await choose('speech').waitFor();
    await preview.capture(size.width+'-auswahl');
    assert.equal(await choose('challenge').count(),0);
    await choose('speech').click();
    await text.waitFor();
    assert.match(await text.getAttribute('placeholder'),/Messingschlüssel/);
    assert.deepEqual((await snapshot())[0].slice(0,2),['speech','normal']);
    await text.fill('Passt der Schlüssel wohl?');
    await hint.locator('summary').click();
    assert.doesNotMatch(await hint.textContent(),/Geheimfalle|Verborgenes Pergament|Gegenstand untersuchen/);
    await hint.scrollIntoViewIfNeeded();
    await preview.capture(size.width+'-im-raum');
    await tag('Runenschloss').click();
    assert.equal(await choose('challenge').count(),1);
    assert.match(await choose('challenge').innerText(),/Fingerfertigkeit/);
    await preview.capture(size.width+'-probe');
    await choose('challenge').click();
    await form.locator('[data-skill-composer]').waitFor();
    assert.deepEqual((await snapshot())[1].slice(3),['sleight-of-hand','herausforderung:lock:pick']);
    await form.locator('.bf-quick button').click();
    await board.locator('[data-field-discovery]').filter({hasText:'Messingschlüssel'}).click();
    await choose('pickup').click();
    await form.locator('[data-inventory-use-input="operation"]').waitFor();
    assert.ok((await snapshot()).some(s => s[2] === 'key'));
    assert.equal(await text.inputValue(),'Passt der Schlüssel wohl?');
    assert.doesNotMatch((await form.locator('[data-inventory-use-input="selection"]').allTextContents()).join(' '),/Verborgenes Pergament/);
    await page.evaluate(() => { closeCommentForm({preserveDraft:false}); clearCommentDraft(getCurrentCommentThreadId()); });
  }
  assert.deepEqual(preview.errors,[]);
  await writeFile(resolve(output,'report.json'), JSON.stringify({sizes,passed:true,fixture:'local only',threadId},null,2));
} catch (error) {
  console.log(preview.errors);
  await preview.capture('error');
  throw error;
} finally { await preview.close(); }
