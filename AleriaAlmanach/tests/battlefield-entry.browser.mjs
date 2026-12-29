import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { database } from '../../firebase/functions/tests/fixtures/combat-transaction-database.js';
import { commitSceneElementOperation } from '../../firebase/functions/src/scene-elements/commit-scene-element.js';
import { ARENA_ID, arenaSandThread } from '../modules/gwynthor-arena/arena-map.js';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const auth = { uid: 'spieler', token: { aleriaRole: 'player' } };
const characters = [
  { id: 'gast', name: 'Fremde Figur', ownerUid: 'anderer' },
  { id: 'reserve', name: 'Bryn', ownerUid: auth.uid },
  { id: 'heim', name: 'Enid', ownerUid: auth.uid }
].map(actor => ({ ...actor, inventory: { items: [] },
  combatProfile: { progression: { level: 4 }, hitPoints: { current: 40, maximumOverride: 40 } } }));
const sizes = { desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } };
const preview = await openVenueBrowserPreview('kampfkarte-eintritt', { entryId: ARENA_ID, localOnly: true });
const { page, output } = preview;
console.log(output);
page.setDefaultTimeout(7500);

const scene = page.locator('#modal-overlay .session-page');
const mapButton = scene.locator('[data-session-map] [data-combat-encounter-action="view-field"]');
const composer = page.locator('#comment-form-overlay');
const quick = composer.locator('.bf-quick button');
const draft = composer.locator('#cf-segment-list .comment-segment-textarea').first();
const dialog = page.locator('.bf-dialog[open]');
const select = dialog.locator('[data-bf-explorer]');
const enter = dialog.locator('[data-bf-action="enter"]');
const apply = dialog.locator('[data-bf-action="apply"]');
const draftText = 'Ich schaue mich im Rund um.';
const freshDatabase = () => database(Object.fromEntries(characters.map(actor => ['characters/' + actor.id, actor])));
let db = freshDatabase();
const history = () => [...db.data].filter(([key]) => key.startsWith('comments/'))
  .map(([key, data]) => ({ ...data, id: key.slice(9) })).sort((a, b) => a.orderKey - b.orderKey);
const requests = [];

async function bindArena() {
  await page.exposeFunction('entryHistory', id => id === arenaSandThread ? history() : []);
  await page.exposeFunction('entryAction', async data => {
    assert.equal(data.entryId, arenaSandThread);
    assert.ok(['enter-field', 'move'].includes(data.action));
    requests.push(data);
    return commitSceneElementOperation({ auth, data }, { database: db, now: 100 + requests.length });
  });
  // Keep the real renderer, actor picker, comment cache and dialog controllers.
  // Only actor records and the network endpoints come from the in-memory fixture.
  await page.evaluate(({ users, uid }) => {
    window._fb = { ...getLocalCommentBackend(), _localFallback: false,
      loadComments: window.entryHistory, sceneElements: window.entryAction };
    _fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
    Object.assign(window, {
      _fbAuth: { getAccess: () => ({ authenticated: true, uid, role: 'user', canModerate: false }) },
      getAvailableCommentCharacters: () => users,
      getAvailableCommentCharacterById: id => users.find(actor => actor.id === id),
      loadSceneActorData: async () => {}
    });
  }, { users: characters, uid: auth.uid });
  await page.locator('#modal-overlay .modal-page-tab').nth(1).click();
  await mapButton.waitFor();
  assert.equal(await page.evaluate(() => getCurrentCommentThreadId()), arenaSandThread);
}

async function openComposer() {
  const toolbar = scene.locator('[aria-controls="session-tools"]');
  if (await toolbar.isVisible() && await toolbar.getAttribute('aria-expanded') === 'false') await toolbar.click();
  await scene.locator('[data-action="open-comment-form"]').click();
  await composer.locator('#cf-char-picker [data-id="heim"]').click();
  await draft.fill(draftText);
  await quick.scrollIntoViewIfNeeded();
}

async function closeComposer() {
  assert.equal(await draft.inputValue(), draftText);
  await composer.locator('[data-action="close-comment-form"]').click();
  await composer.waitFor({ state: 'hidden' });
}

async function closeField() {
  await dialog.locator('header [data-bf-action="close"]').click();
  await dialog.waitFor({ state: 'detached' });
}

async function checkMapPosition(onArt) {
  await mapButton.click({ trial: true });
  // The illustration animates its width after resizing or leaving reading mode.
  await scene.locator('.session-art-col').evaluate(art =>
    Promise.allSettled(art.getAnimations().map(animation => animation.finished)));
  assert.equal(await scene.locator('[data-combat-encounter-action="view-field"]').count(), 1);
  assert.equal(await mapButton.textContent(), 'Kampfkarte ansehen');
  const button = await mapButton.boundingBox();
  const frame = await scene.locator(onArt ? '.session-art-col' : '.session-content').boundingBox();
  assert.ok(button && frame && button.x >= frame.x && button.y >= frame.y &&
    button.x + button.width <= frame.x + frame.width + 1 &&
    button.y + button.height <= frame.y + frame.height + 1, JSON.stringify({button,frame}));
  const adjacent = scene.locator(onArt ? '.session-art-stamp' : '.session-panel-switches button:visible, .session-stage-heading:visible');
  for (const neighbor of await adjacent.all()) {
    const box = await neighbor.boundingBox();
    assert.ok(!box || button.x + button.width <= box.x || box.x + box.width <= button.x ||
      button.y + button.height <= box.y || box.y + box.height <= button.y, JSON.stringify({button,box}));
  }
}

async function checkMapAccess(layout) {
  await checkMapPosition(true);
  await preview.capture(layout + '-szene');
  const image = scene.locator('.session-art-col > img');
  await image.dispatchEvent('error');
  await checkMapPosition(false);
  await image.dispatchEvent('load');
  const toggle = scene.locator('[aria-controls="session-stage"]');
  const collapsed = await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false';
  if (collapsed) await toggle.click();
  await checkMapPosition(true);
  const focus = scene.locator('.session-focus-toggle');
  await focus.click();
  await checkMapPosition(false);
  await preview.capture(layout + '-lesemodus');
  await mapButton.press('Enter');
  await select.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  await focus.click();
  if (collapsed) {
    await preview.capture(layout + '-ansicht');
    await toggle.click();
    await mapButton.click({ trial: true });
  }
}

async function startWalk(layout, fromComposer) {
  await checkMapAccess(layout);
  if (fromComposer) {
    await openComposer();
    await preview.capture(layout + '-kommentar');
    await quick.click();
  } else await mapButton.click();
  await select.waitFor();
  assert.deepEqual(await select.locator('option').evaluateAll(nodes => nodes.map(n => n.value).filter(Boolean).sort()), ['heim', 'reserve']);
  if (fromComposer) assert.equal(await select.inputValue(), 'heim');
  else {
    assert.ok(await enter.isDisabled());
    await select.selectOption('heim');
  }
  assert.equal(await enter.innerText(), 'Karte betreten');
  assert.equal(requests.length, 0);
  await preview.decodeImages('.bf-custom-map');
  await preview.capture(layout + '-auswahl');
  await enter.click();
  await apply.waitFor();
  assert.deepEqual(requests.map(r => [r.action, r.actorId, r.revision]), [['enter-field', 'heim', '']]);
  assert.equal(history().length, 1);
  const { tokens, entries } = history()[0].battlefield;
  assert.equal(tokens.length, 1);
  const gate = entries.find(e => e.side === 'party');
  assert.equal(tokens[0].id, 'heim');
  assert.equal(tokens[0].u, gate.u);
  assert.equal(tokens[0].v, gate.v);
  assert.ok(await apply.isDisabled());
  await preview.capture(layout + '-am-tor');
}

async function walk(layout, u, v) {
  const previous = history().at(-1);
  const { width, height } = await dialog.locator('.bf-board').boundingBox();
  await dialog.locator('.bf-board').click({ position: { x: u * width, y: v * height } });
  await dialog.locator('.bf-route').waitFor();
  assert.ok(await apply.isEnabled());
  await apply.click();
  await dialog.getByText('Standort gespeichert.', { exact: true }).waitFor();
  const current = history().at(-1);
  const move = current.battlefieldMoves[0];
  assert.equal(requests.at(-1).revision, previous.id);
  assert.equal(move.from.u, previous.battlefield.tokens[0].u);
  assert.ok(Math.abs(move.to.u - u) < .01 && Math.abs(move.to.v - v) < .01);
  assert.equal(current.battlefield.tokens.length, 1);
  assert.ok(await apply.isDisabled());
  await preview.capture(layout + '-standort-' + history().length);
}

async function resumeWalk(layout, fromComposer) {
  if (fromComposer) {
    await openComposer();
    await preview.capture(layout + '-kommentar');
    await quick.click();
  } else {
    await mapButton.click();
    await select.selectOption('heim');
    assert.equal(await enter.innerText(), 'Weiter erkunden');
    await enter.click();
  }
  await apply.waitFor();
  assert.deepEqual(requests.map(r => r.action), ['enter-field', 'move', 'move']);
  assert.equal(history().length, 3);
  await walk(layout, .33, .42);
  await closeField();
  if (fromComposer) await closeComposer();
}

async function checkCombat(layout) {
  await mapButton.click();
  await select.selectOption('heim');
  await enter.click();
  await apply.waitFor();
  db.data.set('comments/combat', { entryId: arenaSandThread, orderKey: history().at(-1).orderKey + 1,
    serverValidatedMechanics: true, combatEncounter: { operation: 'start', encounterId: 'kampf',
      title: 'Übung', participants: [{ actorId: 'heim', name: 'Enid', partyId: 'heim' }] } });
  await page.evaluate(() => loadCommentsIntoPage(getCurrentCommentThreadId(), true));
  await dialog.waitFor({state:'hidden'});
  await scene.locator('[data-combat-encounter-panel] summary').waitFor();
  await mapButton.click();
  await dialog.waitFor();
  assert.equal(await select.count(), 0);
  assert.equal(await enter.count(), 0);
  assert.equal(await apply.count(), 0);
  await preview.capture(layout + '-kampf');
  await closeField();
  assert.deepEqual(requests.map(r => r.action), ['enter-field', 'move', 'move', 'move']);
}

try {
  await page.setViewportSize(sizes.desktop);
  await bindArena();
  for (const viewport of [{width:320,height:640},{width:720,height:375}]) {
    await page.setViewportSize(viewport);
    await checkMapPosition(viewport.height > 620);
    await preview.capture('kompakt-' + viewport.width);
  }
  for (const [layout, viewport] of Object.entries(sizes)) {
    await page.setViewportSize(viewport);
    db = freshDatabase();
    requests.length = 0;
    await page.evaluate(() => loadCommentsIntoPage(getCurrentCommentThreadId(), true));
    const commentFirst = layout === 'mobile';
    await startWalk(layout, commentFirst);
    await walk(layout, .62, .5);
    await walk(layout, .48, .6);
    await closeField();
    if (commentFirst) await closeComposer();
    await resumeWalk(layout, !commentFirst);
    await checkCombat(layout);
  }
  assert.deepEqual(preview.errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, sizes, threadId: arenaSandThread,
    backend: 'in-memory transaction fixture', localOnly: true, entriesPerLayout: 1, movesPerLayout: 3,
    preservedDraft: true, combatLocked: true }, null, 2));
  console.log('PASS: Arena über Szene und Beitrag betreten, mehrfach bewegt und Kampfsperre geprüft.');
} catch (error) {
  await preview.capture('fehler');
  console.log(preview.errors, await dialog.locator('[role=status]').allTextContents());
  throw error;
} finally {
  await preview.close();
}
