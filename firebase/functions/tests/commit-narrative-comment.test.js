import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { narrativeCommentInternals, buildNarrativeCommentDocument, commitNarrativeCommentOperation } from '../src/comments/commit-narrative-comment.js';
import { normalizeCommentSceneStartDate } from '../src/comments/comment-scene-date.js';
import { database } from './fixtures/combat-transaction-database.js';

test('trade receipts cannot be forged through narrative comments, even as a nested segment', async () => {
  for (const metadata of [{ sceneTrade: { lines: [] } }, { commentSegments: [{ sceneTrade: { lines: [] } }] }]) {
    assert.equal(narrativeCommentInternals.containsPersistentMechanics(metadata), true);
    await assert.rejects(commitNarrativeCommentOperation({ auth: { uid: 'owner', token: {} }, data: { entryId: 'scene', text: 'Handel', metadata } }, { database: {} }), /Transaktion/);
  }
});

test('narrative comments reject nested state-changing mechanics', () => {
  assert.equal(narrativeCommentInternals.containsPersistentMechanics({
    commentSegments: [{ combatResolution: { resolutionId: 'forged' } }]
  }), true);
  assert.equal(narrativeCommentInternals.containsPersistentMechanics({
    commentSegments: [{ inventoryUse: { usageId: 'forged' } }]
  }), true);
});

test('skill results require their validator while ordinary dice events remain narrative audit data', () => {
  const metadata = {
    commentSegments: [{ skillResolution: { resolutionId: 'skill-1' } }],
    sceneDiceRoll: { total: 12 }
  };
  assert.equal(narrativeCommentInternals.containsPersistentMechanics(metadata), true);
  assert.equal(narrativeCommentInternals.containsImmutableAuditMechanics(metadata), true);
});

test('hidden skill challenges are immutable audit mechanics before resolution', () => {
  assert.equal(narrativeCommentInternals.containsImmutableAuditMechanics({
    commentSegments: [{ skillChallenge: { id: 'challenge-1', difficulty: 14 } }]
  }), true);
  assert.equal(narrativeCommentInternals.containsImmutableAuditMechanics({
    commentSegments: [{ text: 'Nur erzählerischer Text.' }]
  }), false);
});

test('scene time requires a bounded integer day', () => {
  const metadata = { sceneTimeEvent: { anchorDay: 3 } };
  assert.equal(narrativeCommentInternals.hasValidSceneDay(metadata), true);
  assert.equal(narrativeCommentInternals.hasValidSceneDay({ sceneTimeEvent: { anchorDay: 1.5 } }), false);
});

test('das gespeicherte Kommentar-Dokument enthaelt das Fazit-Objekt (Regression: fehlte bislang komplett)', () => {
  const fazit = { title: 'Fazit', lines: [{ id: 'line-1', kind: 'tokens', tokens: [{ id: 'token-1', kind: 'symbol', icon: '../IconOrdner/Plus.png', label: 'Test' }], text: '' }] };
  const request = { auth: { uid: 'user-1', token: { aleriaRole: 'player' } } };
  const document = buildNarrativeCommentDocument(
    { charName: 'Erzähler', text: 'Fazit', narrator: true, metadata: { commentMode: 'fazit', commentKind: 'narrator', fazit } },
    'entry-1',
    request,
    12345
  );
  assert.deepEqual(document.fazit, fazit);
});

test('ein fehlendes oder ungueltiges Fazit-Feld wird zu null statt zu einem Absturz', () => {
  const request = { auth: { uid: 'user-1', token: { aleriaRole: 'player' } } };
  const withoutFazit = buildNarrativeCommentDocument({ text: 'Text', metadata: {} }, 'entry-1', request, 1);
  assert.equal(withoutFazit.fazit, null);
  const withInvalidFazit = buildNarrativeCommentDocument({ text: 'Text', metadata: { fazit: 'not-an-object' } }, 'entry-1', request, 1);
  assert.equal(withInvalidFazit.fazit, null);
});

test('valid scene dates use the same calendar as the browser and retain only normalized date fields', () => {
  const browser = vm.createContext({});
  vm.runInContext(readFileSync(new URL('../../../AleriaAlmanach/modules/world-date/world-date-model.js', import.meta.url), 'utf8'), browser);
  for (const year of [1, 1740, 99999]) for (let month = 1; month <= 13; month++) for (const day of [1, 36]) {
    const date = { year, month, day };
    const normalized = normalizeCommentSceneStartDate({ ...date, unrelated: 'discard' });
    assert.deepEqual(normalized, date);
    assert.equal(browser.AleriaWorldDateModel.isValid(normalized), true);
    assert.deepEqual({ ...browser.AleriaWorldDateModel.normalize(normalized) }, normalized);
  }
});

test('the shared narrative document preserves a valid scene start date and drops invalid optional dates', () => {
  const request = { auth: { uid: 'player', token: {} } };
  const date = { year: 1740, month: 13, day: 36 };
  const document = buildNarrativeCommentDocument({ text: 'Wartet.', metadata: { sceneStartDateAleria: { ...date, unwanted: true } } }, 'scene', request, 1);
  assert.deepEqual(document.sceneStartDateAleria, date);
  for (const invalid of [undefined, null, '1740-3-9', [], {}, { year: '1740', month: 3, day: 9 },
    { year: 0, month: 3, day: 9 }, { year: 1740.5, month: 3, day: 9 },
    { year: Number.MAX_SAFE_INTEGER + 1, month: 3, day: 9 }, { year: Infinity, month: 3, day: 9 },
    { year: 1740, month: 14, day: 9 }, { year: 1740, month: 0, day: 9 },
    { year: 1740, month: 3.5, day: 9 }, { year: 1740, month: 3, day: 0 },
    { year: 1740, month: 3, day: 37 }, { year: 1740, month: 3, day: 9.5 }]) {
    const result = buildNarrativeCommentDocument({ text: 'Wartet.', metadata: { sceneStartDateAleria: invalid } }, 'scene', request, 1);
    assert.equal(result.sceneStartDateAleria, null);
  }
});

test('a committed scene comment restores its start date after reload without a module date', async () => {
  const db = database({});
  const date = { year: 1740, month: 3, day: 9 };
  const result = await commitNarrativeCommentOperation({ auth: { uid: 'player', token: {} },
    data: { entryId: 'scene', charName: 'Rianna Wyrm', text: 'Liest die Anzeigetafel.', metadata: { sceneStartDateAleria: date } }
  }, { database: db, now: 100 });
  const saved = db.data.get(`comments/${result.id}`);
  assert.deepEqual(saved.sceneStartDateAleria, date);
  assert.deepEqual([...db.data.keys()], [`comments/${result.id}`]);

  const browser = vm.createContext({});
  for (const filename of ['world-date-model.js', 'world-date-scene-default.js']) {
    vm.runInContext(readFileSync(new URL(`../../../AleriaAlmanach/modules/world-date/${filename}`, import.meta.url), 'utf8'), browser);
  }
  const restored = browser.AleriaSceneDateDefaults.resolve({ page: {}, threadId: 'scene' }, [JSON.parse(JSON.stringify(saved))]);
  assert.deepEqual({ ...restored }, date);
});

const transitionSource = 'arrival-fixture::session:source';
const transitionTarget = 'arrival-fixture::session:target';
const sceneDate = (day, month = 3, year = 1740) => ({ year, month, day });

function timedScene(entryId, { start, seconds, orderKey = 1, anchorDay = 1, calendarDay = 1 } = {}) {
  return {
    entryId, orderKey, serverCommitted: true, mechanicalAudit: true,
    sceneStartDateAleria: start,
    sceneTimeEvent: { anchorDay, anchorSeconds: seconds, calendarDay, segmentBreak: false }
  };
}

async function moveBetweenTestScenes(db, { metadata = {}, transition = {}, entryIds = [transitionSource, transitionTarget] } = {}) {
  const result = await commitNarrativeCommentOperation({
    auth: { uid: 'transition-player', token: {} },
    data: {
      entryIds, text: 'Die Reisenden erreichen den nächsten Raum.', narrator: true,
      metadata: {
        ...metadata,
        sceneTransition: {
          transitionId: 'clock-handoff', source: { threadId: transitionSource }, target: { threadId: transitionTarget },
          characters: [], ...transition
        }
      }
    }
  }, { database: db, now: 20 });
  assert.equal(result.ids.length, 2);
  const receipts = result.ids.map(id => db.data.get(`comments/${id}`));
  return { result, departure: receipts.find(row => row.entryId === transitionSource),
    arrival: receipts.find(row => row.entryId === transitionTarget) };
}

test('scene transition preserves the source and initializes only the target at the committed clock after midnight', async () => {
  const previous = {
    'comments/source-start': timedScene(transitionSource, { start: sceneDate(36, 13), seconds: 86398, anchorDay: 4, orderKey: 40 }),
    'comments/source-contribution': { entryId: transitionSource, serverCommitted: true, orderKey: 41,
      commentMode: 'character', text: 'Diese Handlung dauert fünf Sekunden.' },
    'comments/target-legacy': { entryId: transitionTarget, orderKey: 80, text: 'Älterer, undatierter Beitrag.' },
    [`comment_turns/${transitionSource}`]: { current: 'erdi', preserved: true },
    [`comment_turns/${transitionTarget}`]: { current: 'patrick', preserved: true },
    'characters/unrelated': { name: 'Nebenfigur', combatProfile: { hitPoints: { current: 7 } } }
  };
  const db = database(previous);
  const { result, departure, arrival } = await moveBetweenTestScenes(db, {
    // The target may be first in the request, and the proposed order may be stale.
    entryIds: [transitionTarget, transitionSource], metadata: { orderKey: 2 }
  });
  const currentDate = sceneDate(1, 1, 1741);
  assert.deepEqual(arrival.sceneTransition.arrivalTime,
    { anchorDay: 1, anchorSeconds: 3, calendarDay: 1, calendarDate: currentDate });
  assert.deepEqual(arrival.sceneStartDateAleria, currentDate);
  assert.equal(arrival.commentMode, 'scene-transition');
  assert.equal(arrival.commentKind, 'scene-transition-event');
  assert.equal(arrival.sceneTimeEvent, null);
  assert.equal(arrival.mechanicalAudit, false);
  assert.equal(departure.sceneTransition.arrivalTime, undefined);
  assert.equal(departure.sceneStartDateAleria, null);
  assert.equal(departure.sceneTimeEvent, null);
  assert.equal(departure.orderKey, 42);
  assert.equal(arrival.orderKey, 81);
  assert.deepEqual(result.profileUpdates, []);
  assert.deepEqual(result.mechanics.criticalLifecycle, []);
  assert.deepEqual([...db.data].filter(([key]) => Object.hasOwn(previous, key)), Object.entries(previous));
  assert.equal(db.data.size, Object.keys(previous).length + 2);
});

test('a later absolute source date advances a timed target even when its hour is earlier', async () => {
  const db = database({
    'comments/source-start': timedScene(transitionSource, { start: sceneDate(11), seconds: 8 * 3600 }),
    'comments/target-start': timedScene(transitionTarget, { start: sceneDate(10), seconds: 19 * 3600 })
  });
  const { arrival } = await moveBetweenTestScenes(db);
  assert.deepEqual(arrival.sceneTransition.arrivalTime,
    { anchorDay: 2, anchorSeconds: 8 * 3600, calendarDay: 2, calendarDate: sceneDate(11) });
  assert.deepEqual(arrival.sceneStartDateAleria, sceneDate(10));
});

test('a legacy scene clock visible before server commitment flags still carries over', async () => {
  const date = sceneDate(10);
  const db = database({
    'comments/old-narration': { entryId: transitionSource, ts: { seconds: 4 }, narrator: true, text: 'Es vergehen fünf Sekunden.' },
    'comments/old-time-marker': { entryId: transitionSource, ts: { seconds: 3 }, commentMode: 'scene-time',
      sceneStartDateAleria: date, sceneTimeEvent: { anchorDay: 1, anchorSeconds: 30, calendarDay: 1 } }
  });
  const { arrival, departure } = await moveBetweenTestScenes(db);
  assert.deepEqual(arrival.sceneTransition.arrivalTime,
    { anchorDay: 1, anchorSeconds: 35, calendarDay: 1, calendarDate: date });
  assert.deepEqual(arrival.sceneStartDateAleria, date);
  assert.equal(departure.orderKey, 4001);
});

test('a transition into a later timed target does not rewind its clock', async () => {
  const later = timedScene(transitionTarget, { start: sceneDate(11), seconds: 8 * 3600 });
  const db = database({
    'comments/source-start': timedScene(transitionSource, { start: sceneDate(10), seconds: 19 * 3600 }),
    'comments/target-start': later
  });
  const { arrival } = await moveBetweenTestScenes(db);
  assert.equal(arrival.sceneTransition.arrivalTime, undefined);
  assert.equal(arrival.sceneStartDateAleria, null);
  assert.deepEqual(db.data.get('comments/target-start'), later);
});

test('scene transitions ignore proposed arrival, generic time and start date fields', async () => {
  const forgedDate = sceneDate(1, 1, 9500);
  const db = database({});
  const { departure, arrival } = await moveBetweenTestScenes(db, {
    transition: { arrivalTime: { anchorDay: 80, anchorSeconds: 25, calendarDay: 50, calendarDate: forgedDate } },
    metadata: { sceneTimeEvent: { anchorDay: -1, anchorSeconds: 25 }, sceneStartDateAleria: forgedDate }
  });
  for (const receipt of [departure, arrival]) {
    assert.equal(receipt.sceneTransition.arrivalTime, undefined);
    assert.equal(receipt.sceneTimeEvent, null);
    assert.equal(receipt.sceneStartDateAleria, null);
    assert.equal(receipt.mechanicalAudit, false);
  }
  assert.equal(db.data.size, 2);
});

test('the last timed regular page supplies the departure clock, including midnight on a still empty page', async () => {
  const start = sceneDate(10);
  const midnight = sceneDate(11);
  const turns = {
    current: 'erdi', commentPageBundles: { schema: 'aleria.comment-page-bundles', version: 2, revision: 1, pages: [],
      regularPages: [{ id: 'later-page', title: 'Neuer Tag', after: { id: 'source-before', order: 2, time: 0, stable: true },
        time: { calendarDate: midnight, seconds: 0 } }] }
  };
  const db = database({
    'comments/source-before': { entryId: transitionSource, orderKey: 2, serverCommitted: true,
      commentMode: 'character', text: 'Der letzte Beitrag der alten Seite.' },
    [`comment_turns/${transitionSource}`]: turns
  });
  const { departure, arrival } = await moveBetweenTestScenes(db, {
    metadata: { sceneTransitionDateDefaults: { source: start, target: null } }
  });
  assert.deepEqual(arrival.sceneTransition.arrivalTime,
    { anchorDay: 1, anchorSeconds: 0, calendarDay: 1, calendarDate: midnight });
  assert.deepEqual(arrival.sceneStartDateAleria, midnight);
  assert.equal(departure.sceneTransition.arrivalTime, undefined);
  assert.deepEqual(db.data.get(`comment_turns/${transitionSource}`), turns);
  assert.equal(db.data.has(`comment_turns/${transitionTarget}`), false);
});
