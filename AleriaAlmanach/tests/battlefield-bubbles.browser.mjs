import assert from 'node:assert/strict';
import { createField } from '../modules/battlefield/field-state.js';
import { createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview=await openVenueBrowserPreview('kampfkarte-blasen',{localOnly:true});
const {page}=preview;
const q=s=>page.locator(s).first();
const button=key=>q('.bf-dialog [data-bf-action="'+key+'"]');
const cell=(x,y)=>q('[data-bf-cell="'+x+','+y+'"]');
const map={...createField(),ambient:'dark',
  lights:[{kind:'lightning',seconds:6,x:5,y:4}],
  lightZones:[{x:11,y:4,level:'dim'}],
  tokens:[{id:'a',name:'Wache',x:5,y:4,partyId:'a'}, {id:'b',name:'Schattenwolf',x:13,y:4,partyId:'b',concealed:true}],
  loot:[{id:'ring',x:9,y:4}]};
const spells=['elemente-feuerball','verzauberung-licht','elemente-mitternachtsoel','erkenntnis-magie-entdecken',
  'elemente-sturmwand','elementarismus-erdgriff','elementarismus-flutstoss','elementarismus-donnerstoss'].map(id=>createCatalogSpell(id));
page.setDefaultTimeout(6400);
console.log(preview.output);
try {
  await page.setViewportSize({width:1440,height:940});
  await page.evaluate(({map,spells})=>{
    const people=map.tokens.map(({id,name})=>({id,name,inventory:{items:[]},combatProfile:{
      progression:{level:20},hitPoints:{current:40,maximumOverride:40},
      magic:{enabled:true,casterTier:'full',spells},
      weapons:[{id:'sword',name:'Schwert',weaponType:'sword',range:'Nahkampf',equipped:true,damageFormula:'1d8'}]}}));
    const threadId='test::session:blasen';
    const encounter={operation:'start',encounterId:'battle',participants:map.tokens.map(t=>({
      actorId:t.id,name:t.name,status:'active',partyId:t.partyId}))};
    const history=[{id:'s',entryId:threadId,orderKey:1,serverValidatedMechanics:true,battlefield:map,
      sceneItemEvent:{sceneItemId:'ring',operation:'place',item:{id:'silver',name:'Silberring',quantity:'1'}}}];
    const list=document.createElement('main');
    list.style.cssText='position:fixed;inset:2%;padding:12px;overflow:auto;background:ivory;z-index:101;color:#30271f';
    document.body.prepend(list);
    const segments=[
      {id:'one',kind:'speech',text:'Ich warte.',durationSeconds:6},
      {id:'two',kind:'interact',text:'Ich gehe zum Ring.'},
      {id:'three',kind:'combataction',mechanicMode:'combat',combatActionId:'weapon:sword',text:'Ich ziehe mein Schwert.'},
      {id:'four',kind:'spell',mechanicMode:'magic',combatActionId:'spell:elemente-feuerball',
        combatCastLevel:2,combatTargetIds:[],text:'Feuerball.'}
    ].map(s=>({...s,actorId:'a'}));
    function mount(){
      const context={threadId,segments,selectedCharacterId:'a',sceneActors:[],onFieldChange:mount};
      list.innerHTML=segments.map(s=>'<section class="comment-segment-card" data-segment-id="'+s.id+'">'+s.text+
        '<div data-segment-mechanics-host></div></section>').join('');
      AleriaCombat.mountComposer(list,context);
      AleriaInventoryUse.mountComposer(list,context);
    }
    Object.assign(window,{getCachedCommentsForThread:()=>history,getAvailableCommentCharacters:()=>people,
      getAvailableCommentCharacterById:id=>people.find(actor=>actor.id===id),
      testStart:()=>{history[0].combatEncounter=encounter;mount()},
      testAffected:()=>segments[3].combatTargetIds,
      attackIntent:()=>segments[2].combatIntent,
      moveWolf:y=>{map.tokens[1].y=y;mount()},
      testTemplate:id=>{
        const spell=spells.find(s=>s.id===id);
        segments.splice(0,segments.length,{id:'area',kind:'spell',mechanicMode:'magic',actorId:'a',
          text:spell.name,combatActionId:'spell:'+id,combatCastLevel:spell.level,combatTargetIds:[]});
        mount();
      },
      circumstance:()=>segments[0].combatCircumstance,
      clarify:()=>segments[0].combatClarify,
      selectedPush:()=>segments[0].combatSpellChoice,
      templateOrder:()=>({order:segments[0].battlefieldOrder,ids:segments[0].combatTargetIds}),
      testLight:()=>{
        segments.splice(2,2,{id:'light',kind:'spell',mechanicMode:'magic',actorId:'a',text:'Licht!',combatActionId:'spell:verzauberung-licht',combatCastLevel:0,combatTargetIds:[],durationSeconds:2},
          {id:'after',kind:'speech',actorId:'a',text:'Ich sehe mich um.'});
        mount();
      },
      testPickup:async()=>{
        try{await AleriaCombat.handleSubmission({threadId,characterId:'a',commentSegments:[{...segments[1],sceneItemId:'ring'}]})}
        catch(error){return error.message}
        return '';
      }
    });
  },{map,spells});
  assert.match(await page.evaluate(()=>testPickup()),/direkt neben/);
  await page.evaluate(()=>testStart());
  const loot=q('[data-nearby-loot]');
  assert.ok(await loot.isDisabled());
  await q('[data-segment-id="one"] [data-bf-open]').click();
  assert.equal(await cell(5,4).getAttribute('data-light'),'bright');
  await button('close').click();
  await q('[data-segment-id="two"] [data-bf-open]').click();
  assert.equal(await cell(5,4).getAttribute('data-light'),'dark');
  await cell(8,4).click();
  await button('apply').click();
  assert.ok(await loot.isEnabled());
  assert.equal(await page.evaluate(()=>testPickup()),'');
  await q('[data-segment-id="two"] [data-bf-discard]').click();
  assert.ok(await loot.isDisabled());
  console.log('Zeitablauf und Beute OK');
  const picker=q('[data-segment-id="three"] select[data-combat-input="targetId"]');
  assert.ok(await picker.count());
  const intent=q('[data-segment-id="three"] select[data-combat-input="intent"]');
  assert.equal(await intent.inputValue(),'regular');
  await intent.selectOption('incapacitate');
  assert.equal(await page.evaluate(()=>attackIntent()),'incapacitate');
  await picker.selectOption('');
  assert.equal(await intent.inputValue(),'incapacitate');
  await intent.scrollIntoViewIfNeeded();
  await preview.capture('absicht');
  await page.evaluate(()=>moveWolf(9));
  await q('[data-segment-id="four"] [data-combat-controller-action="confirm-payment"]').click();
  // Same visible impact, an empty area first and an unseen creature next.
  async function appearance() {
    await cell(13,4).click();
    assert.ok(await button('apply').isDisabled());
    await cell(11,4).click();
    assert.ok(await button('apply').isEnabled());
    const aimed=await q('[data-bf-stats]').innerText();
    const highlighted=await page.locator('.bf-cell.target').count();
    await q('.bf-dialog [data-bf-tool="walk"]').click();
    const walk=await q('[data-bf-stats]').innerText();
    await button('apply').click();
    return {aimed,highlighted,walk,card:await q('[data-segment-id="four"]').innerText()};
  }
  const empty=await appearance();
  assert.deepEqual(await page.evaluate(()=>testAffected()),['a']);
  await q('[data-segment-id="four"] [data-bf-discard]').click();
  await page.evaluate(()=>moveWolf(4));
  await q('[data-segment-id="four"] [data-bf-open]').click();
  const hidden=await appearance();
  assert.deepEqual(hidden,empty);
  await q('[data-segment-id="four"] [data-bf-open]').click();
  await preview.capture('01-ziel');
  const aimed=await q('[data-bf-stats]').innerText();
  await q('.bf-dialog [data-bf-tool="walk"]').click();
  const walking=await q('[data-bf-stats]').innerText();
  await preview.capture('02-weg');
  assert.doesNotMatch(aimed+' '+walking+' '+await picker.textContent(),/Schattenwolf/);
  await button('apply').click();
  assert.deepEqual(await page.evaluate(()=>testAffected()),['b']);
  await page.evaluate(()=>testLight());
  await q('[data-segment-id="light"] [data-combat-controller-action="confirm-payment"]').click();
  await cell(5,4).click();
  await button('apply').click();
  await q('[data-segment-id="after"] [data-bf-open]').press('Enter');
  assert.equal(await cell(5,4).getAttribute('data-light'),'bright');
  assert.doesNotMatch(await q('.bf-dialog').innerText(),/Schattenwolf/);
  assert.equal(await page.locator('[data-bf-person="b"]').count(),0);
  await preview.capture('03-licht-folgeblase');
  await button('close').click();
  await q('[data-segment-id="light"] [data-combat-controller-action="release-payment"]').click();
  await q('[data-segment-id="after"] [data-bf-open]').press('Enter');
  assert.equal(await cell(5,4).getAttribute('data-light'),'dark');
  await button('close').click();
  for (const [id,xs,proof,mobile] of [
    ['elemente-mitternachtsoel',[9],'04-oel',false],
    ['erkenntnis-magie-entdecken',[8],'05-kegel',true],
    ['elemente-sturmwand',[7,11],'06-streifen',false]
  ]) {
    await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:940});
    await page.evaluate(id=>testTemplate(id),id);
    await q('[data-segment-id="area"] [data-combat-controller-action="confirm-payment"]').click();
    for (const x of xs) await cell(x,4).click();
    assert.match(await q('[data-bf-stats]').innerText(),/Auswertung nach Zaubertext/);
    await preview.capture(proof);
    await button('apply').click();
    const {ids,order}=await page.evaluate(()=>templateOrder());
    assert.deepEqual(ids,['a']);
    assert.deepEqual([order.aim,...(order.additionalAims||[])].map(p=>p.x),xs);
  }
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:width===390?844:940});
    await page.evaluate(()=>testTemplate('elementarismus-erdgriff'));
    const note=q('[data-combat-input="circumstance"]');
    await q('.combat-circumstance summary').click();
    const clarify=q('[data-combat-input="clarify"]');
    assert.equal(await clarify.isChecked(),false);
    await clarify.check();
    assert.equal(await page.evaluate(()=>clarify()),true);
    await note.fill('Der Boden besteht aus Lehm.');
    await note.blur();
    assert.equal(await page.evaluate(()=>circumstance()),'Der Boden besteht aus Lehm.');
    assert.equal(await q('.combat-preview-values').evaluate(el=>el.open),false);
    await note.evaluate(el=>el.scrollIntoView({block:'center'}));
    await preview.capture('erdgriff-'+width);
    await q('.combat-preview-values summary').click();
    assert.ok(await q('.combat-preview-values .combat-action-values').isVisible());
    await page.evaluate(()=>testTemplate('elementarismus-flutstoss'));
    const push=q('[data-combat-input="spellPush"]');
    assert.equal(await push.inputValue(),'0');
    assert.equal(await push.getAttribute('max'),'3');
    await q('[data-segment-id="area"] [data-combat-controller-action="confirm-payment"]').click();
    await cell(8,4).click();
    assert.ok(await button('apply').isDisabled());
    await cell(10,4).click();
    assert.ok(await button('apply').isEnabled());
    assert.doesNotMatch(await q('.bf-dialog').innerText(),/Schattenwolf/);
    await preview.capture('flutstoss-karte-'+width);
    await button('apply').click();
    const fact=q('[data-combat-input="spellFact"]');
    await fact.check();
    await push.fill('2.5');
    await push.blur();
    assert.equal(await page.evaluate(()=>selectedPush()),'2.5');
    assert.ok(await fact.isChecked());
    const {ids,order}=await page.evaluate(()=>templateOrder());
    assert.deepEqual(ids,['b']);
    assert.deepEqual([order.aim.x,order.additionalAims[0].x],[8,10]);
    assert.doesNotMatch(await q('[data-segment-id="area"]').innerText(),/Schattenwolf/);
    await push.evaluate(el=>el.scrollIntoView({block:'center'}));
    await preview.capture('flutstoss-beitrag-'+width);
    await page.evaluate(()=>testTemplate('elementarismus-donnerstoss'));
    assert.equal(await push.getAttribute('max'),'1.5');
    assert.equal(await push.inputValue(),'0');
  }
  console.log('Öl, Sichtkegel und Streifen in der Zauberblase OK');
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:width===390?844:940});
    const report=await page.evaluate(map=>{
      const visible={actorId:'a',actorName:'Wache',targetId:'c',targetName:'Wächter',
        profileActionId:'spell:elemente-feuerball',actionName:'Feuerball',
        attack:{hit:true,total:21,naturalRoll:16,modifier:5,diceResults:[16],targetDefense:15},
        targetSnapshot:{hitPointsBefore:30,hitPointsAfter:22},
        damage:{notation:'3d6',total:8,diceResults:[2,3,3]}};
      const hidden={...visible,targetId:'b',targetName:'Schattenwolf'};
      map.tokens.push({id:'c',name:'Wächter',x:6,y:4,partyId:'b'});
      const root=document.getElementById('result-preview') || document.querySelector('[data-segment-id="area"]').parentElement;
      root.id='result-preview';
      const segment={kind:'spell',commentKind:'spell',characterId:'a',charName:'Wache',text:'Ich werfe die Flammenkugel in den Gang.',
        combatAction:{intent:'incapacitate',circumstance:'Steinerner Boden',clarify:true},combatResolution:hidden,
        combatResolutions:[hidden,visible],battlefieldOrder:{aim:{x:8,y:4}}};
      root.innerHTML=renderCommentBubble({id:'area-result',characterId:'a',charName:'Wache',
        serverValidatedMechanics:true,battlefield:map,battlefieldMoves:[],commentSegments:[segment]},0);
      root.scrollTop=0;
      return root.innerText;
    },map);
    assert.match(report,/Absicht · Kampfunfähig machen/);
    assert.match(report,/Zusatzwirkung offen · Steinerner Boden/);
    assert.match(report,/Wächter · Treffer/);
    assert.match(report,/8 TP verloren/);
    const card=q('.combat-evaluation');
    assert.equal(await card.evaluate(el=>el.open),false);
    await preview.capture('kurz-'+width);
    await card.locator('.combat-evaluation-summary').click();
    assert.equal(await card.evaluate(el=>el.open),true);
    assert.doesNotMatch(await card.evaluate(el=>el.parentElement.innerHTML),/Schattenwolf/);
    assert.ok(await card.locator('.combat-evaluation-ledger').isVisible());
  }
  console.log('Kompakter Treffer, aufklappbare Berechnung und verdecktes Zweitziel im Beitrag OK');
  assert.deepEqual(await page.evaluate(()=>getCachedCommentsForThread()[0].battlefield),map);
  assert.deepEqual(preview.errors,[]);
  console.log('Verborgenes Ziel, Bereichsvorschau und reserviertes Licht OK');
} catch(error) {
  console.error(preview.errors);
  await preview.capture('fehler');
  throw error;
} finally { await preview.close(); }
