import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {openVenueBrowserPreview} from './support/venue-browser-preview.mjs';
import {createField} from '../modules/battlefield/field-state.js';

const preview=await openVenueBrowserPreview('kampfkarte-schuss',{localOnly:true});
const {page,output}=preview;
page.setDefaultTimeout(4500);
const snap=name=>page.screenshot({path:resolve(process.env.ALERIA_SHOT_PROOF || output,name+'.png')});
const q=selector=>page.locator(selector).first();
const tool=name=>q('.bf-dialog [data-bf-tool="'+name+'"]');
const cell=(x,y)=>q('.bf-dialog [data-bf-cell="'+x+','+y+'"]');
const person=id=>q('.bf-dialog [data-bf-person="'+id+'"]');
const button=name=>q('.bf-dialog [data-bf-action="'+name+'"]');
const open=q('.bf-segment [data-bf-open]');
const picker=q('[data-combat-composer] select[data-combat-input="targetId"]');
const detail=q('[data-bf-detail]');
const mode=()=>q('.bf-shot').getAttribute('data-shot');
const apply=button('apply');
const map={...createField(true),cols:14,rows:9,objects:[{x:4,y:3,kind:'cover'}],
  tokens:[['a','Lefraye',2,4],['b','Übungszombie',10,4],['c','Bogenschütze',6,2],['d','Wache',4,6]]
    .map(([id,name,x,y])=>({id,name,x,y,partyId:id==='a'?'blue':'red'}))};
try {
  await page.setViewportSize({width:1440,height:940});
  await page.evaluate(async map=>{
    await import('./modules/combat/combat-controller.js');
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const participants=map.tokens.map(t=>({actorId:t.id,name:t.name,partyId:t.partyId,status:'active'}));
    const weapon={id:'bow',name:'Kurzbogen',weaponType:'bow',range:'Fernkampf · 15 / 30 m',attackAttribute:'dexterity',damageAttribute:'dexterity',equipped:true,damageFormula:'1d6'};
    const sheet={weapons:[weapon],activeWeaponId:'bow',currentHitPoints:18,maximumHitPoints:18,movement:9,totalDefense:14};
    const actors=map.tokens.map(({id,name})=>({id,name,combatProfile:{...sheet}}));
    const threadId='test::session:schussbahn';
    const history=[{id:'scene',entryId:threadId,orderKey:1,serverValidatedMechanics:true,
      battlefield:map,combatEncounter:{operation:'start',encounterId:'battle',participants}}];
    const list=document.createElement('main');
    list.style.cssText='position:fixed;inset:2%;padding:12px;overflow:auto;background:#fcf1d8;z-index:2000';
    list.innerHTML='<section class="comment-segment-card" data-segment-id="turn"><div data-segment-mechanics-host></div></section>';
    document.body.append(list);
    const segment={id:'turn',kind:'combataction',mechanicMode:'combat',actorId:'a',text:'Ich spanne den Bogen.',
      combatActionId:'weapon:bow',combatTargetId:'b',combatTargetIds:['b']};
    Object.assign(window,{getCachedCommentsForThread:()=>history,getAvailableCommentCharacters:()=>actors,
      getAvailableCommentCharacterById:id=>actors.find(t=>t.id===id)});
    function render() {
      window.AleriaCombat.mountComposer(list,{threadId,segments:[segment],selectedCharacterId:'a',sceneActors:actors,onFieldChange:render});
    }
    window.changeField=()=>{
      history.push({...history[0],id:'new',orderKey:2,combatEncounter:undefined});
      render();
      return segment.text;
    };
    openField({map,edit:true,participants,actors,onApply:result=>{
      history[0].battlefield=result;
      render();
    }});
  },map);
  await tool('pillar').click();
  await cell(6,4).click();
  await snap('saeule');
  await apply.click();
  await open.waitFor();
  const options=await picker.innerText();
  assert.match(options,/Übungszombie · Blockiert · Säule auf G5/);
  assert.match(options,/Bogenschütze · Deckung \+2 RK auf E4/);
  assert.match(options,/Wache · Freie Schussbahn/);
  await picker.selectOption('d');
  assert.doesNotMatch(await q('.bf-segment').innerText(),/blockiert/);
  await picker.selectOption('b');
  assert.match(await q('.bf-segment').innerText(),/Sichtlinie ist blockiert.*Säule auf G5/);
  await snap('beitrag');
  await open.click();
  const status=async expected=>assert.equal(await mode(),expected);
  assert.equal(await tool('target').getAttribute('aria-pressed'),'true');
  await status('blocked');
  assert.equal(await page.locator('.bf-shot [data-bf-obstacle="6,4"]').count(),1);
  assert.ok(await apply.isDisabled());
  await snap('blockiert');
  await button('zoom-in').click();
  await q('.bf-scale').hover();
  await status('blocked');
  await button('zoom-out').click();
  await person('c').hover();
  await q('.bf-mini').waitFor({state:'visible'});
  await q('.bf-scale').hover();
  await q('.bf-mini').waitFor({state:'hidden'});
  await person('c').hover();
  await status('cover');
  assert.equal(await page.locator('.bf-shot-shield').count(),1);
  assert.match(await detail.innerText(),/Deckung \+2 RK/);
  assert.equal(await person('b').getAttribute('aria-pressed'),'true');
  await snap('deckung');
  await cell(4,6).hover();
  await status('clear');
  assert.match(await detail.innerText(),/Wache/);
  await cell(10,4).focus();
  await status('blocked');
  await page.keyboard.press('ArrowUp');
  assert.match(await detail.innerText(),/K4/);
  await q('.bf-scale').hover();
  await status('blocked');
  await cell(4,6).click();
  assert.ok(await apply.isEnabled());
  await apply.click();
  assert.equal(await picker.inputValue(),'d');
  await open.click();
  await person('b').click();
  assert.ok(await apply.isDisabled());
  await tool('walk').click();
  await cell(2,2).click();
  await q('.bf-scale').hover();
  await status('cover');
  assert.ok(await apply.isEnabled());
  await snap('nach-oben');
  await button('undo').click();
  await button('undo').click();
  await status('blocked');
  await cell(2,6).click();
  await q('.bf-scale').hover();
  await status('clear');
  assert.ok(await apply.isEnabled());
  await snap('nach-schritt');
  await apply.click();
  assert.equal(await picker.inputValue(),'b');
  assert.match(await picker.innerText(),/Übungszombie · Freie Schussbahn/);
  assert.equal(await page.evaluate(()=>changeField()),'Ich spanne den Bogen.');
  assert.match(await q('.bf-segment').innerText(),/geändert.*jetzt 8 m.*Säule.*Text bleibt erhalten/s);
  assert.match(await open.innerText(),/Position prüfen/);
  await snap('neuer-stand');
  await q('[data-bf-revise]').click();
  assert.ok(await q('[data-combat-action-search]').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Escape');
  assert.equal(await q('[data-combat-details="action-picker"]').evaluate(el=>el.open),false);
  await q('[data-bf-discard]').click();
  await page.setViewportSize({width:390,height:844});
  await open.click();
  await status('blocked');
  await snap('mobil');
  const centres=await q('.bf-viewport').evaluate(viewport=>{
    const rect=viewport.getBoundingClientRect();
    return ['a','b'].map(id=>{
      const cell=viewport.querySelector('[data-bf-actor="'+id+'"]').getBoundingClientRect();
      return cell.x+cell.width/2>rect.left && cell.x+cell.width/2<rect.right;
    });
  });
  assert.deepEqual(centres,[true,true]);
  const session=await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  async function tap(el,hold=false) {
    await el.scrollIntoViewIfNeeded();
    const box=await el.boundingBox();
    const touchPoints=[{x:box.x+box.width/2,y:box.y+box.height/2}];
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
    if (hold) await q('.bf-mini').waitFor({state:'visible'});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await tap(cell(4,6));
  await q('.bf-shot[data-shot=clear]').waitFor();
  assert.equal(await person('d').getAttribute('aria-pressed'),'true');
  // A tap is followed by a focus event on some mobile browsers. Wait past
  // the profile delay so a regression cannot hide behind a fast second tap.
  await page.waitForTimeout(420);
  assert.ok(await q('.bf-mini').isHidden());
  await snap('mobil-frei');
  await tap(person('b'));
  await q('.bf-shot[data-shot=blocked]').waitFor();
  assert.ok(await apply.isDisabled());
  await snap('mobil-liste');
  await tap(person('d'),true);
  assert.ok(await q('.bf-mini').isVisible());
  assert.equal(await person('b').getAttribute('aria-pressed'),'true');
  await snap('mobil-profil');
  const overflow=await q('.bf-dialog').evaluate(el=>[el,el.querySelector('.bf-sidebar'),el.querySelector('.bf-stage')].map(e=>e.scrollWidth-e.clientWidth));
  assert.ok(overflow.every(n=>n<3),JSON.stringify(overflow));
  await button('close').click();
  await page.locator('.bf-dialog').waitFor({state:'detached'});
  assert.equal(await page.locator('.bf-shot').count(),0);

  // A map can contain both an already painted column and an added prop.
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await page.setViewportSize({width:1440,height:940});
  await page.evaluate(async map=>{
    const {openField}=await import('./modules/battlefield/field-dialog.js');
    const actor={characterId:'a',name:'Lefraye',movement:9,
      selectedAction:{kind:'weapon',name:'Bogen',weapon:{weaponType:'bow',range:'Fernkampf · 4 / 6 m'}}};
    openField({map,edit:true,onApply:saved=>{
      openField({map:saved,actor,combat:true,targetIds:[],profileFor:()=>null,onApply(){}});
    }});
  },map);
  await q('[data-bf-calibration] summary').click();
  const background=q('[data-bf-edit=background]');
  await background.fill('assets/kampfkarte/draig-boden-v1.webp');
  await background.blur();
  await tool('pillar').click();
  await cell(7,7).click();
  await q('[data-bf-edit=paintedPillar]').check();
  await cell(4,4).click();
  await apply.click();
  await q('.bf-shot').waitFor({state:'attached'});
  assert.equal(await cell(4,4).locator('[data-motif=pillar]').count(),0);
  assert.equal(await cell(7,7).locator('[data-motif=pillar]').count(),1);
  await cell(10,4).hover();
  await status('blocked');
  assert.match(await detail.innerText(),/Säule auf E5/);
  await cell(7,7).hover();
  await status('blocked');
  await cell(7,8).hover();
  await status('range');
  assert.match(await detail.innerText(),/Zu weit/);
  await snap('reichweite');
  await cell(6,8).hover();
  await status('long');
  assert.match(await detail.innerText(),/Nachteil/);
  await button('close').click();
  assert.deepEqual(preview.errors,[]);
  console.log('Browser OK');
} catch(error) {
  console.error(preview.errors.slice(0,4));
  await snap('fehler');
  throw error;
} finally {
  await preview.close();
}
