import assert from 'node:assert/strict';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview = await openVenueBrowserPreview('reader-width', { localOnly: true, showScrollbars: true });
const { page } = preview;
const story = page.locator('#modal-body .modal-story-description');

async function measure() {
  return story.evaluate(node => {
    const rect = element => element.getBoundingClientRect();
    const row = node.closest('.modal-row');
    const paragraphs = [...node.querySelectorAll(':scope > p')];
    const first = rect(paragraphs[0]);
    const last = rect(paragraphs.at(-1));
    return {
      width: node.clientWidth,
      available: node.parentElement.clientWidth,
      columns: paragraphs.filter(p => Math.abs(rect(p).top - first.top) < 1).length,
      readingOrder: paragraphs.every((element, index) => {
        if (!index) return true;
        const previous = rect(paragraphs[index - 1]);
        const next = rect(element);
        return next.top >= previous.bottom - 1 || (next.top === previous.top && next.left >= previous.right);
      }),
      end: Math.round(rect(node).right - last.right),
      overflow: [row, node, ...paragraphs].some(e => e.scrollWidth > e.clientWidth + 1),
      visible: row.clientHeight > 0,
    };
  });
}

try {
  const entry = await page.evaluate(() => findCurrentSectionByEntryId('tirfelyn-hof').entry);
  const index = entry.pages.findIndex(p => p.commentThreadKey === 'tirfelyn-hof-bedienstete');
  assert.ok(index >= 0);
  await preview.openPage(entry, index);
  const text = await story.textContent();
  assert.equal(await story.locator(':scope > p').count(), 12);
  for (const [width, height] of [[320, 680], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1791, 980], [1792, 980], [2029, 1303]]) {
    await page.setViewportSize({ width, height });
    const result = await measure();
    assert.equal(result.width, result.available, `Textbreite bei ${width}`);
    assert.equal(result.columns, width >= 1791 ? 2 : 1, `Spalten bei ${width}`);
    assert.ok(result.visible && result.readingOrder && !result.overflow, `Textfluss bei ${width}`);
    assert.equal(result.end, 0);
    assert.equal(await story.textContent(), text);
    if (width <= 844) {
      const last = story.locator(':scope > p').last();
      await last.scrollIntoViewIfNeeded();
      const bounds = await last.boundingBox();
      assert.ok(bounds.y < height && bounds.y + bounds.height > 0, 'Last entry reachable');
    }
  }

  const handle = await page.locator('#modal-resizer').boundingBox();
  await page.mouse.move(handle.x + 2, handle.y + 24);
  await page.mouse.down();
  await page.mouse.move(handle.x + 420, handle.y + 24, { steps: 4 });
  await page.mouse.up();
  assert.equal((await measure()).columns, 1, 'A wider image leaves one reading column');

  await page.locator('[data-modal-action="toggle-focus-mode"]').first().click();
  await page.locator('.modal-card.session-focus-expanded').waitFor();
  await page.setViewportSize({ width: 2560, height: 1440 });
  const maximized = await measure();
  assert.equal(maximized.width, maximized.available);
  assert.ok(maximized.columns >= 2 && maximized.readingOrder && !maximized.overflow);
  await page.locator('[data-modal-action="flip-page"][data-direction="1"]').first().click();
  await story.locator('a').first().waitFor();
  assert.equal(await story.getAttribute('data-story-layout'), null, 'Profile links stay beside their text');
  assert.equal((await measure()).columns, 1);
  // A missing sidebar used to leave a blank track and sometimes remove
  // the house title when the renderer returned its two-column variant.
  for (const kind of ['house', 'guild']) {
    await page.evaluate(kind => {
      const fixture = kind === 'house' ? createDefaultHousePage() : createDefaultGuildPage();
      fixture.stats = [];
      Object.assign(fixture[kind], { trivia: [], quotes: [], connections: [], contracts: [], documents: [] });
      openModal({ id: 'reader-width-' + kind, title: 'Vorschau', multipage: true, pages: [fixture] });
    }, kind);
    assert.equal(await page.locator('.house-header-title').textContent(), 'Vorschau');
    assert.ok(await page.locator('.biography-main').evaluate(e => e.offsetWidth === e.parentElement.clientWidth),
      `No empty sidebar in ${kind}`);
  }
  assert.deepEqual(preview.errors, []);
  console.log('Reader width passed for phones, tablets, desktop, image resizing, focus mode, mixed text and empty sidebars.');
} finally {
  await preview.close();
}
