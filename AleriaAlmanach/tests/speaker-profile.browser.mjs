import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ARENA_ID, arenaSandThread } from '../modules/gwynthor-arena/arena-map.js';
import { getSceneRecoveryDayKey } from '../modules/scene-time/scene-recovery-day.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const actor = {
  id: 'preview-guard', name: 'Edric Brynfael', title: 'Leutnant der Cochllamwyr',
  portrait: './assets/gwynthor-stadtwache/portraits/edric-brynfael.png',
  inventory: { moneyState: { totalCopper: 347 }, items: [
    { id: 'watch-book', name: 'Wachbuch', category: 'equipment', quantity: 1,
      image: './public/assets/inventory-ui/icons/notizbuch-v1.webp', description: 'Schichtplan der Stadtwache.' },
    { id: 'restorative', name: 'Heiltrank', category: 'consumable', quantity: 2,
      image: './public/assets/inventory-ui/icons/alchemie-v1.webp', description: 'Für den Einsatz am Stadttor.' }
  ] },
  combatProfile: {
    resources: [{ id: 'mana-focus', name: 'Mana', current: 9, maximum: 14, recovery: 'day',
      recoveryDayKey: getSceneRecoveryDayKey(arenaSandThread) }],
    abilities: [{ id: 'guard-rally', name: 'Wachruf', active: true, combatUsable: true, activationType: 'action',
      effects: [{ type: 'temporary-hit-points', amount: 2, target: 'self', on: 'always' }] }],
    magic: { enabled: true, spells: [{ id: 'guard-spark', name: 'Klingenfunke', prepared: true, level: 0,
      resolutionType: 'automatic', effects: [{ type: 'damage', amount: 2, target: 'target', on: 'always' }] }] }
  }
};
const preview = await openVenueBrowserPreview('szenen-charakterbogen', { entryId: ARENA_ID, localOnly: true });
const { page, output } = preview;
const scene = page.locator('#modal-overlay.active .session-page');
const comment = scene.locator('.comment-entry[data-comment-id="guard-speech"]');
const name = comment.locator('button.comment-char-name');
const portrait = comment.locator('img.comment-portrait');
const sheetSelector = 'dialog.speaker-profile-sheet[open]';
const sheet = page.locator(sheetSelector);
const tab = id => sheet.locator(`button[role="tab"][data-speaker-page="${id}"]`);
const panel = sheet.locator('[role="tabpanel"]');
const search = panel.locator('input[type="search"][data-speaker-search]');
const full = page.locator('#char-profile-overlay.active');
const report = [];
page.setDefaultTimeout(12000);
console.log(output);

async function openArena() {
  // Use the real scene, thread cache, comment renderer and profile controllers.
  // Only actor records and the read-only conversation come from this fixture.
  await page.evaluate(({ actor, thread }) => {
    const speech = { id: 'guard-speech', entryId: thread, orderKey: 1, characterId: actor.id,
      charName: actor.name, charTitle: actor.title, portrait: actor.portrait, commentKind: 'speech',
      text: 'Der Zugang zur Arena ist frei.' };
    _characters = [actor];
    Object.assign(window, {
      _fb: { ...getLocalCommentBackend(), _localFallback: false, loadComments: async id => id === thread ? [speech] : [] },
      _fbAuth: { getAccess: () => ({ authenticated: true, uid: 'preview', role: 'user', canModerate: false }) },
      getAvailableCommentCharacters: () => [actor],
      getAvailableCommentCharacterById: id => id === actor.id ? actor : null,
      loadSceneActorData: async () => {}
    });
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
  }, { actor, thread: arenaSandThread });
  await page.locator('#modal-overlay .modal-page-tab').nth(1).click();
  await name.waitFor();
  assert.equal(await name.textContent(), actor.name);
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), arenaSandThread);
}

async function checkGeometry(width) {
  const { fits, resources } = await sheet.evaluate(dialog => {
    const box = dialog.getBoundingClientRect();
    const panel = dialog.querySelector('.comment-combat-profile-panel');
    const rect = selector => dialog.querySelector(selector).getBoundingClientRect();
    const portrait = rect('.comment-combat-card-avatar');
    const link = rect('[data-action="open-speaker-character"]');
    const life = rect('meter[aria-label="Lebenspunkte"]');
    const mana = rect('meter[aria-label="Mana"]');
    const fits = box.left >= -1 && box.top >= -1 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1
      && panel.scrollWidth <= panel.clientWidth + 1 && portrait.bottom < link.top && Math.abs(portrait.width - link.width) <= 1
      && link.bottom <= rect('[role="tablist"]').top && mana.top > life.bottom && mana.height < life.height
      && Math.abs(life.left - mana.left) < 1 && Math.abs(life.right - mana.right) < 1;
    const resources = [...dialog.querySelectorAll('.comment-combat-card-actions li')].map(item => {
      const cell = item.getBoundingClientRect();
      const icon = item.firstElementChild.getBoundingClientRect();
      const counter = item.querySelector('b').getBoundingClientRect();
      return { label: item.title, top: cell.top, bottom: counter.bottom, size: [icon.width, icon.height],
        inside: icon.width > 0 && icon.height > 0 && icon.left >= cell.left - 1 && icon.right <= cell.right + 1
          && icon.top >= cell.top - 1 && icon.bottom <= cell.bottom + 1 && counter.height > 0 };
    });
    return { fits, resources };
  });
  assert.ok(fits, 'Charakterbogen bei ' + width);
  assert.ok(resources.length >= 3, 'Aktionsressourcen fehlen');
  for (const resource of resources) {
    assert.ok(resource.inside, resource.label + ' bei ' + width);
    const row = resources.filter(other => Math.abs(other.top - resource.top) <= 1);
    assert.ok(row.every(other => Math.abs(other.bottom - resource.bottom) <= 1), 'Zähler versetzt bei ' + width);
  }
  return resources;
}

async function inspectSheet(width) {
  await name.press('Enter');
  await sheet.locator('.comment-combat-card').waitFor();
  await checkPage('overview');
  assert.equal(await sheet.locator('.comment-combat-card-name h3').textContent(), actor.name);
  assert.ok((await sheet.innerText()).includes(actor.title));
  assert.equal(await sheet.locator('.speaker-profile-attributes [data-attribute-icon]').count(), 6);
  assert.ok((await sheet.locator('[data-combat-avatar]').getAttribute('src')).endsWith('edric-brynfael.png'));
  await preview.decodeImages(sheetSelector + ' img');
  await page.evaluate(() => document.fonts.ready);
  const resources = await checkGeometry(width);
  await preview.capture('bogen-' + width);

  const details = sheet.locator('details[data-profile-details-key="attributes"]');
  await details.locator('summary').click();
  await details.locator('li').first().waitFor();
  const refreshed = await sheet.evaluate(async dialog => {
    const body = dialog.querySelector('.comment-combat-card');
    const panel = dialog.querySelector('.comment-combat-profile-panel');
    const scroll = panel.scrollTop;
    document.dispatchEvent(new CustomEvent('aleria:comments-updated', { detail: { threadId: getCurrentCommentThreadId() } }));
    await new Promise(resolve => requestAnimationFrame(resolve));
    return !body.isConnected && Math.abs(scroll - panel.scrollTop) <= 1;
  });
  assert.ok(refreshed, 'Szenenänderung aktualisiert den Bogen an der Leseposition');
  assert.ok(await details.evaluate(node => node.open));
  await preview.capture('attribute-' + width);
  await sheet.locator('[data-action="add-comment-combat-condition"]').click();
  const status = page.locator('dialog.combat-status-dialog[open]');
  await status.locator('footer [data-status-close]').click();
  await status.waitFor({ state: 'hidden' });
  assert.ok(await details.evaluate(node => node.open));
  await page.keyboard.press('Escape');
  await sheet.waitFor({ state: 'detached' });
  assert.ok(await name.evaluate(button => button === document.activeElement), 'Fokus zurück auf den Figurennamen');
  return resources;
}

async function checkPage(id) {
  await tab(id).waitFor();
  assert.equal(await sheet.locator('button[role="tab"][data-speaker-page]').count(), 3);
  assert.equal(await sheet.locator('[role="tab"][aria-selected="true"]').getAttribute('data-speaker-page'), id);
  assert.equal(await panel.count(), 1);
  assert.equal(await sheet.locator('meter[aria-label="Mana"]').count(), 1);
  assert.equal(await sheet.locator('meter[aria-label="Mana"]').getAttribute('value'), '9');
  assert.equal(await sheet.locator('meter[aria-label="Mana"]').getAttribute('max'), '14');
  assert.equal(await panel.locator('li[title="Mana"]').count(), 0);
  assert.ok(await panel.isVisible());
  if (id === 'overview') {
    assert.equal(await sheet.locator('[data-speaker-search]').count(), 0);
    assert.equal(await sheet.locator('[data-profile-details-key="arsenal"]').count(), 0);
  }
}

async function switchByKey(from, key, to) {
  await tab(from).press(key);
  await checkPage(to);
  assert.ok(await tab(to).evaluate(button => document.activeElement === button), key);
}

async function checkSearch(width, screenshot, query, result, excluded) {
  assert.equal(await search.inputValue(), '');
  await preview.decodeImages(sheetSelector + ' img');
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await panel.evaluate(node => node.scrollWidth <= node.clientWidth + 1), screenshot + ' bei ' + width);
  const before = await panel.innerText();
  assert.ok(before.includes(result) && before.includes(excluded), before);
  if (screenshot === 'inventar') {
    assert.deepEqual(await panel.locator('.speaker-wallet dd').allTextContents(), ['0', '3', '47', '0']);
    assert.ok(before.includes('× 2'));
  }
  await preview.capture(screenshot + '-' + width);
  if (screenshot === 'arsenal') {
    const pinned = await sheet.evaluate(async dialog => {
      const scroller = dialog.querySelector('.comment-combat-profile-panel');
      scroller.scrollTop = scroller.scrollHeight;
      await new Promise(resolve => requestAnimationFrame(resolve));
      const rect = dialog.querySelector('[role="tablist"]').getBoundingClientRect();
      const visible = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.closest('[role="tab"]');
      scroller.scrollTop = 0;
      return !!visible;
    });
    assert.ok(pinned, 'Reiter bleiben beim Scrollen erreichbar');
    const filter = panel.locator('[data-speaker-filter]');
    await filter.selectOption('Fähigkeiten');
    assert.ok((await panel.innerText()).includes('Wachruf'));
    assert.ok(!(await panel.innerText()).includes('Klingenfunke'));
    await filter.selectOption('Zauber');
  }
  await search.fill('keinerlei-treffer');
  assert.equal(await panel.locator('.speaker-group:visible').count(), 0);
  assert.ok(await panel.locator('.speaker-empty').isVisible());
  await search.fill(query);
  await panel.getByText(excluded).first().waitFor({ state: 'hidden' });
  const filtered = await panel.innerText();
  assert.ok(filtered.includes(result) && !filtered.includes(excluded), filtered);
  const entry = panel.locator('.speaker-entry:visible');
  await entry.locator('summary').click();
  assert.ok(await entry.locator('.speaker-entry-body').isVisible());
  await preview.capture(screenshot + '-details-' + width);
  await search.focus();
  await search.evaluate(async field => {
    field.setSelectionRange(1, 3);
    document.dispatchEvent(new CustomEvent('aleria:comments-updated', { detail: { threadId: getCurrentCommentThreadId() } }));
    await new Promise(resolve => requestAnimationFrame(resolve));
  });
  assert.deepEqual(await search.evaluate(field => [
    field.value, field === document.activeElement, field.selectionStart, field.selectionEnd
  ]), [query, true, 1, 3]);
  assert.ok(await entry.locator('.speaker-entry-body').isVisible());
}

async function checkProfileSwitch(width) {
  await portrait.click();
  await checkPage('overview');
  await switchByKey('overview', 'ArrowRight', 'inventory');
  await checkSearch(width, 'inventar', 'wachb', 'Wachbuch', 'Heiltrank');
  await switchByKey('inventory', 'End', 'arsenal');
  await checkSearch(width, 'arsenal', 'klingenf', 'Klingenfunke', 'Wachruf');
  await switchByKey('arsenal', 'ArrowLeft', 'inventory');
  assert.equal(await search.inputValue(), 'wachb');
  assert.ok((await panel.innerText()).includes('Schichtplan der Stadtwache.'));
  assert.ok(!(await panel.innerText()).includes('Heiltrank'));
  await switchByKey('inventory', 'Home', 'overview');
  await tab('arsenal').click();
  await checkPage('arsenal');
  assert.equal(await search.inputValue(), 'klingenf');
  assert.equal(await panel.locator('[data-speaker-filter]').inputValue(), 'Zauber');
  assert.ok((await panel.innerText()).includes('Kosten'));
  assert.ok(!(await panel.innerText()).includes('Wachruf'));
  await sheet.locator('button[data-action="open-speaker-character"]').click();
  await sheet.waitFor({ state: 'detached' });
  assert.equal(await full.locator('#cp-name').inputValue(), actor.name);
  await full.locator('[data-char-profile-tab="inventory"]').click();
  await full.locator('#cp-tab-inventory.active').waitFor();
  await full.locator('.char-profile-close').click();
  await full.waitFor({ state: 'hidden' });
  await comment.waitFor();
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), arenaSandThread);
  await portrait.click();
  await checkPage('overview');
  await sheet.locator('[data-action="close-speaker-sheet"]').click();
  await sheet.waitFor({ state: 'detached' });
}

try {
  await openArena();
  for (const [width, height] of [[1440, 1000], [768, 900], [390, 844], [320, 720]]) {
    await page.setViewportSize({ width, height });
    const resources = await inspectSheet(width);
    await checkProfileSwitch(width);
    report.push({ width, height, resources });
  }
  assert.deepEqual(preview.errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, report }, null, 2));
  console.log('Szenenprofil, Inventar, Arsenal und Tastaturbedienung in vier Ansichten geprüft.');
} catch (error) {
  await preview.capture('failure').catch(() => {});
  throw error;
} finally {
  await preview.close();
}
