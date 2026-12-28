import assert from 'node:assert/strict';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview = await openVenueBrowserPreview('module-handbook', { localOnly: true, showScrollbars: true });
const { page } = preview;
page.setDefaultTimeout(7000);
const missing = new Set();
page.on('response', response => {
  const { pathname } = new URL(response.url());
  if (response.status() >= 400 && /archive-handbook|modal\/handbook/.test(pathname)) missing.add(pathname);
});

async function settle() {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function openTemplate(id, index) {
  await page.evaluate(({ id, index }) => {
    const template = MODULE_TEMPLATE_REGISTRY[id];
    const pages = template.createPages();
    openModal({
      id: 'template-check-' + id, title: template.defaultTitle, subtitle: template.defaultSubtitle,
      type: template.entryType, multipage: true, pages
    }, { pageIndex: index });
  }, { id, index });
  await settle();
}

async function checkPages() {
  const cases = await page.evaluate(() => Object.values(MODULE_TEMPLATE_REGISTRY)
    .flatMap(template => template.createPages().map((model, index) => ({
      id: template.id, index, type: getModuleTemplateForPage(model).id
    }))));
  for (const { id, index, type } of cases) {
    await openTemplate(id, index);
    const issues = await page.locator('#modal-body .flip-page').evaluate(root => {
      const problems = [];
      const nav = root.querySelector('.modal-navigation');
      const menu = nav.querySelector('.modal-menu-toggle');
      const close = root.closest('.modal-card').querySelector('.modal-close');
      const rect = node => node.getBoundingClientRect();
      if (root.scrollWidth > root.clientWidth + 1 || nav.scrollWidth > nav.clientWidth + 1) problems.push('reader overflow');
      if (rect(menu).right > rect(close).left + 1) problems.push('close overlaps menu');
      if (!getComputedStyle(nav).backgroundImage.includes('einband-v1')) problems.push('cover missing');
      const body = nav.nextElementSibling;
      if (!getComputedStyle(body).fontFamily.includes('Handbuch')) problems.push('page typography');
      if (root.querySelector('.wanted-card img[src=""], .scene-bubble img[src=""]')) problems.push('empty portrait');
      for (const card of root.querySelectorAll('.profile-card:first-child, .wanted-card:first-child')) {
        if (rect(card).top < rect(nav).bottom - 1) problems.push('unreachable first card');
      }
      for (const wrapper of root.querySelectorAll('.goods-table-wrap, .script-table-scroll')) {
        if (wrapper.scrollWidth > wrapper.clientWidth + 1) problems.push('table wider than page');
      }
      return problems;
    });
    assert.deepEqual(issues, [], [page.viewportSize().width, id, index, type].join(' / '));
  }
  console.log(page.viewportSize().width, cases.length, 'Standardseiten geprüft');
}

async function checkReader() {
  await page.evaluate(() => openModal(findCurrentSectionByEntryId('tirfelyn-hof').entry, { pageIndex: 6 }));
  await settle();
  const nav = page.locator('#modal-body .modal-navigation');
  const menu = nav.locator('.modal-menu-toggle');
  const panel = nav.locator('.modal-menu-panel');
  const focus = nav.locator('.modal-focus-toggle');
  await menu.click();
  await panel.waitFor({ state: 'visible' });
  assert.ok(await panel.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
  await page.keyboard.press('Escape');
  assert.equal(await panel.isVisible(), false);
  assert.ok(await menu.evaluate(el => document.activeElement === el));
  await focus.click();
  await page.locator('.modal-card.session-focus-expanded').waitFor();
  await focus.click();
  await page.locator('.modal-card.session-focus-expanded').waitFor({ state: 'detached' });
  await nav.locator('[data-direction="-1"]').click();
  await nav.locator('.modal-page-tab.active[data-page-index="5"]').waitFor();
  await nav.locator('[data-page-index="4"]').click();
  // Both chapters are scenes. Wait for the requested one to replace its neighbour.
  await nav.locator('.modal-page-tab.active[data-page-index="4"]').waitFor();
  const illustration = page.locator('#modal-body .session-art-col > img');
  await illustration.evaluate(image => image.decode());
  assert.equal(await illustration.getAttribute('data-module-fallback'), null);
  if (page.viewportSize().width < 600) {
    const toggle = page.locator('.session-panel-switches [aria-controls="session-tools"]');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await toggle.click();
  }
  await checkQuestList();
  await nav.locator('[data-page-index="1"]').click();
  const sidebar = page.locator('#modal-body [data-hierarchy-sidebar-toggle]');
  await sidebar.click();
  assert.ok(await page.locator('#modal-body .hierarchy-page.sidebar-collapsed').count());
  await sidebar.click();
  await page.locator('#modal-overlay .modal-card > .modal-close').click();
  await page.locator('#modal-overlay').waitFor({ state: 'hidden' });
}

async function checkQuestList() {
  await page.evaluate(async () => {
    const reader = document.querySelector('#modal-body');
    const tracker = await import(document.querySelector('script[src*="quest-scene-tracker.js"]').src);
    tracker.unmountQuestSceneTrackers(reader);
    reader.querySelector('[data-quest-scene-tracker]').replaceChildren();
    // Supply local journal rows through the existing adapter. No online reads or writes.
    tracker.mountQuestSceneTrackers(reader, {
      client: async () => ({
        context({ threadIds }, update) {
          const runs = Array.from({ length: 10 }, (_, index) => ({
            id: 'preview-' + index, title: 'Reise ' + index, status: 'active', party: [], links: { scenes: threadIds }
          }));
          update({ runs });
        }
      })
    });
  });
  const list = page.locator('#modal-body [data-quest-scene-tracker] details');
  await list.locator('summary').click();
  assert.ok(await list.evaluate(el => el.scrollHeight > el.clientHeight && el.clientHeight < innerHeight / 3));
  await list.locator('article').last().scrollIntoViewIfNeeded();
  await list.locator('summary').click();
}

async function checkSceneArt() {
  const scope = page.locator('#modal-body');
  await openTemplate('session', 0);
  assert.equal(await scope.locator('.session-art-col, .modal-resizer').count(), 0);

  const invalid = 'data:image/png;base64,AA==';
  for (const id of ['story', 'session']) {
    await page.evaluate(({ id, invalid }) => {
      const pages = MODULE_TEMPLATE_REGISTRY[id].createPages();
      pages[0].image = invalid;
      openModal({ id: 'preview-art-' + id, title: 'Probe', multipage: true, pages });
    }, { id, invalid });
    const panel = scope.locator('.modal-img-col, .session-art-col');
    const image = panel.locator('img').first();
    await panel.waitFor({ state: 'attached' });
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await image.getAttribute('src'), invalid, 'original illustration URL must survive a failed load');
    assert.equal(await scope.locator('.modal-resizer').isVisible(), false);
    await image.evaluate(async el => {
      el.src = './public/assets/archive-handbook/werkzeuge/book-v1.webp';
      await el.decode();
    });
    await panel.waitFor({ state: 'visible' });
  }
}

async function checkPortraitFallback() {
  await page.evaluate(() => {
    const pages = MODULE_TEMPLATE_REGISTRY.wanted.createPages();
    const [card] = pages[0].wanted;
    card.img = 'data:image/png;base64,AA==';
    card.link = 'https://example.org/';
    openModal({ id: 'preview-portrait', title: 'Probe', multipage: true, pages });
  });
  const cards = page.locator('#modal-body .wanted-card');
  const portrait = cards.first().locator('a img[data-module-fallback="portrait"]');
  await portrait.evaluate(image => image.decode());
  assert.ok(await cards.nth(1).locator('.profile-card-image-placeholder').isVisible());
}

async function checkFilters() {
  await openTemplate('goods', 0);
  const scope = page.locator('#modal-body');
  const row = scope.locator('.goods-product-row').first();
  const button = row.locator('[data-action="catalog-purchase"]');
  assert.ok(await button.isVisible());
  const label = row.locator('.goods-price-cell');
  assert.ok(await label.getAttribute('data-goods-label'));
  await scope.locator('.goods-filter-tab').nth(1).click();
  assert.equal(await row.isVisible(), false);
  await scope.locator('[data-goods-filter="all"]').click();
  assert.ok(await button.isVisible());
  await openTemplate('trade-catalog', 0);
  await scope.locator('[data-trade-filter="all"]').click();
  assert.ok(await scope.locator('.trade-catalog-item:visible').count());
  await openTemplate('map-template', 0);
  await scope.locator('.map-template-tab').nth(1).click();
  assert.equal(await scope.locator('.map-template-tab').nth(1).getAttribute('aria-selected'), 'true');
  await scope.locator('.map-template-sidebar-toggle').click();
  assert.equal(await scope.locator('.map-template-sidebar-toggle').getAttribute('aria-expanded'), 'false');
}

try {
  for (const viewport of [{ width: 1500, height: 960 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await checkPages();
    await checkReader();
    await checkSceneArt();
    await checkPortraitFallback();
    await checkFilters();
  }
  assert.deepEqual([...missing], []);
  assert.deepEqual(preview.errors, []);
  console.log('Navigation, Fokus, Szenenwerkzeuge, Questliste, Hierarchie, Szenenbilder, Warenfilter und Karten geprüft.');
} finally {
  await preview.close();
}
