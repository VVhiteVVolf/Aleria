import assert from 'node:assert/strict';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { auth, entryId, game } from '../../firebase/functions/tests/fixtures/loot-game.js';
import { distributeLoot } from '../../firebase/functions/src/mechanics/loot-distribution.js';
import { manageSession } from '../../firebase/functions/src/scene-elements/field-session.js';

const people = ['Aron','Bela','Cara'].map((name,i)=>({
  name,id:['one','two','three'][i],ownerUid:'a', inventory:{items:[]},
  combatProfile:{ progression:{level:2+i},attributes:[{key:'strength',score:12+i*2}],
    skills:[{name:'Akrobatik',attributeKey:'dexterity',bonus:i+1}], weapons:[
      {id:'blade',name:i ? 'Langbogen' : 'Kurzschwert',equipped:true,weaponType:i?'bow':'sword'}] }
}));
const preview = await openVenueBrowserPreview('gruppenwerkzeuge',{localOnly:true,showScrollbars:true});
const {page,output} = preview;
const q=s=>page.locator(s).first();
const errors = [];
page.setDefaultTimeout(5800);
page.on('pageerror',e=>{errors.push(e.message);console.log('Fehler',e.message.slice(0,180));});
page.on('response',r=>{if(r.status()>=400 && r.url().startsWith(preview.origin))errors.push(new URL(r.url()).pathname);});
const director = {uid:'leitung',token:{aleriaRole:'moderator'}};
let db, currentUser = auth, legacyReply = false, interruptReply = false;
async function switchUser(user) {
  currentUser = user;
  await page.evaluate(({uid,role})=>{
    const access = {authenticated:true,uid,role,canModerate:role==='moderator'};
    window._fbAuth = {getAccess:()=>access};
    window.dispatchEvent(new CustomEvent('aleria:auth-state-changed',{detail:access}));
  },{uid:user.uid,role:user.token.aleriaRole});
}
async function assertVisibleOnly() {
  await q('[data-pick]').waitFor();
  assert.equal(await page.locator('.loot-distribution [data-reveal]').count(),0);
  assert.doesNotMatch(await q('.loot-distribution').textContent(),/Alle aufdecken|Ring|Verborgen|versteckt/);
  assert.match(await q('[data-items]').textContent(),/Feder/);
}
console.log(output);
try {
  await page.exposeFunction('testDistribution', async data=>{
    const result = await distributeLoot(db,currentUser,data);
    if (legacyReply && data.action === 'list-loot') {
      delete result.canReveal;
      result.warnings.push('Ein versteckter Fund.');
    }
    if (interruptReply && data.action === 'distribute-loot') {
      interruptReply = false;
      throw Error('Verbindung unterbrochen');
    }
    return result;
  });
  await page.evaluate(people=>{
    _characters=people; _charactersLoaded=true;
    document.querySelectorAll('.app-status-close').forEach(button=>button.click());
  },people);
  const checkWidth=async selector=>assert(await q(selector).evaluate(node=>node.clientWidth >= node.scrollWidth - 1
    && node.getBoundingClientRect().right<=innerWidth+1),selector);
  for (const [width,height] of [[1440,940],[390,844],[320,720],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>openCharProfile('one'));
    await q('#cp-name').fill('Entwurf');
    await q('[data-char-profile-action="compare"]').click();
    await q('.character-comparison table').waitFor();
    await q('[data-find]').fill('Bela');
    await q('[data-add="two"]').click();
    await page.locator('.character-comparison th[scope="col"]').nth(2).waitFor();
    await checkWidth('.character-comparison');
    await preview.capture('vergleich-'+width);
    await q('.character-comparison select').selectOption({label:'Attribute'});
    assert.match(await q('.cc-sheet').textContent(),/Kraft1214/);
    await q('.cc-tools input[type=checkbox]').check();
    assert.equal(await page.locator('.cc-sheet td.cc-best').count(),1);
    await q('.character-comparison select').selectOption({label:'Ausrüstung'});
    assert.match(await q('.cc-sheet').textContent(),/KurzschwertLangbogen/);
    await q('.character-comparison select').selectOption({label:'Fertigkeiten'});
    await q('[data-search]').fill('Akrobatik');
    assert.match(await q('.cc-sheet').textContent(),/Akrobatik/);
    await q('[data-find]').fill('Cara');
    await q('[data-add="three"]').click();
    await q('[data-remove="three"]').click();
    await page.keyboard.press('Escape');
    await q('.character-comparison').waitFor({state:'detached'});
    assert.equal(await q('#cp-name').inputValue(),'Entwurf');
    await q('#cp-name').fill('Aron');
    await page.evaluate(()=>closeCharProfile());
    db=game();
    const history=[...db.data].filter(([key,v])=>key.startsWith('comments/')&&v.entryId===entryId).map(([id,v])=>({...v,id}));
    await page.evaluate(async ({entryId,history,people})=>{
      const {renderActiveEncounterPanel} = await import('./modules/combat-encounter/combat-encounter-panel.js');
      document.querySelector('#local-test-tools')?.remove();
      const host=document.createElement('main');
      host.id='local-test-tools';
      host.style.cssText='position:fixed;inset:2%;padding:12px;overflow:auto;background:ivory;z-index:101;color:#30271f';
      const scroll=document.createElement('div'); host.append(scroll); document.body.prepend(host);
      Object.assign(window,{
        getCurrentCommentThreadId:()=>entryId,getCachedCommentsForThread:()=>history,
        getAvailableCommentCharacters:()=>people,
        getCommentBackend:async()=>({sceneLootDistribution:data=>testDistribution(data)}),
        loadCommentsIntoPage:async()=>{}
      });
      renderActiveEncounterPanel(scroll,entryId,history);
    },{entryId,history,people});
    await switchUser(auth);
    await q('#local-test-tools [data-combat-encounter-action="view-field"]').click();
    await q('.bf-dialog [data-distribute-loot]').click();
    await assertVisibleOnly();
    await page.keyboard.press('Escape');
    await q('.loot-distribution').waitFor({state:'detached'});
    await q('.bf-dialog [data-bf-action="close"]').click();
    await q('.bf-dialog').waitFor({state:'detached'});
    const openLoot = () => q('#local-test-tools [data-distribute-loot]').click();
    const find=name=>page.locator('[data-pick]').filter({hasText:name}).first();
    const give=id=>q('[data-target="'+id+'"] [data-give]');
    // Director cannot take a ground find from the distributor in combat.
    await switchUser(director);
    await openLoot();
    await q('[data-reveal]').waitFor();
    await q('[data-reveal]').check();
    await find('Feder').waitFor();
    assert.equal(await find('Ring').count(),0);
    assert.match(await q('.loot-distribution').textContent(),/Bodenfunde im Kampf/);
    await q('[data-ld=close]').click();
    await q('.loot-distribution').waitFor({state:'detached'});
    // After the encounter the director can inspect hidden finds, but distance still applies.
    db.data.set('comments/end',{entryId,serverValidatedMechanics:true,orderKey:6,
      combatEncounter:{operation:'end',encounterId:'fight'}});
    await openLoot();
    await q('[data-reveal]').waitFor();
    assert.equal(await q('[data-reveal]').isChecked(),false);
    assert.equal(await find('Ring').count(),0);
    await q('[data-reveal]').check();await find('Ring').waitFor();
    await preview.capture('spielleitung-'+width);
    assert.ok(await find('Ring').isDisabled());
    if(width>600)await find('Feder').dragTo(give('one'));
    else {await find('Feder').click();await give('one').click();}
    await q('[data-return]').click();
    await q('[data-reveal]').uncheck();
    if (width===1440) {
      // Check both session revocation and an unfiltered reply from an old backend.
      legacyReply=true;
      await q('[data-ld=refresh]').click();
      await assertVisibleOnly();
      legacyReply=false;
      await q('[data-ld=refresh]').click();
      await q('[data-reveal]').waitFor();
      await manageSession(db,entryId,director,{mode:'create'},Date.now());
      await manageSession(db,entryId,director,{mode:'lock'},Date.now());
      await q('[data-reveal]').click();
      await q('[data-reveal]').waitFor({state:'detached'});
      await assertVisibleOnly();
    } else {
      await q('[data-reveal]').check();
      assert.ok(await find('Ring').isDisabled());
      await find('Feder').click();
      await give('one').click();
      assert.match(await q('[data-plan]').textContent(),/Feder/);
    }
    if (width===390) {
      await switchUser({...auth,uid:director.uid});
      await q('.loot-distribution').waitFor({state:'detached'});
    }
    await switchUser(auth);
    await q('.loot-distribution').waitFor({state:'detached'});
    await openLoot();
    await assertVisibleOnly();
    assert.equal(await q('[data-plan]').textContent(),'');
    await q('[aria-label="Menge Feder"]').fill('2');
    await find('Feder').click(); await give('one').click();
    await find('Silber').click(); await give('two').click();
    await checkWidth('.loot-distribution');
    await preview.capture('beute-'+width);
    interruptReply = width===1440;
    await q('[data-ld=confirm]').click();
    if (width===1440) {
      await page.getByText('Buchung erneut prüfen').waitFor();
      await q('[data-ld=close]').click();
      await q('#local-test-tools [data-distribute-loot]').click();
      await page.getByText('Buchung erneut prüfen').click();
    }
    await page.getByText('Beute verteilt.',{exact:false}).first().waitFor();
    assert.equal(Number(db.data.get('characters/one').inventory.items[0].quantity),2);
    assert.equal(db.data.get('characters/two').inventory.moneyState.totalCopper,201);
    assert.match(await find('Feder').textContent(),/4 ×/);
    await q('[data-ld=close]').click();
    console.log('OK',width,height);
  }
  assert.deepEqual(errors,[]);
} catch (error) {
  console.log((await page.locator('dialog[open] [role=status]').allTextContents()).join(' ').slice(0,170));
  await preview.capture('abbruch');
  throw error;
} finally { await preview.close(); }
