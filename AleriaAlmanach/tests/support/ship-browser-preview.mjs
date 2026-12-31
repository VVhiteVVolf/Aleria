import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './venue-browser-preview.mjs';

const viewports = [{ width: 1440, height: 1000 }, { width: 390, height: 844 }];
const json = async file => JSON.parse(await readFile(file, 'utf8'));
const thread = (entry, source) => `${entry.id}::session:${source.commentThreadKey}`;

async function mountPortraits({ page, portraits, book, cabin }) {
  if (!portraits) return;
  const { hierarchy } = book.pages.find(p => p.hierarchyPage);
  const registry = await json(new URL('../../../CharakterDatenbank/registry.json', import.meta.url));
  const actorId = cabin.sessionCast?.[0];
  const actor = actorId && registry.records.find(record => record.firestoreDocumentId === actorId);
  if (actorId) assert.ok(actor, `Fehlende Figurenakte: ${actorId}`);
  const images = [actor?.directory?.fields?.portrait, hierarchy.emblem, hierarchy.sideImage, ...hierarchy.trees.flatMap(tree =>
    tree.levels.flatMap(level => level.nodes.map(node => node.portrait)))];
  for (const url of new Set(images.filter(src => src?.startsWith('https://')))) {
    const file = createHash('sha256').update(url).digest('hex') + '.png';
    const body = await readFile(resolve(portraits, file));
    await page.route(url, route => route.request().method() === 'GET'
      ? route.fulfill({ body, contentType: body[0] === 255 ? 'image/jpeg' : 'image/png' }) : route.abort());
  }
}

async function setupFixture(page) {
  await page.evaluate(() => {
    window._fb = { ...getLocalCommentBackend(), _localFallback: false, loadCreatures: async () => [],
      addComment: async () => { throw Error('Keine Beiträge im Prüflauf.'); } };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
  });
}

async function capture({ page, output, report }, name) {
  const toast = page.locator('#app-status-toast [data-action="dismiss-app-status"]');
  if (await toast.isVisible()) await toast.click();
  const file = `${page.viewportSize().width}-${name}.png`;
  await page.screenshot({ path: resolve(output, file), animations: 'disabled' });
  report.shots.push(file);
}

async function openShip(audit) {
  const { page, folders, entries, preview, book } = audit;
  const tree = page.locator('.archive-hierarchy-tree');
  await page.locator('[data-archive-action="switch-tab"][data-tab="Spielbereich"]').first().click();
  for (const { path, icon: source } of folders) {
    const icon = await page.evaluate(value => archiveThumbnailUrl(value), source);
    assert.match(icon, /^\.{1,2}\//, 'Das Registerbild muss auch direkt aus der HTML-Datei laden.');
    if (!await tree.evaluate(el => el.open)) await tree.locator(':scope > summary').click();
    const key = await page.evaluate(path => encodeArchivePathData(path), path);
    const button = action => tree.locator(`[data-archive-action="${action}-hierarchy-node"][data-section-path="${key}"]`);
    await button('select').locator('img').evaluate(i => i.decode());
    assert.equal(await button('select').locator('img').getAttribute('src'), icon);
    if (await button('toggle').getAttribute('aria-expanded') === 'false') await button('toggle').click();
    if (path.length === 1) {
      const roots = await tree.locator('.archive-hierarchy-select').evaluateAll(buttons =>
        buttons.filter(b => !b.closest('.archive-hierarchy-children')).map(b => b.querySelector('.archive-hierarchy-row-title').textContent));
      assert.ok(roots.includes('Cenyr') && roots.includes('Mobile Orte'));
    }
    if (path.length === folders.length) {
      await preview.decodeImages(`.archive-hierarchy-entry[data-entry-id^="${book.id}"] img`);
      for (const entry of entries) {
        const previewIcon = tree.locator(`.archive-hierarchy-entry[data-entry-id="${entry.id}"] img`);
        assert.equal(await previewIcon.getAttribute('src'), entry.previewImage);
      }
      if (page.viewportSize().width < 600) {
        await tree.locator(`.archive-hierarchy-entry[data-entry-id="${entries.at(-1).id}"]`)
          .evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      }
    }
    await capture(audit, `baum-${path.length}`);
    await button('select').click();
    assert.equal(await page.locator('.archive-hierarchy-content-heading h2').textContent(), path.at(-1));
    assert.equal(await page.locator('.archive-hierarchy-content-heading img').getAttribute('src'), icon);
    await preview.decodeImages('.archive-hierarchy-content-heading img, .archive-browser-content .entry-card-open img');
    await capture(audit, `pfad-${path.length}`);
  }
  assert.equal(await page.locator('.archive-browser-content .entry-card-open').count(), entries.length);
}

async function chart(audit, source) {
  const { page, modal, portraits, preview } = audit;
  const images = portraits ? 'img' : 'img:not([src^="http"])';
  await preview.decodeImages(`#modal-overlay .hierarchy-titlemark ${images}, #modal-overlay .hierarchy-side-image ${images}`);
  const { emblem, sideImage } = source.hierarchy;
  if (emblem) assert.equal(await modal.locator('.hierarchy-titlemark img').getAttribute('src'), emblem);
  if (sideImage) assert.equal(await modal.locator('.hierarchy-side-image img').getAttribute('src'), sideImage);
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
    await preview.decodeImages(`${selector} ${images}`);
    await panel.locator('[data-hierarchy-level="0"]').scrollIntoViewIfNeeded();
    await capture(audit, `hierarchie-${branch.id}`);
  }
}

async function checkGuests(audit, composer, guests) {
  const { page, preview } = audit;
  const selector = '#cf-char-picker [data-action="select-comment-guest"]';
  const buttons = composer.locator(selector);
  await buttons.first().waitFor();
  assert.deepEqual(await buttons.locator('.cf-char-option-name').allTextContents(), guests.map(g => g.name));
  await preview.decodeImages(`${selector} img`);
  await composer.locator('.cf-char-picker-group.guests').scrollIntoViewIfNeeded();
  await capture(audit, 'kommentar-gaeste');
  for (const [index, guest] of guests.slice(0, 2).entries()) {
    await buttons.nth(index).click();
    assert.ok(await page.evaluate(() => _manualMode === true && !_selectedCharId));
    const fields = composer.locator('#cf-manual-fields');
    await fields.scrollIntoViewIfNeeded();
    assert.equal(await fields.locator('#cf-name').inputValue(), guest.name);
    assert.equal(await fields.locator('#cf-title').inputValue(), guest.role);
    assert.equal(await fields.locator('#cf-portrait-url').inputValue(), guest.portrait);
    await fields.locator('#cf-portrait-preview').evaluate(img => img.decode());
    if (index === 0) await capture(audit, 'kommentar-gast');
  }
}

async function checkComposer(audit, source) {
  const { page, modal, portraits, preview } = audit;
  const button = modal.locator('[data-action="open-comment-form"]');
  if (!await button.isVisible()) await modal.locator('[aria-controls="session-tools"]').click();
  await button.press('Enter');
  const composer = page.locator('#comment-form-overlay');
  await composer.waitFor({ state: 'visible' });
  await page.waitForFunction(() => isCommentFormActorsReady());
  const cast = source.sessionCast ?? [];
  if (cast.length) {
    const actors = await page.evaluate(count =>
      getCommentCharactersInCastOrder().slice(0, count).map(actor => actor.id), cast.length);
    assert.deepEqual(actors, cast);
    const picker = `#cf-char-picker [data-id="${actors[0]}"]`;
    await composer.locator(picker).click();
    assert.equal(await page.evaluate(() => _selectedCharId), actors[0]);
    assert.equal(await composer.locator('#cf-manual-fields').isVisible(), false);
    assert.match(await composer.locator('#cf-manual-toggle').textContent(), /Manuell eingeben/);
    if (portraits) await preview.decodeImages(`${picker} img`);
  }
  const guests = source.sessionGuests ?? [];
  if (guests.length) {
    if (cast.length) await capture(audit, 'kommentar-figur');
    await checkGuests(audit, composer, guests);
    assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), cast);
  }
  assert.ok(cast.length || guests.length, 'Eine Kajüte braucht eine prüfbare Besetzung');
  await capture(audit, 'kommentar');
  await composer.locator('[data-action="close-comment-form"]').click();
  await composer.waitFor({ state: 'hidden' });
}

async function checkViews(audit, source, id) {
  const { page, modal } = audit;
  const column = modal.locator('.session-art-col');
  const buttons = column.locator('[data-portrait-tab]');
  if (!source.imageTabs?.length) {
    assert.equal(await buttons.count(), 0);
    assert.equal(await column.locator(':scope > img').getAttribute('src'), source.image);
    return;
  }
  const views = [{ label: source.imageTabLabel, image: source.image }, ...source.imageTabs];
  assert.deepEqual(await buttons.allTextContents(), views.map(view => view.label));
  const active = column.locator('img.active');
  const conversation = await modal.locator('.comments-scroll').elementHandle();
  for (const [i, view] of views.entries()) {
    await buttons.nth(i).click();
    assert.equal(await buttons.nth(i).getAttribute('aria-selected'), 'true');
    assert.equal(await active.getAttribute('src'), view.image);
    await active.evaluate(image => image.decode());
    assert.equal(await column.locator('img:visible').count(), 1);
    assert.ok(await conversation.evaluate(node => node === document.querySelector('#modal-overlay .comments-scroll')));
    assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
    assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), source.sessionCast ?? []);
    await capture(audit, `${source.commentThreadKey}-ansicht-${i}`);
  }
  await buttons.last().press('ArrowRight');
  assert.equal(await active.getAttribute('src'), source.image);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
}

async function checkScene(audit, entry, source) {
  const { page, modal, expectedThreads } = audit;
  const id = thread(entry, source);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), source.sessionCast ?? []);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentThread().page.sessionGuests ?? []), source.sessionGuests ?? []);
  assert.equal(await modal.locator('.session-stage-title').textContent(), source.pageTitle);
  await checkViews(audit, source, id);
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
  await capture(audit, source.commentThreadKey);
  await toggle.click();
  assert.equal(await copy.isVisible(), false);
  if (source === audit.cabin) await checkComposer(audit, source);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), id);
}

async function checkModule(audit, entry) {
  const { page, modal, preview, card, output, report, expectedThreads, berthCount } = audit;
  const button = card(entry.id);
  assert.equal(await button.locator('img').getAttribute('src'), `./assets/archive-scene-previews/${entry.id}-v1.webp`);
  if (page.viewportSize().width < 600) {
    const file = `${page.viewportSize().width}-karte-${entry.id}.png`;
    await button.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await button.screenshot({ path: resolve(output, file), animations: 'disabled' });
    report.shots.push(file);
  }
  await button.click();
  await modal.waitFor({ state: 'visible' });
  const tabs = modal.locator('.modal-page-tab[data-page-index]');
  assert.equal(await tabs.count(), entry.pages.length > 1 ? entry.pages.length : 0);
  for (const [index, source] of entry.pages.entries()) {
    if (index) await tabs.nth(index).click();
    if (entry.pages.length > 1) await modal.locator(`.modal-page-tab[aria-current="page"][data-page-index="${index}"]`).waitFor();
    assert.equal(await modal.locator('.modal-page-title').textContent(), source.pageTitle);
    await preview.decodeImages('#modal-overlay .modal-img-col > img, #modal-overlay .session-art-col img');
    if (source.hierarchyPage) await chart(audit, source);
    else if (source.sessionPage) await checkScene(audit, entry, source);
    else {
      assert.equal(await modal.locator('.modal-img-col > img').getAttribute('src'), source.image);
      const links = await modal.locator('.scene-intro a').evaluateAll(nodes => nodes.map(n => new URL(n.href).searchParams.get('thread')));
      if (index === 0) assert.deepEqual(links, expectedThreads);
      else {
        assert.equal(links.length, berthCount ?? source.sceneBlocks.length);
        assert.ok(links.length && links.every(link => expectedThreads.includes(link)));
      }
      await capture(audit, source.commentThreadKey);
    }
    const bounds = await modal.locator('.modal-card').evaluate(el => ({
      shell: el.scrollWidth - el.clientWidth, document: document.documentElement.scrollWidth - innerWidth
    }));
    assert.ok(bounds.shell <= 2 && bounds.document <= 2, JSON.stringify(bounds));
    report.checked.push({ width: page.viewportSize().width, id: entry.id, key: source.commentThreadKey, ...bounds });
  }
  await modal.locator('[data-modal-action="close"]').click();
  await modal.waitFor({ state: 'hidden' });
}

async function followPassage(audit, target) {
  const { page, modal, preview, scenes } = audit;
  await modal.locator(`a[href*="${encodeURIComponent(target)}"]`).click();
  await page.waitForURL(url => url.searchParams.get('thread') === target, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
  const enter = page.locator('[data-loading-action="enter"]');
  await (await enter.isEnabled() ? enter : page.locator('[data-loading-action="continue"]')).click();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-almanach-loading'));
  await setupFixture(page);
  await modal.locator('.session-art-col img:visible').waitFor();
  await preview.decodeImages('#modal-overlay .session-art-col img');
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), target);
  const source = scenes.get(target);
  await modal.locator('.comments-scroll').getByText(source.sessionEmptyText, { exact: true }).waitFor();
  await capture(audit, 'direkt-' + target.split(':').at(-1));
}

async function checkImports({ page, entries, folders, report, packageUrl, storeUrl }) {
  const packages = await Promise.all(entries.map(e => json(packageUrl(e.id))));
  const store = await json(storeUrl);
  const path = folders.at(-1).path;
  const result = await page.evaluate(({ packages, store, path }) => {
    const sectionIds = ownShip => getValidSections()
      .filter(s => s.path?.[0] === path[0] && archivePathsEqual(s.path, path) === ownShip)
      .flatMap(s => s.entries.map(e => e.id));
    const neighbors = sectionIds(false);
    const singles = packages.map(normalizeModuleImportPayload);
    const normalized = applyModuleStorePayload(store);
    const combined = normalized.customSections.flatMap(s => s.entries);
    return { singles, combined, registered: sectionIds(true), neighbors, after: sectionIds(false) };
  }, { packages, store, path });
  assert.deepEqual(result.after, result.neighbors, 'Andere mobile Orte müssen beim Import erhalten bleiben');
  assert.deepEqual(result.registered, entries.map(e => e.id));
  assert.equal(result.combined.length, entries.length);
  for (const [index, original] of entries.entries()) {
    const { section, entry } = result.singles[index];
    assert.deepEqual(section.path, path);
    for (const imported of [entry, result.combined[index]]) {
      assert.equal(imported.id, original.id);
      assert.equal(imported.image, original.image);
      assert.equal(imported.previewImage, original.previewImage);
      assert.deepEqual(imported.commentThreadAliases, original.commentThreadAliases);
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

async function checkRoutes({ page, entries, expectedThreads }) {
  const threads = await page.evaluate(ids => getSceneTransitionEndpoints()
    .filter(e => ids.includes(e.entryId)).map(e => e.threadId), entries.map(entry => entry.id));
  assert.deepEqual(threads.sort(), [...expectedThreads].sort());
  const redirects = entries.flatMap(e => e.commentThreadAliases || []);
  assert.deepEqual(await page.evaluate(aliases => aliases.map(({ from }) =>
    findCommentThreadDestination(from, getValidSections())?.threadId), redirects), redirects.map(a => a.to));
}

async function checkViewport(audit, viewport) {
  const { page, entries, book, card, modal, passages } = audit;
  await page.setViewportSize(viewport);
  await openShip(audit);
  for (const entry of entries) await checkModule(audit, entry);
  await card(book.id).click();
  await followPassage(audit, passages[0]);
  const toggle = modal.locator('.session-intro-toggle');
  if (!await toggle.isVisible()) await modal.locator('[aria-controls="session-stage"]').click();
  if (!await modal.locator('.session-stage-copy').isVisible()) await toggle.click();
  await followPassage(audit, passages[1]);
  await modal.locator('[data-modal-action="close"]').click();
}

export async function checkShipBrowser(rows, options) {
  const folders = rows.filter(row => row.sectionOnly);
  const entries = rows.filter(row => row.entry).map(row => row.entry);
  const [book] = entries;
  const sessions = entries.flatMap(entry => entry.pages.filter(p => p.sessionPage)
    .map(page => [thread(entry, page), page]));
  const scenes = new Map(sessions);
  assert.equal(scenes.size, sessions.length, `Doppelter Verlauf: ${book.id}`);
  const expectedThreads = [...scenes.keys()];
  const cabin = scenes.get(options.passages[0]);
  assert.ok(cabin && expectedThreads.includes(options.passages[1]), `Unbekannter Bordweg: ${book.id}`);
  const preview = await openVenueBrowserPreview(book.id, { localOnly: true });
  const { page, output, errors } = preview;
  const report = { output, viewports, localOnly: true, cachedPortraits: Boolean(options.portraits),
    shots: [], checked: [], missing: [], errors };
  const audit = { ...options, preview, output, page, report, entries, folders, book, cabin, scenes, expectedThreads,
    modal: page.locator('#modal-overlay'),
    card: id => page.locator(`.archive-browser-content .entry-card-open[data-entry-id="${id}"]`) };
  page.setDefaultTimeout(20000);
  page.on('response', response => {
    if (response.status() >= 400 && [book.id, 'ship-crews', 'bordorte'].some(key => response.url().includes(key))) {
      report.missing.push(response.url());
    }
  });
  try {
    console.log(output);
    await mountPortraits(audit);
    await setupFixture(page);
    await checkRoutes(audit);
    for (const viewport of viewports) await checkViewport(audit, viewport);
    await checkImports(audit);
    assert.deepEqual(report.missing, []);
    assert.deepEqual(errors, []);
    report.passed = true;
    console.log(JSON.stringify({ ship: book.id, passed: true, pages: report.checked.length,
      threads: expectedThreads.length, shots: report.shots.length }));
  } catch (error) {
    report.failure = error.stack;
    await preview.capture('failure');
    throw error;
  } finally {
    try {
      await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    } finally {
      await preview.close();
    }
  }
}
