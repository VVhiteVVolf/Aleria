import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHyfrydKanzleiModule, HYFRYD_KANZLEI_SECTION } from '../modules/gwynthor-kanzlei-hyfryd/kanzlei-module.mjs';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const entry = createHyfrydKanzleiModule();
const pack = JSON.parse(await readFile(new URL(
  `../../Charakter Archiv Exporte/Module/Kanzlei Hyfryd/${entry.id}-2026-12-06.json`, import.meta.url
), 'utf8'));
assert.deepEqual(pack.module.entry, entry);
assert.ok(entry.symbol.endsWith('/Bürgerliche/Gwynthor/hyfryd.png'));
assert.notEqual(entry.symbol, entry.previewImage);

const preview = await openVenueBrowserPreview('gwynthor-kanzlei-hyfryd-20261206', { localOnly: true });
const { page } = preview;
const modal = page.locator('#modal-overlay');
const pageNav = (index) => modal.locator(`[data-modal-action="jump-page"][data-page-index="${index}"]`);
const checks = [];

try {
  const runtime = await page.evaluate(({ id, pack, path }) => {
    window._fb = getLocalCommentBackend();
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    const stored = getValidSections().filter(section => section.entries.some(item => item.id === id));
    const imported = normalizeModuleImportPayload(pack);
    assertValidModulePayload(imported);
    switchTab('Spielbereich', { resetPath: true, render: true });
    expandArchiveHierarchyPath('Spielbereich', path);
    renderAll();
    return {
      paths: stored.map(getSectionPathParts), importedPath: getSectionPathParts(imported.section),
      entryId: imported.entry.id, threads: imported.entry.pages.map(item => item.commentThreadKey),
      cast: getModuleCastDetailsFromSource(imported.entry.pages.find(item => item.sessionPage))
    };
  }, { id: entry.id, pack, path: HYFRYD_KANZLEI_SECTION.path });
  const last = entry.pages.at(-1);
  assert.deepEqual(runtime.paths, [HYFRYD_KANZLEI_SECTION.path]);
  assert.deepEqual(runtime.importedPath, HYFRYD_KANZLEI_SECTION.path);
  assert.equal(runtime.entryId, entry.id);
  assert.deepEqual(runtime.threads, entry.pages.map(item => item.commentThreadKey));
  assert.deepEqual(runtime.cast, []);

  const city = await page.evaluate(path => encodeArchivePathData(path), HYFRYD_KANZLEI_SECTION.path);
  for (const [layout, width, height] of [['desktop', 1460, 1000], ['mobil', 390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => closeModal());
    const tree = page.locator('.archive-hierarchy-tree');
    if (!await tree.evaluate(el => el.open)) await tree.locator(':scope > summary').click();
    const row = `.archive-hierarchy-entry[data-entry-id="${entry.id}"]`;
    const crest = `${row} .archive-hierarchy-entry-icon.is-emblem img`;
    assert.equal(await page.locator(crest).getAttribute('src'), entry.symbol);
    await preview.decodeImages(crest);
    await tree.locator(row).screenshot({ path: resolve(preview.output, `${layout}-stadtregister.png`) });
    await tree.locator(`[data-archive-action="select-hierarchy-node"][data-section-path="${city}"]`).click();
    assert.equal(await page.locator('.archive-hierarchy-content-heading h2').textContent(), HYFRYD_KANZLEI_SECTION.key);
    const card = `.archive-browser-content .entry-card-open[data-entry-id="${entry.id}"]`;
    assert.equal(await page.locator(card).count(), 1);
    assert.equal(await page.locator(`${card} .card-image-wrap img`).getAttribute('src'), entry.previewImage);
    await preview.decodeImages(`${card} .card-image-wrap img`);
    await page.locator(card).click();
    const notice = page.locator('#app-status-toast');
    if (await notice.isVisible()) await notice.locator('[data-action="dismiss-app-status"]').click();

    for (const [index, source] of entry.pages.entries()) {
      assert.equal(await pageNav(index).innerText(), source.pageTitle);
      await pageNav(index).click();
      if (index === 0) {
        await modal.getByRole('link', { name: 'Familienakte Hyfryd', exact: true }).waitFor();
        await preview.decodeImages('#modal-overlay .modal-img-col img');
        assert.equal(await modal.locator('img.modal-symbol').getAttribute('src'), entry.symbol);
        await preview.decodeImages('#modal-overlay img.modal-symbol');
      }
      if (index === 1) {
        const staffLinks = modal.locator('.modal-story-description a');
        await modal.getByRole('link', { name: 'Gwenan Hyfryd', exact: true }).waitFor();
        assert.deepEqual(await staffLinks.allTextContents(),
          ['Gwenan Hyfryd', 'Emyr Hyfryd', 'Rhidian Hyfryd', 'Das Offene Gericht in Celtigerns Wacht']);
      }
      if (source.sessionPage) {
        await modal.locator('.session-stage-title').getByText(source.pageTitle, { exact: true }).waitFor();
        assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), `${entry.id}::session:${source.commentThreadKey}`);
        await modal.locator('.comments-scroll').getByText(source.sessionEmptyTitle, { exact: true }).waitFor();
        const intro = modal.locator('.session-stage-copy');
        if (!await intro.isVisible()) await modal.locator('.session-intro-toggle').click();
        await intro.waitFor({ state: 'visible' });
        await preview.decodeImages('#modal-overlay .session-art-col > img');
        await modal.locator('[data-action="open-comment-form"]').click();
        const composer = page.locator('#comment-form-overlay');
        await composer.waitFor({ state: 'visible' });
        await composer.locator('[data-action="close-comment-form"]').click();
        await composer.waitFor({ state: 'hidden' });
      }
      assert.ok(await modal.locator('.modal-card').evaluate(node => node.scrollWidth <= node.clientWidth + 2));
      await preview.capture(`${layout}-${source.commentThreadKey}`);
      checks.push({ layout, width, title: source.pageTitle });
    }
  }

  await pageNav(0).click();
  const interviewLink = modal.getByRole('link', { name: 'Zum Erstgespräch', exact: true });
  const interviewHref = new URL(await interviewLink.getAttribute('href'), page.url());
  assert.equal(interviewHref.searchParams.get('entry'), entry.id);
  assert.equal(interviewHref.searchParams.get('thread'), `${entry.id}::session:${last.commentThreadKey}`);
  assert.deepEqual(preview.errors, []);
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify({ passed: true, runtime, checks }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, checks: checks.length, output: preview.output }));
} finally {
  await preview.close();
}
