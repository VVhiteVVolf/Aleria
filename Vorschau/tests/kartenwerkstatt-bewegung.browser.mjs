import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '../../Stammbäume/node_modules/playwright-core/index.mjs';
import {startChartQualityServer} from '../../Stammbäume/tools/chart-quality-server.mjs';
import {dimensions} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';

const output=process.argv[2];
if(output)await mkdir(output,{recursive:true});
const server=await startChartQualityServer(fileURLToPath(new URL('../../',import.meta.url)));
let browser;

async function check(width,height){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500,serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  await ctx.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.protocol==='blob:'||url.protocol==='data:')return route.continue();
    if(url.origin!==server.origin||route.request().method()!=='GET')return route.abort();
    if(url.pathname.endsWith('/'))url.pathname+='index.html';
    return route.continue({url:url.href});
  });
  const click=key=>p.locator('[data-action="'+key+'"]').first().click();
  const act=key=>p.locator('[data-walk="'+key+'"]').click();
  const grab=async name=>{if(output)await p.screenshot({path:resolve(output,width+'-'+name+'.png')})};
  const canvas=p.locator('#workspace>canvas');
  try{
    await p.goto(server.origin+'/Vorschau/index.html');
    await p.locator('[data-group="concepts"]').click();
    await p.locator('[data-preparation="kartenwerkstatt"] a').click();
    await p.locator('#atelier.empty').waitFor();
    assert.ok(await p.locator('[data-action="walk"]').isDisabled());
    // Purpose-built blank room. The harness never reads local maps or saved drafts.
    const base64=await p.evaluate(()=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=1000;c.height=1000;g.fillStyle='#404d52';g.fillRect(0,0,c.width,c.height);
      return c.toDataURL().split(',')[1];
    });
    await p.locator('#pictures').setInputFiles({name:'Testraum.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')});
    await p.locator('#maps button').waitFor();
    await p.locator('.tools [data-tool=measure]').click();
    const box=await canvas.boundingBox();
    const x=box.width/2,y=box.height/2;
    const span=Math.min(box.width-(box.width>520?80:20),box.height-24);
    for(const offset of [0,80])await canvas.click({position:{x:x+offset,y}});
    await p.locator('#measure-mode').selectOption('image');
    await p.locator('#metres').fill('4');
    await click('calibrate');
    const prop=k=>p.locator('[data-prop="'+k+'"]').inputValue().then(Number);
    const scale=await prop('metresPerHex');
    const expected=4*span/80/dimensions({cols:await prop('cols'),rows:await prop('rows')}).width;
    assert.ok(Math.abs(expected-scale)<.00001,'Maßstab aus Bildpunkten '+scale+' / '+expected);
    await grab('kalibriert');
    await click('walk');
    await p.locator('#atelier.probing').waitFor();
    const view=await canvas.boundingBox();
    const start={x:view.width/2,y:view.height/2};
    const end={x:start.x+55,y:start.y-60};
    if(width<500)await canvas.tap({position:end});
    else await canvas.dragTo(canvas,{sourcePosition:start,targetPosition:end});
    const cost=()=>p.locator('[data-cost]').innerText();
    const metres=await cost();
    assert.ok(parseFloat(metres)>0);
    await act('overlay');assert.equal(await cost(),metres);
    await act('hex');await act('free');assert.equal(await cost(),metres);
    await grab('weg');
    await act('step');assert.equal(await cost(),'0 m');
    await act('undo');
    const audit=p.locator('[data-encounter]');
    const compare=()=>audit.locator('[data-check-encounter]').click();
    await audit.locator('summary').click();await compare();
    assert.match(await audit.innerText(),/Übungsgegner/);
    await act('enemy');
    const opponent={x:start.x+Math.min(190,view.width*.33),y:start.y+45};
    if(width<500)await canvas.tap({position:opponent});else await canvas.click({position:opponent});
    await compare();
    assert.equal(await audit.locator('tbody tr').count(),7);
    assert.match(await audit.innerText(),/Kurzbogen ab Start/);
    assert.equal(await p.locator('#walk-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    await grab('begegnung');
    await act('overlay');
    assert.equal(await audit.locator('tbody').count(),0);
    await audit.locator('summary').click();
    await click('walk');await click('player');
    assert.ok(await p.locator('[data-action="walk"]').isHidden());
    await click('player');
    assert.equal(await prop('metresPerHex'),scale);
    if(width>900){
      await click('planning');
      await p.locator('#library [data-tool=height]').click();
      await canvas.click({position:{x,y}});
      await click('walk');
      for(const [tool,offset] of [['start',-140],['enemy',140]]){
        await act(tool);
        await canvas.click({position:{x:start.x+offset,y:start.y}});
      }
      await p.locator('[data-walk-setting=weapon]').selectOption('bow');
      await act('aim');
      await canvas.click({position:{x:start.x+140,y:start.y}});
      assert.match(await p.locator('[data-result]').innerText(),/Geländekante/);
      await grab('hoehenkante');
      await click('walk');
      await p.locator('input[type=range][data-prop=size]').fill('0.1');
      await click('walk');
      assert.match(await p.locator('#toast').innerText(),/keine Feldmitte/);
      await grab('warnung');
      await click('walk');
      await click('export');
      assert.match(await p.locator('.export-warnings').innerText(),/keine Feldmitte/);
      await grab('export');
      const [download]=await Promise.all([p.waitForEvent('download'),click('terrainJson')]);
      const data=[];
      for await(const chunk of await download.createReadStream())data.push(chunk);
      assert.deepEqual(JSON.parse(Buffer.concat(data)).heights,[]);
      await click('delete');
      for(const [type,offset] of [['party',-80],['enemy',80],['occluder',0]]){
        await p.locator('#library [data-tool='+type+']').click();
        await canvas.click({position:{x:x+offset,y}});
      }
      await click('walk');
      await audit.locator('summary').click();
      for(const type of ['party','enemy'])await audit.locator('[data-entrance='+type+']').selectOption({index:1});
      await compare();
      assert.match(await audit.innerText(),/Kurzbogen nach/);
      assert.match(await audit.innerText(),/Engstelle/);
      await grab('saeule');
      await p.keyboard.press('Escape');
      await p.locator('#atelier.probing').waitFor({state:'detached'});
    }
    assert.deepEqual(errors,[]);
    console.log(width+' × '+height,'Einstieg, Bildmaßstab, Weg, Modi, Begegnungsprüfung und Spieleransicht OK');
  }catch(e){await grab('fehler');console.log(errors);throw e}
  finally{await ctx.close()}
}

try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
  for(const size of [[1440,940],[390,844]])await check(...size);
}finally{await browser?.close();await server.close()}
