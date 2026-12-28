import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { buildGwynthorArena } from '../modules/gwynthor-arena/arena-module.mjs';
import { GUILD_RANKS } from '../modules/gwynthor-arena/guild-roster.mjs';
import { TEAM_NAME } from '../modules/gwynthor-arena/guild-identity.js';

const entry = buildGwynthorArena();
const preview = await openVenueBrowserPreview('gwynthor-guild', { entryId: entry.id, localOnly: true });
const { page, output, errors } = preview;
const overlay = page.locator('#modal-overlay');
const tabs = overlay.locator('.modal-page-tab');
const viewports = { desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } };
page.setDefaultTimeout(7500);

async function checkHierarchy(layout, model) {
  const switches = overlay.locator('[data-hierarchy-tree-tab]');
  assert.equal(await switches.count(), model.hierarchy.trees.length);
  for (const [index, tree] of model.hierarchy.trees.entries()) {
    await switches.nth(index).click();
    const panel = overlay.locator(`.active[data-hierarchy-tree-id="${tree.id}"]`);
    assert.ok(await panel.isVisible(), tree.label);
    const cards = panel.locator('.hierarchy-node-card');
    const cardCount = await cards.count();
    assert.ok(cardCount > 0);
    await cards.first().scrollIntoViewIfNeeded();
    await preview.capture(`${layout}-${tree.id}`);
    if (model.pageTitle === 'Ligakader') {
      assert.equal(cardCount, tree.levels.flatMap(level => level.nodes).length);
      const members = tree.levels.flatMap(level => level.nodes);
      const portraits = members.map((member, index) => ({ member, index }))
        .filter(({ member }) => member.portrait.includes('/portraits/'));
      assert.equal(portraits.length, tree.id === 'kader-gwynthor' ? 1 : 0);
      for (const { member, index } of portraits.length ? portraits : [{ member: members[0], index: 0 }]) {
        await cards.nth(index).locator('[data-hierarchy-node-open]').click();
        const dialog = overlay.locator('.hierarchy-node-dialog');
        await dialog.waitFor({ state: 'visible' });
        await preview.decodeImages('#modal-overlay .hierarchy-node-dialog img');
        assert.ok((await dialog.innerText()).includes(member.title));
        const description = dialog.locator('.hierarchy-node-dialog-copy');
        assert.ok(await description.isVisible());
        assert.ok(await description.evaluate(el => el.clientHeight >= el.scrollHeight - 1));
        await preview.capture(layout + '-' + tree.id + '-' + member.title);
        await dialog.locator('[data-hierarchy-node-close]').click();
      }
    }
    if (tree.id === 'stadtraenge') {
      assert.equal(cardCount, GUILD_RANKS.length);
      for (const [rankIndex, rank] of GUILD_RANKS.entries()) {
        await cards.nth(rankIndex).locator('[data-hierarchy-node-open]').first().click();
        const dialog = overlay.locator('.hierarchy-node-dialog');
        await dialog.waitFor({ state: 'visible' });
        const text = await dialog.innerText();
        for (const { name } of rank.members) assert.ok(text.includes(name), name);
        await preview.capture(`${layout}-${rank.id}`);
        await dialog.locator('[data-hierarchy-node-close]').click();
      }
    }
  }
}

async function checkProfiles(layout, model) {
  const cards = overlay.locator('.profile-card');
  assert.equal(await cards.count(), model.profiles.length);
  const pictures = cards.locator('img');
  assert.deepEqual(await pictures.evaluateAll(images => images.map(i => i.getAttribute('src'))), model.profiles.map(p => p.img));
  assert.ok(await pictures.evaluateAll(images => images.every(i => getComputedStyle(i).objectFit === 'contain')));
  const targets = model.profiles.length === 3 ? [1, 2] : [3, 6, 15, 18, 29];
  for (const index of targets) {
    await cards.nth(index).scrollIntoViewIfNeeded();
    await preview.capture(`${layout}-${model.commentThreadKey}-${index}`);
  }
}

async function checkLeague(layout) {
  const table = overlay.locator('.tleague-table-wrap');
  const matches = overlay.locator('.tleague-matchup');
  assert.equal(await table.getByText(TEAM_NAME).count(), 1);
  assert.equal(await matches.count(), 12);
  assert.equal(await matches.getByText(TEAM_NAME).count(), 6);
  assert.ok(await table.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert.ok(await table.getByText('10', { exact: true }).isVisible());
  if (layout === 'desktop') {
    assert.equal(await table.locator('.tleague-status').first().innerText(), '+5');
    assert.ok(await table.locator('.tleague-status').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize) > 0));
  }
  const summary = overlay.locator('.tleague-rules summary');
  await summary.click();
  assert.ok(await overlay.locator('.tleague-rules[open]').isVisible());
  await preview.capture(`${layout}-regeln`);
  await summary.click();
  await matches.nth(1).scrollIntoViewIfNeeded();
  await preview.capture(`${layout}-paarung`);
  const lineups = matches.locator('.tleague-lineup');
  assert.equal(await lineups.count(), 12);
  for (const index of [0, 8]) {
    const lineup = lineups.nth(index);
    await lineup.locator('summary').click();
    assert.ok(await lineup.locator('div').isVisible());
    assert.match(await lineup.innerText(), /Ersatz in Rangfolge/);
    await lineup.scrollIntoViewIfNeeded();
    await preview.capture(layout + '-aufstellung-' + index);
    await lineup.locator('summary').click();
  }
  await matches.last().scrollIntoViewIfNeeded();
  await preview.capture(`${layout}-rueckrunde`);
}

async function checkPage(layout, model, index) {
  await tabs.nth(index).click();
  await overlay.locator(`.modal-page-tab.active[data-page-index="${index}"]`).waitFor();
  await preview.decodeImages('#modal-overlay img');
  assert.ok(await overlay.evaluate(el => el.scrollWidth <= el.clientWidth + 2));
  await preview.capture(`${layout}-${index}`);
  if (model.hierarchyPage) return checkHierarchy(layout, model);
  if (model.profilePage) return checkProfiles(layout, model);
  if (model.tournamentLeaguePage) return checkLeague(layout);
  if (model.tournamentPage) {
    assert.equal(await overlay.locator('.tournament-fighter').getByText(TEAM_NAME).count(), 2);
    assert.equal(await overlay.locator('.tournament-fighter').getByText('Noch offen').count(), 2);
    assert.equal(await overlay.locator('img[src*="/gilde/cenyr/"]').count(), 12);
    await overlay.locator('.tournament-herald').scrollIntoViewIfNeeded();
    await preview.capture(layout + '-qualifikation');
    assert.ok(await overlay.locator('.tournament-main').evaluate(el => el.scrollWidth <= el.clientWidth + 2));
    return;
  }
  assert.ok((await overlay.innerText()).includes('Celtigern als ihren Gründervater'));
  assert.ok(await overlay.locator('img[src$="/gilde/gildenwappen.webp"]').first().isVisible());
}

try {
  console.log(output);
  const source = await page.evaluate(id => {
    window._fb = getLocalCommentBackend();
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    return resolveModuleRecord(id).sourceKind;
  }, entry.id);
  assert.equal(source, 'builtin');
  assert.deepEqual(await tabs.allTextContents(), entry.pages.map(p => p.pageTitle));
  for (const [layout, size] of Object.entries(viewports)) {
    await page.setViewportSize(size);
    for (const [index, model] of entry.pages.entries()) {
      if (model.commentThreadKey.startsWith('gwynthor-gilde-')) await checkPage(layout, model, index);
    }
  }
  assert.deepEqual(errors, []);
  const report = { source, viewports, pages: entry.pages.slice(4).map(p => p.pageTitle), network: 'local GET only' };
  await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log('PASS', report);
} finally {
  await preview.close();
}