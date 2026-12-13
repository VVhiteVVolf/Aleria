import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const cases = [
  ['draig-leibgarde', /\/draig-leibgarde\/steffan-burghof-v1\.png$/],
  ['caer-ysgellfor', /\/caer-ysgellfor\/scenes\/[^/]+\.webp$/],
  ['zeitungsgilde-celtigerns-echo', /\/newspaper-guilds\/echo-work-v2\.png$/],
  ['zitteraale-gruppe-i', /\/schwarze-zitteraale\/groups\/scenes\/untote-aale-lager-v1\.png$/],
  ['coeddu-schmiede', /\/coeddu-schmiede\/scenes\/schmiedewerkstatt\.webp$/],
  ['selfaen-schmiede', /\/selfaen-schmiede\/scenes\/ordensarbeit\.webp$/]
];
if (!process.argv.includes('--existing-only')) {
  cases.push(['ogham', /\/archive-scene-previews\/ogham-v1\.webp$/]);
}

const preview = await openVenueBrowserPreview('archive-scene-previews', { localOnly: true });
const { page, output, errors } = preview;
const results = [];

async function showCard(id) {
  const found = await page.evaluate(id => {
    const record = findCurrentSectionByEntryId(id);
    if (!record) return false;
    const tab = record.section.tab || record.section.key;
    setActiveArchivePath(tab, getSectionPathParts(record.section));
    switchTab(tab, { render: true });
    return true;
  }, id);
  assert(found, `Module ${id} is not registered`);
  const card = page.locator(`.entry-card:visible:has(.entry-card-open[data-entry-id="${id}"])`);
  const more = page.locator('.archive-section-more button:visible').first();
  if (!await card.count() && await more.count()) await more.click();
  await card.waitFor();
  assert.equal(await card.count(), 1, id);
  return card;
}

async function inspectCard(card, id, expectedPath, width) {
  const image = card.locator('.card-image-wrap img');
  assert.equal(await image.count(), 1, id);
  await image.scrollIntoViewIfNeeded();
  const actual = await card.evaluate(async card => {
    const image = card.querySelector('.card-image-wrap img');
    image.loading = 'eager';
    let decodeError = '';
    try { await image.decode(); } catch (error) { decodeError = error.message; }
    const url = new URL(image.currentSrc || image.src);
    const imageRect = image.getBoundingClientRect();
    const wrapRect = image.parentElement.getBoundingClientRect();
    return {
      path: decodeURIComponent(url.pathname), query: url.search, decodeError,
      naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
      objectFit: getComputedStyle(image).objectFit,
      deltaWidth: Math.abs(imageRect.width - wrapRect.width), deltaHeight: Math.abs(imageRect.height - wrapRect.height),
      emblemClass: card.classList.contains('entry-card-emblem'),
      viewportOverflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  assert.match(actual.path, expectedPath, id);
  assert.ok(actual.naturalWidth > 0 && actual.naturalHeight > 0 && !actual.decodeError,
    `${id}: ${actual.path}${actual.query} ${actual.decodeError}`);
  assert.equal(actual.objectFit, 'cover', id);
  assert.ok(actual.deltaWidth < 1 && actual.deltaHeight < 1, id);
  assert.equal(actual.emblemClass, false, id);
  assert.ok(actual.viewportOverflow <= 2, id);
  const dismiss = page.locator('#app-status-toast [data-action="dismiss-app-status"]');
  if (await dismiss.isVisible()) await dismiss.click();
  const screenshot = `${id}-${width}.png`;
  await card.screenshot({ path: resolve(output, screenshot), animations: 'disabled' });
  results.push({ id, width, ...actual, screenshot });
}

try {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
    for (const [id, path] of cases) await inspectCard(await showCard(id), id, path, width);
    const card = await showCard('draig-leibgarde');
    await card.locator('.entry-card-open').click();
    const modal = page.locator('#modal-overlay');
    await modal.waitFor();
    await modal.locator('.modal-close').click();
    await modal.waitFor({ state: 'hidden' });
  }
  assert.deepEqual(errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, localGetOnly: true, results }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, output, cards: results.length }));
} catch (error) {
  await preview.capture('error').catch(() => {});
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: false, error: error.message, errors, results }, null, 2) + '\n');
  console.error(output);
  throw error;
} finally {
  await preview.close();
}
