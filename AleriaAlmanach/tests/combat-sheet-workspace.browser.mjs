import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
const {characters}=JSON.parse(await readFile(new URL('../../CharakterDatenbank/generated/characters.snapshot.json',import.meta.url),'utf8'));
const preview=await openVenueBrowserPreview('combat-sheets',{localOnly:true}),{page}=preview;
page.setDefaultTimeout(7500);
const tab=id=>page.locator(`[data-sheet-page="${id}"]`);
const collect=()=>page.evaluate(()=>AleriaCharacterCombatProfile.collect());
const draigFixture=name=>({
 ...characters.find(character=>character.name===name),
 portrait:`../Stammbäume/assets/images/portraits/haus-draig/${name.toLowerCase().replace(' ','-')}.jpg`
});
try{
 await page.setViewportSize({width:1440,height:1000});
 const gawain=draigFixture('Gawain Draig');
 await page.evaluate(character=>{openCharProfile(null);switchCharTab('combat');AleriaCharacterCombatProfile.init(character);},gawain);
 const baseline=await collect();
 await preview.decodeImages('.cs-owner > img');
 await preview.decodeImages('.cs-heading img:visible,.cs-pools img,.cs-index img');
 assert.equal(await page.locator('.speaker-profile-mana:visible').count(),0);
 const hp=page.locator('[data-combat-path="hitPoints.current"]');
 await hp.fill('0');
 assert.equal(await page.locator('.cs-heading meter').first().evaluate(m=>m.value),0);
 await hp.fill(String(baseline.hitPoints.current));
 await tab('overview').press('ArrowRight');
 assert.equal(await tab('arsenal').getAttribute('aria-selected'),'true');
 await tab('arsenal').press('Home');
 assert.equal(await tab('overview').getAttribute('aria-selected'),'true');
 await page.locator('[data-sheet-group="techniques"]').click();
 assert.ok(await page.locator('[data-sheet-entry^="techniques:"] > summary:focus').count());
 await tab('overview').click();
 await page.locator('[data-combat-action="open-level-up"]').click();
 await page.locator('.cp-level-up-close').click();
 await page.locator('[data-combat-action="open-character-setup"]').click();
 await page.locator('[data-creation-action="close"]').first().click();
 await page.evaluate(()=>document.querySelector('#cp-tab-combat').scrollTop=0);
 await page.evaluate(()=>document.querySelector('.app-status-close')?.click());
 await preview.capture('gawain-overview-desktop');
 const inputCount=await page.locator('#cp-combat-sheet-root input').count();
 for(const id of ['arsenal','traits','magic','resources','rules','overview']){
  await page.locator(`[data-sheet-page="${id}"]`).click();
  assert.equal(await page.locator('.cs-page:visible').count(),1);
  assert.equal(await page.locator('#cp-combat-sheet-root input').count(),inputCount);
 }
 assert.deepEqual(await page.evaluate(()=>AleriaCharacterCombatProfile.collect()),baseline,'Navigation must preserve the complete draft.');
 await page.locator('[data-sheet-page="arsenal"]').click();
 await page.locator('.cs-gear-card.equipped button[data-scene-item-action="card"]').first().click();
 await page.locator('.scene-item-card-dialog').waitFor({state:'visible'});
 await page.keyboard.press('Escape');
 await page.locator('.scene-item-card-dialog').waitFor({state:'hidden'});
 assert.deepEqual(await collect(),baseline);
 await preview.capture('gawain-arsenal-desktop');
 await page.locator('[data-sheet-page="traits"]').click();
 await preview.decodeImages('#cs-page-traits .cp-entry-card-icon img');
 await preview.capture('gawain-traits-desktop');
 await page.locator('[data-sheet-search="traits"]').fill('eigensinn');
 await page.waitForFunction(()=>document.querySelector('[data-sheet-results="traits"]').textContent.startsWith('1 /'));
 await page.locator('#cs-page-traits [data-sheet-entry]:visible summary').first().click();
 await page.locator('[data-sheet-page="overview"]').click();
 await page.locator('[data-sheet-page="traits"]').click();
 assert.equal(await page.locator('#cs-page-traits [data-sheet-entry]:visible[open]').count(),1);
 assert.equal(await page.locator('[data-sheet-search="traits"]').inputValue(),'eigensinn');
 await page.setViewportSize({width:390,height:844});
 await preview.capture('gawain-traits-phone');
 assert.ok(await page.locator('#cp-combat-sheet-root').evaluate(root=>root.scrollWidth<=root.clientWidth+2),'Mobile sheet must fit its viewport.');
 await page.locator('[data-sheet-page="overview"]').click();
 const strength=page.locator('[data-combat-collection="attributes"][data-combat-item-id="strength"][data-combat-property="score"]');
 await strength.fill('17');await strength.blur();
 await page.locator('[data-sheet-page="arsenal"]').click();await page.locator('[data-sheet-page="overview"]').click();
 assert.equal(await strength.inputValue(),'17');
 await page.setViewportSize({width:1440,height:1000});
 const asgeir=structuredClone(characters.find(character=>character.name==='Asgeir Wolfshorn'));
 const customWeapon=asgeir.combatProfile.weapons.find(weapon=>weapon.inventoryItemId);
 customWeapon.damageFormula='1d4+9';
 await page.evaluate(character=>AleriaCharacterCombatProfile.init(character),asgeir);
 assert.equal((await page.evaluate(()=>AleriaCharacterCombatProfile.collect())).weapons.find(weapon=>weapon.id===customWeapon.id).damageFormula,'1d4+9');
 const rhiannon=draigFixture('Rhiannon Draig');
 await page.evaluate(character=>AleriaCharacterCombatProfile.init(character),rhiannon);
 const mage=await collect();
 const mana=mage.resources.find(item=>item.id===mage.magic.manaResourceId);
 const bar=page.locator('.cs-heading .speaker-profile-mana meter');
 assert.ok(await bar.isVisible());
 assert.deepEqual(await bar.evaluate(m=>[m.value,m.max]),[mana.current,mana.maximum]);
 const link=page.locator('[data-sheet-jump^="spell:"]').first();
 const key=await link.getAttribute('data-sheet-jump');
 await tab('magic').click();
 await page.locator('[data-sheet-search="magic"]').fill('keine-treffer-xyz');
 await page.locator('[data-sheet-empty="magic"]').waitFor({state:'visible'});
 await tab('overview').click();
 await link.click();
 assert.equal(await page.locator('#cs-page-magic details[open][data-sheet-entry]:visible').getAttribute('data-sheet-entry'),key);
 assert.ok(await page.locator('#cs-page-magic summary:focus').count());
 assert.ok(await page.evaluate(()=>document.activeElement.getBoundingClientRect().top >= document.querySelector('.cs-tabs').getBoundingClientRect().bottom),'Open spell is visible below the sticky tabs.');
 assert.deepEqual(await collect(),mage);
 await page.locator('[data-sheet-page="magic"]').click();
 assert.deepEqual((await page.locator('#cs-page-magic [data-spell-id]').evaluateAll(cards=>cards.map(c=>c.dataset.spellId))).sort(),
  rhiannon.combatProfile.magic.spells.map(spell=>spell.id).sort());
 await preview.capture('rhiannon-magic-desktop');
 for (const width of [320,390,768,1180,1440]) {
  await page.setViewportSize({width,height:900});
  for (const id of ['overview','arsenal','traits','magic','resources','rules']) {
   await tab(id).click();
   assert.ok(await page.locator('#cp-tab-combat').evaluate(root=>root.scrollWidth<=root.clientWidth+1),`${width}px / ${id}`);
  }
 }
 assert.deepEqual(await collect(),mage);
 const freki=await readFile(new URL('../assets/companions/wolfshorn/concepts/2026-10-13/references/freki-bisheriges-portrait.png',import.meta.url));
 await page.route('https://i.imgur.com/jO6WUgH.png',route=>route.fulfill({body:freki,contentType:'image/png'}));
 await page.evaluate(()=>{closeCharProfile();AleriaCreatures.open('companion-ylva-freki');});
 await preview.decodeImages('.creature-dossier figure img');
 await page.setViewportSize({width:1440,height:1000});await preview.capture('freki-overview-desktop');
 const identityBefore=await page.locator('[data-creature-field="name"]').evaluate(node=>{node.dataset.testIdentity='retained';return node.value;});
 for(const id of ['combat','abilities','magic','inventory','overview'])await page.locator(`[data-creature-page="${id}"]`).click();
 assert.equal(await page.locator('[data-creature-field="name"]').getAttribute('data-test-identity'),'retained','Creature navigation must retain the same form nodes.');
 assert.equal(await page.locator('[data-creature-field="name"]').inputValue(),identityBefore);
 await page.setViewportSize({width:390,height:844});await preview.capture('freki-overview-phone');
 assert.ok(await page.locator('#creature-sheet-root').evaluate(root=>root.scrollWidth<=root.clientWidth+2));
 assert.deepEqual(preview.errors,[]);
 await writeFile(resolve(preview.output,'report.json'),JSON.stringify({passed:true,characterDraftPreserved:true,creatureNodesRetained:true,mobileOverflow:false,errors:preview.errors},null,2)+'\n');
 console.log(JSON.stringify({passed:true,output:preview.output}));
}catch(error){await preview.capture('failure');throw error;}finally{await preview.close();}
