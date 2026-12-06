import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createGestuetCaerthwynModule } from '../modules/gestuet-caerthwyn/caerthwyn-module.mjs';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const moduleId = 'gestuet-caerthwyn';
const bannkreis = ['Cenyr', 'Celtigerns Wacht', 'Gwendolyns Ufer', 'Bannkreis Castell Rhewglyn'];
const sceneNames = ['tor', 'hauptstall', 'pflegestall', 'koppel', 'gasthaus', 'beschlag', 'kapelle'];
const carePortraitVersions = { gullfaxi: 2, morgan: 3, windric: 2, milchschnitte: 2 };
const goodsCases = {
  pferdeakten: {
    title: 'Pflegetiere',
    count: 4,
    item: 'Morgan',
    content: /verlor ein Auge/i,
    details: /Bleibt auf dem Hof/i
  },
  nachzucht: {
    title: 'Nachzucht',
    count: 6,
    item: 'Brandlauf',
    content: /Windric.*Ceffyl/s,
    details: /35\.000\s*[–-]\s*65\.000/,
    lineage: 'Windric (Brycing) × Ceffyl-Stute',
    request: true
  }
};
const requiredServices = ['Mischlingspferde', 'Caerthwyn Rhyfel-Pferde', 'Caerthwyn Hest-Pferde',
  'Caerthwyn Ceffyl-Pferde', 'Caerthwyn Tirashan-Pferde'];
const hierarchyTabs = ['leitung', 'zucht', 'stall', 'pflege', 'wache', 'gasthaus'];
const viewports = [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 800 }
];
const model = createGestuetCaerthwynModule();
const byThread = new Map(model.pages.map(source => [source.commentThreadKey, source]));
assert.equal(model.id, moduleId);
assert.ok(model.symbol && model.previewImage, 'Gestütssymbol und Archivvorschau');
assert.equal(byThread.get('personal')?.hierarchy?.treeDisplayMode, 'tabs');
assert.deepEqual(byThread.get('personal').hierarchy.trees.map(({ id }) => id), hierarchyTabs);
assert.equal(byThread.get('zucht-angebot')?.guildServicesPage, true);
for (const [thread, { title, count }] of Object.entries(goodsCases)) {
  const source = byThread.get(thread);
  assert.equal(source?.pageTitle, title);
  assert.equal(source.tradeCatalogPage, true);
  assert.equal(source.tradeCatalog.items.length, count);
}

const scenes = model.pages.filter(page => page.sessionPage);
assert.deepEqual(scenes.map(page => page.commentThreadKey).sort(), [...sceneNames].sort());
assert.ok(scenes.every(page => page.image && page.sessionIntro));
assert.equal(new Set(scenes.map(page => page.image)).size, sceneNames.length, 'Eigenes Bild je Szene');

const preview = await openVenueBrowserPreview(moduleId, { localOnly: true });
const { page, errors } = preview;
const output = resolve(process.env.CAERTHWYN_BROWSER_OUTPUT || preview.output);
const treeSelector = '.archive-hierarchy-tree';
const modalSelector = '#modal-overlay';
const pageNav = '.modal-page-tab[data-page-index]';
const tree = page.locator(treeSelector);
const modal = page.locator(modalSelector);
const cardSelector = `.archive-browser-content .entry-card-open[data-entry-id="${moduleId}"]`;
const card = page.locator(cardSelector);
const shots = [];
const checks = [];
const hierarchyChecks = [];
const serviceChecks = [];
const goodsChecks = [];
const missingAssets = [];
page.on('response', response => {
  if (response.status() >= 400 && new URL(response.url()).pathname.includes('/gestuet-caerthwyn/')) {
    missingAssets.push({ status: response.status(), url: response.url() });
  }
});

async function capture(name) {
  const file = `${name}.png`;
  await page.screenshot({ path: resolve(output, file), animations: 'disabled' });
  shots.push(file);
}

async function dismissOfflineNotice() {
  const notice = page.locator('#app-status-toast').filter({ hasText: /vorübergehend offline|Online-Verbindung fehlt/ });
  if (await notice.isVisible()) await notice.locator('[data-action="dismiss-app-status"]').click();
}

async function checkImage(selector, expectedSource) {
  const image = page.locator(selector);
  assert.equal(await image.count(), 1, selector);
  await preview.decodeImages(selector);
  const source = await image.evaluate((img, expected) => ({
    actual: decodeURIComponent(new URL(img.currentSrc || img.src).pathname),
    expected: decodeURIComponent(new URL(expected, document.baseURI).pathname),
    width: img.naturalWidth,
    height: img.naturalHeight
  }), expectedSource);
  assert.equal(source.actual, source.expected, selector);
  return source;
}

async function openArchiveBranch(tab, path) {
  await page.evaluate(tab => switchTab(tab, { resetPath: true, render: true }), tab);
  if (!await tree.evaluate(element => element.open)) await tree.locator(':scope > summary').click();
  const keys = await page.evaluate(path => path.map((_, index) => encodeArchivePathData(path.slice(0, index + 1))), path);
  for (const key of keys.slice(0, -1)) {
    const toggle = tree.locator(`[data-archive-action="toggle-hierarchy-node"][data-section-path="${key}"]`);
    if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  }
  const key = keys.at(-1);
  await tree.locator(`[data-archive-action="select-hierarchy-node"][data-section-path="${key}"]`).click();
  assert.equal(await page.locator('.archive-hierarchy-content-heading h2').textContent(), path.at(-1));
  assert.equal(await page.locator('.archive-hierarchy-breadcrumbs [aria-current="page"]').textContent(), path.at(-1));
  await checkImage('.archive-hierarchy-content-heading img', model.symbol);
  await card.waitFor({ state: 'visible' });
  await checkImage(`${cardSelector} .card-image-wrap img`, model.previewImage);
}

async function checkHierarchy(source, width) {
  const { trees, centerLabel, motto } = source.hierarchy;
  assert.equal(await modal.locator('.hierarchy-center-label').textContent(), centerLabel);
  assert.equal(await modal.locator('.hierarchy-motto').textContent(), motto);
  const tabs = modal.locator('.hierarchy-tree-tabs').getByRole('tab');
  assert.deepEqual(await tabs.allTextContents().then(labels => labels.map(label => label.trim())), trees.map(tree => tree.label));
  const viewport = modal.locator('.hierarchy-chart-viewport');
  const groups = [];
  for (const branch of trees) {
    const tab = tabs.filter({ hasText: branch.label });
    await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'), 'true');
    const panelSelector = `${modalSelector} [data-hierarchy-tree-id="${branch.id}"]`;
    const panel = page.locator(panelSelector);
    await panel.waitFor({ state: 'visible' });
    assert.equal(await viewport.locator('[data-hierarchy-tree-panel]:visible').count(), 1);
    const parent = trees.find(candidate => candidate.id === branch.parentTreeId);
    assert.deepEqual(await panel.locator('.hierarchy-tree-context strong').allTextContents(), parent ? [parent.label] : []);
    const levels = await panel.locator('[data-hierarchy-level]').evaluateAll(nodes => nodes.map((node, index) => {
      const previous = nodes[index - 1];
      const line = getComputedStyle(node, '::before');
      return {
        lower: previous ? node.getBoundingClientRect().top > previous.getBoundingClientRect().bottom : true,
        connector: line.content !== 'none' && line.display !== 'none' && parseFloat(line.borderLeftWidth) > 0,
        people: [...node.querySelectorAll('.hierarchy-node-title')].map(title => title.textContent)
      };
    }));
    assert.deepEqual(levels.map(level => level.people), branch.levels.map(level => level.nodes.map(person => person.title)));
    for (const [index, level] of levels.entries()) {
      assert.equal(level.lower, true, branch.id);
      assert.equal(level.connector, index > 0 && !branch.levels[index].startsGroup, branch.id);
    }
    await preview.decodeImages(`${panelSelector} img`);
    await panel.locator('[data-hierarchy-level="0"]').scrollIntoViewIfNeeded();
    await capture(`${width}-hierarchie-${branch.id}`);
    groups.push({ id: branch.id, parent: parent?.label || '', levels });
  }
  const order = new Map(groups.map(group => [group.id, group.levels.map(level => level.people)]));
  assert.deepEqual(order.get('leitung'), [['Sath Caerthwyn'], ['Ffion Caerthwyn']]);
  assert.deepEqual(order.get('zucht')[0], ['Reece Caerthwyn']);
  assert.deepEqual(order.get('stall')[0], ['Brynn']);
  assert.deepEqual(order.get('pflege'), [['Mair']]);
  assert.deepEqual(order.get('wache'), [['Maelor'], ['Brychan', 'Rhydderch']]);
  assert.equal(new Set([...order.values()].flat(2)).size, 21);
  const dialog = modal.locator('.hierarchy-node-dialog');
  const examples = [
    { id: 'wache', name: 'Brychan', content: /Koordination\s+Maelor/ },
    { id: 'pflege', name: 'Mair', content: /Koordination\s+Sath Caerthwyn/ },
    { id: 'leitung', name: 'Sath Caerthwyn', content: /Zuchtmeister und Hofvorsteher/i }
  ];
  for (const { id, name, content } of examples) {
    const branch = trees.find(tree => tree.id === id);
    await tabs.filter({ hasText: branch.label }).click();
    const member = branch.levels.flatMap(level => level.nodes).find(person => person.title === name);
    const detailButton = viewport.getByRole('button', { name: `Details zu ${name}`, exact: true });
    await detailButton.click();
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await dialog.locator('.hierarchy-node-dialog-title').textContent(), name);
    assert.match(await dialog.innerText(), content);
    await checkImage(`${modalSelector} .hierarchy-node-dialog img`, member.portrait);
    await capture(`${width}-hierarchie-${id}-details`);
    await dialog.locator('[data-hierarchy-node-close]').click();
    await dialog.waitFor({ state: 'hidden' });
  }
  hierarchyChecks.push({ width, page: source.pageTitle, groups, examples: examples.map(example => example.name) });
}

async function checkServices(source, width) {
  const services = modal.locator('.guild-services-page');
  const cards = services.locator('.guild-service-card');
  const titles = await cards.getByRole('heading', { level: 3 }).allTextContents();
  assert.deepEqual(titles, source.guildServices.services.map(service => service.title));
  assert.equal(titles.length, 8);
  for (const title of requiredServices) assert.ok(titles.includes(title), title);
  assert.match(titles.join(' '), /Pflege/i);
  assert.match(titles.join(' '), /Beratung/i);
  assert.match(titles.join(' '), /Anreiten/i);
  assert.ok(await cards.evaluateAll(elements => elements.every(card => card.scrollWidth <= card.clientWidth + 2)));
  const serviceIcons = source.guildServices.services.map(service => service.icon);
  assert.equal(new Set(serviceIcons).size, serviceIcons.length);
  assert.ok(serviceIcons.every(icon => icon?.includes('/gestuet-caerthwyn/') && !/\/(?:source-art|scenes)\//.test(icon)));
  for (const [index, icon] of serviceIcons.entries()) {
    await checkImage(`${modalSelector} .guild-service-card:nth-child(${index + 1}) .guild-service-heading img`, icon);
  }
  const breed = cards.filter({ has: page.getByRole('heading', { name: 'Caerthwyn Ceffyl-Pferde', exact: true }) });
  assert.match(await breed.innerText(), /5\.000\s*[–-]\s*35\.000 Kupfer/);
  assert.equal(await breed.locator('img').count(), 1);
  await preview.decodeImages(`${modalSelector} .guild-services-page img`);
  const serviceColumns = await services.locator('.guild-services-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
  assert.equal(serviceColumns, width < 720 ? 1 : 2);
  if (width === 1440) {
    for (const index of [0, 2, 4, 6]) {
      await cards.nth(index).locator('.guild-service-heading').scrollIntoViewIfNeeded();
      await capture(`${width}-dienste-reihe-${index / 2 + 1}`);
    }
  }
  await breed.scrollIntoViewIfNeeded();
  await capture(`${width}-dienste-zuchtlinie`);
  serviceChecks.push({ width, page: source.pageTitle, titles, serviceColumns, serviceIcons });
}

async function checkHorseDialog(target, item, shotName, content) {
  const trigger = target.locator('[data-action="open-trade-item-card"]');
  await trigger.click();
  const dialogSelector = `${modalSelector} dialog.trade-item-card[open]`;
  const dialog = page.locator(dialogSelector);
  await dialog.waitFor({ state: 'visible' });
  assert.equal(await dialog.getByRole('heading', { level: 2 }).textContent(), item.title);
  if (content) assert.match(await dialog.innerText(), content);
  const imageSelector = `${dialogSelector} img[src*="/horses/"]`;
  await page.locator(imageSelector).waitFor({ state: 'visible' });
  const image = await checkImage(imageSelector, item.image);
  assert.equal(image.width * 3, image.height * 2, item.id);
  assert.ok(await dialog.evaluate(node => node.getBoundingClientRect().width <= innerWidth + 1));
  await capture(shotName);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.ok(await trigger.evaluate(node => node === document.activeElement));
  return { path: image.actual, width: image.width, height: image.height };
}

async function checkGoods(source, width) {
  const expected = goodsCases[source.commentThreadKey];
  const catalog = modal.locator('.trade-catalog-page');
  const items = catalog.locator('.trade-catalog-item:visible');
  const browseAll = catalog.locator('[data-trade-filter="all"]');
  await browseAll.click();
  assert.equal(await items.count(), expected.count);
  assert.equal(await catalog.locator('[data-action="catalog-purchase"]').count(), 0);
  assert.equal(await items.locator('.trade-catalog-image img').count(), expected.count);
  assert.deepEqual(await items.locator('h3').allTextContents(), source.tradeCatalog.items.map(item => item.title));
  await preview.decodeImages(`${modalSelector} .trade-catalog-item img`);
  const activeImages = await items.locator('.trade-catalog-image img').evaluateAll(images => images.map(image => ({
    path: decodeURIComponent(new URL(image.currentSrc || image.src).pathname),
    ratio: image.naturalWidth / image.naturalHeight
  })));
  const expectedPaths = await page.evaluate(paths => paths.map(path =>
    decodeURIComponent(new URL(path, document.baseURI).pathname)), source.tradeCatalog.items.map(item => item.image));
  assert.deepEqual(activeImages.map(image => image.path), expectedPaths);
  assert.ok(source.tradeCatalog.items.every(item => item.imageFormat === 'portrait'));
  assert.ok(activeImages.every(image => image.ratio === 2 / 3 && !image.path.includes('/source-art/')));
  assert.equal(await items.locator('.trade-catalog-image-wrap.portrait.is-contain').count(), expected.count);
  if (expected.request) {
    assert.equal(await items.getByRole('link', { name: 'Kauf anfragen', exact: true }).count(), expected.count);
    assert.equal(await items.locator('.trade-price-bar').count(), expected.count);
    assert.ok(await items.locator('.trade-price-bar > span').evaluateAll(bars =>
      bars.every(bar => bar.getBoundingClientRect().width > 0)));
    await preview.decodeImages(`${modalSelector} .trade-price-value img`);
    if (width === 1440) {
      for (const [index, item] of source.tradeCatalog.items.entries()) {
        await items.nth(index).locator('.trade-catalog-image').scrollIntoViewIfNeeded();
        await capture(`${width}-nachzucht-portraet-${item.id}`);
      }
    }
  } else {
    assert.deepEqual(source.tradeCatalog.items.map(item => item.id).sort(), Object.keys(carePortraitVersions).sort());
    for (const item of source.tradeCatalog.items) {
      assert.equal(item.image, `./assets/gestuet-caerthwyn/horses/${item.id}-v${carePortraitVersions[item.id]}.png`);
    }
  }
  assert.equal(await items.locator('.trade-catalog-features h4').count(), expected.count);
  assert.ok(await items.locator('.trade-catalog-features').evaluateAll(lists =>
    lists.every(list => list.querySelectorAll('li').length >= 3)));
  for (const category of source.tradeCatalog.categories ?? []) {
    await catalog.locator(`[data-trade-filter="${category.id}"]`).click();
    assert.equal(await items.count(), source.tradeCatalog.items.filter(item => item.category === category.id).length);
  }
  await browseAll.click();
  const search = catalog.locator('[data-trade-search-input]');
  await search.fill('pferd-ohne-treffer');
  assert.equal(await items.count(), 0);
  await catalog.locator('[data-trade-empty]').waitFor({ state: 'visible' });
  await search.fill(expected.item);
  assert.ok(await items.count() < expected.count);
  const target = items.filter({ has: page.getByRole('heading', { name: expected.item, exact: true }) });
  assert.equal(await target.count(), 1);
  assert.match(await target.innerText(), expected.details);
  assert.equal(await target.locator('.trade-catalog-description h4').first().textContent(), 'Wesen und Erscheinung');
  assert.equal(await target.locator('.trade-catalog-features h4').textContent(), 'Pferdeakte');
  const facts = await target.locator('.trade-catalog-features li > span:last-child').allTextContents();
  assert.ok(facts.length >= 3);
  assert.ok(facts.some(fact => /^Alter · \d+ Jahre$/.test(fact)));
  assert.ok(facts.some(fact => /^Zuchtart · /.test(fact)));
  if (expected.request) {
    assert.equal(await target.locator('.trade-catalog-badge').textContent(), 'Einmaliges Pferd');
    assert.ok((await target.locator('.trade-catalog-origin p').innerText()).includes(expected.lineage));
    assert.match(await target.locator('.trade-catalog-origin p').innerText(), /Caerthwyn/);
    assert.ok(await target.locator('.trade-catalog-use-tags span').count() >= 1);
    assert.match(await target.locator('.trade-catalog-sale-status').textContent(), /Anfrage beim Gestüt/);
    assert.equal(await target.locator('.trade-catalog-price h4').textContent(), 'Kaufpreis');
    assert.equal(await target.locator('.trade-price-value img').count(), 2);
    assert.match(await target.locator('.trade-price-value').textContent(), expected.details);
    assert.match(await target.locator('.trade-catalog-price p').first().textContent(), /1 Pferd/);
    assert.equal(await target.locator('.trade-catalog-conditions h4').textContent(), 'Vor der Übergabe');
    const request = target.getByRole('link', { name: 'Kauf anfragen', exact: true });
    const destination = new URL(await request.getAttribute('href'), page.url());
    assert.equal(destination.searchParams.get('entry'), moduleId);
    assert.equal(destination.searchParams.get('thread'), `${moduleId}::session:hauptstall`);
  } else {
    assert.equal(await target.getByRole('link', { name: 'Kauf anfragen', exact: true }).count(), 0);
    assert.equal(await target.locator('.trade-catalog-price').count(), 0);
  }
  await capture(`${width}-${source.commentThreadKey}-suche`);
  const item = source.tradeCatalog.items.find(item => item.title === expected.item);
  const exampleDialog = await checkHorseDialog(target, item, `${width}-${source.commentThreadKey}-warenkarte`, expected.content);
  await search.clear();
  assert.equal(await items.count(), expected.count);
  const carePortraits = [];
  if (!expected.request) {
    for (const [index, horse] of source.tradeCatalog.items.entries()) {
      const card = items.nth(index);
      await card.locator('.trade-catalog-image').scrollIntoViewIfNeeded();
      await capture(`${width}-pferdeakten-portraet-${horse.id}`);
      const dialog = horse.id === item.id ? exampleDialog :
        await checkHorseDialog(card, horse, `${width}-pferdeakten-warenkarte-${horse.id}`);
      carePortraits.push({ id: horse.id, card: activeImages[index], dialog });
    }
  }
  goodsChecks.push({ width, page: source.pageTitle, count: expected.count, item: expected.item, facts, activeImages,
    request: Boolean(expected.request), carePortraits });
}

async function checkScene(source, width) {
  assert.equal(await modal.locator('.session-stage-title').textContent(), source.pageTitle);
  await checkImage(`${modalSelector} .session-art-col > img`, source.image);
  const thread = `${moduleId}::session:${source.commentThreadKey}`;
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  const cast = source.sessionCast?.length ? source.sessionCast : (model.sessionCast || []);
  assert.deepEqual(await page.evaluate(() => getCurrentCommentCastIds()), cast);

  if (source.sessionEmptyTitle) await modal.locator('.comments-scroll').getByText(source.sessionEmptyTitle, { exact: true }).waitFor();
  const toggle = modal.locator('.session-intro-toggle');
  const copy = modal.locator('.session-stage-copy');
  const initiallyVisible = await copy.isVisible();
  await toggle.press('Enter');
  assert.equal(await copy.isVisible(), !initiallyVisible);
  await toggle.press('Enter');
  assert.equal(await copy.isVisible(), initiallyVisible);
  if (!initiallyVisible) await toggle.press('Enter');
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  if (source.commentThreadKey === 'pflegestall') {
    assert.match(await copy.innerText(), /Bei den Stallungen/);
    assert.match(await copy.innerText(), /Dann bleibt er/);
  }

  if (source === scenes[0]) {
    await modal.locator('[data-action="open-comment-form"]').press('Enter');
    const composer = page.locator('#comment-form-overlay');
    await composer.waitFor({ state: 'visible' });
    if (cast.length) {
      await page.waitForFunction(() => isCommentFormActorsReady());
      const prioritized = await page.evaluate(count => getCommentCharactersInCastOrder().slice(0, count).map(actor => actor.id), cast.length);
      assert.deepEqual(prioritized, cast);
      await composer.locator(`#cf-char-picker [data-id="${cast[0]}"]`).click();
      assert.equal(await page.evaluate(() => _selectedCharId), cast[0]);
    }
    await capture(`${width}-kommentar`);
    await composer.locator('[data-action="close-comment-form"]').click();
    await composer.waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  }
  return thread;
}

async function checkPage(index, width) {
  const source = model.pages[index];
  if (index) await modal.locator(pageNav).nth(index).click();
  await modal.locator(`${pageNav}[aria-current="page"][data-page-index="${index}"]`).waitFor();
  assert.equal(await modal.locator('.modal-page-title').textContent(), source.pageTitle);
  await preview.decodeImages(`${modalSelector} img[src*="gestuet-caerthwyn/"]`);
  if (!index) {
    const links = await modal.locator('a[href*="&thread="]').evaluateAll(anchors => anchors.map(anchor => {
      const { searchParams } = new URL(anchor.href);
      return [searchParams.get('entry'), searchParams.get('thread')];
    }));
    assert.deepEqual(links, scenes.map(scene => [moduleId, `${moduleId}::session:${scene.commentThreadKey}`]));
    const mapLink = modal.getByRole('link', { name: 'Castell Rhewglyn auf der Grafschaftskarte' });
    const map = new URL(await mapLink.getAttribute('href'), page.url());
    assert.equal(map.searchParams.get('map'), 'cenyr-celtigerns-wacht');
    assert.equal(map.searchParams.get('pin'), 'mmfmxg7keshu');
  }

  if (source.hierarchyPage) await checkHierarchy(source, width);
  if (source.guildServicesPage) await checkServices(source, width);
  if (source.tradeCatalogPage) await checkGoods(source, width);
  let thread = '';
  if (source.sessionPage) thread = await checkScene(source, width);
  else assert.equal(await modal.locator('.session-page').count(), 0);

  if (source.familyTreePage) {
    const frame = page.frameLocator('.family-tree-embed-frame');
    await frame.locator('.aleria-person-card').first().waitFor();
  }

  const bounds = await modal.locator('.modal-card').evaluate(element => ({ width: element.clientWidth, content: element.scrollWidth }));
  assert.ok(bounds.content <= bounds.width + 2, `${width} ${source.pageTitle}: ${JSON.stringify(bounds)}`);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${width} ${source.pageTitle}: Dokumentbreite`);
  await dismissOfflineNotice();
  await capture(`${width}-${String(index + 1).padStart(2, '0')}`);
  checks.push({ width, page: source.pageTitle, ...(thread ? { thread } : {}) });
}

try {
  await mkdir(output, { recursive: true });
  await page.evaluate(() => {
    window.__caerthwynCommentWrites = 0;
    window._fb = { ...getLocalCommentBackend(), _localFallback: false,
      loadCreatures: async () => [],
      addComment: async () => {
        window.__caerthwynCommentWrites += 1;
        throw new Error('Kommentare bleiben in dieser Prüfung ungespeichert.');
      }
    };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
  });
  const setup = await page.evaluate(id => {
    const locations = getValidSections().flatMap(section => section.entries
      .filter(entry => entry.id === id).map(entry => {
        const path = getSectionPathParts(section);
        const tab = AleriaArchiveRegisterSplit.getDisplayTab(section.tab, path);
        return { path, tab, pages: entry.pages.map(page => [page.pageTitle, page.commentThreadKey, page.image ?? null]) };
      }));
    const threads = getSceneTransitionEndpoints().filter(endpoint => endpoint.entryId === id).map(endpoint => endpoint.threadId);
    return { locations, threads };
  }, moduleId);
  assert.equal(setup.locations.length, 1);
  const [{ path, tab, pages }] = setup.locations;
  assert.equal(tab, 'Spielbereich');
  assert.deepEqual(path, [...bannkreis, model.title]);
  assert.deepEqual(pages, model.pages.map(source => [source.pageTitle, source.commentThreadKey, source.image ?? null]));
  assert.deepEqual(setup.threads.sort(), scenes.map(source => `${moduleId}::session:${source.commentThreadKey}`).sort());

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const { width } = viewport;
    await dismissOfflineNotice();
    await openArchiveBranch(tab, path);
    await capture(`${width}-archiv`);
    await card.click();
    await modal.waitFor({ state: 'visible' });
    assert.equal(await modal.locator(pageNav).count(), model.pages.length);
    for (const index of model.pages.keys()) await checkPage(index, width);
    await modal.locator('[data-modal-action="close"]').click();
    await modal.waitFor({ state: 'hidden' });
    await card.waitFor({ state: 'visible' });
  }

  assert.deepEqual(errors, []);
  assert.deepEqual(missingAssets, []);
  assert.equal(await page.evaluate(() => window.__caerthwynCommentWrites), 0);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({
    passed: true, archive: { tab, path }, viewports, scenes: setup.threads, checks, hierarchyChecks, serviceChecks, goodsChecks,
    shots, fixture: 'Lokaler Kommentarspeicher mit Schreibsperre, Browserzugriffe ausschließlich lokale GETs.', errors, missingAssets
  }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, output, checks: checks.length, scenes: scenes.length, screenshots: shots.length }));
} catch (error) {
  await capture('failure');
  await writeFile(resolve(output, 'failure.json'), JSON.stringify({
    error: error.stack, checks, hierarchyChecks, serviceChecks, goodsChecks, shots, errors, missingAssets
  }, null, 2) + '\n');
  throw error;
} finally {
  await preview.close();
}
