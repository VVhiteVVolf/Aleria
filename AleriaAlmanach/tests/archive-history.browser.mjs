import assert from 'node:assert/strict';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview = await openVenueBrowserPreview('archive-history', { localOnly: true });
const { page, errors } = preview;
const trail = page.locator('#left-sidebar .aleria-history');
const tab = name => page.locator(`.gallery-tab-group-main [data-tab="${name}"]`);

async function expectTab(name) {
  await page.waitForFunction(name => document.querySelector('.gallery-tab-group-main [aria-current=page]')?.dataset.tab === name
    && !document.documentElement.hasAttribute('data-almanach-loading'), name);
  assert.equal(new URL(page.url()).searchParams.get('tab') || 'Alle', name);
}

async function openRegister(key) {
  const item = page.locator(`[data-register-key="${key}"]`);
  if (!await item.isVisible()) await page.locator('.almanach-left-register-toggle').click();
  await item.click();
}

try {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 920 : 844 });
    await tab('Spielbereich').click();
    await expectTab('Spielbereich');
    const before = await page.evaluate(() => history.length);
    await tab('Spielbereich').click();
    assert.equal(await page.evaluate(() => history.length), before);

    await openRegister('charakterbogen-archiv');
    const dialog = page.locator('#character-archive-overlay');
    await dialog.locator('[data-traverse=back]').click();
    await dialog.waitFor({ state: 'hidden' });
    await expectTab('Spielbereich');
    await trail.locator('[data-traverse=forward]').click();
    await dialog.waitFor({ state: 'visible' });
    await page.goBack();
    await dialog.waitFor({ state: 'hidden' });

    await openRegister('zauber');
    await page.waitForURL(/\/Magie\/index\.html/);
    await page.locator('body > .aleria-history [data-traverse=back]').click();
    await page.waitForURL(/\/AleriaAlmanach\/AleriaAlmanach\.html/);
    await expectTab('Spielbereich');
    await trail.locator('[data-traverse=forward]').click();
    await page.waitForURL(/\/Magie\/index\.html/);
    await page.goBack();
    await expectTab('Spielbereich');

    await tab('Völker').click();
    await expectTab('Völker');
    assert.equal(await trail.locator('[data-traverse=forward]').isDisabled(), true);
    await trail.locator('a').click();
    await expectTab('Alle');
    await preview.capture('uebersicht-' + width);
    const strip = await page.locator('#gallery-tabs .archive-tab-scroller').elementHandle();
    const search = page.locator('#archive-search-input');
    await search.fill('Draig');
    await page.waitForFunction(() => document.getElementById('main-content').dataset.archiveRenderedSearch === 'draig');
    assert.ok(await strip.evaluate(node => node.isConnected), 'search preserves the tab strip');
    assert.ok(await search.evaluate(node => node === document.activeElement), 'search keeps the cursor');
    await search.clear();
    await page.waitForFunction(() => document.getElementById('main-content').dataset.archiveRenderedSearch === '');
    await strip.dispose();
  }
  assert.deepEqual(errors, []);
  console.log('Verlauf in beiden Richtungen geprüft, 1440 und 390 Pixel.', preview.output);
} finally {
  await preview.close();
}
