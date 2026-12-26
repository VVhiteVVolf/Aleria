import assert from 'node:assert/strict';
import {openVenueBrowserPreview} from './support/venue-browser-preview.mjs';
import {PREVIOUS_STRIDE_TRAITS} from '../modules/character-development/development-trait-revision-20261226.js';
import {listCombatTechniqueCatalog} from '../modules/combat-styles/combat-technique-catalog.js';

const preview=await openVenueBrowserPreview('kampfkarte-tempo',{localOnly:true});
const {page}=preview;
console.log(preview.output);
page.setDefaultTimeout(7500);
const run=listCombatTechniqueCatalog().find(t=>t.name==='Laufender Schuss');
const fixture={id:'local-movement',name:'Waldläuferin',combatProfile:{
  progression:{level:10},combat:{movement:9},hitPoints:{current:12},
  weapons:[{id:'bow',name:'Kurzbogen',weaponType:'bow',weaponProfileId:'shortbow',equipped:true,damageFormula:'1d6'}],
  techniques:[{...run,active:true}],quirks:[PREVIOUS_STRIDE_TRAITS.find(t=>t.name==='Flinke Füße')]
}};
try {
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(c=>{
    openCharProfile(null);
    switchCharTab('combat');
    AleriaCharacterCombatProfile.init(c);
  },fixture);
  const pace=page.locator('[data-combat-path="combat.movement"]');
  const total=page.locator('[data-combat-derived="movement"]');
  assert.equal(await pace.inputValue(),'18');
  assert.match(await total.innerText(),/21 m/);
  await pace.scrollIntoViewIfNeeded();
  await preview.capture('grundbewegung');
  await pace.fill('19');
  await pace.blur();
  const saved=await page.evaluate(()=>AleriaCharacterCombatProfile.collectLinked());
  assert.equal(saved.combatProfile.combat.movement,9.5);
  await page.evaluate(c=>AleriaCharacterCombatProfile.init(c),{...fixture,...saved});
  assert.equal(await pace.inputValue(),'19');
  assert.match(await total.innerText(),/22 m/);
  await page.locator('[data-sheet-page="arsenal"]').click();
  const card=page.locator('[data-sheet-entry="techniques:'+run.id+'"]');
  await card.locator('summary').click();
  assert.match(await card.innerText(),/Kampfkarte.*\+2 m .*Ohne Karte/s);
  assert.equal(await card.getAttribute('data-compatible'),'true');
  await card.scrollIntoViewIfNeeded();
  await preview.capture('technik');
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-sheet-page="overview"]').click();
  await pace.scrollIntoViewIfNeeded();
  assert.equal(await pace.inputValue(),'19');
  assert.ok(await page.locator('#cp-combat-sheet-root').evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  await preview.capture('mobil');
  assert.deepEqual(preview.errors,[]);
  console.log('Grundbewegung, Trait, Speichern, erneutes Lesen und Techniktext OK');
} catch(error) {
  await preview.capture('fehler');
  throw error;
} finally { await preview.close(); }
