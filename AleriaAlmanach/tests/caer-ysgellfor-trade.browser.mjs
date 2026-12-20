import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const preview = await openVenueBrowserPreview('caer-ysgellfor-trade', { localOnly: true });
const { page } = preview;
const sections = [
  {
    id: 'caer-ysgellfor-herberge', key: 'herberge', count: 15, newImages: 15, serviceCount: 3,
    categories: { speisen: 10, getraenke: 5 }, search: 'Teigtaschen'
  },
  {
    id: 'caer-ysgellfor-schmiede', key: 'schmiede', count: 5, newImages: 0, serviceCount: 3,
    categories: { beschlaege: 3, 'fahrzeug-und-stall': 2 }, search: 'Eisennägel'
  },
  {
    id: 'caer-ysgellfor-kraemerladen', key: 'kraemerladen', count: 24, newImages: 11, serviceCount: 0,
    categories: { reisebedarf: 9, flickzeug: 8, proviant: 7 }, search: 'Getrocknete Erbsen'
  },
  {
    id: 'caer-ysgellfor-baeckerei', key: 'baeckerei', count: 3, newImages: 1, serviceCount: 0,
    categories: { brot: 3 }, search: 'Roggenlaib'
  },
  {
    id: 'caer-ysgellfor-sattlerei', key: 'sattlerei', count: 3, newImages: 0, serviceCount: 2,
    categories: { sattlerei: 3 }, search: 'Sattelgurt'
  }
];
const cases = [];
const missingAssets = [];
const modal = page.locator('#modal-overlay');

page.on('response', response => {
  if (response.status() >= 400 && /\/(?:caer-ysgellfor|pendrwn-general-store)\/(goods|services)\//.test(response.url())) {
    missingAssets.push({ status: response.status(), url: response.url() });
  }
});

async function capture(name) {
  if (!(await page.locator('dialog.trade-item-card[open]').count())) {
    const notices = await page.locator('[data-action="dismiss-app-status"]:visible').all();
    for (const notice of notices.reverse()) await notice.click();
  }
  const path = resolve(preview.output, `${name}.png`);
  await page.screenshot({ path });
  return path;
}

try {
  for (const section of sections) {
    const entry = await page.evaluate(id => getValidSections().flatMap(value => value.entries).find(candidate => candidate.id === id), section.id);
    assert(entry, `Händler fehlt im bestehenden Almanach ${section.id}`);
    const goodsIndex = entry.pages.findIndex(model => model.tradeCatalogPage);
    const servicesIndex = entry.pages.findIndex(model => model.guildServicesPage);
    assert(goodsIndex >= 0);
    assert.equal(servicesIndex >= 0, section.serviceCount > 0);

    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: width > 1000 ? 1000 : 844 });
      await preview.openPage(entry, goodsIndex);
      const items = modal.locator('.trade-catalog-item:visible');
      const [[initialCategory, initialCount]] = Object.entries(section.categories);
      assert.equal(await modal.locator('.trade-catalog-tab.active').getAttribute('data-trade-filter'), initialCategory);
      assert.equal(await items.count(), initialCount);
      await modal.locator('[data-trade-filter="all"]').click();
      assert.equal(await items.count(), section.count);
      assert.equal(await items.locator('.trade-catalog-use-tags').count(), section.count);
      if (section.key === 'kraemerladen') assert.match(await modal.locator('.trade-catalog-note').innerText(), /Anwen/);
      await preview.decodeImages('#modal-overlay .trade-catalog-image img');
      assert.equal(await items.locator('.trade-catalog-image img').count(), section.count);
      assert.equal(await items.locator('.trade-catalog-image img[src*="/caer-ysgellfor/goods/"]:is([src$="-v1.webp"], [src$="-v3.webp"])').count(), section.newImages);
      const catalog = await capture(`${section.key}-sortiment-${width}`);
      for (const [category, count] of Object.entries(section.categories)) {
        await modal.locator(`[data-trade-filter="${category}"]`).click();
        assert.equal(await items.count(), count);
      }
      await modal.locator('[data-trade-filter="all"]').click();
      await modal.locator('[data-trade-search-input]').fill(section.search);
      assert.equal(await items.count(), 1);
      const openItem = items.locator('[data-action="open-trade-item-card"]');
      await openItem.click();
      const dialog = page.locator('dialog.trade-item-card[open]');
      await dialog.waitFor({ state: 'visible' });
      await preview.decodeImages('dialog.trade-item-card[open] img');
      assert.match(await dialog.innerText(), new RegExp(section.search, 'i'));
      if (section.key === 'kraemerladen') assert.match(await dialog.innerText(), /Rhufan/);
      assert(await dialog.evaluate(node => node.getBoundingClientRect().width <= innerWidth + 1));
      const details = await capture(`${section.key}-warenkarte-${width}`);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      assert(await openItem.evaluate(node => node === document.activeElement));

      const record = { id: section.id, width, catalog, details };
      if (servicesIndex >= 0) {
        await preview.openPage(entry, servicesIndex);
        const services = modal.locator('.guild-service-card');
        assert.equal(await services.count(), section.serviceCount);
        assert.equal(await services.locator('.guild-service-heading img[src*="/services/"]').count(), section.serviceCount);
        await preview.decodeImages('#modal-overlay .guild-service-heading img[src*="/services/"]');
        assert.match(await services.first().innerText(), /Umfang.*Vereinbarung/s);
        assert(await services.evaluateAll(cards => cards.every(card => card.scrollWidth <= card.clientWidth + 1)));
        record.serviceList = await capture(`${section.key}-dienste-${width}`);
      }
      cases.push(record);
    }
  }
  assert.deepEqual(missingAssets, []);
  assert.deepEqual(preview.errors, []);
  const report = resolve(preview.output, 'report.json');
  await writeFile(report, JSON.stringify({ passed: true, cases, network: 'Nur lokaler GET-Zugriff ohne Anmeldung' }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, cases: cases.length, report }));
} catch (error) {
  const screenshot = await capture('fehler').catch(() => null);
  await writeFile(resolve(preview.output, 'report.json'), JSON.stringify({
    passed: false, error: error.message, screenshot, cases, missingAssets, pageErrors: preview.errors
  }, null, 2) + '\n');
  throw error;
} finally {
  await preview.close();
}
