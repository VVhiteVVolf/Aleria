// node AleriaAlmanach/tests/combat-scene-profile.browser.mjs <playwright module path>
// PLAYWRIGHT_EXECUTABLE optionally selects an installed browser. Local data only.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, extname, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { paceFromMetres } from '../modules/combat/combat-pace.js';
import { collectCombatTriggerRules, getCombatRuleApplicationKey } from '../modules/combat/combat-trigger-rules.js';
const { chromium } = await import(process.argv[2] ? pathToFileURL(resolve(process.argv[2])).href : 'playwright');
const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const out = resolve(root, process.env.ALERIA_COMBAT_PROFILE_OUTPUT || '.codex-temp/combat-checkup');
const localOutput = relative(root, out);
assert.ok(localOutput && !localOutput.startsWith('..') && !isAbsolute(localOutput), 'Reports must stay in the workspace.');
await mkdir(out, { recursive: true });
const snapshot = JSON.parse(await readFile(resolve(root, 'CharakterDatenbank/generated/characters.snapshot.json'), 'utf8'));
const record = snapshot.characters.find(c => c.name === 'Nudd Saethwyr');
assert.ok(record);
const actorId = record.id, threadId = 'local-checkup';
const abilityToday = { id: 'test-daily', name: 'Tagesfähigkeit', usesCurrent: 0, usesMaximum: 1, recovery: 'day',
  recoveryDayKey: `scene:${threadId}:day-1`, activationType: 'bonus-action', combatUsable: true, target: 'Selbst' };
record.combatProfile.abilities = [...(record.combatProfile.abilities || []), abilityToday,
  { ...abilityToday, id: 'test-rest', name: 'Rastfähigkeit', recovery: 'long-rest' }];
const base = resolveCombatProfile(record);
const condition = { id: 'prepared', name: 'Vorbereitete Gegenwehr', active: true,
  durationModel: { kind: 'actor-comments', remainingActorComments: 2 },
  damageGuard: { charges: 1, reduction: 2 }, counterAttack: { enabled: true },
  triggerRules: [{ id: 'penalty', enabled: true, effects: { attackModifier: -1 } }],
  description: 'Test einer sichtbar vorbereiteten Wirkung.' };
const initial = { id: 'status', serverValidatedMechanics: true, combatStatus: { actorId, operation: 'add',
  after: { current: 28, maximum: base.maximumHitPoints, resources: base.resources.map(r => ({ ...r, current: ['action', 'reaction'].includes(r.id) ? 0 : r.current })),
    temporaryConditions: [condition] } } };
const limitedRule = collectCombatTriggerRules(base).find(r => r.frequency === 'scene');
assert.ok(limitedRule);
const spentKey = getCombatRuleApplicationKey({ actorId }, limitedRule) + '@scene:' + threadId;
const fixture = `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="./styles/combat.css">
<link rel="stylesheet" href="../shared/handbook/handbook-ornaments.css"><link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./styles/comments.css"><link rel="stylesheet" href="./styles/comment-bubbles.css"><link rel="stylesheet" href="./styles/comment-combat-mini-profile.css"><link rel="stylesheet" href="./styles/combat-status.css">
<style>body{margin:20px;background:#ecdcba;color:#382b20;font-family:Georgia}main{display:flex;gap:25px}.comment-entry{display:flex;gap:18px;max-width:100%}.comment-content{flex:1;min-width:0}.comment-portrait-placeholder{background:#493225;color:#ead4a8;border:1px solid #a78440}*{box-sizing:border-box}</style>
<body><main class="comments-scroll comment-tools-visible"><div class="comment-entry left" id="entry"></div></main><script type="module">
let records=${JSON.stringify([record])}, history=${JSON.stringify([initial])};
const threadId=${JSON.stringify(threadId)}, actorId=${JSON.stringify(actorId)};
window.getAvailableCommentCharacters=()=>records;
window.getAvailableCommentCharacterById=id=>records.find(r=>r.id===id);
window.getCachedCommentsForThread=()=>history;
window.getCurrentCommentThread=()=>({kind:'session'});
window.getCurrentCommentThreadId=()=>threadId;
await import('./modules/combat/combat-controller.js');
await import('./modules/comments/comments-combat-mini-profile.js');
function render(index=0){document.getElementById('entry').innerHTML=window.AleriaCommentCombatMiniProfile.renderPortrait({characterId:actorId,threadId,displayName:'Nudd Saethwyr',commentId:'visible',renderIndex:index,portraitMarkup:'<button class="comment-portrait-placeholder">Nudd</button>'})+'<div class="comment-content"><h2>Nudd Saethwyr</h2><p>Lokale Prüfung der aktuellen Szenenanzeige.</p></div>';}
window.updateScene=(next,event='aleria:comments-updated',rerender=false)=>{history=next;if(rerender)render(17);document.dispatchEvent(new CustomEvent(event,{detail:{threadId,comments:history}}));};
window.setAvailable=available=>{records=available?${JSON.stringify([record])}:[];document.dispatchEvent(new CustomEvent('aleria:characters-changed'));};
window.mutateProfile=()=>{records[0].combatProfile.combat.movement=${paceFromMetres(12)};document.dispatchEvent(new CustomEvent('aleria:characters-changed'));};
window.creatureStock=()=>{
  const source={...records[0],id:'creature-source',entityType:'creature',inventory:{items:[{id:'original',name:'Grundbestand'}]}};
  const instance='creature-instance';
  records.push(source);
  history.push({id:'creature-stock',serverValidatedMechanics:true,characterId:source.id,commentSegments:[{
    inventoryUse:{actorId:instance,mode:'consume',inventorySnapshot:{after:{items:[{id:'remaining',name:'Restbestand'}]}}}
  }]});
  const stock=id=>window.AleriaCombat.getProfile(source.id,{threadId,actorId:id}).inventory.items.map(item=>item.id);
  return {first:stock(instance),second:stock('another-instance')};
};
window.setInventory=(current,previous)=>{
  records[0].inventory={items:[current]};
  history.push({id:'old-inventory',serverValidatedMechanics:true,characterId:actorId,commentSegments:[{inventoryUse:{actorId,mode:'consume',inventorySnapshot:{after:{items:[previous]}}}}]});
  document.dispatchEvent(new CustomEvent('aleria:characters-changed'));
  return {live:window.AleriaCombat.getProfile(actorId,{threadId}).inventory.items.map(item=>item.id),
    historic:window.AleriaCombat.getProfile(actorId,{threadId,timelineCommentId:'old-inventory',timelineSegmentIndex:1}).inventory.items.map(item=>item.id)};
};
window.queueWard=()=>{
  const version=new Promise(resolve=>{window.deliverWard=()=>resolve([{id:'test:local-ward',revision:'v1',title:'Prüfamulett',
    passiveEffects:[{type:'damage-reduction',magicScope:'magical',amount:3}]}]);});
  window._fb={itemDefinitions:{subscribe:()=>()=>{},loadVersions:()=>{window.wardRequested=true;return version;}}};
  records[0].inventory.items.push({id:'ward',name:'Prüfamulett',quantity:'1',definitionRef:{id:'test:local-ward',revision:'v1'}});
  document.dispatchEvent(new CustomEvent('aleria:characters-changed'));
};
window.testHistory=()=>history;
render();window.testReady=true;
</script></html>`;
const server = createServer(async (req,res) => { try {
  if(req.url === '/AleriaAlmanach/checkup-test.html'){res.setHeader('Content-Type','text/html;charset=utf-8');res.end(fixture);return;}
  const path=resolve(root, '.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return;}
  res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');
  res.end(await readFile(path));
} catch {res.statusCode=404;res.end();} });
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[], missing=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400 && response.url().startsWith('http://127.0.0.1'))missing.push(response.url());});
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/AleriaAlmanach/checkup-test.html');
  await page.waitForFunction(()=>window.testReady);
  const toggle = page.getByRole('button', { name: 'Kampfdaten von Nudd Saethwyr anzeigen', includeHidden: true });
  const panel=page.locator('[data-comment-combat-profile-panel]');
  for (const [width, height] of [[390, 844], [1280, 900]]) {
    await page.setViewportSize({ width, height });
    const tools = page.locator('.comments-scroll');
    await tools.evaluate(node => node.classList.remove('comment-tools-visible'));
    assert.equal(await toggle.isVisible(), false);
    await tools.evaluate(node => node.classList.add('comment-tools-visible'));
    const size = await toggle.boundingBox();
    assert.ok(size?.width >= 36 && size.height >= 36, `Kampfprofil-Knopf bei ${width}px`);
    await toggle.press('Enter');
    assert.ok(await panel.isVisible());
    assert.equal(await toggle.isVisible(), false, 'Der Knopf darf den offenen Bogen nicht überlagern.');
    await page.keyboard.press('Escape');
    assert.equal(await panel.isVisible(), false);
    assert.ok(await toggle.evaluate(node => node === document.activeElement));
  }
  await toggle.click();
  await panel.getByText('28/'+base.maximumHitPoints,{exact:true}).waitFor();
  assert.match(await panel.innerText(), /Vorbereitete Gegenwehr/);
  assert.match(await panel.innerText(), /Einmaliger Konter/);
  assert.match(await panel.innerText(), /Angriff -1/);
  const remove = panel.locator('[data-action="remove-comment-combat-condition"]');
  await remove.click();
  const removal = page.locator('.combat-status-dialog[open]');
  assert.match(await removal.innerText(), /Vorbereitete Gegenwehr/);
  await removal.getByRole('button', { name: 'Abbrechen' }).click();
  assert.ok(await remove.isVisible());
  assert.match(await panel.locator('li').filter({hasText:'Aktion'}).first().innerText(), /0\/1/);
  const widthSwitch = page.locator('[data-action="expand-comment-combat-profile"]');
  const menus = panel.locator('.comment-combat-card-menus');
  assert.ok(await menus.isVisible(), 'Das Kampfprofil öffnet direkt mit den Detailmenüs.');
  const skills = menus.locator('[data-profile-details-key="skills"]');
  await skills.locator('summary').press('Enter');
  assert.ok(await skills.locator('li').first().isVisible());
  await widthSwitch.click();
  assert.equal(await menus.isVisible(), false);
  await widthSwitch.click();
  assert.ok(await skills.locator('li').first().isVisible(), 'Die Wahl bleibt beim Breitenwechsel erhalten.');
  await skills.locator('summary').click();
  await panel.locator('[data-profile-details-key="item-rules"]').evaluate(el=>el.open=true);
  await panel.locator('[data-profile-details-key="condition:prepared"]').evaluate(el=>el.open=true);
  assert.match(await panel.innerText(), /Szene · verfügbar/);
  await panel.evaluate(el=>el.scrollTop=160);
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(done)));
  const scroll=await panel.evaluate(el=>el.scrollTop);
  const r={actorId,targetId:'opponent',actorName:'Nudd',targetName:'Asgeir',actionType:'attack',resolutionMode:'weapon-attack',
    profileActionKind:'weapon',weapon:{name:'Saethwyr-Dreizack'},attack:{hit:false,naturalRoll:3,diceResults:[3]},
    actorResourceSnapshot:{after:base.resources.map(resource=>({...resource,current:['action','reaction'].includes(resource.id)?0:resource.current}))},
    ruleApplications:[{usedKey:spentKey}],counterAttacks:[{resolution:{actorId:'opponent',targetId:actorId,actorName:'Asgeir',targetName:'Nudd',
      weapon:{name:'Wolfsbeil'},attack:{hit:true,criticalSuccess:true},damage:{total:28},targetSnapshot:{hitPointsBefore:28,hitPointsAfter:0}}}],
    actorHitPointSnapshot:{after:{current:0,maximum:base.maximumHitPoints,temporary:0}}};
  const next=[initial,{id:'attack',serverValidatedMechanics:true,characterId:actorId,commentSegments:[{combatResolution:r}]}];
  await page.evaluate(next=>window.updateScene(next,'aleria:comments-updated',true),next);
  await panel.getByText('0/'+base.maximumHitPoints,{exact:true}).waitFor();
  assert.match(await panel.innerText(), /Kampfunfähig/);
  assert.ok(await panel.locator('[data-profile-details-key="item-rules"]').evaluate(el=>el.open));
  assert.ok(await panel.locator('[data-profile-details-key="condition:prepared"]').evaluate(el=>el.open));
  assert.ok(Math.abs(await panel.evaluate(el=>el.scrollTop)-scroll)<3);
  assert.match(await panel.innerText(), /Szene · verbraucht/);
  await panel.locator('[data-profile-details-key="activity"]').evaluate(el=>el.open=true);
  assert.match(await panel.innerText(), /Konter · Wolfsbeil/);
  assert.match(await panel.innerText(), /TP 28 → 0/);
  await panel.evaluate(el=>el.scrollTop=0);
  await page.screenshot({path:resolve(out,'desktop.png')});
  await page.setViewportSize({width:390,height:844});
  await panel.evaluate(el=>el.scrollTop=0);
  await page.screenshot({path:resolve(out,'mobile-top.png')});
  await panel.evaluate(el=>el.scrollTop=el.scrollHeight);
  await page.screenshot({path:resolve(out,'mobile-effects.png')});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.evaluate(()=>window.setAvailable(false));
  await panel.getByText('Kampfprofil wird geladen. Die Anzeige aktualisiert sich automatisch.',{exact:true}).waitFor();
  await page.evaluate(()=>window.setAvailable(true));
  await panel.getByText('0/'+base.maximumHitPoints,{exact:true}).waitFor();
  const restored=[initial,{id:'recovered',serverValidatedMechanics:true,combatStatus:{actorId,operation:'reset',after:{current:41,maximum:base.maximumHitPoints,temporaryConditions:[]}}}];
  await page.evaluate(next=>window.updateScene(next,'aleria:creatures-changed'),restored);
  await panel.getByText('41/'+base.maximumHitPoints,{exact:true}).waitFor();
  await panel.locator('.comment-combat-card-status').getByText('0', { exact: true }).waitFor();
  assert.equal(await panel.locator('.comment-combat-card-effects .comment-combat-conditions').count(), 0);
  await page.evaluate(()=>window.mutateProfile());
  await panel.getByText('12 m',{exact:true}).waitFor();
  const inventory = await page.evaluate(() => window.setInventory({ id: 'purchase', name: 'Neuer Kauf' }, { id: 'old', name: 'Alter Besitz' }));
  assert.deepEqual(inventory, { live: ['purchase'], historic: ['old'] });
  const creatureStock = await page.evaluate(() => window.creatureStock());
  assert.deepEqual(creatureStock, { first: ['remaining'], second: ['original'] });
  await page.evaluate(() => window.queueWard());
  await page.waitForFunction(() => window.wardRequested);
  assert.equal(await panel.getByText('−3 Schaden · Prüfamulett').count(), 0);
  await page.evaluate(() => window.deliverWard());
  await panel.getByText('−3 Schaden · Prüfamulett', { exact: true }).waitFor();
  await panel.evaluate(element => { element.scrollTop = 0; });
  await page.screenshot({ path: resolve(out, 'mobile-loaded-item-effect.png') });
  const limitedAbilities = panel.locator('[data-profile-details-key="abilities"]');
  await limitedAbilities.locator('summary').click();
  const daily = limitedAbilities.getByRole('listitem').filter({ hasText: 'Tagesfähigkeit' });
  const restAbility = limitedAbilities.getByRole('listitem').filter({ hasText: 'Rastfähigkeit' });
  await daily.getByText('0/1', { exact: true }).waitFor();
  await restAbility.getByText('0/1', { exact: true }).waitFor();
  const newDay = { id: 'next-day', sceneTimeEvent: { anchorDay: 2 }, serverCommitted: true, mechanicalAudit: true };
  await page.evaluate(nextDay => window.updateScene([...window.testHistory(), nextDay]), { ...newDay, importedHistoricalMechanics: true });
  await daily.getByText('0/1', { exact: true }).waitFor();
  await page.evaluate(nextDay => window.updateScene([...window.testHistory().slice(0, -1), nextDay]), newDay);
  await daily.getByText('1/1', { exact: true }).waitFor();
  await restAbility.getByText('0/1', { exact: true }).waitFor();
  const historicalUses = await page.evaluate(({ actorId, threadId }) => window.AleriaCombat.getProfile(actorId, {
    threadId, timelineCommentId: 'next-day'
  }).abilities.find(ability => ability.id === 'test-daily').usesCurrent, { actorId, threadId });
  assert.equal(historicalUses, 0);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await daily.evaluate(element => element.scrollIntoView({ block: 'center' }));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const collisions = await panel.locator(':is(.comment-combat-card-actions, .comment-combat-profile-resources) li:visible').evaluateAll(items => items.flatMap(item => {
      const label = item.children[1];
      const frame = item.getBoundingClientRect();
      const icon = item.firstElementChild.getBoundingClientRect();
      if (item.closest('.comment-combat-card-actions') &&
          (icon.top < frame.top || icon.bottom > frame.bottom || icon.left < frame.left || icon.right > frame.right)) {
        return ['Symbol außerhalb des Rahmens: ' + label.textContent];
      }
      const count = item.querySelector('b').getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(label);
      // In schmalen Karten steht die Beschriftung unter dem Zähler.
      const overlaps = [...text.getClientRects()].some(line =>
        line.top < count.bottom && line.bottom > count.top && line.left < count.right && line.right > count.left);
      return overlaps ? [label.textContent] : [];
    }));
    assert.deepEqual(collisions, [], `Ressourcenbeschriftungen bei ${width}px`);
    const labelLines = await daily.locator('span:nth-child(2)').evaluate(label => {
      const text = document.createRange();
      text.selectNodeContents(label);
      return text.getClientRects().length;
    });
    assert.equal(labelLines, 1, `Tagesfähigkeit bei ${width}px`);
    await page.screenshot({ path: resolve(out, `daily-recovery-${width}.png`) });
  }
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  const result={actualController:true,actualNuddData:true,desktop:true,mobile:true,
    keyboardOpenAndClose:true,wideByDefault:true,skillsPreserved:true,cancelConditionRemoval:true,
    remoteUpdate:true,rerenderIndexChange:true,scrollAndDetailsPreserved:true,limitedItemUsage:true,
    counterDocumentation:true,loadingRecovery:true,creatureRefresh:true,profileCacheInvalidation:true,
    liveAndHistoricalInventory:inventory,creatureStock,lateItemDefinitionRefresh:true,
    dailyRecovery:{restAbilityUnchanged:true,historicalUses,viewports:[1280,390,320]},errors,missing};
  await writeFile(resolve(out,'browser.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
} finally {await browser?.close();await new Promise(done=>server.close(done));}
