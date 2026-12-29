import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { buildGwynthorArena, ARENA_SECTION } from '../modules/gwynthor-arena/arena-module.mjs';
import { TEAM_NAME } from '../modules/gwynthor-arena/guild-identity.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const entry = buildGwynthorArena();
const formerGuildId = 'gwynthor-kaempfergilde';
const moduleTitle = 'Kampfarena und Kämpfergilde von Gwynthor';
const mapImage = './assets/kampfkarte/gwynthor-arena-v2.webp';
const threadKeys = ['gwynthor-arena-einordnung', 'gwynthor-arena-kampfflaeche', 'gwynthor-arena-tribuenen',
  'gwynthor-arena-kaempferraeume'];
const guildIndex = threadKeys.length;
const pageCount = guildIndex + 9;

function checkPageOrder(pages) {
  assert.equal(pages.length, pageCount);
  const arenaPages = pages.slice(0, guildIndex);
  assert.deepEqual(arenaPages.map(page => page.commentThreadKey), threadKeys);
  assert.equal(arenaPages.filter(page => page.sessionPage).length, 3);
  assert.ok(arenaPages.every(page => !page.mapTemplatePage));
  assert.equal(pages[guildIndex].pageTitle, TEAM_NAME);
  return arenaPages;
}

assert.equal(entry.id, 'gwynthor-kampfarena');
assert.equal(entry.title, moduleTitle);
checkPageOrder(entry.pages);

// Loading a bundled module twice must not create two archive cards, even when
// the section already exists. A saved entry with this identity takes priority.
const bundled = await readFile(new URL('../modules/gwynthor-arena/arena-data.js', import.meta.url), 'utf8');
for (const initial of [[], [{ ...ARENA_SECTION, entries: [] }], [{ ...ARENA_SECTION, entries: [{ id: entry.id, title: 'Existing saved entry' }] }]]) {
  const context = vm.createContext({ SECTIONS: initial });
  vm.runInContext(bundled, context);
  vm.runInContext(bundled, context);
  const entries = context.SECTIONS.flatMap(s => s.entries);
  assert.equal(entries.filter(e => e.id === entry.id).length, 1);
  assert.ok(!entries.some(e => e.id === formerGuildId));
  if (initial[0]?.entries[0]?.title === 'Existing saved entry') assert.equal(context.SECTIONS[0].entries[0].title, 'Existing saved entry');
}
const manifest = JSON.parse(await readFile(new URL('../assets/gwynthor-arena/image-prompts.json', import.meta.url), 'utf8'));
const results = JSON.parse(await readFile(new URL('../assets/gwynthor-arena/image-results.json', import.meta.url), 'utf8'));
for (const job of manifest.entries) {
  const bytes = await readFile(resolve(root, job.destination));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), results.images.find(r => r.id === job.id)?.sha256);
  assert.equal(bytes.readUInt32BE(16) * 3, bytes.readUInt32BE(20) * 2);
}

const preview = await openVenueBrowserPreview('gwynthor-arena', { entryId: entry.id, localOnly: true });
const { page, output, errors } = preview;
const overlay = page.locator('#modal-overlay');
const viewports = { desktop: { width: 1440, height: 1000 }, mobile: { width: 430, height: 900 } };

const viewField = overlay.locator('[data-combat-encounter-action="view-field"]');

async function checkEmptyScene(threadId) {
  const scene = await page.evaluate(async id => ({
    current: getCurrentCommentThreadId(),
    cached: getCachedCommentsForThread(id).length,
    saved: (await window._fb.loadComments(id)).length,
    writes: window._fb.arenaWriteAttempts
  }), threadId);
  assert.deepEqual(scene, { current: threadId, cached: 0, saved: 0, writes: [] });
}

async function checkArenaField(layout) {
  const dialog = page.locator('.bf-dialog');
  await dialog.waitFor({ state: 'visible' });
  assert.ok(await dialog.evaluate(el => el.open));
  assert.equal(await dialog.locator('#bf-title').innerText(), 'Kampfarena von Gwynthor');
  assert.equal(await dialog.locator('.bf-custom-map').getAttribute('src'), mapImage);
  await preview.decodeImages('.bf-dialog .bf-custom-map');
  const viewport = dialog.locator('.bf-viewport');
  const fits = () => viewport.evaluate(el =>
    el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2);
  assert.ok(await fits(), layout + ' should show both gates at first');
  return { dialog, fits };
}

async function checkArenaPreview(layout, threadId) {
  await checkEmptyScene(threadId);
  await viewField.waitFor({ state: 'visible' });
  assert.equal(await viewField.textContent(), 'Kampfkarte ansehen');
  assert.equal(await viewField.getAttribute('data-thread-id'), threadId);
  assert.equal(await overlay.locator('[data-distribute-loot]').count(), 0);
  await preview.capture(layout + '-vorschau-einstieg');
  assert.ok(await viewField.evaluate(button =>
    button.scrollWidth <= button.clientWidth + 1 && button.scrollHeight <= button.clientHeight + 1),
  layout + ': the complete preview label must fit inside the button');
  await viewField.click();
  const { dialog } = await checkArenaField(layout);
  assert.equal(await dialog.locator('[data-bf-action="apply"], [data-bf-layout], [data-distribute-loot], .bf-badge').count(), 0);
  await preview.capture(layout + '-kampfkarte-vorschau');
  await dialog.locator('header [data-bf-action="close"]').click();
  await dialog.waitFor({ state: 'detached' });
  await checkEmptyScene(threadId);
  assert.equal(await viewField.textContent(), 'Kampfkarte ansehen');
}

// Use only the combat announcement's local draft, with the same participants
// a GM would select. Closing the dialog must not create a scene event.
async function checkArenaDraft(layout, threadId) {
  await page.evaluate(async threadId => {
    const { setupField } = await import('./modules/battlefield/field-encounter.js');
    const auth = window._fbAuth;
    try {
      window._fbAuth = { getAccess: () => ({ canModerate: true }) };
      const roster = ['Heim', 'Gast'].map(name => ({ name, partyId: name, actorId: name }));
      setupField(document, { operation: 'start', threadId }, () => roster, false, () => {});
    } finally {
      window._fbAuth = auth;
    }
  }, threadId);
  const { dialog, fits } = await checkArenaField(layout);
  assert.equal(await dialog.locator('.bf-entry[data-side]').count(), 2);
  const fighters = await dialog.locator('.bf-badge .bf-label').evaluateAll(labels =>
    labels.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
      .map(label => label.textContent));
  assert.deepEqual(fighters, ['Gast', 'Heim'], layout + ': both fighters should start at their own gates');
  await preview.capture(layout + '-kampfkarte');
  await dialog.locator('[data-bf-action="zoom-in"]').click();
  assert.equal(await fits(), false);
  await dialog.locator('[data-bf-action="zoom-out"]').click();
  assert.ok(await fits());
  await dialog.getByRole('button', { name: 'Abbrechen' }).click();
  await dialog.waitFor({ state: 'detached' });
  await checkEmptyScene(threadId);
}

async function checkScene(model, layout, index) {
  const expected = `${entry.id}::session:${model.commentThreadKey}`;
  const comments = overlay.locator('.comments-scroll');
  const intro = overlay.locator('.session-stage-copy');
  const toggle = overlay.locator('.session-intro-toggle');
  const focus = overlay.locator('.session-focus-toggle');
  const stage = overlay.locator('[aria-controls="session-stage"]');
  await comments.getByText(model.sessionEmptyTitle, { exact: true }).waitFor();
  if (await stage.isVisible() && !await toggle.isVisible()) await stage.click();
  assert.equal(await overlay.locator('.session-stage-title').textContent(), model.pageTitle);
  const thread = await page.evaluate(() => getCurrentCommentThreadId());
  assert.equal(thread, expected);
  const location = await page.evaluate(value => parseCommentThreadLocation(value), thread);
  assert.equal(location.kind, 'session');
  assert.equal(location.baseEntryId, entry.id);
  assert.equal(location.pageKey, model.commentThreadKey);
  const originalComments = await comments.elementHandle();
  const initiallyVisible = await intro.isVisible();
  if (!initiallyVisible) await toggle.click();
  assert.ok(await intro.isVisible());
  assert.equal(await toggle.innerText(), 'Einleitung einklappen');
  const expandedHeight = await comments.evaluate(el => el.clientHeight);
  if (layout === 'mobile') {
    await intro.evaluate(el => { el.scrollTop = el.scrollHeight; });
    assert.ok(await intro.evaluate(el => el.scrollTop + el.clientHeight >= el.scrollHeight - 2));
  }
  await toggle.click();
  assert.equal(await intro.isVisible(), false);
  assert.equal(await toggle.innerText(), 'Einleitung anzeigen');
  await preview.capture(`${layout}-seite-${index + 1}-eingeklappt`);
  const collapsedHeight = await comments.evaluate(el => el.clientHeight);
  assert.ok(collapsedHeight > 60 && collapsedHeight > expandedHeight + 25,
    `${layout}: comment viewport ${expandedHeight} -> ${collapsedHeight}`);
  assert.ok(await originalComments.evaluate(el => el.isConnected && el === document.querySelector('#modal-overlay .comments-scroll')));
  assert.ok(await overlay.locator('.session-stage-title').isVisible());
  assert.ok(await overlay.locator('.session-stage-actions').isVisible());
  await toggle.press('Enter');
  assert.ok(await intro.isVisible());
  assert.equal(await toggle.innerText(), 'Einleitung einklappen');
  await focus.click();
  assert.equal(await toggle.isVisible(), false);
  await focus.click();
  assert.ok(await toggle.isVisible());
  assert.ok(await intro.isVisible());
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), thread);
  if (!initiallyVisible) await toggle.click();
  if (model.commentThreadKey === 'gwynthor-arena-kampfflaeche') {
    await checkArenaPreview(layout, thread);
    await checkArenaDraft(layout, thread);
  } else assert.equal(await viewField.count(), 0);
}

try {
  const current = await page.evaluate(({ id, formerGuildId }) => {
    const backend = getLocalCommentBackend();
    backend.arenaWriteAttempts = [];
    for (const method of ['addComment', 'addCombatComment', 'addCombatEncounter', 'sceneElements']) {
      backend[method] = async () => {
        backend.arenaWriteAttempts.push(method);
        throw new Error('Unexpected arena write: ' + method);
      };
    }
    window._fb = backend;
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    const matches = getValidSections().flatMap(section => section.entries.filter(item => item.id === id || item.id === formerGuildId));
    return { ids: matches.map(item => item.id), title: matches[0].title,
      pages: getPages(matches[0]), source: resolveModuleRecord(id).sourceKind };
  }, { id: entry.id, formerGuildId });
  assert.deepEqual(current.ids, [entry.id]);
  assert.equal(current.title, moduleTitle);
  assert.equal(current.source, 'builtin');
  const arenaPages = checkPageOrder(current.pages);
  assert.equal(current.pages.filter(p => p._commentsPage).length, 0);
  const tabs = overlay.locator('.modal-page-tab');
  await overlay.waitFor({ state: 'visible' });
  assert.equal(await tabs.count(), pageCount);
  assert.deepEqual((await tabs.allTextContents()).slice(0, guildIndex + 1),
    entry.pages.slice(0, guildIndex + 1).map(p => p.pageTitle));

  for (const [layout, viewport] of Object.entries(viewports)) {
    await page.setViewportSize(viewport);
    for (const [index, model] of arenaPages.entries()) {
      await tabs.nth(index).click();
      await overlay.locator(`.modal-page-tab.active[data-page-index="${index}"]`).waitFor();
      const art = '#modal-overlay img[src*="/gwynthor-arena/scenes/"]';
      await page.locator(art).first().waitFor({ state: 'attached' });
      await preview.decodeImages(art);
      if (model.sessionPage) await checkScene(model, layout, index);
      await preview.capture(`${layout}-seite-${index + 1}`);
      if (!index) {
        const team = overlay.locator('.modal-story-description').filter({ hasText: TEAM_NAME });
        await team.scrollIntoViewIfNeeded();
        assert.ok(await team.isVisible());
        assert.equal(await overlay.locator(`a[href*="${formerGuildId}"]`).count(), 0);
        assert.equal(await overlay.locator('a[href*="gwynthor-arena-erdgeschoss"]').count(), 0);
        await preview.capture(layout + '-stadtverein');
      }
    }
    await tabs.nth(guildIndex).click();
    const guildTab = overlay.locator(`.modal-page-tab.active[data-page-index="${guildIndex}"]`);
    await guildTab.waitFor({ state: 'visible' });
    assert.equal(await guildTab.textContent(), TEAM_NAME);
  }
  await page.goto(`${preview.origin}/Orte/grossstadt.html?id=gwynthor`);
  await page.waitForFunction(() => document.body.textContent.includes('Kampfarena'));
  assert.deepEqual(errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, source: current.source, contentPages: current.pages.length,
    interactiveScenes: 3, commentPage: false, threadKeys, registrationIdempotent: true, images: manifest.entries.length,
    viewports, mapImage, moduleTitle, arenaPagesChecked: arenaPages.length, guildTab: TEAM_NAME, guildIndex,
    previewBeforeDraft: true, previewLabelFits: true, draftZoomAndCancel: true,
    gateOrder: ['Gast', 'Heim'], sceneRemainsEmpty: true, sceneWrites: 0,
    collapsibleIntroductions: true, largerCommentViewport: true,
    commentsRemainMounted: true, keyboardAndFocusMode: true, network: 'local GET only', comments: 'local fixture' }, null, 2));
  console.log(`PASS: ${output}`);
} finally {
  await preview.close();
}
