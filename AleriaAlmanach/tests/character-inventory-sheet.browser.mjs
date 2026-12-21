import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const source = JSON.parse(await readFile(new URL('../../CharakterDatenbank/generated/characters.snapshot.json', import.meta.url), 'utf8'));
const { id, name, inventory } = source.characters.find(character => character.name === 'Gawain Draig');
const sword = inventory.items.find(item => item.name.startsWith('Drachenzahn'));
const armor = inventory.items.find(item => item.name.startsWith('Silberschuppe'));
const preview = await openVenueBrowserPreview('inventory-sheet', { localOnly: true, showScrollbars: true });
const { page, output } = preview;
const scope = page.locator('#cp-inventory-editor .character-inventory-page');
const dialog = page.locator('dialog[open]:has(.ci-item-sheet)');
const sheet = dialog.locator('.ci-item-sheet');
const values = dialog.getByRole('tab', { name: 'Werte & Wirkung' });
const diagram = dialog.getByRole('tab', { name: 'Eigenschaftsdiagramm' });
const scrollAreas = ['.ci-sheet-lore p', '.ci-sheet-data', '.ci-sheet-effects'];
const views = [], failures = [];
page.setDefaultTimeout(10000);
page.on('response', response => {
  if (response.status() >= 400 && response.url().startsWith(preview.origin)) failures.push(new URL(response.url()).pathname);
});
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('ERR_FAILED')) failures.push(message.text());
});

async function openItem(item) {
  await scope.locator(`.ci-item-card-button[data-ci-item-id="${item.id}"]`).click();
  await dialog.waitFor();
  await preview.decodeImages('dialog[open] .ci-item-sheet img');
  await page.evaluate(() => document.fonts.ready);
}

async function capture(label) {
  const size = page.viewportSize();
  const bounds = await dialog.evaluate(el => {
    const box = selector => {
      const rect = el.querySelector(selector)?.getBoundingClientRect();
      return rect?.height ? [rect.top, rect.bottom] : null;
    };
    const overflow = [el, ...el.querySelectorAll('.ci-item-sheet, .ci-sheet-details, .ci-sheet-data, .ci-sheet-lore p, .ci-sheet-effects, .ci-sheet-diagram, .ci-sheet-tabs')]
      .filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.className);
    return { left: box('.ci-sheet-face'), right: box('.ci-sheet-details'), lore: box('.ci-sheet-lore'), effect: box('.ci-sheet-effects'), overflow };
  });
  assert.deepEqual(bounds.overflow, [], label);
  if (size.width >= 816 && size.height >= 512) {
    assert.ok(bounds.left && bounds.right, label);
    assert.deepEqual(bounds.left, bounds.right, label);
    if (bounds.effect) assert.deepEqual(bounds.lore, bounds.effect, label);
  }
  views.push({ label, ...size, ...bounds });
  await dialog.screenshot({ path: resolve(output, label + '.png') });
}

async function scrollIndependently(selector) {
  const target = sheet.locator(selector);
  // A real content overflow and a visible native thumb, not just a clipping box.
  assert.ok(await target.evaluate(node => node.scrollHeight > node.clientHeight &&
    getComputedStyle(node).overflowY === 'auto' && getComputedStyle(node).scrollbarWidth !== 'none'));
  await target.hover();
  await page.mouse.wheel(0, 420);
  await page.waitForFunction(sel => document.querySelector('dialog[open] ' + sel).scrollTop > 0, selector);
  for (const other of scrollAreas.filter(area => area !== selector)) {
    assert.equal(await sheet.locator(other).evaluate(node => node.scrollTop), 0);
  }
  assert.equal(await sheet.evaluate(node => node.scrollTop), 0);
  await target.evaluate(node => { node.scrollTop = 0; });
}

try {
  await page.setViewportSize({ width: 1536, height: 1024 });
  await page.evaluate(character => {
    openCharProfile(null);
    switchCharTab('inventory');
    initCharacterInventoryProfile(character);
  }, { id, name, inventory: { characterId: id, name, items: [sword, armor] } });
  const baseline = await page.evaluate(() => collectCharacterInventoryProfileData());
  await openItem(sword);
  assert.equal(await dialog.locator('h3').innerText(), 'Drachenzahn');
  assert.equal(await dialog.locator('.ci-card-title p').innerText(), 'Draig-Ritterschwert');
  assert.equal(await dialog.getByText('Qualität', { exact: true }).count(), 1);
  assert.equal(await dialog.locator('[data-ci-action="edit-item"]').count(), 0);
  assert.match(await dialog.innerText(), /1W8\+1 Hieb/);
  assert.match(await dialog.innerText(), /5 GT 5 ST/);
  for (const [width, height] of [[1536, 1024], [1366, 768], [1024, 768], [820, 740], [390, 844], [320, 760]]) {
    await page.setViewportSize({ width, height });
    await capture('sword-' + width);
    if (width >= 1024) {
      for (const area of scrollAreas) {
        assert.ok(await sheet.locator(area).evaluate(node => node.scrollHeight <= node.clientHeight + 1), area);
      }
    }
    if (width <= 390) {
      await sheet.evaluate(node => { node.scrollTop = node.scrollHeight; });
      await capture('values-' + width);
      await diagram.click();
      assert.equal(await sheet.locator('.ci-card-radar svg').isVisible(), true);
      await page.mouse.move(0, 0);
      const activeFace = await diagram.evaluate(button => getComputedStyle(button).backgroundImage);
      await diagram.hover();
      assert.equal(await diagram.evaluate(button => getComputedStyle(button).backgroundImage), activeFace);
      await capture('diagram-' + width);
      await values.click();
      await sheet.evaluate(node => { node.scrollTop = 0; });
    }
  }
  await page.setViewportSize({ width: 1536, height: 1024 });
  await dialog.locator('.ci-sheet-price summary').click();
  assert.match(await dialog.innerText(), /Waffenregister/);
  await capture('price');
  await values.press('ArrowRight');
  assert.equal(await diagram.getAttribute('aria-selected'), 'true');
  assert.ok(await diagram.evaluate(tab => document.activeElement === tab));
  await capture('diagram');
  await diagram.press('Home');
  assert.equal(await values.getAttribute('aria-selected'), 'true');
  assert.equal(await sheet.locator('details[open]').count(), 1);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await openItem(armor);
  assert.match(await dialog.innerText(), /Rüstungswerte/);
  await capture('armor');
  await dialog.locator('[data-ci-action="close-profile"]').click();
  await openItem(sword);
  assert.equal(await sheet.locator('details[open]').count(), 0);
  await dialog.locator('[data-ci-action="close-profile"]').click();
  assert.deepEqual(await page.evaluate(() => collectCharacterInventoryProfileData()), baseline);
  await page.evaluate(() => closeCharProfile({ skipUnsavedCheck: true }));

  // Exercise the real scene event and controller with an isolated, oversized receipt.
  const long = structuredClone(sword);
  const passage = 'Die Beschreibung, die Werte und der Sondereffekt lassen sich unabhängig voneinander lesen. ';
  long.description = passage.repeat(24);
  long.infoRows.push(...Array.from({ length: 16 }, (_, index) => ({ label: 'Eintrag ' + index, value: 'Eine lange Angabe zum Schwert' })));
  long.combatDefinition.triggerRules[0].description = passage.repeat(12);
  await page.evaluate(event => {
    const host = document.createElement('div');
    host.id = 'sheet-scene-fixture';
    host.style.cssText = 'position:fixed;inset:0;z-index:99999';
    host.innerHTML = AleriaSceneItems.renderEvent(event);
    document.body.append(host);
  }, { operation: 'place', item: long, sourceActorId: id, sceneItemId: 'local-sheet-test', text: 'Ein Schwert.' });
  await page.locator('#sheet-scene-fixture [data-scene-item-action="card"]').click();
  await preview.decodeImages('.scene-item-card-dialog img');
  await capture('long');
  for (const area of scrollAreas) await scrollIndependently(area);
  for (const area of scrollAreas) {
    await sheet.locator(area).evaluate(node => { node.scrollTop = node.scrollHeight; });
  }
  await capture('long-after-scroll');
  assert.deepEqual(views.at(-1).effect, views.at(-2).effect);
  await diagram.click();
  assert.equal(await dialog.locator('.ci-sheet-diagram').isVisible(), true);
  await dialog.locator('[data-scene-item-action="close"]').click();

  // An item with no authored attributes should not advertise an empty diagram.
  await page.evaluate(async () => {
    const { createGroupAccountDialog } = await import('./modules/landing/group-account-dialog.js');
    createGroupAccountDialog({ root: document.body }).openCard({
      id: 'local-tool', name: 'Handwerkszeug', category: 'equipment', attributes: [], quantity: 2,
      description: 'Hammer, Zange und ein Stück Seil.'
    });
  });
  await dialog.waitFor();
  assert.equal(await diagram.count(), 0);
  assert.match(await dialog.innerText(), /Im gemeinsamen Vorrat/);
  await capture('group');
  await dialog.locator('[data-account-close]').click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(preview.errors, []);
  assert.deepEqual(failures, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, localOnly: true, scrollAreas, views }, null, 2));
  console.log(`PASS: ${views.length} views, ${output}`);
} catch (error) {
  console.error(output, preview.errors, failures);
  await preview.capture('failure');
  throw error;
} finally {
  await preview.close();
}
