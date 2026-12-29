import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { database } from '../../firebase/functions/tests/fixtures/combat-transaction-database.js';
import { commitHerausforderungOperation } from '../../firebase/functions/src/mechanics/commit-herausforderung.js';
import { commitSceneElementOperation } from '../../firebase/functions/src/scene-elements/commit-scene-element.js';
import { ARENA_ID, arenaSandThread as entryId } from '../modules/gwynthor-arena/arena-map.js';
import { createSceneField } from '../modules/battlefield/field-scene-templates.js';
import { imagePosition } from '../modules/battlefield/field-hex.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const auth = { uid: 'leitung', token: { aleriaRole: 'admin' } };
const sizes = { desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } };
const compactSizes = [{ width: 320, height: 640 }, { width: 360, height: 720 }, { width: 720, height: 375 }];
const preview = await openVenueBrowserPreview('kampfkarte-gegenstand', { entryId: ARENA_ID, localOnly: true });
const { page, output } = preview;
console.log(output);
page.setDefaultTimeout(7500);
const scene = page.locator('#modal-overlay .session-content');
const editor = page.locator('#herausforderung-overlay');
const field = key => editor.locator('[data-herausforderung-field="' + key + '"]').first();
const itemRule = editor.locator('[data-se-item-rule]');
const itemCheck = editor.locator('[data-se-field="itemCheck"]');
const checks = editor.locator('[data-se-reactions]');
const skill = editor.locator('[data-herausforderung-field="preferredSkill"][data-skill-id="sleight-of-hand"]');
const fixtures = database({});
const arena = createSceneField(entryId);
const saved = [];

async function bindWorkshop() {
  await page.exposeFunction('authorHistory', id => [...fixtures.data]
    .filter(([key, event]) => key.startsWith('comments/') && event.entryId === id)
    .map(([key, event]) => ({ ...event, id: key.slice(9) })));
  await page.exposeFunction('prepareItem', async data => {
    assert.equal(data.entryId, entryId);
    const result = await commitHerausforderungOperation({ auth, data }, { database: fixtures });
    saved.push(result.sceneElementId);
    return result;
  });
  await page.evaluate(() => {
    window._fb = { ...getLocalCommentBackend(), _localFallback: false,
      loadComments: window.authorHistory,
      addHerausforderung: (entryId, text, code, metadata) => window.prepareItem({ entryId, text, metadata }) };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    window._fbAuth = { getAccess: () => ({ authenticated: true, uid: 'leitung', canModerate: true }) };
    window.getAvailableCommentCharacters = () => [];
  });
  await page.locator('#modal-overlay .modal-page-tab').nth(1).click();
  await page.locator('#modal-overlay .session-page > [data-session-map] button').waitFor();
}

async function startItem() {
  const toolbar = scene.locator('[aria-controls="session-tools"]');
  if (await toolbar.isVisible() && await toolbar.getAttribute('aria-expanded') === 'false') await toolbar.click();
  await scene.locator('[data-herausforderung-action="open"]').click();
  await editor.waitFor();
  assert.ok(await itemRule.isHidden());
  await editor.locator('[data-se-field="elementType"][value="item"] + span').click();
  await itemRule.waitFor();
}

async function checkRule(enabled) {
  assert.equal(await itemCheck.isChecked(), enabled);
  assert.equal(await checks.isVisible(), enabled);
  assert.equal(await editor.locator('[data-herausforderung-target]').isVisible(), enabled);
  assert.equal(await editor.locator('[data-se-completion]').isVisible(), enabled);
  assert.ok(await itemRule.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert.ok(await editor.locator('.herausforderung-card').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
}

async function checkCompactWorkshop() {
  await startItem();
  const approval = editor.locator('[data-director-approval]');
  const submit = editor.locator('[data-herausforderung-action="submit"]');
  for (const size of compactSizes) {
    await page.setViewportSize(size);
    await checkRule(true);
    await itemRule.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await itemCheck.click({ trial: true });
    await preview.capture('regel-' + size.width);
    await field('publicDescription').click();
    assert.ok(await editor.locator('.herausforderung-body').evaluate(el => el.clientHeight > 160));
    await approval.check();
    await approval.uncheck();
    assert.ok(await submit.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
    await submit.click({ trial: true });
    await preview.capture('freigabe-' + size.width);
  }
  await editor.locator('footer [data-herausforderung-action="close"]').click();
}

async function prepare(layout, enabled, u) {
  const name = layout + (enabled ? '-mit-probe' : '-ohne-probe');
  const title = enabled ? 'Verschlossenes Kästchen' : 'Bronzeglocke';
  await startItem();
  await itemCheck.setChecked(enabled);
  await checkRule(enabled);
  await field('title').fill(title);
  await field('publicDescription').fill(enabled ? 'Ein zierliches Schloss sichert den Deckel.' : 'Ein Seil hängt von der Glocke herab.');
  await itemRule.scrollIntoViewIfNeeded();
  await preview.capture(name);
  if (enabled) {
    await field('label').fill('Schloss öffnen');
    await skill.check();
    await editor.locator('[data-herausforderung-action="set-difficulty"][data-value="15"]').click();
    await field('insight').fill('Die Feder gibt nach und der Deckel springt auf.');
    await itemCheck.uncheck();
    await checkRule(false);
    await itemCheck.check();
    await checkRule(true);
    assert.ok(await skill.isChecked());
    await skill.scrollIntoViewIfNeeded();
    await preview.capture(layout + '-fingerfertigkeit');
  }
  await editor.locator('[data-bf-binding]').selectOption('inspect');
  await editor.locator('[data-bf-choose]').click();
  const board = page.locator('.bf-dialog .bf-board');
  await board.waitFor();
  const {width, height} = await board.boundingBox();
  const v = .5;
  const {x,y} = imagePosition(arena,u,v);
  await board.click({position:{x:width*u,y:height*v}});
  await page.locator('.bf-dialog').waitFor({ state: 'detached' });
  await editor.locator('[data-bf-binding]').scrollIntoViewIfNeeded();
  await preview.capture(name + '-bindung');
  await editor.locator('[data-herausforderung-action="submit"]').click();
  await editor.waitFor({ state: 'hidden' });
  const result = await commitSceneElementOperation({ auth, data: { entryId, id: saved.at(-1), action: 'read' } }, { database: fixtures });
  assert.equal(result.event.title, title);
  assert.equal(result.event.elementType, 'item');
  assert.deepEqual(result.event.activation.field, { x, y, mode: 'inspect' });
  assert.deepEqual(result.event.approaches.map(a => a.preferredSkills), enabled ? [['sleight-of-hand']] : []);
  if (enabled) assert.equal(result.event.approaches[0].difficulty, 15);
  await page.evaluate(data => AleriaHerausforderung.openPrepared(data), result);
  await editor.waitFor();
  await checkRule(enabled);
  if (enabled) assert.ok(await skill.isChecked());
  await editor.locator('header [data-herausforderung-action="close"]').click();
  await editor.waitFor({ state: 'hidden' });
}

try {
  await bindWorkshop();
  for (const [layout, size] of Object.entries(sizes)) {
    await page.setViewportSize(size);
    const start = layout === 'desktop' ? .35 : .55;
    await prepare(layout, false, start);
    await prepare(layout, true, start + .1);
  }
  await checkCompactWorkshop();
  assert.equal(new Set(saved).size, 4);
  assert.ok(![...fixtures.data.values()].some(record => record.battlefield), 'Authoring never places a player or saves a battlefield');
  assert.deepEqual(preview.errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, sizes, compactSizes, backend: 'in-memory transaction fixture',
    localOnly: true, prepared: saved.length, restored: true, skill: 'sleight-of-hand', difficulty: 15 }, null, 2));
  console.log('PASS: Kartengegenstände mit und ohne Fingerfertigkeitsprobe vorbereitet und wieder geöffnet.');
} catch (error) {
  await preview.capture('fehler');
  console.log(preview.errors, await editor.locator('[role=status]').allTextContents());
  throw error;
} finally {
  await preview.close();
}
