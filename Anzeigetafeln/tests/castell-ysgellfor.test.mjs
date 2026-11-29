import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { FLEISCHSAMMLER_CASES } from '../../AleriaAlmanach/modules/fleischsammler-report/case-records.mjs';

const directory = 'Cenyr/celtigerns-wacht/llamrais-ankunft/bannkreis-gwynthor/castell-ysgellfor';
const boardId = 'cenyr-celtigerns-wacht-llamrais-ankunft-bannkreis-gwynthor-castell-ysgellfor-anzeigetafel';
const sharedPublicationIds = ['gwynthor-egon-schwarze-zitteraale-gesucht', 'gwynthor-fleischsammler'];
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));
const fromSandbox = value => JSON.parse(JSON.stringify(value));
const registry = vm.createContext({ window: {} });
vm.runInContext(read('tafeln.registry.js'), registry);
vm.runInContext(read(`${directory}/tafel.config.js`), registry);
const config = registry.window.TAFEL_CONFIG;
const authored = json(config.storage.authoredNoticesPath);

test('the notice board is registered directly at Caer Ysgellfor', () => {
  const board = registry.window.TafelRegistry.byId(boardId);
  assert.equal(board.status, 'active');
  assert.equal(config.boardId, board.id);
  assert.equal(config.storage.dataPath, board.dataPath);
  assert.deepEqual(fromSandbox(board.hierarchy.at(-1)), { level: 'settlement', slug: 'caer-ysgellfor', title: 'Caer Ysgellfor' });
  assert.equal(board.title, 'Anzeigetafel von Caer Ysgellfor');
  assert.equal(config.title, board.title);
  assert.equal(config.boardComposition.background, 'assets/images/boards/caer-ysgellfor-innenhof-v1.webp');
  assert.equal(config.images.board, config.boardComposition.background);
  assert.equal(board.images.board, config.boardComposition.background);

  assert.deepEqual(authored.zettel.filter(notice => notice.typ !== 'gedenken').map(({ title }) => title), [
    'Eine Ledermappe am Brunnen',
    'Ein Wagen für die Fuhre nach Gwynthor',
    'Zwei Helfer für den Feldgraben',
    'Mit den Wagen nach Bronhir',
  ]);

  const layout = json(config.boardComposition.presetPath).layout;
  const assets = new Set(json('assets/data/board-art-catalog.json').posters.map(asset => asset.id));
  const publicIds = [...sharedPublicationIds, ...authored.zettel.map(notice => notice.id)];
  assert.deepEqual(layout.posters.map(poster => poster.noticeId).sort(), publicIds.sort());
  assert.ok(layout.posters.every(poster => assets.has(poster.assetId) && poster.pin.enabled));
  const memorialPoster = layout.posters.find(poster => poster.noticeId === 'castell-ysgellfor-im-gedenken');
  assert.equal(memorialPoster.id, 'castell-ysgellfor-gedenkblatt');
  assert.equal(memorialPoster.assetId, 'ysgellfor-gedenkblatt-v1');
});

test('Caer Ysgellfor serves both canonical Gwynthor publications with all sheets and preserves their data', async () => {
  assert.equal(config.storage.authoredNoticeSources.length, 1);
  const source = config.storage.authoredNoticeSources[0];
  const canonicalBoard = registry.window.TafelRegistry.byId(source.boardId);
  assert.ok(source.path.startsWith(`${canonicalBoard.folder}/`));
  assert.deepEqual(fromSandbox(source.publicationIds), sharedPublicationIds);
  const canonical = json(source.path);
  const requests = [];
  const fetch = async (path, options) => {
    requests.push({ path, method: options.method || 'GET' });
    const pack = json(path);
    if (path === source.path) {
      pack.zettel.push({ id: 'test-secret', noticeGroupId: sharedPublicationIds[0], secret: true });
      pack.updates = [{ id: 'test-update' }];
      pack.boardBindings = [{ id: 'test-binding' }];
    }
    return { ok: true, json: async () => pack };
  };
  const context = vm.createContext({ window: {}, fetch });
  vm.runInContext(read('assets/js/data/authored-notices.js'), context);
  vm.runInContext(read('assets/js/notes/notice-stacks.js'), context);

  const noticesApi = context.window.TafelAuthoredNotices;
  const sourcePacks = await noticesApi.load(config.storage.authoredNoticesPath, config.storage.authoredNoticeSources);
  const combined = fromSandbox(sourcePacks);
  const selected = canonical.zettel.filter(row => !row.secret && sharedPublicationIds.includes(row.noticeGroupId || row.id));
  assert.deepEqual(combined.zettel, [...authored.zettel, ...selected]);
  assert.deepEqual(combined.updates, []);
  assert.deepEqual(combined.boardBindings, []);
  assert.deepEqual(requests, [config.storage.authoredNoticesPath, source.path].map(path => ({ path, method: 'GET' })));

  const loaded = noticesApi.merge(json(config.storage.dataPath).state, sourcePacks);
  const publications = fromSandbox(context.window.TafelNoticeStacks.publications(loaded.zettel));
  assert.equal(publications.length, 7);
  assert.deepEqual(sharedPublicationIds.map(id => publications.find(row => row.id === id).notices.length), [7, 4]);
});

test('the memorial covers all cases in Meredydds report and distinguishes recovered dead from open searches', () => {
  const memorials = authored.zettel.filter(row => row.typ === 'gedenken');
  assert.equal(memorials.length, 1);
  const [memorial] = memorials;
  assert.match(memorial.verfasserName, /Neddyr/);
  assert.equal(memorial.untertitel, 'Ein Gedenkschreiben der Burgkapelle von Caer Ysgellfor');
  assert.equal(memorial.table.find(row => row.k === 'Ausgestellt von').v, 'Abaelen, Burgkaplan von Caer Ysgellfor');
  assert.match(memorial.text, /Elf Tote wurden geborgen/);
  assert.match(memorial.text, /fünf offene Suchfälle/);

  const recovered = FLEISCHSAMMLER_CASES.filter(row => row.kind === 'recovered');
  const missing = FLEISCHSAMMLER_CASES.filter(row => row.kind === 'unrecovered');
  assert.equal(memorial.personen.length, FLEISCHSAMMLER_CASES.length);
  assert.equal(new Set(memorial.personen.map(person => person.title)).size, FLEISCHSAMMLER_CASES.length);
  const fields = person => Object.fromEntries(person.table.map(row => [row.k, row.v]));
  const recoveredEntries = memorial.personen.slice(0, recovered.length);
  recoveredEntries.forEach((person, index) => {
    const subject = recovered[index];
    assert.equal(person.untertitel, 'Tot · geborgen');
    const facts = fields(person);
    assert.equal(facts.Alter, `${subject.provisionalIdentity ? 'Etwa ' : ''}${subject.age} Jahre`);
    assert.match(facts.Verbleib, /^Geborgen\./);
    assert.ok(facts.Bestattung);
    assert.ok(person.text.startsWith('<p>'));
    if (subject.provisionalIdentity) {
      assert.doesNotMatch(person.title, new RegExp(subject.name, 'i'));
      assert.equal(facts.Heimat, 'Unbekannt');
      assert.equal(facts.Tod, 'Bestätigt. Der Todestag ist unbekannt.');
      assert.match(person.portrait, /\/unbekannt-v1\.webp$/);
    } else {
      assert.equal(person.title, subject.name);
      assert.match(facts.Tod, /^1740\./);
      assert.match(person.portrait, /-v2\.webp$/);
    }
  });
  const expectedSites = [/östlich des Marchwern-Gestüts/i, /nördlich des Tirfelyn-Hofs/i,
    /südöstlich des Brauerhofs/i, /Feldzufahrt/i, /südlichen Landweg/i];
  const missingEntries = memorial.personen.slice(recovered.length);
  assert.equal(missingEntries.length, missing.length);
  missingEntries.forEach((person, index) => {
    assert.match(missing[index].place, expectedSites[index]);
    assert.equal(person.untertitel, 'Vermisst · möglicher Fall');
    const facts = fields(person);
    assert.ok(facts.Fundstelle, person.title);
    assert.match(facts.Verbleib, /^Niemand gefunden\./);
    assert.equal(facts.Tod, 'Nicht bestätigt.');
    assert.equal(facts.Bestattung, undefined);
    assert.equal(person.portrait, undefined);
  });
  const lleian = fields(recoveredEntries.find(person => person.title === 'Lleian Dolweth'));
  assert.match(lleian.Tod, /Wenige Tage vor Meredydds Bericht/);
  const ceridwen = fields(recoveredEntries.find(person => person.title === 'Ceridwen Tirfelyn'));
  assert.match(ceridwen.Tod, /Wenige Wochen vor Meredydds Bericht/);
});

test('the chapel records completed burials before publication and a single upcoming burial', () => {
  const memorial = authored.zettel.find(row => row.typ === 'gedenken');
  const calendarContext = vm.createContext({});
  vm.runInContext(read('../AleriaAlmanach/modules/core/aleria-calendar.js'), calendarContext);
  const calendar = calendarContext.AleriaCalendar;
  assert.deepEqual(memorial.publishedOn, { year: 1740, month: 3, day: 9 });
  const publicationDay = calendar.ordinal(memorial.publishedOn);
  const burials = memorial.personen
    .filter(person => person.untertitel === 'Tot · geborgen')
    .map(person => {
      const burial = person.table.find(row => row.k === 'Bestattung').v;
      const match = /^(Beigesetzt am|In Vorbereitung · Beisetzung am) (\d+)\. (\p{L}+) (\d{4})\.$/u.exec(burial);
      assert.ok(match, person.title);
      const [, status, day, month, year] = match;
      const burialDay = calendar.ordinal({ day, month: calendar.months.indexOf(month) + 1, year });
      assert.ok(burialDay, person.title);
      return { title: person.title, burialDay, inPreparation: status === 'In Vorbereitung · Beisetzung am' };
    });
  const upcoming = burials.filter(burial => burial.inPreparation);
  assert.deepEqual(upcoming, [{ title: 'Lleian Dolweth', burialDay: publicationDay + 1, inPreparation: true }]);
  const completed = burials.filter(burial => !burial.inPreparation);
  assert.equal(completed.length, 10);
  assert.ok(completed.every(burial => burial.burialDay < publicationDay));
  const dateOf = title => completed.find(burial => burial.title === title).burialDay;
  assert.ok(dateOf('Catrin Bragwen') < dateOf('Morwen Eiddfer'));
  assert.ok(dateOf('Ceridwen Tirfelyn') < publicationDay - 2 * calendar.daysPerWeek);
});

test('the memorial resolves all selected portraits and chapel artwork from the board viewer URL', () => {
  const memorial = authored.zettel.find(row => row.typ === 'gedenken');
  const viewer = new URL('../tafel.html', import.meta.url);
  const repository = new URL('../../', import.meta.url);
  const media = new Set([memorial.verfasser, memorial.emblem, memorial.unterschrift, memorial.siegel,
    ...memorial.personen.map(person => person.portrait).filter(Boolean),
    'assets/images/notice-types/gedenken-v1.webp']);
  assert.equal(media.size, 12);
  for (const path of media) {
    const url = path.startsWith('/') ? new URL(path.slice(1), repository) : new URL(path, viewer);
    const bytes = readFileSync(url);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', path);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', path);
  }
});
