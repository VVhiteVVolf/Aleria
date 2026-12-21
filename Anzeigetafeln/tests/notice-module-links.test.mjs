import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { NOTICE_MODULE_REFERENCES, moduleHref, moduleMentions, normalizeModuleHref } from '../assets/js/links/notice-module-links-model.mjs';

const base = 'https://aleria.test/Anzeigetafeln/tafel.html';
const registerSplit = readFileSync(new URL('../../AleriaAlmanach/modules/archive/archive-register-split.js', import.meta.url), 'utf8');
test('only safe local Almanach entry links survive normalization', () => {
  const expected = '/AleriaAlmanach/AleriaAlmanach.html?entry=lothaires-arkaneum';
  assert.equal(moduleHref('lothaires-arkaneum'), expected);
  assert.equal(normalizeModuleHref(expected, base), expected);
  assert.equal(normalizeModuleHref('../AleriaAlmanach/AleriaAlmanach?entry=lothaires-arkaneum&extra=ignored#x', base), expected);
  for (const url of ['javascript:alert(1)', 'data:text/html,bad', '//elsewhere.test/AleriaAlmanach/AleriaAlmanach.html?entry=x',
    '/other.html?entry=x', '/AleriaAlmanach/AleriaAlmanach.html?entry=%3Cscript%3E', '/AleriaAlmanach/AleriaAlmanach.html', '']) {
    assert.equal(normalizeModuleHref(url, base), '', url);
  }
});

test('mentions prefer complete names, preserve spelling and punctuation and reveal no unnamed lender', () => {
  const text = 'Lothaires Arkaneum, das Badehaus und Zum Kleinen Durst. Ein Geld- und Pfandverleiher; keine Arkaneumsware.';
  assert.deepEqual(moduleMentions(text).map(match => [match.text, match.id]), [
    ['Lothaires Arkaneum', 'lothaires-arkaneum'], ['Badehaus', 'gwynthor-badehaus-fontani'], ['Zum Kleinen Durst', 'gwynthor-zum-kleinen-durst'],
  ]);
  assert.equal(moduleMentions('Schwarzen Zitteraalen')[0].id, 'schwarze-zitteraale');
  assert.equal(moduleMentions('HALDOR TORVIK')[0].text, 'HALDOR TORVIK');
  assert.deepEqual(moduleMentions('Der Verleiher, das Haus und die Stadtwache.'), []);
});

test('all automatic destinations belong to existing canonical modules', () => {
  const sources = ['arkaneum/arkaneum-data.js', 'kleiner-durst/durst-data.js', 'gwynthor-heime/homes-data.js',
    'gwynthor-bathhouse/bathhouse-data.js', 'rote-klaue/klaue-data.js', 'schwarze-zitteraale/zitteraale-data.js']
    .map(file => readFileSync(new URL(`../../AleriaAlmanach/modules/${file}`, import.meta.url), 'utf8')).join('\n');
  for (const reference of NOTICE_MODULE_REFERENCES) assert.ok(sources.includes(`"id": "${reference.id}"`), reference.id);
});

const archive = new URL('../../AleriaAlmanach/', import.meta.url);
const { buildSync } = createRequire(new URL('package.json', archive))('esbuild');
const historyScript = buildSync({
  entryPoints: [fileURLToPath(new URL('modules/archive/archive-history.js', archive))],
  bundle: true, format: 'iife', platform: 'browser', write: false,
  define: { 'import.meta.url': JSON.stringify(new URL('/shared/handbook/navigation/reading-controls.mjs', base).href) }
}).outputFiles[0].text;
const routing = readFileSync(new URL('modules/comments/comments-routing.js', archive), 'utf8');

// Load the browser entry point with its actual imports, isolated from other test cases.
function prepareArchive(search, overrides) {
  const location = new URL('/AleriaAlmanach/AleriaAlmanach.html' + search, base);
  const history = { state: { existing: true }, replaceState(state) { this.state = state; } };
  let ready;
  const window = {
    location, history, dispatchEvent() {},
    addEventListener(name, callback, options) {
      if (name !== 'almanach:app-ready') return;
      assert.equal(options.once, true);
      assert.equal(ready, undefined);
      ready = callback;
    },
    AleriaCreatures: overrides.AleriaCreatures
  };
  const document = {
    querySelector: () => null,
    getElementById: id => id === 'modal-body' ? { addEventListener() {} } : null
  };
  const errors = [];
  vm.runInNewContext([registerSplit, routing, historyScript].join('\n;'), {
    URL, URLSearchParams, Event, window, location, document, history,
    currentEntry: null, _activeTab: 'Alle', getActiveArchivePath: () => [],
    archivePathsEqual: () => true, decodeArchivePathData: () => [],
    showAppStatus: message => errors.push(message), ...overrides
  });
  return async () => {
    ready();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(errors, []);
    assert.equal(history.state.existing, true);
  };
}

test('archive entry links open only after startup, through existing navigation, without changing other state', async () => {
  for (const [search, expected] of [['?entry=lothaires-arkaneum', ['lothaires-arkaneum']], ['', []]]) {
    const opened = [];
    const start = prepareArchive(search, { openArchiveEntryById: id => opened.push(id) });
    assert.deepEqual(opened, []);
    await start();
    assert.deepEqual(opened, expected);
  }
  const shell = readFileSync(new URL('AleriaAlmanach.html', archive), 'utf8');
  const splitIndex = shell.indexOf('archive-register-split.js');
  const historyIndex = shell.indexOf('type="module" src="./modules/archive/archive-history.js');
  assert.ok(splitIndex >= 0 && splitIndex < historyIndex && historyIndex < shell.indexOf('src="./app.js'));
});

test('quest links select actual session pages and open only existing saved character or creature sheets', async () => {
  const entry = {
    id: 'inn', pages: [{ sessionPage: true, commentThreadKey: 'one' }, { sessionPage: true, commentThreadKey: 'two' }],
    commentThreadAliases: [{ from: 'old-inn::session:two', to: 'inn::session:two' }]
  };
  for (const [search, expected] of [
    ['?entry=inn&thread=inn%3A%3Asession%3Atwo', ['module', 'inn', 1]],
    ['?entry=old-inn&thread=old-inn%3A%3Asession%3Atwo', ['module', 'inn', 1]],
    ['?character=mara', ['character', 'mara']],
    ['?creature=hanno', ['creature', 'hanno']],
    ['?character=unknown', ['status', 'info']],
    ['?creature=unknown', ['status', 'info']]
  ]) {
    const calls = [];
    const start = prepareArchive(search, {
      findCurrentSectionByEntryId: () => ({ entry }), getValidSections: () => [{ entries: [entry] }],
      getPages: entry => entry.pages, openArchiveEntryById: (id, options) => calls.push(['module', id, options.pageIndex]),
      loadCharacters: async () => {}, getCharacterById: id => id === 'mara' && { id },
      openCharProfile: id => calls.push(['character', id]),
      AleriaCreatures: { reload: async () => {}, getById: id => id === 'hanno' && { id }, open: id => calls.push(['creature', id]) },
      showAppStatus: (_, type) => calls.push(['status', type])
    });
    assert.deepEqual(calls, []);
    await start();
    assert.deepEqual(calls, [expected]);
  }
});
