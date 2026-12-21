import assert from 'node:assert/strict';
import test from 'node:test';
import { readArchiveRoute, archiveURL } from '../modules/archive/archive-route.js';
import { availableDirections } from '../../shared/handbook/navigation/reading-controls.mjs';
import { mountRegisterNavigation } from '../modules/item-register/item-register-navigation.js';

const start = new URL('https://example.test/AleriaAlmanach/AleriaAlmanach.html?ansicht=klassisch');

test('an archive path, entry and page survive a round trip without replacing the design', () => {
  const view = { tab: 'Völker', path: ['Cenyr', 'Bräuche & Riten'], reader: 'book', entry: 'tanz', pageIndex: 2 };
  const url = archiveURL(start, view);
  const route = readArchiveRoute(url);
  assert.equal(url.searchParams.get('ansicht'), 'klassisch');
  assert.equal(url.searchParams.get('page'), '3');
  assert.deepEqual(JSON.parse(route.path), view.path);
  assert.equal(route.entry, view.entry);
  assert.equal(route.pageIndex, view.pageIndex);
  assert.equal(route.tab, view.tab);
  assert.equal(route.reader, 'book');
  assert.equal(archiveURL(url, view).href, url.href);
  assert.equal(archiveURL(url, { tab: 'Alle' }).href, start.href);
});

test('direct links use a safe first page and keep unrelated parameters', () => {
  const url = new URL('?entry=ziel&thread=text&page=-7&ansicht=klassisch&route=1', start);
  assert.equal(readArchiveRoute(url).pageIndex, 0);
  assert.equal(readArchiveRoute(new URL('?page=Infinity', start)).pageIndex, 0);
  assert.equal(readArchiveRoute(new URL('?page=1.5', start)).pageIndex, 0);
  const next = archiveURL(url, { tab: 'Kreaturen' });
  assert.equal(next.search, '?ansicht=klassisch&route=1&tab=Kreaturen');
});

test('character groups follow their register and do not leak into unrelated tabs', () => {
  const url = archiveURL(new URL('?character=123&view=biography', start),
    { tab: 'Charaktere', group: 'Häuser', subgroup: 'Küste' });
  assert.equal(readArchiveRoute(url).group, 'Häuser');
  assert.equal(readArchiveRoute(url).subgroup, 'Küste');
  assert.equal(url.searchParams.has('character'), false);
  assert.equal(url.searchParams.has('view'), false);
  assert.equal(archiveURL(url, { tab: 'Magie', group: 'Häuser' }).search, '?tab=Magie');
});

test('both market addresses and character archive retain the underlying register', () => {
  for (const [hash, reader] of [['#markt', 'market'], ['#laender-ruestungen-waffen', 'market'], ['#charakterbogen-archiv', 'archive']]) {
    const url = archiveURL(new URL(hash, start), { tab: 'Spielbereich', reader });
    assert.equal(url.hash, hash);
    assert.equal(readArchiveRoute(url).reader, reader);
    assert.equal(readArchiveRoute(url).tab, 'Spielbereich');
    assert.equal(archiveURL(url, { tab: 'Alle' }).hash, '');
  }
});

test('an active form survives a cancelled market traversal', () => {
  const host = Object.assign(new EventTarget(), { location: new URL('#markt', start) });
  const calls = [];
  let editing = false;
  mountRegisterNavigation({ openSection: section => calls.push(section), close: () => calls.push('close'), isEditing: () => editing }, host);
  editing = true;
  host.location.hash = '';
  host.dispatchEvent(new Event('hashchange'));
  host.location.hash = '#markt';
  host.dispatchEvent(new Event('hashchange'));
  assert.deepEqual(calls, ['standard']);
  editing = false;
  host.location.hash = '';
  host.dispatchEvent(new Event('hashchange'));
  assert.deepEqual(calls, ['standard', 'close']);
});

test('a forward branch stays available when the browser has returned to the first page', () => {
  const host = { navigation: { currentEntry: { index: 0 }, canGoBack: false, canGoForward: true } };
  assert.deepEqual(availableDirections(host), { back: false, forward: true });
  assert.deepEqual(availableDirections({ history: { length: 1 } }), { back: false, forward: false });
});
