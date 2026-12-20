import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { YSGELLFOR_ANIMALS } from '../modules/caer-ysgellfor/ysgellfor-animals.mjs';
import { buildYsgellforRegistrations, YSGELLFOR_SECTION_PATH } from '../modules/caer-ysgellfor/ysgellfor-modules.mjs';
import { YSGELLFOR_MAP } from '../modules/caer-ysgellfor/ysgellfor-scenes.mjs';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const structureOnly = process.argv.includes('--structure');
const innOnly = process.argv.includes('--herberge');
const chapelOnly = process.argv.includes('--kapelle');
const castleOnly = chapelOnly || process.argv.includes('--burg');
const entries = buildYsgellforRegistrations().map(({ entry }) => entry);
const innId = 'caer-ysgellfor-herberge';
const viewports = [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }], ['schmal', { width: 320, height: 740 }]];
const previewName = innOnly ? 'caer-ysgellfor-aehrengarbe' : chapelOnly ? 'caer-ysgellfor-burgkapelle' : castleOnly ? 'caer-ysgellfor-burgbetrieb' : 'caer-ysgellfor';
const preview = await openVenueBrowserPreview(previewName, { localOnly: true });
const { page } = preview;
if (!innOnly) {
  await page.context().route('https://www.gstatic.com/firebasejs/**', route =>
    route.request().method() === 'GET' ? route.continue() : route.abort());
  const actionIcons = new Set(await page.evaluate(() => Object.values(COMMENT_ACTION_ICONS).filter(url => /^https:\/\//.test(url))));
  await page.context().route(url => actionIcons.has(url.href), route =>
    route.request().method() === 'GET' && route.request().resourceType() === 'image' ? route.continue() : route.abort());
}
const overlay = page.locator('#modal-overlay');
const checks = [];
const actorChecks = [];
const hierarchyChecks = [];
const unavailableExternalIcons = new Set();
const shots = [];
const record = async name => {
  if (structureOnly) return;
  await preview.capture(name);
  shots.push(`${name}.png`);
};
const featureArt = 'img[src*="caer-ysgellfor/"], img[src*="fleischsammler-argall/"], img[src*="/haus-myrgath/"], img[src*="/haus-brandyddyn/"]';
const animalIds = new Set(YSGELLFOR_ANIMALS.map(animal => animal.id));
const chapelThreads = ['caer-ysgellfor-burgkapelle', 'caer-ysgellfor-burggrabfeld'];
const chapelAndKitchenTrees = new Set(['haushalt', 'kapelle']);
const focusedCastleScenes = new Set(['burghof', 'amtsstube', 'wachstube', 'mannschaftsstube', 'burgschreibstube', 'burgarrest', 'hundezwinger', 'burgmetzgerei']
  .map(id => `caer-ysgellfor-${id}`));
for (const thread of chapelThreads) focusedCastleScenes.add(thread);

async function checkHierarchy(model, layout, entryId) {
  assert.equal(await overlay.locator('.hierarchy-center-label').textContent(), 'Bannkreis Gwynthor');
  const tabs = overlay.locator('[data-hierarchy-tree-tab]');
  for (const [treeIndex, tree] of model.hierarchy.trees.entries()) {
    if (chapelOnly && !chapelAndKitchenTrees.has(tree.id)) continue;
    const tab = tabs.nth(treeIndex);
    await tab.click();
    const selector = '#modal-overlay [data-hierarchy-tree-panel].active';
    const active = page.locator(selector);
    const count = tree.levels.reduce((sum, level) => sum + level.nodes.length, 0);
    assert.equal(await active.locator('.hierarchy-node-card').count(), count);
    if (!structureOnly) await preview.decodeImages(`${selector} img`);
    if (innOnly && entryId === innId) {
      const cards = active.locator('.hierarchy-node-card');
      const names = tree.levels.flatMap(level => level.nodes.map(node => node.title));
      assert.deepEqual(await cards.locator('.hierarchy-node-copy h4').allTextContents(), names);
      hierarchyChecks.push({ layout, tree: tree.id, names });
      if (layout !== 'desktop') {
        await overlay.locator('[data-hierarchy-scale-input]').fill('68');
        await overlay.locator('[data-hierarchy-scale-value]', { hasText: '68%' }).waitFor();
      }
      for (const card of await cards.all()) {
        const title = card.locator('.hierarchy-node-copy h4');
        await title.scrollIntoViewIfNeeded();
        assert(await title.evaluate(element => {
          const viewport = element.closest('.hierarchy-chart-viewport').getBoundingClientRect();
          const title = element.getBoundingClientRect();
          return title.left >= viewport.left - 1 && title.right <= viewport.right + 1;
        }), await title.textContent());
      }
      await record(`${layout}-aehrengarbe-hierarchie-${tree.id}`);
      if (layout !== 'desktop') {
        await overlay.locator('[data-hierarchy-scale-input]').fill('100');
        await overlay.locator('[data-hierarchy-scale-value]', { hasText: '100%' }).waitFor();
      }
    }
    if (['waffenknechte', 'ortswache'].includes(tree.id)) {
      const cards = active.locator('.hierarchy-node-card');
      const rows = await cards.evaluateAll(cards => {
        const byTop = new Map();
        for (const card of cards) {
          const top = Math.round(card.getBoundingClientRect().top);
          byTop.set(top, (byTop.get(top) || 0) + 1);
        }
        return [...byTop.values()];
      });
      const columns = tree.levels[0].columns;
      assert.deepEqual(rows, Array(count / columns).fill(columns));
      hierarchyChecks.push({ layout, tree: tree.id, rows });
      if (!structureOnly) {
        await cards.first().scrollIntoViewIfNeeded();
        await record(`${layout}-${entryId}-hierarchie-${tree.id}`);
        if (tree.id === 'ortswache') {
          await cards.last().scrollIntoViewIfNeeded();
          await record(`${layout}-${entryId}-hierarchie-${tree.id}-ende`);
          if (layout === 'desktop') {
            const fullscreen = overlay.locator('[data-hierarchy-fullscreen-toggle]');
            await fullscreen.click();
            assert.equal(await fullscreen.getAttribute('aria-pressed'), 'true');
            await cards.first().scrollIntoViewIfNeeded();
            await record(`${layout}-${entryId}-hierarchie-${tree.id}-vollbild`);
            await fullscreen.click();
          }
        }
      }
    }
    if (entryId === 'caer-ysgellfor' && chapelAndKitchenTrees.has(tree.id)) {
      assert.equal(await tab.getAttribute('aria-selected'), 'true');
      assert.equal(await tab.textContent().then(label => label.trim()), tree.label);
      const names = tree.levels.flatMap(level => level.nodes.map(node => node.title));
      assert.deepEqual(await active.locator('.hierarchy-node-copy h4').allTextContents(), names);
      hierarchyChecks.push({ layout, tree: tree.id, names });
    }
    if (!structureOnly && entryId === 'caer-ysgellfor'
      && ['verwaltung', 'haushalt', 'kapelle', 'burgdienst', 'ermittlungen', 'grenzgesandtschaft'].includes(tree.id)) {
      const last = active.locator('.hierarchy-node-card').last();
      await last.scrollIntoViewIfNeeded();
      await record(`${layout}-${entryId}-hierarchie-${tree.id}`);
      if (tree.id === 'kapelle') {
        const chaplain = active.locator('.hierarchy-node-card').first();
        if (chapelOnly && layout !== 'desktop') {
          await overlay.locator('[data-hierarchy-scale-input]').fill('62');
          await overlay.locator('[data-hierarchy-scale-value]', { hasText: '62%' }).waitFor();
        }
        await chaplain.locator('.hierarchy-node-portrait').scrollIntoViewIfNeeded();
        await record(`${layout}-${entryId}-hierarchie-burgkaplan`);
      }
    }
  }
  await tabs.first().click();
}

async function checkFamilyOverview(model) {
  const directory = overlay.locator('.family-directory-page');
  await directory.waitFor({ state: 'visible' });
  assert.equal(await overlay.locator('iframe').count(), 0);
  for (const [selector, rows, copyField] of [
    ['.family-directory-family', model.familyDirectory.families, 'description'],
    ['.family-directory-person', model.familyDirectory.postings, 'role']
  ]) {
    const cards = directory.locator(selector);
    assert.equal(await cards.count(), rows.length);
    for (const [index, row] of rows.entries()) {
      const card = cards.nth(index);
      assert.equal(await card.getAttribute('href'), row.href);
      assert.equal(await card.locator('h4').textContent(), row.name);
      assert.equal(await card.locator('p').textContent(), row[copyField]);
      assert.equal(await card.locator('img').getAttribute('src'), row.image);
    }
  }
  if (!structureOnly) await preview.decodeImages('#modal-overlay .family-directory-page img');
}

async function showSessionPanel(id) {
  const button = overlay.locator(`[data-action="toggle-session-panel"][aria-controls="${id}"]`);
  if (await button.isVisible() && await button.getAttribute('aria-expanded') === 'false') await button.click();
}

async function checkScene(entry, model) {
  await showSessionPanel('session-stage');
  const thread = `${entry.id}::session:${model.commentThreadKey}`;
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), model.sessionCast);
  const intro = overlay.locator('.session-intro');
  const toggle = intro.locator('.session-intro-toggle');
  const wasOpen = await intro.evaluate(details => details.open);
  await toggle.click();
  assert.equal(await intro.evaluate(details => details.open), !wasOpen);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  await toggle.click();
  for (const id of model.sessionCast.filter(id => animalIds.has(id))) {
    assert.equal(await intro.locator(`a[href$="?creature=${id}"]`).count(), 1);
  }
  return thread;
}

async function checkSceneActors(cast, thread, layout) {
  await showSessionPanel('session-tools');
  await overlay.locator('[data-action="open-comment-form"]').first().click();
  await page.waitForFunction(() => isCommentFormActorsReady() && document.querySelector('#cf-char-picker .cf-char-option'));
  await page.locator('#cf-mode-char').click();
  let creatureMode = false;
  for (const id of cast) {
    if (creatureMode !== animalIds.has(id)) {
      creatureMode = animalIds.has(id);
      await page.locator(creatureMode ? '#cf-mode-creature' : '#cf-mode-char').click();
    }
    const selector = `#cf-char-picker [data-id="${id}"]`;
    const option = page.locator(selector);
    await option.click();
    assert.equal(await page.evaluate(() => _selectedCharId), id);
    if (!structureOnly) {
      assert.equal(await option.locator('img').count(), 1);
      await preview.decodeImages(`${selector} img`);
      if (id === 'person--haus-myrgath--selydr-myrgath') {
        assert.match(await option.locator('img').getAttribute('src'), /selydr-myrgath-v2\.webp$/);
      }
      if (id === 'person--haus-gwyllach--talyfer-gwyllach') {
        assert.match(await option.locator('img').getAttribute('src'), /talyfer-gwyllach-v2\.webp$/);
      }
    }
    actorChecks.push({ thread, layout, id });
  }
  await page.locator('#comment-form-overlay [data-action="close-comment-form"]').click();
  await page.locator('#comment-form-overlay').waitFor({ state: 'hidden' });
}

try {
  await page.evaluate(() => {
    window._fb = { ...getLocalCommentBackend(), _localFallback: false, loadCreatures: async () => [],
      addComment: async () => { throw new Error('Schreibzugriff in dieser Browserprüfung gesperrt.'); } };
    _fbReady = true;
  });
  const placements = await page.evaluate(ids => getValidSections().flatMap(section => section.entries
    .filter(entry => ids.includes(entry.id)).map(entry => ({ id: entry.id, path: section.path }))), entries.map(entry => entry.id));
  assert.equal(placements.length, entries.length);
  for (const placement of placements) assert.deepEqual(placement.path, YSGELLFOR_SECTION_PATH);

  for (const [layout, viewport] of viewports) {
    await page.setViewportSize(viewport);
    await page.evaluate(path => {
      closeModal();
      _activeTab = 'Völker & Kulturen';
      setActiveArchivePath(_activeTab, path);
      expandArchiveHierarchyPath(_activeTab, path);
      renderAll();
    }, YSGELLFOR_SECTION_PATH);
    for (const entry of entries) assert.equal(await page.locator(`.entry-card-open[data-entry-id="${entry.id}"]`).count(), 1);
    if (!structureOnly) await preview.decodeImages(`.entry-card-open :is(${featureArt})`);
    await record(`${layout}-archiv`);
    await page.locator(`.entry-card-open[data-entry-id="${entries[0].id}"]`).click();
    await overlay.locator('.map-template-image-link').waitFor({ state: 'visible' });
    await overlay.locator('[data-modal-action="flip-page"][data-direction="1"]').click();
    await overlay.locator('.modal-page-title', { hasText: 'Burg, Versorgung und Wege' }).waitFor({ state: 'visible' });

    for (const entry of entries) {
      if (innOnly && entry.id !== innId) continue;
      if (castleOnly && entry.id !== 'caer-ysgellfor') continue;
      const firstScene = entry.pages.find(page => page.sessionPage);
      const sanitized = await page.evaluate(entry => {
        const once = sanitizeModuleEntry(JSON.parse(JSON.stringify(entry)));
        return { once, twice: sanitizeModuleEntry(JSON.parse(JSON.stringify(once))) };
      }, entry);
      assert.deepEqual(sanitized.once, sanitized.twice);
      for (const [index, model] of entry.pages.entries()) {
        if (model.tradeCatalogPage || model.guildServicesPage) continue;
        if (chapelOnly && !model.hierarchyPage && !chapelThreads.includes(model.commentThreadKey)
          && model.commentThreadKey !== 'familien') continue;
        await preview.openPage(entry, index);
        if (!structureOnly) await preview.decodeImages(`#modal-overlay :is(${featureArt})`);
        if (model.hierarchyPage) await checkHierarchy(model, layout, entry.id);
        assert.equal(await overlay.locator('.family-tree-embed-frame').count(), 0);
        if (model.commentThreadKey === 'familien') await checkFamilyOverview(model);
        if (model.mapTemplatePage) {
          assert.equal(await overlay.locator('.map-template-image-link').getAttribute('href'), YSGELLFOR_MAP);
          const toggle = overlay.locator('[data-map-template-sidebar-toggle]');
          const expansion = await toggle.getAttribute('aria-expanded');
          await toggle.click();
          assert.notEqual(await toggle.getAttribute('aria-expanded'), expansion);
          await toggle.click();
        }
        const thread = model.sessionPage ? await checkScene(entry, model) : undefined;
        if (thread && !structureOnly) {
          const unavailable = await overlay.locator('.session-footer img').evaluateAll(images => images
            .filter(image => image.complete && !image.naturalWidth && new URL(image.src).origin !== location.origin)
            .map(image => image.src));
          unavailable.forEach(url => unavailableExternalIcons.add(url));
        }
        if (model === firstScene || focusedCastleScenes.has(model.commentThreadKey) || innOnly && model.sessionPage) {
          await checkSceneActors(model.sessionCast, thread, layout);
          await showSessionPanel('session-stage');
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${layout}: ${model.pageTitle}`);
        if (!model.sessionPage || layout === 'desktop' || model === firstScene || focusedCastleScenes.has(model.commentThreadKey) || innOnly) {
          if ((chapelOnly || innOnly) && thread) {
            const intro = overlay.locator('.session-intro');
            if (!await intro.evaluate(details => details.open)) await intro.locator('.session-intro-toggle').click();
            assert.ok(await intro.evaluate(details => details.open));
          }
          await record(`${layout}-${entry.id}-seite-${index + 1}`);
        }
        checks.push({ layout, module: entry.id, title: model.pageTitle, ...(thread ? { thread } : {}) });
      }
    }
  }
  assert.deepEqual(preview.errors, []);
  const report = { passed: true, structureOnly, castleOnly, chapelOnly, innOnly, placements, checks, actorChecks, hierarchyChecks, shots,
    unavailableExternalIcons: [...unavailableExternalIcons], externalWrites: false,
    externalReads: innOnly ? false : 'Firebase SDK served by gstatic and exact shared action icon URLs; all feature data and assets loaded from loopback.' };
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, structureOnly, checkedPages: checks.length, actorChecks: actorChecks.length,
    screenshots: shots.length, output: preview.output }));
} catch (error) {
  await record('fehler').catch(() => {});
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify({ passed: false, structureOnly, error: error.message,
    checks, actorChecks, hierarchyChecks, shots, runtimeErrors: preview.errors }, null, 2) + '\n');
  throw error;
} finally {
  await preview.close();
}
