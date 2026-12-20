import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.ORTE_TEST_ORIGIN || 'http://127.0.0.1:5500';
const output = process.env.PREVIEW_OUTPUT;
if (output) await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.PLAYWRIGHT_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE } : {}) });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => new URL(route.request().url()).origin === origin && route.request().method() === 'GET' ? route.continue() : route.abort());
  const towns = ['lysfaen', 'craithglyn', 'morddyn'];
  const cities = ['gwynthor', 'abergwint', 'aberllan', 'rhosmere', 'castellbryn', 'aldingen-klingenhagen'];
  for (const id of [...towns, ...cities]) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${origin}/Orte/grossstadt.html?ort=${id}`, { waitUntil: 'networkidle' });
    await page.locator('main img').evaluateAll(async images => {
      images.forEach(image => { image.loading = 'eager'; });
      await Promise.all(images.map(image => image.decode().catch(() => {})));
    });
    const content = await page.evaluate(() => {
      const normalize = text => text.replace(/\s+/g, ' ').trim();
      const flatten = blocks => blocks.map(block => {
        if (typeof block === 'string') return block;
        if (block.type === 'scene') return [block.text || block.title, ...block.paragraphs].join(' ');
        if (block.type === 'list') return block.items.join(' ');
        return block.text || '';
      }).join(' ');
      return [...document.querySelectorAll('[data-orte-content]')].flatMap(element => {
        const blocks = window.ORT_DATA.sections?.[element.dataset.orteContent];
        if (!Array.isArray(blocks) || !blocks.length) return [];
        const copy = element.cloneNode(true);
        // Block boundaries are whitespace even when dynamically constructed without text nodes.
        copy.querySelectorAll('p, li, h3, summary').forEach(node => node.after(' '));
        return [{ section: element.dataset.orteContent, actual: normalize(copy.textContent), expected: normalize(flatten(blocks)) }];
      });
    });
    for (const section of content) assert.equal(section.actual, section.expected, `${id}: complete ${section.section}`);
    const hasDistricts = cities.includes(id);
    const hasPeople = towns.includes(id);
    assert.equal(await page.locator('[data-orte-personalities-heading]').isVisible(), hasPeople, id);
    if (!hasPeople) assert.equal(await page.locator('[data-orte-personalities-content]').isVisible(), false, id);
    if (id === 'morddyn' || id === 'lysfaen') {
      assert.equal(await page.locator('[data-orte-personalities-empty]').isVisible(), id === 'morddyn', id);
      assert.equal(await page.locator('[data-orte-personalities]').isVisible(), id === 'lysfaen', id);
    }
    for (const menu of ['.codex-chapter-list', '.place-template-toc']) {
      const links = page.locator(menu + ' a').filter({ hasText: 'Persönlichkeiten von Relevanz' });
      assert.equal(await links.count(), Number(hasPeople), `${id}: people in ${menu}`);
    }
    assert.equal(await page.locator('[data-orte-feature="districts"]').isVisible(), hasDistricts, `${id}: districts`);
    if (!hasDistricts) {
      assert.equal(await page.locator('.codex-chapter-list a').filter({ hasText: /^Bezirke$/ }).count(), 0);
    }
    for (const width of [1920, 1440, 1024, 801, 800, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      const geometry = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        narrow: [...document.querySelectorAll('.orte-place-prose > :is(p, ul, ol)')].filter(node => {
          const parent = node.parentElement;
          const style = getComputedStyle(parent);
          const width = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          return node.checkVisibility() && node.getBoundingClientRect().width < width - 1;
        }).map(node => node.parentElement.dataset.orteContent || node.parentElement.getAttribute('aria-label')),
        panels: [...document.querySelectorAll('.orte-paired-copy')].filter(cell => cell.checkVisibility()).map(cell => {
          const text = cell.querySelector('.orte-paired-scroll');
          const bounds = text.getBoundingClientRect();
          const companion = [...cell.nextElementSibling.querySelectorAll(
            '.orte-introduction-map, .pt-s-0024, .orte-press-switcher, .orte-press-fallback, [data-orte-image-key="stadtsektionen-png"], .orte-military-entry:has(img)'
          )].find(element => element.checkVisibility())?.getBoundingClientRect();
          return {
            section: text.getAttribute('aria-label'),
            fullWidth: Math.abs(bounds.width - cell.parentElement.clientWidth) <= 1,
            edges: companion && [bounds.top - companion.top, bounds.bottom - companion.bottom],
            scroll: text.clientHeight, scrollContent: text.scrollHeight,
          };
        }),
        ratings: [...document.querySelectorAll('.merchant-rating')].filter(rating => rating.checkVisibility()).map(rating => ({
          width: rating.getBoundingClientRect().width,
          cell: rating.parentElement.clientWidth,
          tops: [...rating.querySelectorAll('svg')].map(icon => icon.getBoundingClientRect().top),
        })),
      }));
      assert.equal(geometry.overflow, false, `${id} ${width}: page fits`);
      assert.deepEqual(geometry.narrow, [], `${id} ${width}: full prose width`);
      for (const panel of geometry.panels) {
        const label = `${id} ${width} ${panel.section}`;
        if (width > 800 && panel.edges) {
          assert.ok(panel.edges.every(delta => Math.abs(delta) <= 1), `${label}: aligned edges ${panel.edges}`);
        } else {
          assert.ok(panel.fullWidth, `${label}: full row when stacked or missing an image`);
          assert.ok(panel.scrollContent <= panel.scroll + 1, `${label}: free text flow`);
        }
      }
      for (const rating of geometry.ratings) {
        assert.ok(rating.width <= rating.cell, `${id} ${width}: rating fits`);
        assert.ok(new Set(rating.tops).size <= 1, `${id} ${width}: symbols do not wrap`);
      }
      if (id === 'lysfaen' && [1440, 1024].includes(width)) {
        assert.ok(geometry.panels[1].scrollContent > geometry.panels[1].scroll, 'Long background scrolls');
      }
    }
    if (id === 'gwynthor') {
      await page.setViewportSize({ width: 1920, height: 1100 });
      for (const section of ['newspaper', 'military']) {
        const text = page.locator(`[data-orte-content="${section}"]`);
        assert.ok(await text.evaluate(node => node.scrollHeight > node.clientHeight), section);
        await text.focus();
        await page.keyboard.press('End');
        await page.waitForFunction(node => node.scrollTop >= node.scrollHeight - node.clientHeight - 1, await text.elementHandle());
      }
      await page.emulateMedia({ media: 'print' });
      assert.ok(await page.locator('.orte-paired-scroll').evaluateAll(nodes =>
        nodes.every(node => node.scrollHeight <= node.clientHeight + 1)), 'Full text in print');
      await page.emulateMedia({ media: 'screen' });
    }
    if (id === 'lysfaen') {
      await page.setViewportSize({ width: 1440, height: 1000 });
      const scene = page.locator('.orte-flavor-scene');
      assert.equal(await scene.getAttribute('open'), null);
      const intro = page.locator('.orte-introduction-panel');
      const before = await intro.boundingBox();
      await scene.locator('summary').click();
      assert.notEqual(await scene.getAttribute('open'), null);
      assert.equal((await intro.boundingBox()).height, before.height, 'Opening the scene does not expand the row');
      assert.ok(await scene.locator('.orte-flavor-scene__speaker').count() > 10);
      assert.ok(await scene.locator('.orte-flavor-scene__action').count() > 5);
      await page.locator('[data-orte-content="introduction"]').focus();
      await page.keyboard.press('End');
      await page.waitForFunction(() => {
        const node = document.querySelector('[data-orte-content="introduction"]');
        return node.scrollTop >= node.scrollHeight - node.clientHeight - 2;
      });
      if (output) await page.screenshot({ path: path.join(output, 'llysfaen-flavor.png') });
      await scene.locator('summary').click();
      await page.locator('[data-orte-content="introduction"]').evaluate(node => { node.scrollTop = 0; });
      const colors = await page.locator('.orte-personality-start .portrait-cell').evaluateAll(cells => cells.slice(0, 3).map(cell => getComputedStyle(cell).backgroundColor));
      assert.equal(new Set(colors).size, 3, 'Three distinct character backgrounds');
      assert.equal(await page.locator('[data-orte-personalities] .sub-header th').first().evaluate(node => getComputedStyle(node).fontSize), '21px');
      if (output) {
        for (const [name, selector] of [['einleitung', '.orte-introduction-panel'], ['hintergrund', '.orte-balanced-text-panel--background'], ['haendler', '[data-orte-merchants]'], ['personen', '[data-orte-personalities]']]) {
          await page.locator(selector).evaluate(node => node.scrollIntoView({ block: 'start' }));
          await page.evaluate(() => window.scrollBy(0, -90));
          await page.screenshot({ path: path.join(output, `llysfaen-${name}.png`) });
        }
      }
    }
    console.log(`OK ${id}: prose, chapters, panels and ratings at 1920/1440/1024/801/800/768/390`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
