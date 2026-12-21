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

async function checkSceneReturn(width) {
  const thread = 'coeddu-schmiede::session:coeddu-szene-schmiedewerkstatt';
  const query = new URLSearchParams({ entry: 'coeddu-schmiede', thread, ansicht: 'klassisch' });
  await page.goto(preview.origin + '/AleriaAlmanach/AleriaAlmanach.html?' + query);
  await page.waitForFunction(() => ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
  const enter = page.locator('[data-loading-action=enter]');
  await (await enter.isEnabled() ? enter : page.locator('[data-loading-action=continue]')).click();
  const book = page.locator('#modal-overlay.active');
  await book.waitFor();
  await page.waitForFunction(value => getCurrentCommentThreadId() === value, thread);
  assert.equal(await page.locator('body').getAttribute('data-almanach-design'), 'handbook');
  const start = await page.evaluate(() => [currentPage, _activeTab, getActiveArchivePath()]);
  assert.ok(start[0] > 0);
  await book.locator('[data-modal-action=flip-page][data-direction="-1"]').click();
  await page.waitForFunction(index => currentPage === index, start[0] - 1);
  await book.locator('[data-modal-menu] > summary').click();
  await book.locator('.aleria-history [data-traverse=back]').click();
  await page.waitForFunction(value => getCurrentCommentThreadId() === value, thread);
  assert.deepEqual(await page.evaluate(() => [currentPage, _activeTab, getActiveArchivePath()]), start);
  await page.goForward();
  await page.waitForFunction(index => currentPage === index, start[0] - 1);
  await book.locator('.modal-close').first().click();
  await book.waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).searchParams.has('entry'), false, 'Direktlink schließen bei ' + width);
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
    await checkSceneReturn(width);
  }
  assert.deepEqual(errors, []);
  console.log('Verlauf in beiden Richtungen geprüft, 1440 und 390 Pixel.', preview.output);
} finally {
  await preview.close();
}
