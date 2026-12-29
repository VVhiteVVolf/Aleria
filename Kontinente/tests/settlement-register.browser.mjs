import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChartQualityServer } from '../../Stammbäume/tools/chart-quality-server.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '../../Stammbäume/node_modules/playwright-core/index.mjs');
const root = fileURLToPath(new URL('../../', import.meta.url));
const base = path.resolve(root, process.env.SETTLEMENT_REVIEW_OUTPUT || 'diagnostics/settlement-register');
await mkdir(base, { recursive: true });
const output = await mkdtemp(path.join(base, 'browser-'));
const cases = [
  { county: 'Celtigerns Wacht', poi: 'Nebelgrotte', target: 'Zum roten Drachen', kind: 'site', legacy: true },
  { county: 'Klaueninsel', poi: 'Donnergroll', target: 'Zum Bärenblick', kind: 'site', rulers: ['Arth'] },
  { county: 'Weidebucht', poi: 'Bhiorach', target: 'Erims Hof', kind: 'site', rulers: ['Tir Addawol', 'Dinefwr'] },
  { county: 'Sonnenküste', poi: 'Dunkelgrundhöhle', target: 'Gallochfaen', kind: 'domain', rulers: ['Grianlaoch'] },
];
const entry = '.kingdom-place-card[data-directory-entry]';
const report = [], errors = [];
const server = await startChartQualityServer(root);
let browser, page;

async function checkInventory(register, { county, legacy, poi }) {
  const order = await register.locator('.directory-toolbar, .settlement-tree, .kingdom-domain-card')
    .evaluateAll(nodes => nodes.map(n => n.dataset.kind || (n.matches('.settlement-tree') ? 'tree' : 'toolbar')).join(' '));
  assert.match(order, /^toolbar (?:poi )+tree (?:domain )+site(?: site)*$/, county);
  const landmarks = register.locator('[data-kind="poi"]');
  assert.equal(await landmarks.locator('.place-authority').count(), 0, county);
  assert.equal(await landmarks.locator('.kingdom-place-name').filter({ hasText: poi }).count(), 1, poi);
  const names = await register.locator(entry + ' .kingdom-place-name').evaluateAll(nodes => nodes.map(n => n.textContent.trim()));
  if (legacy) {
    assert.equal(names.length, new Set(names).size, 'No duplicate places after merging table and register');
    const own = register.locator('[data-kind="domain"][data-domain="grafschaft-celtigerns-wacht"]');
    assert.equal(await own.locator('.kingdom-place-name').filter({ hasText: 'Côr Ffynnonfaen' }).count(), 1);
  } else {
    // Maesgorn and Ahnenbaum have multiple distinct pins. Preserve the full multiset.
    const source = await page.evaluate(() => window.KONTINENTE_DATA.view.geography.domains
      .flatMap(domain => domain.sections.flatMap(section => section.places.map(place => place.name.trim()))));
    assert.deepEqual(names.sort(), source.sort(), county);
  }
  assert.equal(await register.locator('[data-directory-entry]').count(), names.length);
  assert.equal(await register.locator('.directory-result-count').innerText(), `${names.length} von ${names.length} Orte`);
  const broken = await register.locator('img').evaluateAll(images => Promise.all(images.map(async image => {
    image.loading = 'eager';
    try { await image.decode(); } catch { return image.src; }
  })));
  assert.deepEqual(broken.filter(Boolean), [], county);
  return names.length;
}

async function checkControls(register, { county, target, kind, rulers, legacy }, width, total) {
  const query = register.locator('[data-directory-query]');
  const reset = register.locator('[data-action="reset-directory"]');
  const visible = register.locator(entry + ':visible');
  const card = register.locator(`[data-kind="${kind}"] ${entry}`).filter({
    has: page.locator('.kingdom-place-name').filter({ hasText: target }),
  });
  assert.equal(await card.count(), 1, target);
  const assignment = (await card.locator('.place-authority').allTextContents()).join(' ');
  assert.ok(assignment.trim(), target);
  for (const ruler of rulers || []) assert.ok(assignment.includes(ruler), `${target} → ${ruler}`);
  await query.fill(target);
  assert.ok(await card.isVisible() && await visible.count() < total, target);
  await card.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(output, `${county}-search-${width}.png`) });
  await query.fill('zzzz-kein-ort');
  assert.equal(await visible.count(), 0);
  await reset.click();
  if (legacy) {
    const buttons = register.locator('.settlement-tree button');
    const same = buttons.filter({ hasText: 'Haus Gafyr' }).locator('..');
    const separate = buttons.filter({ hasText: 'Haus Arwydd' }).locator('..');
    assert.match(await same.innerText(), /In der Eigendomäne.*Gwynthor/s);
    assert.match(await separate.innerText(), /Eigene Gebiete.*Rhonwens Tränen/s);
    const gafyr = register.locator('.settlement-tree button[data-domain="herrschaft-gafyr"]');
    if (width === 390) await gafyr.press('Enter');
    else await gafyr.click();
    await page.waitForFunction(() => {
      const filter = document.querySelector('.settlement-register [data-directory-group]');
      const result = document.querySelector('.settlement-register [data-kind="domain"]:not([hidden])');
      return filter.value === 'herrschaft-gafyr' && filter.getBoundingClientRect().top > 60
        && result.getBoundingClientRect().top < innerHeight;
    });
    assert.deepEqual((await visible.locator('.kingdom-place-name').allInnerTexts()).sort(),
      ['Bronfelen', 'Carregfael', 'Gwaulwyn', 'Morddwr', 'Mwyncairn']);
    await reset.click();
    await query.fill('Lehenswart Gelyn');
    assert.deepEqual(await visible.locator('.kingdom-place-name').allTextContents(), ['Tŵr Gwyntstorm']);
    await reset.click();
    await register.locator('[data-directory-group]').selectOption('site');
    assert.equal(await visible.count(), await register.locator('[data-kind="site"] ' + entry).count());
    await reset.click();
  }
  assert.equal(await visible.count(), total);
}

async function review(item) {
  const title = 'Grafschaft ' + item.county;
  await page.goto(`${server.origin}/Kontinente/Estryll/Königreich Cenyr/${title}/${title}.html`, { waitUntil: 'networkidle' });
  const register = page.locator('.settlement-register');
  const tree = register.locator('.settlement-tree');
  await tree.waitFor();
  const total = await checkInventory(register, item);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await tree.scrollIntoViewIfNeeded();
    const overflow = await register.locator('.directory-toolbar, .settlement-tree, .kingdom-place-card')
      .evaluateAll(nodes => nodes.filter(node => node.getBoundingClientRect().right > innerWidth + 1
        || node.getBoundingClientRect().left < -1 || node.scrollWidth > node.clientWidth + 1).map(node => node.className));
    assert.deepEqual(overflow, [], `${title} / ${width}`);
    await tree.screenshot({ path: path.join(output, `${item.county}-tree-${width}.png`) });
    await checkControls(register, item, width, total);
    report.push({ county: item.county, total, width });
  }
}

try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', route => new URL(route.request().url()).origin === server.origin && route.request().method() === 'GET'
    ? route.continue() : route.abort());
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  for (const item of cases) await review(item);
  assert.deepEqual(errors, []);
  await writeFile(path.join(output, 'report.json'), JSON.stringify({ report, errors }, null, 2));
  console.log({ output, report });
} catch (error) {
  console.error(output);
  await page?.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  await server.close();
}
