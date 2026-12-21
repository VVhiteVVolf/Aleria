import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview = await openVenueBrowserPreview('archive-register-split', { localOnly: true });
const { page, errors } = preview;
const legacyTab = 'Völker & Kulturen';
const dances = ['Cenyr', 'Bräuche und Riten'];
const fianna = ['Alben', 'Fianna'];
const entryIds = ['coeddu-schmiede', 'drachentanz-volkstanz', 'uisge-beatha-hueter'];
const tabStrip = page.locator('#gallery-tabs .gallery-tab-group-main');
const tree = page.locator('.archive-hierarchy-tree');
const heading = page.locator('#archive-hierarchy-content h2');

async function openFolder(tab, path) {
  await page.evaluate(({ tab, path }) => switchTab(tab, { path }), { tab, path });
  if (!await tree.evaluate(details => details.open)) await tree.locator('summary').click();
  await heading.waitFor({ state: 'visible' });
  assert.equal(await heading.textContent(), path.at(-1));
  const expectedTab = tab === legacyTab ? 'Völker' : tab;
  assert.equal(await tabStrip.locator('[aria-current="page"]').textContent(), expectedTab);
  const breadcrumbs = page.getByRole('navigation', { name: 'Aktueller Archivpfad' });
  assert.equal(await breadcrumbs.getByRole('button', { name: expectedTab, exact: true }).count(), 1);
}

async function captureFolder(name, entryId) {
  const content = '#archive-hierarchy-content';
  const image = `${content} [data-entry-id="${entryId}"] img`;
  const more = page.locator(`${content} .archive-section-more button`);
  if (!await page.locator(image).count() && await more.isVisible()) await more.click();
  await page.locator(image).waitFor();
  await preview.decodeImages(image);
  const dismiss = page.getByRole('button', { name: 'Meldung schließen' });
  if (await dismiss.isVisible()) await dismiss.click();
  await heading.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await preview.capture(name);
}

async function followDeepLink(parameters) {
  await page.goto(`${preview.origin}/AleriaAlmanach/AleriaAlmanach.html?${new URLSearchParams(parameters)}`);
  await page.waitForFunction(() => ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
  const enter = page.locator('[data-loading-action="enter"]');
  await (await enter.isEnabled() ? enter : page.locator('[data-loading-action="continue"]')).click();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-almanach-loading'));
}

try {
  const baseline = await page.evaluate(ids => {
    let saves = 0;
    window.saveModuleStore = () => { saves++; };
    window.countArchiveTestSaves = () => saves;
    const source = getValidSections();
    const displayed = getArchiveDisplaySections();
    const threads = entry => getPages(entry).map((scene, index) => getCommentThreadForPage(scene, entry, index)?.threadId || '');
    return {
      signature: getModuleStoreContentSignature(getModuleStorePayload(0)),
      entries: ids.map(id => {
        const original = source.find(section => section.entries.some(entry => entry.id === id));
        const projection = displayed.find(section => section.entries.some(entry => entry.id === id));
        const entry = original.entries.find(entry => entry.id === id);
        const projectedEntry = projection.entries.find(entry => entry.id === id);
        return { id, rawTab: original.tab, tab: projection.tab, path: getSectionPathParts(projection),
          originalThreads: threads(entry), projectedThreads: threads(projectedEntry),
          sameEntry: JSON.stringify(entry) === JSON.stringify(projectedEntry) };
      })
    };
  }, entryIds);
  assert.deepEqual(baseline.entries.map(entry => entry.tab), ['Spielbereich', 'Völker', 'Völker']);
  assert.deepEqual(baseline.entries.slice(1).map(entry => entry.path), [dances, fianna]);
  baseline.entries.forEach(entry => {
    assert.equal(entry.rawTab, legacyTab);
    assert.ok(entry.sameEntry, entry.id);
    assert.deepEqual(entry.projectedThreads, entry.originalThreads, entry.id);
  });
  assert.ok(baseline.entries[0].originalThreads.some(Boolean));
  assert.equal(await tabStrip.getByRole('button', { name: legacyTab, exact: true }).count(), 0);
  assert.equal(await tabStrip.getByRole('button', { name: 'Spielbereich', exact: true }).count(), 1);
  assert.equal(await tabStrip.getByRole('button', { name: 'Völker', exact: true }).count(), 1);
  for (const tab of ['Spielbereich', 'Völker']) {
    assert.ok(await page.locator(`[data-archive-dashboard] [data-tab="${tab}"]`).count());
    assert.ok(await page.locator(`#archive-area-panel [data-tab="${tab}"]`).count());
    await tabStrip.getByRole('button', { name: tab, exact: true }).click();
    assert.equal(await heading.textContent(), tab);
    await tabStrip.getByRole('button', { name: 'Übersicht', exact: true }).click();
  }

  const viewports = [1440, 390, 320];
  const screenshots = [];
  for (const width of viewports) {
    await page.setViewportSize({ width, height: width > 1000 ? 920 : 844 });
    await openFolder('Spielbereich', baseline.entries[0].path);
    await tree.locator('[data-entry-id="coeddu-schmiede"]').waitFor();
    assert.equal(await tree.locator('[data-entry-id="drachentanz-volkstanz"]').count(), 0);
    await captureFolder(`spielbereich-${width}`, entryIds[0]);
    screenshots.push(`spielbereich-${width}.png`);

    await openFolder(legacyTab, dances);
    await page.locator('#archive-hierarchy-content [data-entry-id="drachentanz-volkstanz"]').waitFor();
    assert.equal(await page.locator('[data-entry-id="coeddu-schmiede"]').count(), 0);
    await captureFolder(`voelker-cenyr-${width}`, entryIds[1]);
    screenshots.push(`voelker-cenyr-${width}.png`);

    await openFolder('Völker', fianna);
    await page.locator('#archive-hierarchy-content [data-entry-id="uisge-beatha-hueter"]').waitFor();
    await captureFolder(`voelker-alben-${width}`, entryIds[2]);
    screenshots.push(`voelker-alben-${width}.png`);
  }

  const after = await page.evaluate(() => ({
    writes: window.countArchiveTestSaves(), signature: getModuleStoreContentSignature(getModuleStorePayload(0))
  }));
  assert.equal(after.signature, baseline.signature);
  assert.equal(after.writes, 0);

  await followDeepLink({ tab: legacyTab, path: JSON.stringify(dances), ansicht: 'klassisch' });
  assert.equal(await page.locator('body').getAttribute('data-almanach-design'), 'handbook');
  assert.equal(await page.locator('[data-almanach-design-switch]').count(), 0);
  assert.equal(await tabStrip.locator('[aria-current="page"]').textContent(), 'Völker');
  assert.equal(await heading.textContent(), dances.at(-1));

  const thread = 'coeddu-schmiede::session:coeddu-szene-schmiedewerkstatt';
  await followDeepLink({ entry: entryIds[0], thread });
  await page.locator('#modal-overlay').waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  assert.equal(await tabStrip.locator('[aria-current="page"]').textContent(), 'Spielbereich');

  await page.setViewportSize({ width: 1440, height: 920 });
  await page.locator('#modal-overlay [data-scene-transition-action="open-dialog"]').click();
  const scenePicker = page.locator('#scene-transition-overlay');
  await scenePicker.waitFor({ state: 'visible' });
  const pickerGroups = scenePicker.locator('[data-scene-transition-targets] > details > summary');
  assert.ok((await pickerGroups.allTextContents()).some(label => label.includes('Spielbereich')));
  assert.ok((await pickerGroups.allTextContents()).every(label => !label.includes(legacyTab)));
  await scenePicker.locator('#scene-transition-target-search').fill('coeddu');
  const targetThread = 'coeddu-schmiede::session:coeddu-szene-kontor-und-ausgabe';
  const target = scenePicker.locator(`[data-transition-thread-id="${targetThread}"]`);
  assert.match(await target.getAttribute('data-target-path'), /^Spielbereich > Cenyr/);
  await target.click();
  assert.equal(await scenePicker.locator('#scene-transition-target').inputValue(), targetThread);
  assert.deepEqual(errors, []);

  const report = { viewports, entries: baseline.entries, signatureUnchanged: true, writes: after.writes, screenshots,
    deepLinkedThread: thread, selectedTransitionThread: targetThread };
  await writeFile(resolve(preview.output, 'review.json'), JSON.stringify(report, null, 2));
  process.stdout.write(JSON.stringify({ output: preview.output, ...report }) + '\n');
} finally {
  await preview.close();
}
