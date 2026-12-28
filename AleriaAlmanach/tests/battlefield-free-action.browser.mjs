import assert from 'node:assert/strict';
import {openVenueBrowserPreview} from './support/venue-browser-preview.mjs';
import {createField} from '../modules/battlefield/field-state.js';

const preview = await openVenueBrowserPreview('kampfkarte-freie-handlung', { localOnly:true });
const {page, output} = preview;
console.log(output);
page.setDefaultTimeout(5000);
const q = selector => page.locator('#cf-segment-list ' + selector).first();
const mode = name => q('[data-skill-action="set-mode"][data-value="' + name + '"]');
const result = q('.bf-action-reference output');
const map = {
  ...createField(true), movement:'free', objects:[{x:6,y:4,kind:'wall',feature:'pillar'}],
  tokens:[{id:'a',name:'Oweta',x:2,y:4,partyId:'a'}, {id:'b',name:'Wache',x:10,y:4,partyId:'b'},
    {id:'c',name:'Ritter',x:3,y:4,partyId:'b'}]
};
try {
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:width===390 ? 844 : 940});
    assert.ok(await page.evaluate(async map => {
      await import('./modules/combat/combat-controller.js');
      const participants = map.tokens.map(t => ({actorId:t.id,name:t.name,status:'active',partyId:t.partyId}));
      const weapon={id:'spear',name:'Speer',weaponType:'spear',range:'Nahkampf',equipped:true,damageFormula:'1d8'};
      const actors=map.tokens.map(({id,name}) => ({id,name,combatProfile:{weapons:[weapon],activeWeaponId:'spear',
        currentHitPoints:18,maximumHitPoints:18,movement:18,totalDefense:14}}));
      const threadId='frei::session:probe';
      const history=[{id:'s',entryId:threadId,orderKey:1,serverValidatedMechanics:true,battlefield:map,
        combatEncounter:{operation:'start',encounterId:'battle',participants}}];
      Object.assign(window,{getCurrentCommentThreadId:()=>threadId,getCachedCommentsForThread:()=>history,
        getAvailableCommentCharacters:()=>actors,getAvailableCommentCharacterById:id=>actors.find(t=>t.id===id),
        loadSceneActorData:async()=>{}, persistCommentDraft:()=>{}});
      return openCommentForm({afterReady() {
        _selectedCharId='a';
        _commentSegments=[{...makeCommentSegment('interact','Ich stelle den Speer quer.'),actorId:'a'}];
      }});
    },map));
    await q('.bf-action-reference summary').click();
    assert.equal(await mode('normal').getAttribute('aria-pressed'),'true');
    await q('.bf-action-reference select').selectOption('b');
    assert.match(await result.innerText(),/Wache · 8 m · Blockiert · Säule/);
    await preview.capture('saeule-'+width);
    await q('.bf-action-reference button').click();
    const target=page.locator('.bf-dialog [data-bf-person="c"]').first();
    await target.waitFor();
    assert.equal(await page.locator('.bf-dialog [data-bf-action="apply"]').count(),0);
    await preview.capture('karte-'+width);
    await page.keyboard.press('Escape');
    assert.match(await result.innerText(),/Wache/);
    await q('.bf-action-reference button').click();
    const board=page.locator('.bf-dialog .bf-board').first();
    await board.click({position:{x:120,y:100}});
    assert.match(await result.innerText(),/m \/ .* m · .* m/);
    await q('.bf-action-reference button').click();
    await target.click();
    assert.match(await result.innerText(),/Ritter · 1 m · Freie Sicht/);
    assert.ok(await page.evaluate(()=>!_commentSegments[0].battlefieldOrder && !_commentSegments[0].combatTargetId));
    await mode('skill').click();
    await q('[data-skill-input="skillId"][value="intimidation"]').check({force:true});
    assert.equal(await page.evaluate(()=>_commentSegments[0].skillId),'intimidation');
    assert.match(await result.innerText(),/Ritter/);
    await mode('combat').click();
    await q('.comment-segment-combataction').waitFor();
    assert.equal(await q('.comment-segment-textarea').inputValue(),'Ich stelle den Speer quer.');
    assert.match(await page.locator('#cf-preview').textContent(),/Kampf/i);
    assert.equal(await page.evaluate(()=>_commentSegments[0].combatTargetId),'c');
    assert.ok(await page.evaluate(()=>!_commentSegments[0].combatPaymentConfirmed));
    await preview.capture('angriff-'+width);
    await page.evaluate(()=>{
      getCachedCommentsForThread()[0].battlefield.fog='personal';
      _commentSegments=[{...makeCommentSegment('interact','Ich warte.'),actorId:'a'}];
      renderCommentSegmentList();
    });
    await q('.bf-action-reference summary').click();
    assert.doesNotMatch(await q('.bf-action-reference select').innerText(),/Wache/);
    await q('.bf-action-reference button').click();
    await target.waitFor();
    assert.equal(await page.locator('.bf-dialog [data-bf-person="b"]').count(),0);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{
      delete getCachedCommentsForThread()[0].battlefield;
      renderCommentSegmentList();
    });
    assert.equal(await page.locator('.bf-action-reference').count(),0);
    assert.equal(await mode('normal').getAttribute('aria-pressed'),'true');
  }
  assert.deepEqual(preview.errors,[]);
} catch (error) {
  console.log(preview.errors,await q('.comment-segment-card').innerText({timeout:300}).catch(()=>''));
  await preview.capture('fehler');
  throw error;
} finally {
  await preview.close();
}
