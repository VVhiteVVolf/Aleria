import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const rows = buildTiefenwyrmRegistrations();
const folders = rows.filter(row => row.sectionOnly);
const entries = rows.filter(row => row.entry).map(row => row.entry);
const [book] = entries;
const viewports = [{ width: 1440, height: 1000 }, { width: 390, height: 844 }];
const portraits = process.env.TIEFENWYRM_PORTRAITS;
const preview = await openVenueBrowserPreview('tiefenwyrm', { localOnly: true });
const { page, output, errors } = preview;
const modal = page.locator('#modal-overlay');
const tree = page.locator('.archive-hierarchy-tree');
const shots = [], missing = [], checked = [];
const card = id => page.locator(`.archive-browser-content .entry-card-open[data-entry-id="${id}"]`);
const thread = (entry, source) => `${entry.id}::session:${source.commentThreadKey}`;
const expectedThreads = entries.flatMap(entry => entry.pages.filter(p => p.sessionPage).map(p => thread(entry, p)));
const report = { output, viewports, localOnly: true, cachedPortraits: Boolean(portraits), shots, checked, missing, errors };
page.setDefaultTimeout(9000);
page.on('response', response => {
  if (response.status() >= 400 && /tiefenwyrm|ship-crews/.test(response.url())) missing.push(response.url());
});

const json = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));

async function mountPortraits() {
  if (!portraits) return;
  const { hierarchy } = book.pages.find(p => p.hierarchyPage);
  const registry = await json('../../CharakterDatenbank/registry.json');
  const captain = registry.records.find(actor => actor.name === 'Idwal Draig');
  const images = [captain.directory.fields.portrait, hierarchy.emblem, hierarchy.sideImage, ...hierarchy.trees.flatMap(tree =>
    tree.levels.flatMap(level => level.nodes.map(node => node.portrait)))];
  for (const url of new Set(images.filter(src => src?.startsWith('https://')))) {
    const file = createHash('sha256').update(url).digest('hex') + '.png';
    const body = await readFile(resolve(portraits, file));
    await page.route(url, route => route.request().method() === 'GET'
      ? route.fulfill({ body, contentType: body[0] === 255 ? 'image/jpeg' : 'image/png' }) : route.abort());
  }
}

async function setupFixture() {
  await page.evaluate(() => {
    window._fb = { ...getLocalCommentBackend(), _localFallback: false, loadCreatures: async () => [],
      addComment: async () => { throw Error('Keine Beiträge im Prüflauf.'); } };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
  });
}

async function capture(name) {
  const toast = page.locator('#app-status-toast [data-action="dismiss-app-status"]');
  if (await toast.isVisible()) await toast.click();
  const file = `${page.viewportSize().width}-${name}.png`;
  await page.screenshot({ path: resolve(output, file), animations: 'disabled' });
  shots.push(file);
}

async function openShip() {
  await page.locator('[data-archive-action="switch-tab"][data-tab="Spielbereich"]').first().click();
  for (const { path, icon } of folders) {
    if (!await tree.evaluate(el => el.open)) await tree.locator(':scope > summary').click();
    const key = await page.evaluate(path => encodeArchivePathData(path), path);
    const button = action => tree.locator(`[data-archive-action="${action}-hierarchy-node"][data-section-path="${key}"]`);
    assert.equal(await button('select').locator('img').getAttribute('src'), icon);
    await button('select').locator('img').evaluate(i => i.decode());
    if (await button('toggle').getAttribute('aria-expanded') === 'false') await button('toggle').click();
    if (path.length === 1) {
      const roots = await tree.locator('.archive-hierarchy-select').evaluateAll(buttons =>
        buttons.filter(b => !b.closest('.archive-hierarchy-children')).map(b => b.querySelector('.archive-hierarchy-row-title').textContent));
      assert.ok(roots.includes('Cenyr') && roots.includes('Mobile Orte'));
    }
    await capture(`baum-${path.length}`);
    await button('select').click();
    assert.equal(await page.locator('.archive-hierarchy-content-heading h2').textContent(), path.at(-1));
    assert.equal(await page.locator('.archive-hierarchy-content-heading img').getAttribute('src'), icon);
    await preview.decodeImages('.archive-hierarchy-content-heading img, .archive-browser-content .entry-card-open img');
    await capture(`pfad-${path.length}`);
  }
  assert.equal(await page.locator('.archive-browser-content .entry-card-open').count(), entries.length);
}

async function chart(source) {
  if (portraits) await preview.decodeImages('#modal-overlay .hierarchy-titlemark img, #modal-overlay .hierarchy-side-image img');
  const tabs = modal.locator('[data-hierarchy-tree-tab]');
  const names = source.hierarchy.trees.map(t => t.label);
  assert.deepEqual((await tabs.allTextContents()).map(s => s.trim()), names);
  for (const [index, branch] of source.hierarchy.trees.entries()) {
    await tabs.nth(index).click();
    const selector = `#modal-overlay [data-hierarchy-tree-id="${branch.id}"]`;
    const panel = page.locator(selector);
    await panel.waitFor({ state: 'visible' });
    const nodes = branch.levels.flatMap(level => level.nodes);
    assert.deepEqual(await panel.locator('.hierarchy-node-title').allTextContents(), nodes.map(n => n.title));
    assert.deepEqual(await panel.locator('img').evaluateAll(imgs => imgs.map(i => i.getAttribute('src'))),
      nodes.map(n => n.portrait).filter(Boolean));
    if (portraits || branch.id === 'schiffskatzen') await preview.decodeImages(selector + ' img');
    await panel.locator('[data-hierarchy-level="0"]').scrollIntoViewIfNeeded();
    await capture(`hierarchie-${branch.id}`);
  }
}

async function checkComposer(source) {
  const button = modal.locator('[data-action="open-comment-form"]');
  if (!await button.isVisible()) await modal.locator('[aria-controls="session-tools"]').click();
  await button.press('Enter');
  const composer = page.locator('#comment-form-overlay');
  await composer.waitFor({ state: 'visible' });
  await page.waitForFunction(() => isCommentFormActorsReady());
  const actors = await page.evaluate(count => getCommentCharactersInCastOrder().slice(0, count).map(actor => actor.id), source.sessionCast.length);
  assert.deepEqual(actors, source.sessionCast);
  await composer.locator(`#cf-char-picker [data-id="${actors[0]}"]`).click();
  assert.equal(await page.evaluate(() => _selectedCharId), actors[0]);
  if (portraits) await preview.decodeImages(`#cf-char-picker [data-id="${actors[0]}"] img`);
  await capture('kommentar');
  await composer.locator('[data-action="close-comment-form"]').click();
  await composer.waitFor({ state: 'hidden' });
}

async function checkScene(entry, source) {
  const id = thread(entry, source);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), source.sessionCast);
  assert.equal(await modal.locator('.session-stage-title').textContent(), source.pageTitle);
  assert.equal(await modal.locator('.session-art-col > img').getAttribute('src'), source.image);
  assert.equal(await modal.locator('.session-status-panel-head strong').textContent(), source.sessionLocation);
  await modal.locator('.comments-scroll').getByText(source.sessionEmptyText, { exact: true }).waitFor();
  const toggle = modal.locator('.session-intro-toggle');
  if (!await toggle.isVisible()) await modal.locator('[aria-controls="session-stage"]').click();
  const copy = modal.locator('.session-stage-copy');
  if (!await copy.isVisible()) await toggle.click();
  await copy.waitFor({ state: 'visible' });
  assert.match(await copy.textContent(), /Wege an Bord/);
  const links = await copy.locator('a').evaluateAll(nodes => nodes.map(n => new URL(n.href).searchParams.get('thread')));
  assert.ok(links.length >= 2 && links.at(-1) === null);
  assert.ok(links.slice(0, -1).every(link => expectedThreads.includes(link)));
  await capture(source.commentThreadKey);
  await toggle.click();
  assert.equal(await copy.isVisible(), false);
  if (source.commentThreadKey === 'idwals-kajuete') await checkComposer(source);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
}

async function checkModule(entry) {
  const button = card(entry.id);
  assert.equal(await button.locator('img').getAttribute('src'), entry.previewImage);
  await button.click();
  await modal.waitFor({ state: 'visible' });
  const tabs = modal.locator('.modal-page-tab[data-page-index]');
  assert.equal(await tabs.count(), entry.pages.length);
  for (const [index, source] of entry.pages.entries()) {
    if (index) await tabs.nth(index).click();
    await modal.locator(`.modal-page-tab[aria-current="page"][data-page-index="${index}"]`).waitFor();
    assert.equal(await modal.locator('.modal-page-title').textContent(), source.pageTitle);
    await preview.decodeImages('#modal-overlay img[src*="tiefenwyrm"]');
    if (source.hierarchyPage) await chart(source);
    else if (source.sessionPage) await checkScene(entry, source);
    else {
      const links = await modal.locator('.scene-intro a').evaluateAll(nodes => nodes.map(n => new URL(n.href).searchParams.get('thread')));
      if (index === 0) assert.deepEqual(links, expectedThreads);
      else assert.equal(links.length, 5);
      await capture(source.commentThreadKey);
    }
    const bounds = await modal.locator('.modal-card').evaluate(el => ({
      shell: el.scrollWidth - el.clientWidth, document: document.documentElement.scrollWidth - innerWidth
    }));
    assert.ok(bounds.shell <= 2 && bounds.document <= 2, JSON.stringify(bounds));
    checked.push({ width: page.viewportSize().width, id: entry.id, key: source.commentThreadKey, ...bounds });
  }
  await modal.locator('[data-modal-action="close"]').click();
  await modal.waitFor({ state: 'hidden' });
}

async function followPassage(target) {
  await modal.locator(`a[href*="${encodeURIComponent(target)}"]`).click();
  await page.waitForURL(url => url.searchParams.get('thread') === target);
  await page.waitForFunction(() => ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
  const enter = page.locator('[data-loading-action="enter"]');
  await (await enter.isEnabled() ? enter : page.locator('[data-loading-action="continue"]')).click();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-almanach-loading'));
  await setupFixture();
  await modal.locator('.session-art-col img').waitFor();
  await preview.decodeImages('#modal-overlay .session-art-col img');
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), target);
  const source = entries.find(entry => entry.id === target.split('::')[0]).pages.find(p => p.commentThreadKey === target.split(':').at(-1));
  await modal.locator('.comments-scroll').getByText(source.sessionEmptyText, { exact: true }).waitFor();
  await capture('direkt-' + target.split(':').at(-1));
}

async function checkImports() {
  const packages = await Promise.all(entries.map(e =>
    json(`../../Charakter Archiv Exporte/Module/Tiefenwyrm/${e.id}-2026-12-28.json`)));
  const store = await json('../docs/art/tiefenwyrm-20261228/module-import.json');
  const result = await page.evaluate(({ packages, store, root }) => {
    const singles = packages.map(normalizeModuleImportPayload);
    const normalized = applyModuleStorePayload(store);
    const combined = normalized.customSections.flatMap(s => s.entries);
    const registered = getValidSections().filter(s => s.path?.[0] === root).flatMap(s => s.entries.map(e => e.id));
    return { singles, combined, registered };
  }, { packages, store, root: folders[0].path[0] });
  assert.deepEqual(result.registered, entries.map(e => e.id));
  for (const [index, original] of entries.entries()) {
    const { section, entry } = result.singles[index];
    assert.deepEqual(section.path, folders.at(-1).path);
    for (const imported of [entry, result.combined[index]]) {
      assert.equal(imported.id, original.id);
      assert.equal(imported.pages.length, original.pages.length);
      for (const [i, source] of original.pages.entries()) {
        for (const [key, value] of Object.entries(source)) {
          assert.deepEqual(imported.pages[i][key], value, `${original.id} / ${i} / ${key}`);
        }
      }
    }
  }
  report.imports = result.registered;
}

try {
  console.log(output);
  await mountPortraits();
  await setupFixture();
  const threads = await page.evaluate(ids => getSceneTransitionEndpoints().filter(e => ids.includes(e.entryId)).map(e => e.threadId),
    entries.map(entry => entry.id));
  assert.deepEqual(threads.sort(), [...expectedThreads].sort());
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await openShip();
    for (const entry of entries) await checkModule(entry);
    await card(book.id).click();
    await followPassage('tiefenwyrm-achterkastell::session:idwals-kajuete');
    const toggle = modal.locator('.session-intro-toggle');
    if (!await toggle.isVisible()) await modal.locator('[aria-controls="session-stage"]').click();
    if (!await modal.locator('.session-stage-copy').isVisible()) await toggle.click();
    await followPassage('tiefenwyrm-achterkastell::session:kartenstube');
    await modal.locator('[data-modal-action="close"]').click();
  }
  await checkImports();
  assert.deepEqual(missing, []);
  assert.deepEqual(errors, []);
  report.passed = true;
  console.log(JSON.stringify({ passed: true, pages: checked.length, threads: threads.length, shots: shots.length }));
} catch (error) {
  report.failure = error.stack;
  await preview.capture('failure');
  throw error;
} finally {
  await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  await preview.close();
}
