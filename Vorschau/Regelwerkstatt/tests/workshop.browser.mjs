import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../Stammbäume/node_modules/playwright-core/index.mjs';
import { startChartQualityServer } from '../../../Stammbäume/tools/chart-quality-server.mjs';
import { decodeEntries } from '../draft-file.mjs';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const dir=resolve(process.argv[2] || join(root,'diagnostics','regelwerkstatt'));
await mkdir(dir,{recursive:true});
const output=await mkdtemp(join(dir,'browser-'));
console.log(output);
const report={fixture:'Lokale Vorbereitungen mit erfundenen Entwürfen und Downloads, nur GET über Loopback.',checks:[],errors:[]};
const server=await startChartQualityServer(root);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});

async function freshPage(width,height) {
  const page=await browser.newPage({viewport:{width,height},acceptDownloads:true,serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  page.on('pageerror',error=>report.errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') report.errors.push(message.text());});
  page.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()]);});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if (url.origin!==server.origin || route.request().method()!=='GET') return route.abort();
    if (url.pathname.endsWith('/')) url.pathname+='index.html';
    return route.continue({url:url.href});
  });
  return page;
}

async function capture(page,label) {
  const {width,height}=page.viewportSize();
  await page.evaluate(()=>document.fonts.ready);
  const measure=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    clipped:[...document.querySelectorAll('button,h1,h2,h3,.card p,.card li,summary')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+3).map(el=>el.textContent.slice(0,30)),
    broken:[...document.images].filter(el=>el.clientWidth && el.complete && !el.naturalWidth).map(el=>el.src)
  }));
  report.checks.push({label,width,height,...measure});
  await page.screenshot({path:join(output,width+'-'+label+'.jpg'),quality:90});
}
async function download(page,action,filename) {
  const [file]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action="'+action+'"]').click()]);
  const path=join(output,filename+'.json');
  await file.saveAs(path);
  return {path,entries:decodeEntries(await readFile(path,'utf8'))};
}

async function testWorkshop(width,height) {
  const page=await freshPage(width,height);
  const loc=s=>page.locator(s);
  const action=name=>loc('[data-action="'+name+'"]');
  const field=name=>loc('[data-field="'+name+'"]');
  const rule=name=>loc('[data-rule="'+name+'"]');
  const effect=(n,key)=>loc('[data-effect-index="'+n+'"][data-effect-field="'+key+'"]');
  const tab=name=>loc('.tabs [data-tab="'+name+'"]').click();
  const shot=key=>capture(page,key);
  const confirm=()=>loc('[data-confirm]').click();
  const current=()=>loc('.card-head h3').first().innerText();
  await page.goto(server.origin+'/Vorschau/index.html');
  await loc('[data-role=search]').fill('Zauber');
  await shot('register');
  await loc('[data-preparation="regelwerkstatt"] a').click();
  await loc('[data-action=create][data-kind=spell]').waitFor();
  assert.ok(await loc('[data-file]').isHidden());
  await shot('start');
  await loc('[data-action=create][data-kind=spell]').click();
  assert.ok(await field('name').evaluate(el=>document.activeElement===el));
  await field('name').fill('Regen über dem Kai');
  await field('group').selectOption('elemente');
  await field('section').selectOption('W');
  await field('level').fill('3');
  await field('description').fill('Über den Steg rollt eine Welle. Sie hinterlässt eine nasse Spur.');
  await action('icon').click();
  const picker=loc('.rw-icons');
  await picker.locator('input').fill('Wasser');
  await picker.locator('[data-icon]').first().waitFor();
  await shot('zeichen');
  await picker.locator('[data-icon]').first().click();
  await shot('eintrag');
  await tab('rules');
  await rule('resolutionType').selectOption('saving-throw');
  await rule('saveAttribute').selectOption('wisdom');
  await rule('bonusAction').check();
  await rule('target').fill('Eine Person am Steg');
  await rule('range').fill('9 m');
  await rule('duration').fill('Zehn Minuten');
  await rule('concentration').check();
  await loc('[data-rule-group=limits] summary').click();
  await rule('usesMaximum').fill('2');
  await rule('recovery').selectOption('short-rest');
  await loc('.tabs').scrollIntoViewIfNeeded();
  await shot('proben');
  await tab('effects');
  await loc('[data-type=damage]').click();
  await effect(0,'formula').fill('1W6+3');
  await loc('[data-action=die][data-sides="6"]').click();
  assert.equal(await effect(0,'formula').inputValue(),'2W6+3');
  assert.match(await loc('[data-dice="0"]').innerText(),/5 bis 15 · Ø 10/);
  await effect(0,'damageType').selectOption('Wasser');
  await effect(0,'formula').evaluate(el=>el.scrollIntoView({block:'center'}));
  await shot('wuerfel');
  assert.equal(await effect(0,'on').inputValue(),'save-failure');
  await loc('[data-add-type]').selectOption('apply-condition');
  await loc('[data-action=add-effect]:not([data-type])').click();
  await effect(1,'conditionId').selectOption('wet');
  await effect(1,'durationKind').selectOption('scene-time');
  await effect(1,'durationAmount').fill('1');
  await effect(1,'timeUnit').selectOption('minutes');
  await action('copy-effect').last().click();
  assert.equal(await loc('.effect-panel').count(),3);
  await action('remove-effect').last().click();
  await confirm();
  assert.equal(await loc('.effect-panel').count(),2);
  await effect(1,'type').evaluate(el=>el.closest('.effect-panel').scrollIntoView());
  await shot('zustand');
  await tab('story');
  await field('example').fill('Der Fährmann erkennt die Spur im Sand.');
  await field('limits').fill('Kein Durchdringen fester Wände.');
  await action('read').first().click();
  const read=await loc('[data-dialog]').innerText();
  for (const word of ['6 Mana','2W6+3','Nass','Wasser','600','Fährmann']) assert.ok(read.includes(word),word);
  await shot('lesefassung');
  await page.keyboard.press('Escape');
  const one=await download(page,'export',width+'-einzeln');
  assert.equal(one.entries.length,1);
  assert.ok(one.entries[0].iconId);
  await page.reload();
  await field('name').waitFor();
  assert.equal(await current(),'Regen über dem Kai');
  assert.deepEqual((await download(page,'export',width+'-neuladen')).entries,one.entries);
  for (const kind of ['attack','ability','trait']) {
    await action('new').click();
    await loc('[data-kind="'+kind+'"][data-action=example]').click();
    await tab('rules');
    if(kind==='attack') {
      await rule('secondarySave').check();
      await rule('dcMode').selectOption('fixed');
      await rule('saveDc').fill('15');
      await rule('followUp').check();
      await rule('repeatCount').fill('2');
    }
    if(kind==='ability'){
      await rule('resolutionType').selectOption('skill');
      await rule('skill').selectOption('perception');
    }
    await tab('effects');
    if(kind==='trait'){
      await loc('[data-type=modifier]').click();
      await effect(1,'stat').selectOption('manaCost');
      await effect(1,'manaScope').selectOption('element:gewitter');
      await effect(1,'amount').fill('-1');
    }
    await shot(kind);
  }
  await action('duplicate').click();
  assert.match(await current(),/Kopie/);
  await field('kind').selectOption('ability');
  await page.keyboard.press('Escape');
  assert.equal(await field('kind').inputValue(),'trait');
  await field('kind').selectOption('ability');
  await confirm();
  assert.equal(await field('kind').inputValue(),'ability');
  assert.equal(await field('group').inputValue(),'');
  await field('group').selectOption('custom');
  await field('customGroup').fill('Nachtwache');
  await field('customSection').fill('Ebbe');
  assert.match(await loc('[data-preview]').innerText(),/Nachtwache › Ebbe/);
  await action('remove').click();await page.keyboard.press('Escape');
  await action('remove').click();await confirm();
  await loc('[data-filter=kind]').selectOption('spell');
  await loc('[data-filter=query]').fill('Nass');
  assert.equal(await action('open').count(),1);
  await action('open').click();
  await action('clear').click();
  const all=await download(page,'export-all',width+'-mappe');
  assert.equal(all.entries.length,4);
  await loc('[data-file]').setInputFiles(one.path);
  await loc('[data-dialog][open]').waitFor();
  assert.match(await loc('[data-dialog]').innerText(),/Ein identischer Eintrag/);
  await page.keyboard.press('Escape');
  await field('name').fill('Zweite Fassung');
  await loc('[data-file]').setInputFiles(one.path);
  await confirm();
  assert.equal(await action('open').count(),5);
  assert.match(await current(),/Import/);
  await loc('[data-file]').setInputFiles({name:'falsch.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await loc('[data-dialog][open]').waitFor();
  assert.match(await loc('[data-dialog]').innerText(),/Import nicht möglich/);
  assert.equal(await action('open').count(),5);
  await page.close();

  const other=await freshPage(width,height);
  await other.goto(server.origin+'/Vorschau/Regelwerkstatt/');
  await other.locator('[data-action=create]').first().waitFor();
  await other.locator('[data-file]').setInputFiles(all.path);
  await other.locator('[data-dialog][open]').waitFor();
  await capture(other,'import');
  await other.locator('[data-confirm]').click();
  const back=await download(other,'export-all',width+'-wiederimport');
  assert.deepEqual(back.entries,all.entries);
  await other.close();
}

try {
  for(const size of [[1440,940],[390,844],[320,700]]) {
    await testWorkshop(...size);
    console.log('OK',size);
  }
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.checks.filter(row=>row.broken.length || row.overflow>1 || row.clipped.length),[]);
} finally {
  await writeFile(join(output,'bericht.json'),JSON.stringify(report,null,2));
  await browser.close();
  await server.close();
}
