import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../Stammbäume/node_modules/playwright-core/index.mjs';
import { startChartQualityServer } from '../../Stammbäume/tools/chart-quality-server.mjs';
import { CARD } from '../Truppenwerkstatt/formation-layout.mjs';

const workspace = fileURLToPath(new URL('../../', import.meta.url));
const parent = process.env.TRUPPENWERKSTATT_BROWSER_OUTPUT || tmpdir();
await mkdir(parent, { recursive: true });
const output = await mkdtemp(join(parent, 'truppenwerkstatt-'));
const server = await startChartQualityServer(workspace);
const report = { status: 'running', viewports: [], screenshots: [], errors: [], blocked: [] };
const storageKey = 'aleria.truppenwerkstatt.v1';
const shipName = 'Adroddwr Straeon';
const action = (root, key) => root.locator(`[data-action="${key}"]`);
const card = (page, id) => page.locator(`[data-post-id="${id}"]`);
const active = page => page.evaluate(key => {
  const saved = JSON.parse(localStorage.getItem(key));
  return saved?.formations.find(formation => formation.id === saved.activeId);
}, storageKey);

async function localContext(browser, viewport) {
  const mobile = viewport.width < 500;
  const context = await browser.newContext({
    viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', reducedMotion: 'reduce'
  });
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.protocol === 'blob:' && url.origin === server.origin) return route.continue();
    if (request.method() !== 'GET' || url.origin !== server.origin) {
      report.blocked.push([request.method(), url.origin, url.pathname]);
      return route.abort('blockedbyclient');
    }
    if (url.pathname === '/Vorschau/Truppenwerkstatt/') {
      url.pathname += 'index.html';
      return route.continue({ url: url.href });
    }
    return route.continue();
  });
  return context;
}

async function photograph(page, label) {
  const file = `${page.viewportSize().width}-${label}.png`;
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready;
    const target = document.querySelector('dialog[open]') || document.body;
    const visible = [...target.querySelectorAll('img')].filter(image => {
      const r = image.getBoundingClientRect();
      return r.width && r.height && r.top < innerHeight && r.left < innerWidth && r.bottom > 0 && r.right > 0;
    });
    await Promise.all(visible.map(image => { image.loading = 'eager'; return image.decode(); }));
    return [document.documentElement, target].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.tagName);
  });
  await page.screenshot({ path: join(output, file), animations: 'disabled' });
  report.screenshots.push(file);
  assert.deepEqual(overflow, [], `Horizontaler Überlauf in ${file}`);
}

async function openWorkshop(page) {
  await page.goto(server.origin + '/Vorschau/index.html');
  const link = page.locator('[data-preparation="truppenwerkstatt"] a');
  await link.scrollIntoViewIfNeeded();
  await photograph(page, 'vorbereitungen');
  await link.click();
  await page.waitForURL(server.origin + '/Vorschau/Truppenwerkstatt/');
  await page.locator('.nodes [data-post-id]').first().waitFor();
  assert.equal(await page.locator('[data-role="name"]').textContent(), shipName);
  await photograph(page, 'werkstatt');
}

async function center(locator) {
  return locator.evaluate(element => {
    const box = element.getBoundingClientRect();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    if (!element.contains(document.elementFromPoint(x, y))) throw Error('Verdecktes Ziehziel: ' + element.outerHTML.slice(0, 180));
    return { x, y };
  });
}

// Drive the real pointer handlers. Desktop uses mouse events and mobile uses a Chromium touch gesture.
async function drag(page, source, destination, beforeDrop) {
  const start = await center(source);
  const end = destination.x === undefined ? await center(destination) : destination;
  if (page.viewportSize().width > 500) {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    try {
      await page.mouse.move(end.x, end.y, { steps: 12 });
      await beforeDrop?.();
    } finally { await page.mouse.up(); }
    return;
  }
  const client = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  try {
    await touch('touchStart', [start]);
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      await touch('touchMove', [{ x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t }]);
    }
    await beforeDrop?.();
    await touch('touchEnd', []);
  } finally { await client.detach(); }
}

async function startDraft(page, template) {
  await action(page, 'new').click();
  const dialog = page.locator('dialog[open]');
  if (template === 'arians-schiff') {
    assert.equal(await dialog.locator('[data-template="arians-schiff"] strong').textContent(), shipName);
    await photograph(page, 'vorlagen');
    const last = dialog.locator('[data-template]').last();
    if (await dialog.locator('section').evaluate(section => section.scrollHeight > section.clientHeight)) {
      await last.scrollIntoViewIfNeeded();
      await center(last);
      await photograph(page, 'vorschlaege');
    }
  }
  await dialog.locator(`[data-template="${template}"]`).click();
  await dialog.waitFor({ state: 'hidden' });
  return active(page);
}

async function checkPendingEdit(page, first, second) {
  const panel = page.locator('[data-role=inspector]');
  const source = action(card(page, first.id), 'select');
  const rank = panel.locator('[name=rank]');
  await rank.fill('  Oberkommando  ');
  await source.click();
  assert.equal(await panel.locator('form').getAttribute('data-current'), first.id);
  assert.equal(await page.locator('.card-copy small').first().textContent(), 'Oberkommando');
  await panel.locator('[name=title]').fill('Vertretung der Kapitänin');
  await page.locator('[data-candidate-id]').first().click();
  const confirm = page.locator('dialog[open]');
  await confirm.waitFor();
  await page.keyboard.press('Escape');
  await confirm.waitFor({ state: 'hidden' });
  assert.equal(await source.locator('strong').textContent(), 'Vertretung der Kapitänin');
  await rank.fill('Wachführung');
  await drag(page, source, action(card(page, second.id), 'select'));
  assert.equal((await active(page)).posts.find(p => p.id === first.id).parentId, second.id);
  assert.equal(await source.locator('small').textContent(), 'Wachführung');
  for (let i = 0; i < 4; i++) await action(page, 'undo').click();
}

async function checkInterruptedDrag(page, original, first, second) {
  const source = action(card(page, first.id), 'select');
  const target = action(card(page, second.id), 'select');
  const preview = page.locator('.dragging, .landing, .drop-info:not([hidden]), .link-source, .replacing');
  await drag(page, source, action(page, 'new'));
  assert.deepEqual(await active(page), original, 'Ablegen außerhalb der Zeichenfläche muss abbrechen');
  for (const handle of [source, action(card(page, first.id), 'connect')]) {
    await action(page, 'horizontal').click();
    await action(page, 'fit').click();
    const before = await active(page);
    await drag(page, handle, target, async () => {
      await page.locator('.drop-info[data-kind=dock]').waitFor();
      await page.keyboard.press('Control+z');
      assert.equal(await preview.count(), 0);
    });
    assert.deepEqual(await active(page), original, 'Loslassen nach Rückgängig darf keine alte Vorschau anwenden');
    await page.keyboard.press('Control+y');
    assert.deepEqual(await active(page), before);
    await action(page, 'undo').click();
  }
}

async function checkHistoryView(page, draft) {
  const selected = page.locator('.card.current [data-action=select]');
  await action(page, 'rows').click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('[name=allPosts]').check();
  await dialog.locator('[name=pattern]').fill('1');
  await dialog.locator('button[type=submit]').click();
  const rows = await active(page);
  const last = rows.posts.reduce((a, b) => a.y > b.y ? a : b);
  assert.ok(last.y > 5000);
  await action(page, 'undo').click();
  assert.ok((await selected.boundingBox()).height >= 50, 'Die kleine Ausgangsgruppe muss wieder lesbar sein');
  await action(page, 'redo').click();
  await action(page, 'find').click();
  await dialog.locator(`[data-find-post="${last.id}"]`).click();
  await center(selected);
  for (const [command, saved] of [['undo', draft], ['redo', rows], ['undo', draft]]) {
    await action(page, command).click();
    assert.deepEqual(await active(page), saved);
    await center(selected);
  }
  await photograph(page, 'auswahl-nach-rueckgaengig');
  if (page.viewportSize().width > 500) {
    await action(page, 'expand').click();
    await page.keyboard.press('Tab');
    const end = page.locator('.card [data-action=select]').last();
    await end.focus();
    await center(end);
    await action(page, 'center').click();
    assert.deepEqual(await page.locator('.board').evaluate(b => [b.scrollLeft, b.scrollTop]), [0, 0]);
    await center(selected);
    await action(page, 'undo').click();
  }
}

async function checkEditingSequence(page) {
  const original = await active(page);
  const [first, second] = original.posts.filter(p => p.person && p.parentId);
  if (page.viewportSize().width > 500) {
    await checkPendingEdit(page, first, second);
    assert.deepEqual(await active(page), original);
  }
  await action(page, 'fit').click();
  await checkInterruptedDrag(page, original, first, second);
  await checkHistoryView(page, original);
  await page.reload();
  await card(page, first.id).waitFor();
  assert.deepEqual(await active(page), original);
}

async function checkShip(page) {
  const vessel = await startDraft(page, 'arians-schiff');
  assert.ok(vessel.name.startsWith(shipName));
  assert.equal(await page.locator('[data-role="name"]').textContent(), vessel.name);
  assert.equal(vessel.posts.length, 54);
  const command = vessel.posts.filter(p => p.person);
  assert.equal(command.length, 5);
  for (const p of command) {
    const node = card(page, p.id);
    await center(action(node, 'select'));
    assert.ok((await node.textContent()).includes(p.person.name));
  }
  const role = vessel.roles.find(r => r.title === 'Matrose');
  const sailors = vessel.posts.filter(p => p.roleId === role.id);
  assert.equal(sailors.length, 6);
  assert.ok(sailors.every(p => !p.person));
  await photograph(page, 'schiff');
  await checkShipConnection(page, vessel);
  await checkRows(page, vessel);
  await action(page, 'find').click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('[name="query"]').fill('Matrose');
  await dialog.locator('[name="vacant"]').check();
  await dialog.locator(`[data-find-post="${sailors[2].id}"]`).click();
  await center(action(card(page, sailors[2].id), 'select'));
  assert.equal(await page.locator('.nodes .current').getAttribute('data-post-id'), sailors[2].id);
  await photograph(page, 'dritter-matrose');
}

async function checkShipConnection(page, vessel) {
  const [first, second] = vessel.posts.filter(p => p.person && p.parentId);
  const source = action(card(page, first.id), 'select');
  const target = action(card(page, second.id), 'select');
  const fold = action(card(page, second.id), 'fold');
  const visibleIds = () => page.locator('.nodes [data-post-id]').evaluateAll(nodes => nodes.map(n => n.dataset.postId).sort());
  const original = await visibleIds();
  const hidden = vessel.posts.filter(p => p.parentId === second.id);
  assert.equal(original.length, 5);
  assert.ok(second.collapsed && hidden.length && hidden.every(p => !original.includes(p.id)));
  if (page.viewportSize().width > 500) {
    await drag(page, source, target, async () => {
      await page.locator('.drop-info[data-kind=dock]').waitFor();
      await page.keyboard.press('Escape');
    });
    assert.deepEqual(await active(page), vessel);
  }
  await drag(page, source, target, async () => {
    await page.locator('.drop-info[data-kind=dock]').waitFor();
    assert.ok((await page.locator('.drop-info').textContent()).includes(second.person.name));
    await photograph(page, 'schiff-andocken');
  });
  await photograph(page, 'schiff-angedockt');
  const linked = await active(page);
  assert.equal(linked.posts.find(p => p.id === first.id).parentId, second.id);
  assert.equal(linked.posts.find(p => p.id === second.id).collapsed, true);
  assert.deepEqual(await visibleIds(), original, 'Andocken darf keinen eingeklappten Zweig öffnen');
  assert.equal(await fold.textContent(), '+ ' + hidden.length);
  await center(source);
  await action(page, 'fit').click();
  await fold.click();
  assert.equal((await active(page)).posts.find(p => p.id === second.id).collapsed, false);
  const expanded = await visibleIds();
  assert.ok([...original, ...hidden.map(p => p.id)].every(id => expanded.includes(id)));
  assert.equal(expanded.length, original.length + hidden.length, 'Plus öffnet nur eine Ebene der neuen Vorlage');
  await action(page, 'fit').click();
  await source.click();
  await closeInspector(page);
  await action(page, 'compact').click();
  assert.deepEqual(await visibleIds(), original, 'Kompakt behält den markierten Pfad');
  await action(page, 'undo').click();
  assert.deepEqual(await visibleIds(), expanded);
  await action(page, 'undo').click();
  assert.deepEqual(await active(page), linked);
  assert.deepEqual(await visibleIds(), original);

  await action(page.locator('.summary'), 'add').click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('[name="title"]').fill('Signalwache');
  await dialog.locator('[name="parentId"]').selectOption({ value: second.id });
  await dialog.locator('button[type="submit"]').click();
  await dialog.waitFor({ state: 'hidden' });
  const extended = await active(page);
  const added = extended.posts.find(p => !linked.posts.some(old => old.id === p.id));
  assert.equal(added.parentId, second.id);
  assert.equal(extended.posts.find(p => p.id === second.id).collapsed, true);
  assert.deepEqual(await visibleIds(), [...original, added.id].sort());
  assert.equal(await fold.textContent(), '+ ' + hidden.length);
  await action(page, 'undo').click();
  assert.deepEqual(await active(page), linked);
  assert.deepEqual(await visibleIds(), original);
  await action(page, 'undo').click();
  assert.deepEqual(await active(page), vessel);
  await action(page, 'fit').click();
}

// Compare the saved coordinates against the actual cards, including their order on screen.
async function readRows(page, original) {
  const saved = await active(page);
  const links = draft => Object.fromEntries(draft.posts.map(p => [p.id, p.parentId]));
  assert.deepEqual(links(saved), links(original), 'Die Anordnung darf keine Unterstellungen ändern');
  const boxes = await page.locator('.nodes [data-post-id]').evaluateAll(nodes =>
    Object.fromEntries(nodes.map(el => [el.dataset.postId, el.getBoundingClientRect().toJSON()])));
  const visible = saved.posts.filter(p => boxes[p.id]).sort((a, b) => a.y - b.y || a.x - b.x);
  assert.equal(visible.length, Object.keys(boxes).length);
  const rows = [];
  for (const { id, x, y } of visible) {
    const box = boxes[id];
    const before = rows.at(-1)?.at(-1);
    if (!before || before.y !== y) {
      if (before) assert.ok(before.box.bottom <= box.top, 'Reihen überlappen sich');
      rows.push([]);
    } else {
      assert.equal(before.box.top, box.top);
      assert.ok(before.x < x && before.box.right <= box.left, 'Karten überlappen sich');
    }
    rows.at(-1).push({ id, x, y, box });
  }
  return rows;
}

async function arrangeRows(page, draft, pattern, all = false) {
  await action(page, 'rows').click();
  const dialog = page.locator('dialog[open]');
  if (all) await dialog.locator('[name="allPosts"]').check();
  await dialog.locator('[name="pattern"]').fill(pattern.join(' '));
  const preview = await dialog.locator('.row-example > div').evaluateAll(rows => rows.map(row => row.children.length));
  assert.deepEqual(preview, pattern);
  if (all) await photograph(page, 'reihen-dialog');
  await dialog.locator('button[type="submit"]').click();
  await dialog.waitFor({ state: 'hidden' });
  await action(page, 'fit').click();
  const rows = await readRows(page, draft);
  assert.deepEqual(rows.map(row => row.length), pattern);
  await photograph(page, 'reihen-' + pattern.join('-'));
  return rows;
}

async function checkRows(page, vessel) {
  const ids = rows => rows.map(row => row.map(post => post.id));
  const select = item => action(card(page, item.id), 'select');
  assert.equal(await page.locator('[data-role="snap"]').isChecked(), true);
  const first = await arrangeRows(page, vessel, [2, 1, 2]);
  assert.deepEqual(ids(first).flat().sort(), vessel.posts.filter(p => p.person).map(p => p.id).sort());

  const [[left, right], [middle], [bottom, moving]] = first;
  const end = await center(select(right));
  await drag(page, select(left), { x: end.x + right.box.width / 4, y: end.y });
  const swapped = await readRows(page, vessel);
  assert.deepEqual(ids(swapped), [[right.id, left.id], [middle.id], [bottom.id, moving.id]]);
  const gap = (swapped[0][0].box.bottom + swapped[1][0].box.top) / 2;
  const preview = page.locator('.drop-info');
  const before = await active(page);
  await drag(page, select(moving), { x: swapped[0][1].box.right - 20, y: gap }, async () => {
    // Touch moves can be coalesced. Wait for the final pointer position to render.
    await preview.filter({ hasText: /^Neue Reihe 2 · Platz 1$/ }).waitFor();
    assert.equal(await page.locator('.nodes .landing').getAttribute('data-post-id'), moving.id);
    assert.deepEqual(await active(page), before, 'Die Vorschau darf den Entwurf nicht ändern');
    await photograph(page, 'reihen-ziehen');
    await center(action(card(page, bottom.id), 'fold'));
  });
  await preview.waitFor({ state: 'hidden' });
  await center(action(card(page, bottom.id), 'fold'));
  await action(page, 'fit').click();
  const result = await readRows(page, vessel);
  assert.deepEqual(ids(result), [[right.id, left.id], [moving.id], [middle.id], [bottom.id]]);
  await photograph(page, 'reihen-verschoben');
  for (const { id } of result.flat()) await center(action(card(page, id), 'fold'));
  await action(page, 'undo').click();
  assert.deepEqual(ids(await readRows(page, vessel)), ids(swapped));
  await action(page, 'redo').click();
  assert.deepEqual(ids(await readRows(page, vessel)), ids(result));
  const saved = await active(page);
  await page.reload();
  await card(page, moving.id).waitFor();
  assert.deepEqual(await active(page), saved);
  assert.deepEqual(ids(await readRows(page, vessel)), ids(result));
  await action(page, vessel.orientation).click();
}

async function checkAllRows(page) {
  await startDraft(page, 'leer');
  const dialog = page.locator('dialog[open]');
  for (const [title, count] of [['Hauptmann', 2], ['Wache', 13]]) {
    await action(page.locator('.summary'), 'add').click();
    await dialog.locator('[name="title"]').fill(title);
    await dialog.locator('[name="count"]').fill(String(count));
    await dialog.locator('button[type="submit"]').click();
    await dialog.waitFor({ state: 'hidden' });
  }
  const draft = await active(page);
  assert.equal(draft.posts.length, 15);
  await action(page, 'expand').click();
  assert.equal(await page.locator('.nodes [data-post-id]').count(), 2);
  const rows = await arrangeRows(page, draft, [2, 1, 4, 8], true);
  const small = action(card(page, rows.at(-1)[3].id), 'select');
  const before = await small.boundingBox();
  await small.click();
  assert.ok((await small.boundingBox()).height > before.height, 'Eine kleine Karte lässt sich direkt heranholen');
  assert.ok(!(await page.locator('.office').evaluate(node => node.classList.contains('open'))));
  await photograph(page, 'karte-lesen');
  // The top-left corner may contain a routed edge after centering a card.
  const blank = await page.locator('.board').evaluate(board => {
    const r = board.getBoundingClientRect();
    for (let y = Math.round(r.bottom - 20); y > r.top; y -= 25) {
      for (let x = Math.round(r.left + 20); x < r.right; x += 25) {
        if (document.elementFromPoint(x, y) === board) return { x, y };
      }
    }
    throw Error('Keine freie Fläche für einen Doppelklick');
  });
  await page.mouse.dblclick(blank.x, blank.y);
  assert.ok(Math.abs((await small.boundingBox()).height - before.height) < 1);
  assert.deepEqual((await readRows(page, draft)).map(row => row.length), [2, 1, 4, 8]);
}

async function createPosts(page) {
  const draft = await startDraft(page, 'leer');
  assert.equal(draft.posts.length, 0);
  await action(page, 'rename').click();
  const dialog = page.locator('dialog[open]');
  const submit = dialog.locator('button[type="submit"]');
  await dialog.locator('[name="title"]').fill('Wache am Südtor');
  await submit.click();
  await action(page.locator('.summary'), 'add').click();
  const values = {
    title: 'Torwache', rank: 'Wachposten', division: 'Stadtwache',
    description: 'Prüft die Siegel am Tor.', requirements: 'Kennt die Wappen der Grafschaft.'
  };
  for (const [name, value] of Object.entries(values)) await dialog.locator(`[name="${name}"]`).fill(value);
  const badgeCatalog = page.locator('[data-role=badge-catalog]');
  await action(dialog, 'pick-badge').click();
  await badgeCatalog.locator('[data-palette="2"]').click();
  await badgeCatalog.locator('[data-badge="role-anchor"]').click();
  assert.match(await dialog.locator('[name=icon]').inputValue(), /role-anchor\.webp$/);
  assert.equal(await dialog.locator('[name=title]').inputValue(), values.title);
  await dialog.locator('[name="icon"]').selectOption({ label: 'Wache' });
  await dialog.locator('[name="count"]').fill('3');
  await photograph(page, 'rolle');
  await submit.click();
  await dialog.waitFor({ state: 'hidden' });
  const result = await active(page);
  assert.equal(result.name, 'Wache am Südtor');
  assert.equal(result.posts.length, 3);
  assert.equal(result.roles.length, 1);
  assert.deepEqual(result.roles[0], { ...values, id: result.roles[0].id, icon: 'shared/cenyr-administration/assets/icons/watch.webp' });
  assert.ok(result.posts.every(p => p.roleId === result.roles[0].id && !p.parentId && !p.person));
  return result.posts;
}

async function customizeLeader(page, leader) {
  await action(card(page, leader.id), 'select').click();
  const inspector = page.locator('[data-role="inspector"]');
  await inspector.waitFor();
  await action(inspector, 'split').click();
  const title = inspector.locator('[name="title"]');
  await title.fill('Wachhauptmann');
  await title.press('Tab');
  const draft = await active(page);
  assert.equal(draft.roles.length, 2);
  const titles = draft.posts.map(p => draft.roles.find(r => r.id === p.roleId).title);
  assert.deepEqual(titles, ['Wachhauptmann', 'Torwache', 'Torwache']);
  await photograph(page, 'posten');
  await closeInspector(page);
}

async function checkEditor(page) {
  await checkShip(page);
  await checkAllRows(page);
  const [leader, seat] = await createPosts(page);
  await checkBadges(page, leader.id, seat.id);
  await verifyCardDrops(page, seat.id, leader.id);
  await verifyLayout(page, seat, leader);
  await verifyBranch(page, seat, leader);
  await verifyInspector(page, seat, leader);
  await customizeLeader(page, leader);
  await verifyCandidates(page, leader, seat);
  await checkPortraitBadge(page, leader.id);
  await verifyReload(page);
}

async function checkBadges(page, id, neighbour) {
  const original = await active(page);
  const catalog = page.locator('[data-role=badge-catalog]');
  const button = action(card(page, id), 'pick-badge');
  const image = key => action(card(page, key), 'pick-badge').locator('img').getAttribute('src');
  await action(page, 'fit').click();
  await button.click();
  for (let i = 0; i < 6; i++) {
    await catalog.locator(`[data-palette="${i}"]`).click();
    const pictures = catalog.locator('.badge-grid img');
    assert.equal(await pictures.count(), i < 5 ? 9 : 22);
    assert.ok(await pictures.evaluateAll(async images => {
      await Promise.all(images.map(img => img.decode()));
      return images.every(img => img.naturalWidth === 96 && img.naturalHeight === 96);
    }));
    await photograph(page, 'palette-' + i);
  }
  await page.keyboard.press('Escape');
  await catalog.waitFor({ state: 'hidden' });
  assert.deepEqual(await active(page), original);
  await button.click();
  await catalog.locator('input[type=search]').fill('Anker');
  await catalog.locator('[name=badgeScope][value=single]').check();
  await catalog.locator('[data-badge="role-anchor"]').click();
  assert.match(await image(id), /role-anchor\.webp$/);
  assert.match(await image(neighbour), /watch\.webp$/);
  assert.deepEqual((await active(page)).roles, original.roles);
  await button.click();
  assert.equal(await catalog.locator('[name=badgeScope][value=single]').isChecked(), true);
  await catalog.locator('[data-close-catalog]').click();
  await action(page, 'undo').click();
  await button.click();
  await catalog.locator('[data-palette="1"]').click();
  await catalog.locator('[data-badge="role-bow"]').click();
  assert.match(await image(id), /role-bow\.webp$/);
  assert.equal(await image(id), await image(neighbour));
  await photograph(page, 'rollenbild');
  await button.click();
  await catalog.locator('[data-badge=""]').click();
  assert.equal(await button.locator('img').count(), 0);
  await action(page, 'undo').click();
  await action(page, 'undo').click();
  assert.deepEqual(await active(page), original);
}

async function checkPortraitBadge(page, id) {
  const control = action(card(page, id), 'pick-badge');
  const portrait = card(page, id).locator('.portrait');
  const before = await portrait.getAttribute('src');
  await control.click();
  const catalog = page.locator('[data-role=badge-catalog]');
  await catalog.locator('[data-palette="0"]').click();
  await catalog.locator('[data-badge="role-standard"]').click();
  assert.equal(await portrait.getAttribute('src'), before);
  assert.match(await control.locator('img').getAttribute('src'), /role-standard\.webp$/);
  await photograph(page, 'standarte');
}

async function closeInspector(page) {
  const close = page.locator('.office [data-action="close-panel"]');
  if (await close.isVisible()) await close.click();
}

async function verifyInspector(page, post, leader) {
  const parent = page.locator('[data-role="inspector"] [name="parentId"]');
  await action(card(page, leader.id), 'select').click();
  assert.equal(await parent.inputValue(), '');
  assert.equal(await parent.locator(`[value="${post.id}"]`).count(), 0, 'Unterstellte dürfen nicht selbst als Führung auswählbar sein');
  await closeInspector(page);
  await action(card(page, post.id), 'select').click();
  assert.equal(await parent.inputValue(), leader.id);
  for (const id of ['', leader.id]) {
    await parent.selectOption({ value: id });
    assert.equal((await active(page)).posts.find(item => item.id === post.id).parentId, id);
    assert.equal(await parent.inputValue(), id);
  }
  await closeInspector(page);
  await action(page, 'fit').click();
}

async function verifyBranch(page, post, leader) {
  const toggle = page.locator('[data-role="branch"]');
  await toggle.check();
  const grip = action(card(page, leader.id), 'select');
  const start = await center(grip);
  const before = await active(page);
  const width = (await grip.boundingBox()).width;
  await drag(page, grip, { x: start.x + width / 2, y: start.y }, async () => {
    await page.locator('.drop-info[data-kind=blocked]').filter({ hasText: 'Platz belegt' }).waitFor();
    await photograph(page, 'zweig-belegt');
  });
  assert.deepEqual(await active(page), before);
  await drag(page, grip, { x: start.x + 24, y: start.y - 20 });
  const after = await active(page);
  const delta = ({ id, x, y }) => {
    const target = after.posts.find(item => item.id === id);
    return [target.x - x, target.y - y];
  };
  const moved = delta(before.posts.find(item => item.id === leader.id));
  assert.notDeepEqual(moved, [0, 0]);
  for (const p of before.posts) {
    assert.deepEqual(delta(p), [leader.id, post.id].includes(p.id) ? moved : [0, 0]);
  }
  await toggle.uncheck();
  await action(page, 'undo').click();
  assert.deepEqual(await active(page), before);
}

async function verifyCardDrops(page, childId, leaderId) {
  const child = action(card(page, childId), 'select');
  const leader = action(card(page, leaderId), 'select');
  const preview = page.locator('.drop-info');
  assert.equal(await page.locator('[data-role="snap"]').isChecked(), true);
  const original = await active(page);
  for (const direction of ['horizontal', 'vertical']) {
    await action(page, direction).click();
    await action(page, 'fit').click();
    const before = await active(page);
    await drag(page, child, leader, async () => {
      await page.locator('.plane svg .preview').waitFor({ state: 'attached' });
      await preview.waitFor();
      assert.equal(await page.locator('.nodes .is-drop-target').getAttribute('data-post-id'), leaderId);
      assert.equal(await page.locator('.nodes .landing').getAttribute('data-post-id'), childId);
      assert.deepEqual(await active(page), before);
      await photograph(page, 'andocken-' + direction);
    });
    await preview.waitFor({ state: 'hidden' });
    const linked = await active(page);
    const post = linked.posts.find(item => item.id === childId);
    const parent = linked.posts.find(item => item.id === leaderId);
    assert.equal(post.parentId, leaderId);
    const sideways = direction === 'horizontal';
    assert.ok(sideways ? post.x >= parent.x + CARD.width : post.y >= parent.y + CARD.height);
    const points = await page.locator('.plane svg path').evaluate(path =>
      [0, path.getTotalLength()].map(distance => {
        const { x, y } = path.getPointAtLength(distance);
        return [x, y];
      }));
    assert.deepEqual(points, sideways
      ? [[parent.x + CARD.width, parent.y + CARD.height / 2], [post.x, post.y + CARD.height / 2]]
      : [[parent.x + CARD.width / 2, parent.y + CARD.height], [post.x + CARD.width / 2, post.y]]);
    await checkLineTools(page, linked, post, parent);
    if (!sideways) await verifyDetachedCard(page, child, post, linked);
    await action(page, 'undo').click();
    assert.deepEqual(await active(page), before, 'Platzierung und Unterstellung gemeinsam zurücknehmen');
    await action(page, 'undo').click();
    assert.deepEqual(await active(page), original);
  }
}

async function checkLineTools(page, linked, child, parent) {
  const other = linked.posts.find(p => p !== child && p !== parent);
  const line = page.locator(`[data-edge="${child.id}"]`);
  const target = action(card(page, other.id), 'select');
  const controls = page.locator('.edge-tools');
  const clickLine = async () => {
    const at = await center(line);
    if (page.viewportSize().width < 500) await page.touchscreen.tap(at.x, at.y);
    else await page.mouse.click(at.x, at.y);
    await controls.waitFor();
    assert.ok(await line.evaluate(el => el.classList.contains('link-active')));
  };
  async function checkChange(parentId) {
    const next = await active(page);
    const expected = structuredClone(linked.posts);
    expected.find(p => p.id === child.id).parentId = parentId;
    assert.deepEqual(next.posts, expected, 'Nur die gewählte Verbindung soll sich ändern');
    await controls.waitFor({ state: 'hidden' });
    await action(page, 'undo').click();
    assert.deepEqual(await active(page), linked);
  }
  await action(page, 'fit').click();
  await clickLine();
  await photograph(page, 'linie-' + linked.orientation);
  await controls.locator('[data-edge-action=detach]').click();
  await checkChange('');
  await clickLine();
  await target.click();
  await checkChange(other.id);
  await drag(page, line, target, async () => {
    await page.locator('.drop-info[data-kind=dock]').waitFor();
    await photograph(page, 'umhaengen-' + linked.orientation);
    assert.deepEqual(await active(page), linked);
  });
  await checkChange(other.id);
  const board = await page.locator('.board').boundingBox();
  await drag(page, line, { x: board.x + 12, y: board.y + 13 }, async () => {
    await page.locator('.drop-info[data-kind=detach]').waitFor();
  });
  await checkChange('');
  await clickLine();
  await page.keyboard.press('Escape');
  await controls.waitFor({ state: 'hidden' });
  assert.deepEqual(await active(page), linked);
  await action(card(page, child.id), 'connect').click();
  await controls.locator('[data-edge-action=list]').click();
  const field = page.locator('[data-role=inspector] [name=parentId]');
  assert.equal(await field.inputValue(), parent.id);
  await field.selectOption({ value: other.id });
  await closeInspector(page);
  await checkChange(other.id);
  await drag(page, action(card(page, parent.id), 'connect'), action(card(page, child.id), 'select'), async () => {
    await page.locator('.drop-info[data-kind=blocked]').waitFor();
  });
  assert.deepEqual(await active(page), linked, 'Der eigene Zweig ist keine mögliche Führung');
  if (page.viewportSize().width > 500) {
    await clickLine();
    await page.keyboard.press('Delete');
    await checkChange('');
  }
}

async function verifyDetachedCard(page, child, post, linked) {
  await action(page, 'fit').click();
  for (let i = 0; i < 2; i++) await action(page, 'out').click();
  const start = await center(child);
  const zoom = (await child.boundingBox()).height / CARD.height;
  // Deliberately off the row grid, well below the last connected card.
  const dx = 63, dy = 193;
  await drag(page, child, { x: start.x + dx * zoom, y: start.y + dy * zoom }, async () => {
    await page.locator('.plane svg path').waitFor({ state: 'detached' });
    await page.locator('.drop-info').waitFor();
    assert.deepEqual(await active(page), linked);
    await photograph(page, 'verbindung-loesen');
  });
  const detached = await active(page);
  const free = detached.posts.find(item => item.id === post.id);
  assert.equal(free.parentId, '');
  assert.ok(Math.abs(free.x - post.x - dx) <= 3 && Math.abs(free.y - post.y - dy) <= 3,
    'Die gelöste Karte muss am Ablagepunkt bleiben');
  const rest = draft => draft.posts.filter(item => item.id !== post.id);
  assert.deepEqual(rest(detached), rest(linked));
  assert.equal(await page.locator('.plane svg path').count(), 0);
  await photograph(page, 'eigenstaendige-ebene');
  for (const [command, expected] of [['undo', linked], ['redo', detached], ['undo', linked]]) {
    await action(page, command).click();
    assert.deepEqual(await active(page), expected);
  }
}

async function verifyLayout(page, post, leader) {
  const role = card(page, post.id);
  const superior = card(page, leader.id);
  const parentOf = async () => (await active(page)).posts.find(item => item.id === post.id).parentId;
  await action(page, 'fit').click();
  const snap = page.locator('[data-role="snap"]');
  await snap.uncheck();
  const grip = action(role, 'select');
  const start = await center(grip);
  const dx = start.x > page.viewportSize().width / 2 ? -32 : 32;
  await drag(page, grip, { x: start.x + dx, y: start.y + 24 });
  const moved = (await active(page)).posts.find(item => item.id === post.id);
  assert.notEqual(moved.x, post.x);
  assert.notEqual(moved.y, post.y);
  assert.equal(moved.parentId, post.parentId, 'Freies Bewegen muss die Befehlskette erhalten');
  await action(page, 'undo').click();
  assert.deepEqual((await active(page)).posts.find(item => item.id === post.id), post);
  await action(page, 'redo').click();
  assert.deepEqual((await active(page)).posts.find(item => item.id === post.id), moved);
  await snap.check();

  await drag(page, action(role, 'connect'), action(superior, 'select'));
  assert.equal(await parentOf(), leader.id);
  await action(page, 'undo').click();
  assert.equal(await parentOf(), post.parentId);
  await action(page, 'redo').click();
  assert.equal(await parentOf(), leader.id);

  for (const direction of ['horizontal', 'vertical']) {
    await action(page, direction).click();
    const formation = await active(page);
    const child = formation.posts.find(item => item.id === post.id);
    const parent = formation.posts.find(item => item.id === leader.id);
    assert.equal(formation.orientation, direction);
    assert.equal(child.parentId, parent.id);
    assert.ok(direction === 'horizontal' ? child.x > parent.x : child.y > parent.y);
    await action(page, 'fit').click();
    await photograph(page, direction);
  }

  await action(superior, 'fold').click();
  await role.waitFor({ state: 'hidden' });
  assert.equal((await active(page)).posts.find(item => item.id === leader.id).collapsed, true);
  await action(page, 'expand').click();
  await role.waitFor();
  assert.equal(await parentOf(), leader.id);
}

async function download(page, type) {
  if (!await action(page, type).isVisible()) await action(page, 'files').click();
  const [file] = await Promise.all([page.waitForEvent('download'), action(page, type).click()]);
  assert.match(file.suggestedFilename(), /\.json$/i);
  const buffer = await readFile(await file.path());
  return { name: file.suggestedFilename(), mimeType: 'application/json', buffer };
}

async function upload(page, file) {
  if (!await action(page, 'import').isVisible()) await action(page, 'files').click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), action(page, 'import').click()]);
  await chooser.setFiles(file);
}

async function verifyCandidates(page, leader, post) {
  const people = page.locator('[data-role="people"]');
  const search = people.locator('[name="query"]');
  const roster = action(page, 'roster');
  const find = async (id, name) => {
    if (!await search.isVisible()) await roster.click();
    await search.fill(name);
    const result = people.locator(`[data-candidate-id="${id}"]`);
    await result.waitFor();
    assert.equal(await result.locator('strong').innerText(), name);
    return result;
  };

  await action(card(page, leader.id), 'select').click();
  if (await roster.isVisible()) await action(page, 'assign').tap();
  const arian = await find('person--haus-saethwyr--arian-saethwyr', 'Arian Saethwyr');
  await photograph(page, 'figurensuche');
  await arian.click();
  const assignments = async () => (await active(page)).posts.map(item => item.person?.name || '');
  assert.deepEqual(await assignments(), ['Arian Saethwyr', '', '']);

  if (!await search.isVisible()) await roster.click();
  await people.locator('summary').click();
  const availability = people.locator('[name="availability"]');
  await availability.selectOption('unassigned');
  assert.equal(await arian.count(), 0, 'Bereits zugeteilte Figur im Filter für freie Personen');
  await availability.selectOption('assigned');
  await arian.waitFor();
  await availability.selectOption('');
  await people.locator('summary').click();

  const nerys = await find('person--haus-macrell--nerys-macrell', 'Nerys Macrell');
  const seat = action(card(page, post.id), 'select');
  if (page.viewportSize().width > 500) {
    await drag(page, nerys.locator('[data-drag-handle]'), seat);
  } else {
    await page.locator('.people [data-action="close-panel"]').tap();
    await seat.tap();
    await action(page, 'assign').tap();
    await nerys.tap();
  }
  assert.deepEqual(await assignments(), ['Arian Saethwyr', 'Nerys Macrell', '']);
  await photograph(page, 'besetzt');
}

async function verifyReload(page) {
  const draft = await active(page);
  await page.reload();
  await card(page, draft.posts[0].id).waitFor();
  assert.deepEqual(await active(page), draft);
  for (const post of draft.posts.filter(item => item.person)) {
    const node = card(page, post.id);
    assert.ok((await node.textContent()).includes(post.person.name));
    const portraits = await node.locator('img').evaluateAll(imgs => imgs.map(i => decodeURIComponent(new URL(i.src).pathname)));
    assert.ok(portraits.some(path => path.endsWith(post.person.portrait)), post.person.name);
  }
  await photograph(page, 'neu-geladen');
}

async function checkTransfer(page) {
  const draft = await active(page);
  const file = await download(page, 'export');
  const data = JSON.parse(file.buffer);
  assert.deepEqual(data, { format: 'aleria-truppenwerkstatt', version: 1, formation: draft });
  const almanac = JSON.parse((await download(page, 'almanach')).buffer);
  const hierarchy = almanac.entry.pages.find(item => item.hierarchyPage)?.hierarchy;
  assert.ok(hierarchy, 'Dem Almanach-Modul fehlt die Hierarchieseite');
  const nodes = hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.equal(nodes.length, 3);
  assert.deepEqual(nodes.map(n => n.title).sort(), ['Torwache', 'Torwache', 'Wachhauptmann']);
  for (const post of draft.posts.filter(item => item.person)) {
    assert.equal(nodes.filter(n => n.subtitle === post.person.name).length, 1);
  }

  await upload(page, file);
  await page.waitForFunction(([key, oldId]) => JSON.parse(localStorage.getItem(key)).activeId !== oldId, [storageKey, draft.id]);
  const imported = await active(page);
  assert.notEqual(imported.id, draft.id);
  assert.deepEqual(imported.posts, draft.posts);
  assert.deepEqual(imported.roles, draft.roles);
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
  const after = await saved();
  assert.deepEqual(after.formations.find(f => f.id === draft.id), draft);

  data.formation.posts[0].parentId = data.formation.posts[1].id;
  await upload(page, { ...file, buffer: Buffer.from(JSON.stringify(data)) });
  await page.getByText(/Befehlskette enthält einen Kreis/).waitFor();
  assert.deepEqual(await saved(), after);
  await photograph(page, 'ungueltiger-import');
}

async function run(browser, viewport) {
  const context = await localContext(browser, viewport);
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) report.errors.push([response.status(), new URL(response.url()).pathname]);
  });
  try {
    await openWorkshop(page);
    await checkEditingSequence(page);
    await checkEditor(page);
    await checkTransfer(page);
    report.viewports.push(viewport);
  } catch (error) {
    await page.screenshot({ path: join(output, `${viewport.width}-fehler.png`) }).catch(() => {});
    throw error;
  } finally { await context.close(); }
}

let browser;
try {
  browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) await run(browser, viewport);
  assert.deepEqual(report.blocked, []);
  assert.deepEqual(report.errors, []);
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.failure = error.stack;
  throw error;
} finally {
  await browser?.close();
  await server.close();
  await writeFile(join(output, 'bericht.json'), JSON.stringify(report, null, 2));
  console.log(output, report.status);
}
