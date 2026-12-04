import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { buildDraigWingGuideRegistrations } from '../modules/castell-draig-rooms/wing-guides.mjs';
import { RESIDENTIAL_NODE_ID, WING_SOURCE_DIRECTORY } from '../modules/castell-draig-rooms/wing-households.mjs';

const registrations = buildDraigWingGuideRegistrations();
const payload = JSON.parse(await readFile(new URL(`../../${WING_SOURCE_DIRECTORY}module-import.json`, import.meta.url), 'utf8'));
const preview = await openVenueBrowserPreview('draig-wing-guides', { localOnly: true });
const { page } = preview;
const path = registrations[0].path;
const breadcrumb = page.locator('.archive-hierarchy-breadcrumbs [aria-current="page"]');
const modal = page.locator('#modal-overlay');
const guideCards = '.entry-card-open[data-entry-id^="castell-draig-wohnfluegel-"]';

async function dismissOfflineNotice() {
  const dismiss = page.getByRole('button', { name: 'Meldung schließen' });
  if (await dismiss.isVisible()) await dismiss.click();
}

async function openWohntrakte() {
  await page.locator('[data-archive-action="switch-tab"][data-tab="Spielbereich"]').first().click();
  const tree = page.locator('.archive-hierarchy-tree').first();
  for (const [index] of path.entries()) {
    if (!await tree.evaluate(element => element.open)) await tree.locator('summary').click();
    const prefix = encodeURIComponent(JSON.stringify(path.slice(0, index + 1)));
    await tree.locator(`[data-archive-action="select-hierarchy-node"][data-section-path="${prefix}"]`).click();
  }
  assert.equal(await breadcrumb.textContent(), 'Wohntrakte');
  assert.deepEqual(await page.evaluate(() => getActiveArchivePath('Spielbereich')), path);
}

try {
  await page.evaluate(async fixture => {
    await writeLocalModuleStorePayload(fixture);
    applyModuleStorePayload(fixture);
    renderAll();
  }, payload);
  const sectionState = await page.evaluate(ids => getValidSections().filter(section => section.entries.some(entry => ids.includes(entry.id)))
    .map(section => ({ nodeId: section.nodeId, path: getSectionPathParts(section), keys: section.entries.map(entry => entry.id) })),
  registrations.map(({ entry }) => entry.id));
  assert.equal(sectionState.length, 1);
  assert.deepEqual(sectionState[0].path, path);
  assert.equal(sectionState[0].nodeId, RESIDENTIAL_NODE_ID);
  assert(sectionState[0].keys.includes('castell-draig-wohntrakte'));

  const checks = [];
  for (const [layout, width] of [['desktop', 1440], ['phone', 390]]) {
    await page.setViewportSize({ width, height: 900 });
    await openWohntrakte();
    assert.equal(await page.locator(guideCards).count(), registrations.length);
    await preview.decodeImages(`${guideCards} img`);
    await dismissOfflineNotice();
    await preview.capture(`${layout}-wohntrakte`);
    for (const { entry } of registrations) {
      const card = page.locator(`.entry-card-open[data-entry-id="${entry.id}"]`);
      assert.equal(await card.locator('.entry-card-title').textContent(), entry.title);
      assert.equal(await card.locator('img').getAttribute('src'), entry.previewImage);
      await card.click();
      await modal.waitFor({ state: 'visible' });
      await preview.decodeImages('#modal-overlay img[src*="castell-draig/"]');
      const links = modal.locator('a[href*="&thread="]');
      const count = await links.count();
      assert(count > 0);
      assert.equal(await modal.locator('[data-action="open-comment-form"]').count(), 0);
      const bounds = await modal.locator('.modal-card').evaluate(el => ({ width: el.clientWidth, scrollWidth: el.scrollWidth }));
      assert(bounds.scrollWidth <= bounds.width + 2, `${layout}: ${entry.id}`);
      checks.push({ layout, guide: entry.id, links: count });
      if (entry.id.endsWith('-grafen') || entry.id.endsWith('-gaeste')) {
        await preview.capture(`${layout}-${entry.id}`);
      }
      await modal.locator('[data-modal-action="close"]').click();
    }
    assert.equal(checks.filter(row => row.layout === layout).reduce((sum, row) => sum + row.links, 0), 34);
    const target = layout === 'desktop'
      ? 'modul-1781470059057::session:wohntrakte-gawain'
      : 'castell-draig-gemach-generis::session:wohntrakte-generis';
    const guide = layout === 'desktop' ? 'grafen' : 'gaeste';
    await page.locator(`.entry-card-open[data-entry-id="castell-draig-wohnfluegel-${guide}"]`).click();
    await Promise.all([
      page.waitForURL(url => url.searchParams.get('thread') === target),
      modal.locator(`a[href*="${encodeURIComponent(target)}"]`).click()
    ]);
    await page.waitForFunction(() => ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
    const enter = page.locator('[data-loading-action="enter"]');
    await (await enter.isEnabled() ? enter : page.locator('[data-loading-action="continue"]')).click();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-almanach-loading'));
    await modal.locator('.session-stage-title').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), target);
    const [targetEntryId] = target.split('::');
    const targetPage = payload.customSections.flatMap(section => section.entries)
      .find(entry => entry.id === targetEntryId).pages[0];
    const art = '#modal-overlay .session-art-col img';
    await page.locator(art).waitFor({ state: 'visible' });
    assert.equal(await page.locator(art).getAttribute('src'), targetPage.image);
    await preview.decodeImages(art);
    await dismissOfflineNotice();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await preview.capture(`${layout}-verlinkte-szene`);
    await modal.locator('[data-modal-action="close"]').click();
  }
  assert.deepEqual(preview.errors, []);
  const report = { passed: true, path, guideViews: checks, linkClicks: 2, localFixture: true, output: preview.output };
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
} finally {
  await preview.close();
}
