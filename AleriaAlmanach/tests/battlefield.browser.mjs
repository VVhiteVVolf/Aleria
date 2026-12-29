// Local integration run. Browser controls talk to the same functions as the live scene,
// with an isolated transaction database and a fresh Chrome context.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { database } from '../../firebase/functions/tests/fixtures/combat-transaction-database.js';
import { commitHerausforderungOperation } from '../../firebase/functions/src/mechanics/commit-herausforderung.js';
import { commitSkillCommentOperation } from '../../firebase/functions/src/mechanics/commit-skill-comment.js';
import { commitCombatCommentOperation } from '../../firebase/functions/src/mechanics/commit-combat-comment.js';
import { commitSceneElementOperation, evaluateCreatedSceneComment } from '../../firebase/functions/src/scene-elements/commit-scene-element.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { assignRoster } from '../modules/battlefield/field-state.js';

const entryId='draig::session:uebung', auth={uid:'spieler',token:{aleriaRole:'player'}};
const director={uid:'leitung',token:{aleriaRole:'moderator'}};
const people=['Gawain Draig','Gildas Gafyr'].map((name,i)=>({
  name,id:i?'b':'a',ownerUid:auth.uid,combatProfile:{progression:{level:4},hitPoints:{current:40,maximumOverride:40}}
}));
const participants=people.map(({id,name})=>({actorId:id,partyId:id,name,status:'active',persistence:{kind:'character',recordId:id}}));
const db=database({'characters/a':people[0],'characters/b':people[1],
  'comments/gildas':{entryId,orderKey:2,serverCommitted:true,characterId:'b',text:'Gildas wartet neben dem Zeichen.'},
  'comments/start':{entryId,orderKey:1,serverValidatedMechanics:true,battlefield:assignRoster(trainingYard(),participants),
    combatEncounter:{operation:'start',encounterId:'battle',participants}}});
const history=()=>[...db.data].filter(([key])=>key.startsWith('comments/'))
  .map(([key,data])=>({...data,id:key.slice(9)})).sort((a,b)=>a.orderKey-b.orderKey);

async function arm(elementType, mode, x, title) {
  const challenge={title,elementType,publicDescription:elementType==='puzzle'?'Drei Runen sind in die Platte geritzt.':'Die Vorrichtung wird sichtbar.',
    approaches:elementType==='narration'?[]:elementType==='puzzle'?
      [{approachId:'runes',label:'Runen entziffern',preferredSkills:['investigation'],difficulty:12,
        insight:'Die mittlere Rune öffnet die Pforte.',failureConsequence:'Der Stein bleibt verschlossen.'}]:
      [{approachId:'dodge',label:'Ausweichen',preferredSkills:['save:dexterity'],
      difficulty:15,insight:'Du bemerkst den Draht.',failureConsequence:'Der Draht spannt sich.'}],
    activation:{enabled:true,mode:'any',field:{x,y:6,mode},showSignal:mode==='either',
      conditions:[{type:'interaction',sourceId:''}],target:{mode:'random'},detection:{enabled:false}}};
  return commitHerausforderungOperation({auth:director,data:{entryId,text:title,metadata:{
    operationId:'author-field-'+elementType,herausforderung:challenge}}},{database:db,now:20+x});
}

const danger=await arm('danger','enter',9,'Verborgener Draht');
const story=await arm('narration','inspect',10,'Das Zeichen im Sand');
const puzzle=await arm('puzzle','either',12,'Die Runen der Burg');
const preview=await openVenueBrowserPreview('kampfkarte-checkup',{localOnly:true});
const {page,output}=preview;
console.log(output);
const q=selector=>page.locator(selector).first();
const field=async()=>{
  await q('[data-combat-encounter-action="view-field"]').click();
  await q('.bf-dialog[open]').waitFor();
};
const cell=x=>q('[data-bf-cell="'+x+',6"]');
const screenshot=name=>preview.capture(name);
page.setDefaultTimeout(5000);
try {
  await page.setViewportSize({width:1440,height:940});
  await page.exposeFunction('testSceneHistory',history);
  await page.exposeFunction('testSceneInteraction',async data=>{
    return commitSceneElementOperation({auth,data},{database:db,now:200});
  });
  await page.evaluate(async ({entryId,people})=>{
    const host=document.createElement('main');
    host.style.cssText='position:fixed;inset:30px;background:ivory;z-index:2000';
    document.body.append(host);
    const scroll=document.createElement('div');
    scroll.className='comments-scroll';
    scroll.dataset.commentThreadId=entryId;
    host.append(scroll);
    let comments=[];
    Object.assign(window,{
      getCurrentCommentThread:()=>({threadId:entryId,kind:'session',formTitle:'Sitzung fortführen'}),
      getCurrentCommentThreadId:()=>entryId,
      getCachedCommentsForThread:()=>comments,
      getAvailableCommentCharacters:()=>people,
      getAvailableCommentCharacterById:id=>people.find(p=>p.id===id),
      _fbAuth:{getAccess:()=>({role:'user',uid:'spieler',canModerate:false})},
      getCommentBackend:async()=>({sceneElements:data=>testSceneInteraction(data)}),
      loadCommentsIntoPage:async()=>{
        comments=await testSceneHistory();
        renderCommentsToScroll(scroll,comments);
        document.dispatchEvent(new CustomEvent('aleria:comments-updated',{detail:{threadId:entryId,comments}}));
      }
    });
    await loadCommentsIntoPage();
  },{entryId,people});
  await field();
  await preview.decodeImages('.bf-dialog img');
  assert.equal(await page.locator('.bf-pin').count(),2);
  assert.doesNotMatch(await q('.bf-dialog').innerText(),/Verborgener Draht|Runen der Burg|Zeichen im Sand/);
  await screenshot('01-verdeckt');
  const move={characterId:'a',kind:'speech',text:'Gawain tritt vor.',battlefieldOrder:{
    actorId:'a',revision:'start',path:[{x:8,y:6},{x:9,y:6}]}};
  const step=await commitCombatCommentOperation({auth,data:{entryId,text:move.text,metadata:{
    characterId:'a',commentSegments:[move]}}},{database:db,nowClient:100});
  await evaluateCreatedSceneComment({data:{id:step.id,data:()=>db.data.get('comments/'+step.id)}},{database:db,now:120});
  await page.evaluate(()=>loadCommentsIntoPage());
  assert.equal(await page.locator('.bf-pin').count(),3);
  assert.equal(db.data.get('comments/reveal-'+danger.sceneElementId).herausforderung.reaction.actorId,'a');
  assert.match(await cell(9).getAttribute('aria-label'),/Gawain/);
  await screenshot('02-ausgeloest');
  await cell(10).click();
  const dialog=q('#scene-elements-overlay');
  await dialog.waitFor({state:'visible'});
  await q('[data-scene-element-actor]').selectOption('a');
  await screenshot('03-untersuchen');
  await q('[data-scene-element-action="interact"][data-field-source]').click();
  await dialog.waitFor({state:'hidden'});
  assert.equal(db.data.get('comments/reveal-'+story.sceneElementId).herausforderung.elementType,'narration');
  await page.setViewportSize({width:390,height:844});
  await field();
  await cell(10).click();
  await dialog.waitFor({state:'visible'});
  assert.match(await q('#scene-elements-title').innerText(),/Zeichen im Sand/);
  await screenshot('04-erzaehlung');
  await page.evaluate(()=>AleriaSceneElements.close());
  await field();
  await cell(12).click();
  await q('[data-scene-element-actor]').selectOption('a');
  await q('[data-scene-element-action="interact"][data-field-source]').click();
  await page.getByText(/benachbarten Hex/).first().waitFor({state:'visible'});
  assert.ok(!db.data.has('comments/reveal-'+puzzle.sceneElementId));
  await screenshot('05-zu-weit');
  await q('[data-scene-element-actor]').selectOption('b');
  await q('[data-scene-element-action="interact"][data-field-source]').click();
  await dialog.waitFor({state:'hidden'});
  const challenge='reveal-'+puzzle.sceneElementId;
  assert.equal(db.data.get('comments/'+challenge).herausforderung.elementType,'puzzle');
  await field();
  await cell(12).click();
  await dialog.waitFor({state:'visible'});
  assert.match(await dialog.innerText(),/Runen entziffern/);
  assert.doesNotMatch(await dialog.innerText(),/mittlere Rune/);
  await screenshot('06-raetsel');
  const investigation={actorId:'b',kind:'thought',commentKind:'thought',mechanicMode:'skill',skillId:'investigation',
    text:'Gildas vergleicht die Kerben.',skillTargetChallengeId:'herausforderung:'+challenge+':runes',
    skillResolution:{resolutionId:'runes-check',actorId:'b',actorPersistence:{kind:'character',recordId:'b'},
      natural:18,diceResults:[18],rollMode:'normal'}};
  const solved=await commitSkillCommentOperation({auth,data:{entryId,charName:'Gildas Gafyr',text:investigation.text,
    metadata:{characterId:'b',commentSegments:[investigation]}}},{database:db,now:300});
  assert.equal(solved.mechanics.commentSegments[0].skillResolution.outcome,'success');
  await page.evaluate(()=>loadCommentsIntoPage());
  assert.match(await dialog.innerText(),/mittlere Rune/);
  assert.doesNotMatch(await dialog.innerText(),/Versuchen|Wähle einen Lösungsweg/);
  assert.match(await dialog.innerText(),/Abgeschlossen/);
  await screenshot('07-geloest');
  assert.deepEqual(preview.errors,[]);
  console.log('Szenenprüfung bestanden');
} catch(error) {
  await screenshot('fehler');
  console.log('Fehler',error.message.slice(0,350),preview.errors.slice(0,2));
  throw error;
} finally {
  await writeFile(resolve(output,'browser-report.json'),JSON.stringify({errors:preview.errors},null,2));
  await preview.close();
}
