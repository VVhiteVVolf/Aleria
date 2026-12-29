import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '../../../Stammbäume/node_modules/playwright-core/index.mjs';
import { startChartQualityServer } from '../../../Stammbäume/tools/chart-quality-server.mjs';
/** A local preview that blocks all external writes and uses no live account. */
export async function openVenueBrowserPreview(name, { entryId, root: checkoutRoot, localOnly = false, useFileUrl = false, showScrollbars = false } = {}) {
  const root = checkoutRoot ? resolve(checkoutRoot) : fileURLToPath(new URL('../../../', import.meta.url));
  const output = resolve(root, `.tmp/${name}/browser-${Date.now()}`);
  await mkdir(output, { recursive: true });
  const server = useFileUrl ? null : await startChartQualityServer(root);
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      ignoreDefaultArgs: showScrollbars ? ['--hide-scrollbars'] : [],
      args: useFileUrl ? ['--allow-file-access-from-files'] : [] });
    const context = await browser.newContext({ reducedMotion: 'reduce' }), cache = new Map();
    await context.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url());
      if (useFileUrl) return url.protocol === 'file:' ? route.continue() : route.abort();
      if (url.origin === server.origin && (!localOnly || request.method() === 'GET')) return route.continue();
      if (localOnly) return route.abort();
      if (request.method() === 'GET' && ((url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) || ['https://i.imgur.com', 'https://64.media.tumblr.com'].includes(url.origin)
        || url.origin === 'https://firebasestorage.googleapis.com' && url.searchParams.get('alt') === 'media')) {
        if (!cache.has(request.url())) cache.set(request.url(), fetch(request.url(), { signal: AbortSignal.timeout(15000) }).then(async r => ({ status: r.status, contentType: r.headers.get('content-type'), headers: { 'access-control-allow-origin': '*' }, body: Buffer.from(await r.arrayBuffer()) })));
        try { return await route.fulfill(await cache.get(request.url())); } catch { return route.abort(); }
      }
      return route.abort();
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const almanach = 'AleriaAlmanach/AleriaAlmanach.html';
    const pageUrl = useFileUrl ? pathToFileURL(resolve(root, almanach)) : new URL(almanach, server.origin);
    if (entryId) pageUrl.searchParams.set('entry', entryId);
    await page.goto(pageUrl.href);
    await page.waitForFunction(() => typeof openModal === 'function' && ['ready', 'slow'].includes(document.querySelector('[data-loading-screen]')?.dataset.state));
    const enter = page.locator('[data-loading-action="enter"]');
    await (await enter.isEnabled() ? enter : page.locator('[data-loading-action="continue"]')).click();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-almanach-loading'));
    return { page, origin: pageUrl.origin, output, errors,
      async openPage(entry, index) {
        // Closing the previous book may queue history.go(). Let the archive
        // finish that navigation before opening the next book.
        if (await page.locator('#modal-overlay.active').count()) {
          await page.evaluate(() => closeModal());
          await page.waitForFunction(() => !history.state?.aleriaArchive?.depth);
        }
        await page.evaluate(({ entry, index }) => openModal(entry, { pageIndex: index }), { entry, index });
        await page.locator('#modal-overlay').waitFor({ state: 'visible' });
      },
      async decodeImages(selector) {
        const broken = await page.locator(selector).evaluateAll(async images => {
          await Promise.all(images.map(i => { i.loading = 'eager'; return new Promise(resolve => {
            const timer = setTimeout(resolve, 15000);
            i.decode().catch(() => {}).finally(() => { clearTimeout(timer); resolve(); });
          }); }));
          return images.filter(i => !i.naturalWidth).map(i => i.src);
        });
        assert.deepEqual(broken, []);
      },
      capture: name => page.screenshot({ path: resolve(output, `${name}.png`) }),
      async close() { await browser.close(); await server?.close(); }
    };
  } catch (error) { await browser?.close(); await server?.close(); throw error; }
}
