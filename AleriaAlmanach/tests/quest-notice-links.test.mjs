import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { noticeQuestHref } from '../../Anzeigetafeln/assets/js/links/notice-quest-links-model.mjs';
import { questMatches } from '../modules/quests/quest-model.js';
import { questsFromBoard } from '../modules/quests/quest-sources.js';

const config = { boardId: 'host', storage: { authoredNoticeSources: [{ boardId: 'source', publicationIds: ['order:one'] }] } };
const sheets = [
  { id: 'front', noticeGroupId: 'order:one', stackId: 'nail', title: 'Aushang', typ: 'text' },
  { id: 'back', noticeGroupId: 'order:one', stackId: 'nail', title: 'Auftrag', typ: 'quest' },
  { id: 'other', stackId: 'nail', title: 'Nachricht', typ: 'text' }
];

const stacks = new URL('../../Anzeigetafeln/assets/js/notes/notice-stacks.js', import.meta.url);
const boardScripts = {};
vm.runInNewContext(await readFile(stacks, 'utf8'), { window: boardScripts });

function splitPublication() {
  const notices = [
    { id: 'one', noticeGroupId: 'one', stackId: 'pin', title: 'Erster Auftrag', typ: 'quest',
      rewards: [{ kind: 'money', amount: 1, currency: 'silver' }] },
    { id: 'two', noticeGroupId: 'one', stackId: 'pin', title: 'Zweiter Auftrag', typ: 'quest',
      rewards: [{ kind: 'money', amount: 2, currency: 'silver' }] }
  ];
  assert.ok(boardScripts.TafelNoticeStacks.separate(notices, 'one'));
  return notices;
}

test('a detached front sheet cannot mix another publication into an existing claim or change its identity', () => {
  const [front, other] = splitPublication();
  for (const zettel of [[front, other], [other, front]]) {
    const before = structuredClone(zettel);
    const rows = questsFromBoard({ id: 'host' }, { zettel });
    assert.equal(rows.length, 1);
    const [quest] = rows;
    assert.equal(quest.id, 'notice:host:one');
    assert.deepEqual(quest.rewards, front.rewards);
    assert.deepEqual(quest.boardAvailability.notices.map(row => row.id), ['one']);
    assert.deepEqual(quest.links.notices, [{ boardId: 'host', noticeId: 'one' }]);
    assert.deepEqual(zettel, before);
  }
});

test('an unrelated detached sheet does not take the remaining quest title or its physical reverse link', () => {
  const [front, other] = splitPublication();
  const detached = { ...front, typ: 'text', rewards: [] };
  const [quest] = questsFromBoard({ id: 'host' }, { zettel: [detached, other] });
  assert.equal(quest.id, 'notice:host:one');
  assert.equal(quest.title, other.title);
  assert.deepEqual(quest.rewards, other.rewards);
  assert.deepEqual(quest.boardAvailability.notices.map(row => row.id), ['two']);
  assert.deepEqual(quest.links.notices, [{ boardId: 'host', noticeId: 'two' }]);
  assert.ok(questMatches(quest, '', { board: 'host', notice: 'one' }));
  assert.ok(questMatches(quest, '', { board: 'host', notice: 'two' }));
  assert.equal(noticeQuestHref(config, detached, [detached]), '');
});

test('all public sheets resolve to one source quest even without a sheet named after the publication', () => {
  const quests = questsFromBoard({ id: 'source' }, { zettel: sheets });
  assert.equal(quests.length, 1);
  const [quest] = quests;
  assert.equal(quest.id, 'notice:source:order:one');
  assert.deepEqual(quest.links.notices, [{ boardId: 'source', noticeId: 'front' }]);
  for (const sheet of sheets.slice(0, 2)) {
    const url = new URL(noticeQuestHref(config, sheet, sheets), 'https://example.test');
    const context = Object.fromEntries(url.searchParams);
    assert.deepEqual(context, { board: 'source', notice: 'order:one' });
    assert.ok(questMatches(quest, '', context));
    assert.ok(questMatches(quest, '', { ...context, notice: sheet.id }));
    assert.ok(questMatches({ id: 'run', questId: quest.id, links: quest.links }, '', context));
  }
  assert.equal(noticeQuestHref(config, sheets[2], sheets), '');
  assert.equal(questMatches(quest, '', { board: 'source', notice: 'other' }), false);
  assert.equal(questMatches(quest, '', { board: 'host', notice: 'order:one' }), false);
});

test('a notice filter cannot pair one board with the sheet of another', () => {
  const quest = { id: 'manual', links: { boards: ['a', 'b'], notices: [{ boardId: 'a', noticeId: 'sheet' }] } };
  assert.equal(questMatches(quest, '', { board: 'b', notice: 'sheet' }), false);
  assert.ok(questMatches(quest, '', { board: 'a', notice: 'sheet' }));
  assert.ok(questMatches(quest, '', { notice: 'sheet' }));
});

test('the board and journal share offer criteria and ignore private sheets even in editing mode', () => {
  for (const typ of ['quest', 'steckbrief', 'hilfsgesuch', 'reise', 'vermisst', 'gedenken', 'text']) {
    const sheet = { id: 'single', title: 'Aushang', typ };
    const hasQuest = questsFromBoard({ id: 'host' }, { zettel: [sheet] }).length === 1;
    assert.equal(Boolean(noticeQuestHref(config, sheet, [sheet])), hasQuest);
    assert.equal(hasQuest, !['text', 'gedenken'].includes(typ));
  }
  const reward = { id: 'reward', title: 'Aushang', typ: 'text', rewards: [{ kind: 'money', amount: 1, currency: 'silver' }] };
  assert.ok(noticeQuestHref(config, reward, [reward]));
  assert.equal(questsFromBoard({ id: 'host' }, { zettel: [reward] }).length, 1);
  const hidden = { ...sheets[1], secret: true };
  const mixed = [sheets[0], hidden];
  assert.equal(noticeQuestHref(config, sheets[0], mixed), '');
  assert.equal(noticeQuestHref(config, hidden, [hidden, sheets[1]]), '');
  assert.deepEqual(questsFromBoard({ id: 'source' }, { zettel: mixed }), []);
});

test('the reader links only the selected publication when several share one nail', async t => {
  const links = [];
  const zettel = [...sheets, ...splitPublication()];
  const actions = { set innerHTML(_) { links.length = 0; }, append(node) { links.push(node); } };
  const card = { style: { removeProperty() {} }, setAttribute() {}, classList: { toggle() {} } };
  const modal = { classList: { contains: () => false, add() {} } };
  const nodes = { 'scroll-actions': actions, 'scroll-card': card, 'scroll-mo': modal };
  const board = {
    ...boardScripts, TAFEL_CONFIG: config, addEventListener() {},
    TafelRuntime: { state: () => ({ zettel }), isEditMode: () => false, esc: String },
    TafelZettelViews: { renderLive: () => '' }, TafelZettelConfig: { readerWidthOverride: () => '' },
    TafelNoticeTypography: { mount: () => () => {} }, TafelNoticeTextLayout: { observe: () => () => {} }
  };
  const previous = { window: globalThis.window, document: globalThis.document };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  globalThis.window = board;
  globalThis.document = { getElementById: id => nodes[id] || {}, createElement: () => ({}), querySelector: () => ({ focus() {} }) };
  await import('../../Anzeigetafeln/assets/js/notes/notice-reader.js');
  board.TafelNoticeReader.open('front');
  assert.equal(links[0].href, '/AleriaAlmanach/quests.html?board=source&notice=order%3Aone');
  assert.equal(links[0].rel, 'noopener');
  board.TafelNoticeReader.select('back');
  assert.equal(links.length, 1);
  board.TafelNoticeReader.select('other');
  assert.equal(links.length, 0);
  board.TafelNoticeReader.open('two');
  assert.match(links[0].textContent, /Geteilte Kennung/);
  assert.equal(links[0].href, '/AleriaAlmanach/quests.html?board=host&notice=one');
  board.TafelNoticeReader.select('one');
  assert.doesNotMatch(links[0].textContent, /Geteilte Kennung/);
  assert.equal(links[0].href, '/AleriaAlmanach/quests.html?board=host&notice=one');
});
