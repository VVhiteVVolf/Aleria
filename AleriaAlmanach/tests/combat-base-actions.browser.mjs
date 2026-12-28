import assert from 'node:assert/strict';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { createField,assignRoster } from '../modules/battlefield/field-state.js';
const people=['Alwin','Bea'].map((name,i)=>({name,id:i?'b':'a',
  inventory:{items:i?[]:[{id:'stick:1',name:'Fackel',quantity:'2'}]},
  combatProfile:{hitPoints:{current:40,maximumOverride:40},combat:{movement:9},
    weapons:[{id:'sword',name:'Langschwert',weaponType:'sword',range:'Nahkampf',damageFormula:'1d8',versatileDamageFormula:'1d10',equipped:true}]}}));
const participants=people.map(({id,name})=>({actorId:id,partyId:id,name,status:'active',persistence:{kind:'character',recordId:id}}));
const entryId='test::session:training';
const history=[{id:'start',entryId,orderKey:1,serverValidatedMechanics:true,
  battlefield:assignRoster({...createField(true),ambient:'dark'},participants),
  combatEncounter:{operation:'start',encounterId:'battle',participants}}];
const preview=await openVenueBrowserPreview('combat-base-actions',{localOnly:true});
const {page,output}=preview;
console.log(output);
page.setDefaultTimeout(5000);
const q=selector=>page.locator(selector);
const option=id=>q('.combat-action-picker [data-combat-action-option="'+id+'"]');
const list=q('.combat-action-picker');
async function select(id) {
  if (await list.getAttribute('open')===null) await list.locator('summary').click();
  await option(id).click();
}
try {
  await page.setViewportSize({width:1440,height:940});
  await page.evaluate(({people,history,entryId})=>{
    const host=document.createElement('div');
    host.id='basis-preview';
    host.style.cssText='position:fixed;inset:0;z-index:101;background:#f3e7cc;overflow:auto;padding:12px;color:#30271f';
    host.innerHTML='<div class="comment-segment-card" data-segment-id="local-combat"><div data-segment-mechanics-host></div></div>';
    document.body.append(host);
    globalThis.getAvailableCommentCharacters=()=>people;
    globalThis.getAvailableCommentCharacterById=id=>people.find(person=>person.id===id);
    globalThis.getCachedCommentsForThread=()=>history;
    const mount=()=>AleriaCombat.mountComposer(host,{segments:[globalThis.basicSegment],threadId:entryId,selectedCharacterId:'a',onFieldChange:mount});
    globalThis.mountBasic=(lit=false)=>{
      if(lit){
        people[0].inventory.items[0].itemState={torch:{hand:'left',litAt:0,scene:entryId,seconds:3600}};
        history[0].battlefield.lights=[{kind:'torch',seconds:3600,carrier:'a',owner:'held-torch'}];
      }
      globalThis.basicSegment={id:'local-combat',kind:'combataction',mechanicMode:'combat',characterId:'a',actorId:'a',
        combatActionId:'weapon:sword',text:'Ich laufe vor.'};
      mount();
    };
    globalThis.mountBasic();
  },{people,history,entryId});
  await list.locator('summary').click();
  const base=q('[aria-label="Basis"][data-combat-action-group]');
  assert.equal(await base.locator('[data-combat-action-option]').count(),7);
  await option('combat:dash').scrollIntoViewIfNeeded();
  await preview.decodeImages('#basis-preview .combat-action-picker img');
  const paths = await base.locator('[data-combat-action-option] img:first-child').evaluateAll(imgs=>imgs.map(i=>i.src).filter(s=>s.includes('/attacks/basis-')));
  assert.equal(new Set(paths).size,7);
  assert.ok(paths.every(s=>s.endsWith('-thumb.webp')));
  await preview.capture('desktop-basis');
  await q('[data-action="open-action-table"]').click();
  const table = q('.combat-action-table');
  await table.locator('[data-arsenal-section="kind:base"]').first().click();
  await table.locator('[data-combat-action-option="combat:help"]').click();
  await preview.decodeImages('.combat-action-table [data-group-key="kind:base"] img');
  await preview.capture('desktop-arsenal');
  await table.locator('[data-action="close-action-table"]').click();
  await select('combat:dash');
  await q('#basis-preview [data-bf-open]').click();
  assert.equal(await q('meter:visible').first().getAttribute('max'),'36');
  await q('[data-bf-cell="8,6"]').click();
  await q('[data-bf-action="apply"]').click();
  assert.equal(await page.evaluate(()=>basicSegment.battlefieldOrder.path.length),1);
  const hand=q('[data-combat-loadout="torch"]');
  await hand.selectOption('right:stick:1');
  assert.match(await list.locator('summary').innerText(),/Fackel entzünden/);
  await hand.evaluate(el=>el.scrollIntoView({block:'center'}));
  await preview.capture('desktop-fackel');
  await hand.selectOption('left:stick:1');
  assert.equal(await page.evaluate(()=>basicSegment.combatLoadout.torchHand),'left');
  await page.evaluate(()=>mountBasic(true));
  await list.locator('summary').click();
  await option('torch:pass').scrollIntoViewIfNeeded();
  await preview.decodeImages('#basis-preview .combat-action-picker img');
  await preview.capture('desktop-fackelauswahl');
  await select('torch:strike');
  assert.match(await q('.combat-action-resolution').innerText(),/1W4.*1W4/);
  await select('torch:pass');
  await q('#basis-preview [data-bf-open]').click();
  await q('[data-bf-cell="11,6"]').click();
  await q('[data-bf-action="apply"]').click();
  assert.equal(await page.evaluate(()=>basicSegment.combatTargetId),'b');
  const consent = q('[data-combat-input="spellFact"]');
  assert.equal(await consent.isChecked(),false);
  await consent.check();
  assert.equal(await page.evaluate(()=>basicSegment.combatSpellFactFor),'b');
  await preview.capture('desktop-fangen');
  await select('torch:throw');
  assert.equal(await page.evaluate(()=>basicSegment.combatSpellFactFor),undefined);
  await q('[data-combat-controller-action="confirm-payment"]').click();
  await q('[data-bf-cell="9,6"]').click();
  await preview.capture('desktop-wurf');
  await q('[data-bf-action="apply"]').click();
  assert.deepEqual(await page.evaluate(()=>basicSegment.battlefieldOrder.aim),{x:9,y:6});
  await page.setViewportSize({width:390,height:844});
  await hand.evaluate(el=>el.scrollIntoView({block:'start'}));
  await preview.capture('mobile-fackel');
  await select('combat:disengage');
  await list.locator('summary').evaluate(el=>el.scrollIntoView({block:'start'}));
  await preview.capture('mobile-basis');
  await list.locator('summary').click();
  await option('combat:dodge').evaluate(el=>el.scrollIntoView({block:'center'}));
  await preview.capture('mobile-liste');
  assert.equal(await page.evaluate(()=>basicSegment.combatActionId),'combat:disengage');
  await page.setViewportSize({width:1152,height:1190});
  await page.evaluate(async () => {
    const {combatActionArt}=await import('/AleriaAlmanach/modules/combat/combat-action-art.js');
    const {characterIconThumbnail}=await import('/AleriaAlmanach/modules/combat/character-icon-art.js');
    const host=document.getElementById('basis-preview');
    host.replaceChildren();
    host.style.cssText='position:fixed;inset:0;z-index:99999999;background:#f3e7cc;display:grid;grid-template-columns:repeat(4,1fr);place-items:center';
    for (const [id,label] of Object.entries({'combat:wait':'Abwarten','combat:dodge':'Ausweichen','combat:help':'Helfen','combat:stabilize':'Stabilisieren','combat:disengage':'Sicher lösen','combat:dash':'Spurten','combat:hide':'Verstecken',
      'torch:light':'Entzünden','torch:snuff':'Löschen','torch:strike':'Fackelschlag','torch:throw':'Werfen','torch:pass':'Zuwerfen','torch:hand':'Fackel in der Hand'})) {
      const pair=document.createElement('div');
      pair.style.cssText='text-align:center;font:20px Georgia;color:#372416';
      host.append(pair);
      for(const size of [256,96]) {
        const img=new Image();
        img.src=size===256?combatActionArt(id):characterIconThumbnail(combatActionArt(id));
        await img.decode();
        if(img.naturalWidth!==size || img.naturalHeight!==size) throw Error(img.src);
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=size;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0);
        const bytes=ctx.getImageData(0,0,size,size).data;
        for(let y=0;y<size;y++) for(let x=0;x<size;x++){
          const a=bytes[(y*size+x)*4+3];
          if((!x||!y||x===size-1||y===size-1) && a>4)throw Error('Rand '+img.src);
          if(x>size*.15 && x<size*.85 && y>size*.15 && y<size*.85 && a<245)throw Error('Innenfläche '+img.src);
        }
        if(size===256) pair.append(img,document.createElement('br'));
      }
      pair.append(label);
    }
  });
  await preview.capture('basis-fackel-icons');
  assert.deepEqual(preview.errors,[]);
  console.log('Basis und Fackel OK');
} catch(error) {
  console.log(preview.errors.slice(0,4));
  await preview.capture('problem');
  throw error;
} finally { await preview.close(); }
