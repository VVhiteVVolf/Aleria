import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { HYFRYD_FAMILY_ID, HYFRYD_PEOPLE } from '../../Stammbäume/assets/js/data/hyfryd-people.js';
import { WAISENHAUS_CHILDREN } from '../modules/gwynthor-waisenhaus/waisenhaus-children.mjs';
import { childCharacterId } from '../modules/gwynthor-waisenhaus/waisenhaus-characters.mjs';
import { createWaisenhausModule, WAISENHAUS_SECTION } from '../modules/gwynthor-waisenhaus/waisenhaus-module.mjs';
import { WAISENHAUS_HISTORY } from '../modules/gwynthor-waisenhaus/waisenhaus-history.mjs';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const entry = createWaisenhausModule();
const importFile = new URL(
  `../../Charakter Archiv Exporte/Module/Rhoslyn-Draig-Haus/${entry.id}-2026-12-06.json`, import.meta.url
);
const importPackage = JSON.parse(await readFile(importFile, 'utf8'));
assert.deepEqual(importPackage.module.entry, entry);
assert.equal(entry.symbol, './assets/gwynthor-waisenhaus/hauszeichen-v1.png');
assert.notEqual(entry.symbol, entry.previewImage);

const cast = WAISENHAUS_CHILDREN.map(child => childCharacterId(child.id));
const exampleId = layout => layout === 'desktop' ? cast[0] : cast.at(-1);
const preview = await openVenueBrowserPreview('gwynthor-waisenhaus', { localOnly: true });
const { page } = preview;
const modal = page.locator('#modal-overlay');
const cityCard = page.locator(`.archive-browser-content .entry-card-open[data-entry-id="${entry.id}"]`);
const cityTree = page.locator('.archive-hierarchy-tree');
const checks = [];
const profileChecks = [];
const hierarchyWidths = [];
const blockedToolbarImageOrigins = new Set();

async function openCityArchive(layout) {
  const keys = await page.evaluate(path => {
    closeModal();
    switchTab('Spielbereich', { resetPath: true, render: true });
    return path.map((_, index) => encodeArchivePathData(path.slice(0, index + 1)));
  }, WAISENHAUS_SECTION.path);
  if (!await cityTree.evaluate(tree => tree.open)) await cityTree.locator(':scope > summary').click();
  for (const key of keys) {
    const toggle = cityTree.locator(`[data-archive-action="toggle-hierarchy-node"][data-section-path="${key}"]`);
    if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
  }
  const row = `.archive-hierarchy-entry[data-entry-id="${entry.id}"]`;
  const houseSign = `${row} .archive-hierarchy-entry-icon.is-emblem img`;
  assert.equal(await page.locator(houseSign).getAttribute('src'), entry.symbol);
  await preview.decodeImages(houseSign);
  await cityTree.locator(row).screenshot({ path: resolve(preview.output, `${layout}-stadtregister.png`) });
  await cityTree.locator(`[data-archive-action="select-hierarchy-node"][data-section-path="${keys.at(-1)}"]`).click();
  assert.equal(await page.locator('.archive-hierarchy-content-heading h2').textContent(), WAISENHAUS_SECTION.key);
  assert.equal(await cityCard.count(), 1);
  const image = cityCard.locator('.card-image-wrap img');
  assert.equal(await image.getAttribute('src'), entry.previewImage);
  await preview.decodeImages(`.entry-card-open[data-entry-id="${entry.id}"] .card-image-wrap img`);
  await cityCard.click();
  await modal.waitFor({ state: 'visible' });
}

async function checkHierarchy(source, layout) {
  const { trees } = source.hierarchy;
  const tabList = modal.locator('.hierarchy-tree-tabs');
  await tabList.waitFor();
  const emblem = '#modal-overlay .hierarchy-titlemark img';
  assert.equal(await page.locator(emblem).getAttribute('src'), entry.symbol);
  await preview.decodeImages(emblem);
  const tabs = tabList.getByRole('tab');
  assert.deepEqual((await tabs.allTextContents()).map(label => label.trim()), trees.map(tree => tree.label));
  for (const tree of trees) {
    const tab = tabList.getByRole('tab', { name: tree.label, exact: true });
    await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'), 'true');
    const panel = `#modal-overlay [data-hierarchy-tree-id="${tree.id}"]`;
    assert.deepEqual(await page.locator(`${panel} .hierarchy-node-title`).allTextContents(),
      tree.levels.flatMap(level => level.nodes).map(person => person.title));
    await preview.decodeImages(`${panel} img`);
    const widths = await modal.locator('.hierarchy-chart-viewport').evaluate(node => ({
      view: node.clientWidth, content: node.scrollWidth
    }));
    hierarchyWidths.push({ layout, tab: tree.label, ...widths });
    assert.ok(widths.content <= widths.view + 2, `${layout}: ${tree.label}: ${JSON.stringify(widths)}`);
    await page.locator(`${panel} [data-hierarchy-level]`).first().scrollIntoViewIfNeeded();
    await preview.capture(`${layout}-hierarchie-${tree.id}`);
    if (tree.id === 'waisenkinder') {
      const residents = tree.levels.slice(0, 2).flatMap(level => level.nodes);
      const levels = page.locator(`${panel} [data-hierarchy-level]`);
      const beds = page.locator(`${panel} [data-hierarchy-level="2"], ${panel} [data-hierarchy-level="3"]`);
      await levels.nth(2).getByRole('button').first().scrollIntoViewIfNeeded();
      assert.equal(await beds.getByRole('button').count(), 10);
      assert.equal(residents.length, 10);
      await preview.capture(`${layout}-freie-schlafplaetze`);
      for (const child of WAISENHAUS_CHILDREN) {
        await checkPersonDialog(child.name, layout, `waisenkind-${child.id}`, { child });
      }
    }
  }
  await tabs.first().click();
  await checkPersonDialog(HYFRYD_PEOPLE.grelod.name, layout, 'leitung', { familyPersonId: HYFRYD_PEOPLE.grelod.id });
  await checkPersonDialog(HYFRYD_PEOPLE.iorwerth.name, layout, 'iorwerth', { familyPersonId: HYFRYD_PEOPLE.iorwerth.id });
}

async function checkChildProfile(link, child, layout) {
  const [profile] = await Promise.all([
    page.context().waitForEvent('page'),
    link.click({ modifiers: ['ControlOrMeta'] })
  ]);
  try {
    profile.on('pageerror', error => preview.errors.push(error.message));
    await profile.setViewportSize(page.viewportSize());
    await profile.locator('[data-loading-screen]:is([data-state="ready"], [data-state="slow"])').waitFor();
    const enter = profile.locator('[data-loading-action="enter"]');
    await (await enter.isEnabled() ? enter : profile.locator('[data-loading-action="continue"]')).click();
    await profile.locator('#char-profile-overlay').waitFor({ state: 'visible' });
    assert.equal(await profile.evaluate(() => _editingChar), childCharacterId(child.id));
    assert.equal(await profile.locator('#cp-name').inputValue(), child.name);
    const portrait = await profile.locator('#cp-portrait-img').evaluate(async image => {
      await image.decode();
      return new URL(image.src).pathname;
    });
    assert.equal(portrait, `/AleriaAlmanach/assets/gwynthor-waisenhaus/portraits/${child.id}-v2.webp`);
    const dismiss = profile.locator('#app-status-toast [data-action="dismiss-app-status"]');
    if (await dismiss.isVisible()) await dismiss.click();
    await profile.screenshot({ path: resolve(preview.output, `${layout}-figurenakte-${child.id}.png`) });
  } finally {
    await profile.close();
  }
}

async function checkPersonDialog(name, layout, screenshot, { familyPersonId, child }) {
  await modal.getByRole('button', { name: `Details zu ${name}`, exact: true }).click();
  const dialog = modal.locator('.hierarchy-node-dialog');
  await dialog.waitFor({ state: 'visible' });
  assert.equal(await dialog.locator('.hierarchy-node-dialog-title').textContent(), name);
  await preview.decodeImages('#modal-overlay .hierarchy-node-dialog img');
  if (child) {
    const link = dialog.getByRole('link', { name: 'Figurenakte öffnen', exact: true });
    const id = childCharacterId(child.id);
    assert.equal(await link.getAttribute('href'), `./AleriaAlmanach.html?character=${id}`);
    await link.scrollIntoViewIfNeeded();
    const openProfile = id === exampleId(layout);
    if (openProfile) await checkChildProfile(link, child, layout);
    profileChecks.push({ layout, id, openProfile });
  }
  if (familyPersonId) {
    const url = new URL(await dialog.getByRole('link', { name: 'Im Stammbaum ansehen' }).getAttribute('href'), page.url());
    assert.equal(url.searchParams.get('family'), HYFRYD_FAMILY_ID);
    assert.equal(url.searchParams.get('person'), familyPersonId);
  }
  if (familyPersonId === HYFRYD_PEOPLE.iorwerth.id) {
    const portrait = new URL(await dialog.locator('img').getAttribute('src'), page.url());
    const expected = HYFRYD_PEOPLE.iorwerth.portrait
      ? `/Stammbäume/${HYFRYD_PEOPLE.iorwerth.portrait}`
      : '/AleriaAlmanach/assets/federkiel-gwynthor/roles/silhouette-leitung-v1.webp';
    assert.equal(decodeURIComponent(portrait.pathname), expected);
  }
  await preview.capture(`${layout}-${screenshot}-details`);
  await dialog.locator('[data-hierarchy-node-close]').click();
  await dialog.waitFor({ state: 'hidden' });
}

async function showSessionPanel(id) {
  const toggle = modal.locator(`[data-action="toggle-session-panel"][aria-controls="${id}"]`);
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}

async function checkScene(source, layout) {
  await modal.locator('.comments-scroll').getByText(source.sessionEmptyTitle, { exact: true }).waitFor();
  await showSessionPanel('session-stage');
  assert.equal(await modal.locator('.session-stage-title').textContent(), source.pageTitle);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), `${entry.id}::session:${source.commentThreadKey}`);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), cast);
  const intro = modal.locator('.session-stage-copy');
  if (!await intro.isVisible()) await modal.locator('.session-intro-toggle').click();
  assert.ok(await intro.isVisible());
  assert.equal(await modal.locator('.session-art-col > img').getAttribute('src'), source.image);
  await preview.decodeImages('#modal-overlay .session-art-col > img');
  await showSessionPanel('session-tools');
  await modal.locator('[data-action="open-comment-form"]').click();
  const composer = page.locator('#comment-form-overlay');
  await composer.waitFor({ state: 'visible' });
  await page.waitForFunction(() => isCommentFormActorsReady());
  const prioritized = await page.evaluate(count => getCommentCharactersInCastOrder().slice(0, count).map(actor => actor.id), cast.length);
  assert.deepEqual(prioritized, cast);
  if (source.commentThreadKey === 'waisenhaus-lehrstube') {
    const selected = exampleId(layout);
    await composer.locator(`#cf-char-picker [data-id="${selected}"]`).click();
    assert.equal(await page.evaluate(() => _selectedCharId), selected);
    await preview.capture(`${layout}-figurenwahl`);
  }
  await composer.locator('[data-action="close-comment-form"]').click();
  await composer.waitFor({ state: 'hidden' });
  const blockedOrigins = await modal.locator('.session-footer img').evaluateAll(images => images
    .filter(image => image.complete && !image.naturalWidth)
    .map(image => new URL(image.src).origin));
  for (const origin of blockedOrigins) blockedToolbarImageOrigins.add(origin);
}

try {
  const runtime = await page.evaluate(({ id, importPackage }) => {
    window._fb = getLocalCommentBackend();
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    const placement = getValidSections().filter(section => section.entries.some(entry => entry.id === id));
    const imported = normalizeModuleImportPayload(importPackage);
    assertValidModulePayload(imported);
    const scenes = getSceneTransitionEndpoints().filter(endpoint => endpoint.entryId === id).map(endpoint => endpoint.threadId);
    return { paths: placement.map(getSectionPathParts), importedPath: getSectionPathParts(imported.section), scenes,
      entryId: imported.entry.id, cast: imported.entry.sessionCast, threads: imported.entry.pages.map(page => page.commentThreadKey) };
  }, { id: entry.id, importPackage });
  assert.deepEqual(runtime.paths, [WAISENHAUS_SECTION.path]);
  assert.deepEqual(runtime.importedPath, WAISENHAUS_SECTION.path);
  assert.equal(runtime.entryId, entry.id);
  assert.deepEqual(runtime.cast, cast);
  assert.deepEqual(runtime.scenes.sort(), entry.pages.filter(page => page.sessionPage)
    .map(page => `${entry.id}::session:${page.commentThreadKey}`).sort());
  assert.deepEqual(runtime.threads, entry.pages.map(page => page.commentThreadKey));

  for (const [layout, viewport] of [
    ['desktop', { width: 1460, height: 1000 }],
    ['mobil', { width: 390, height: 844 }]
  ]) {
    await page.setViewportSize(viewport);
    await openCityArchive(layout);
    const notice = page.locator('#app-status-toast');
    if (await notice.isVisible()) await notice.locator('[data-action="dismiss-app-status"]').click();
    for (const [index, source] of entry.pages.entries()) {
      await modal.locator(`[data-modal-action="jump-page"][data-page-index="${index}"]`).click();
      if (source.hierarchyPage) await checkHierarchy(source, layout);
      if (source.sessionPage) await checkScene(source, layout);
      if (index === 0) {
        for (const [, value] of source.stats) await modal.getByText(value, { exact: true }).first().waitFor();
        await preview.decodeImages('#modal-overlay .modal-img-col img');
        assert.equal(await modal.locator('img.modal-symbol').getAttribute('src'), entry.symbol);
        await preview.decodeImages('#modal-overlay img.modal-symbol');
      }
      if (index === 1) {
        for (const { label } of WAISENHAUS_HISTORY.storyLinks) {
          await modal.getByRole('link', { name: label, exact: true }).waitFor();
        }
      }
      const noOverflow = await modal.locator('.modal-card').evaluate(node => node.scrollWidth <= node.clientWidth + 2);
      assert.ok(noOverflow, `${layout}: ${source.pageTitle}`);
      await preview.capture(`${layout}-${source.commentThreadKey}`);
      checks.push({ layout, page: source.pageTitle, width: viewport.width });
    }
  }
  assert.deepEqual(preview.errors, []);
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify({
    passed: true, runtime, checks, profileChecks, hierarchyWidths, blockedToolbarImageOrigins: [...blockedToolbarImageOrigins].sort()
  }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, output: preview.output, checks: checks.length }));
} finally {
  await preview.close();
}
