import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../modules/scene-time/scene-time-state.js', import.meta.url), 'utf8');
const model = readFileSync(new URL('../modules/scene-time/scene-timeline-model.js', import.meta.url), 'utf8');

function loadSceneTimeState() {
  const context = vm.createContext({
    console,
    globalThis: null,
    sanitizeImageSrc: value => value,
    sortCommentsByTimeline: comments => comments
  });
  context.globalThis = context;
  vm.runInContext(model, context);
  vm.runInContext(`${source}\n;globalThis.__sceneTimeTestApi = {
    buildSceneTimeline, getSceneAleriaDayIndex, isSceneTimeEventComment, timeline: AleriaSceneTimelineModel
  };`, context);
  return context.__sceneTimeTestApi;
}

test('eine gespeicherte Ankunft übernimmt die Uhrzeit ausschließlich in der Zielszene', () => {
  const { buildSceneTimeline, isSceneTimeEventComment } = loadSceneTimeState();
  const departureId = 'burg::session:tor';
  const targetId = 'burg::session:hof';
  const arrival = { entryId: targetId, serverCommitted: true, commentMode: 'scene-transition', sceneTransition: {
    source: { threadId: departureId }, target: { threadId: targetId },
    arrivalTime: { anchorDay: 1, anchorSeconds: 86398, calendarDay: 4, calendarDate: { year: 1740, month: 3, day: 12 } }
  } };
  const next = { commentMode: 'narrator', text: 'Der Hof liegt im Mondlicht.' };
  const [anchor, passage] = buildSceneTimeline([arrival, next]);
  assert.equal(isSceneTimeEventComment(arrival), false);
  assert.equal(anchor.startSeconds, 86398);
  assert.equal(anchor.durationSeconds, 0);
  assert.equal(anchor.aleriaDayIndex, 4);
  assert.equal(passage.endSeconds, 86403);
  assert.equal(passage.aleriaEndDayIndex, 5);
  assert.equal(buildSceneTimeline([{ ...arrival, entryId: departureId }, next]).at(-1).endSeconds, null);
});

test('frühere Zeitanker bleiben an ihrer Position, und eine bestätigte Ankunft kann danach vorwärts setzen', () => {
  const { timeline } = loadSceneTimeState();
  const marker = {
    id: 'frueher', commentMode: 'scene-time',
    sceneTimeEvent: { anchorDay: 1, anchorSeconds: 13000, calendarDay: 2 }
  };
  const arrival = { id: 'ankunft', entryId: 'target', localOnly: true, commentMode: 'scene-transition', sceneTransition: {
    target: { threadId: 'target' }, arrivalTime: { anchorDay: 2, anchorSeconds: 17, calendarDay: 3, calendarDate: null }
  } };
  const history = timeline.build([marker, arrival]);
  assert.equal(history[0].endSeconds, 13000);
  assert.equal(history[0].aleriaDayIndex, 2);
  assert.equal(history[1].endSeconds, 86417);
  assert.equal(history[1].aleriaDayIndex, 3);
  assert.equal(timeline.build([arrival], {
    pageTimeAnchors: new Map([['ankunft', { endSeconds: 13000, aleriaEndDayIndex: 2 }]])
  })[0].endSeconds, 86417);
});

test('unbestätigte oder ungültige Ankunftsdaten bleiben gewöhnliche Übergänge', () => {
  const { timeline } = loadSceneTimeState();
  const time = { anchorDay: 1, anchorSeconds: 0, calendarDay: 1, calendarDate: null };
  const arrival = { entryId: 'target', serverCommitted: true, commentMode: 'scene-transition', sceneTransition: {
    target: { threadId: 'target' }, arrivalTime: time
  } };
  assert.equal(timeline.build([arrival])[0].endSeconds, 0);
  assert.equal(timeline.getArrivalTime({ ...arrival, serverCommitted: false }), null);
  for (const invalid of [{ anchorDay: 0 }, { anchorDay: 1_000_001 }, { anchorSeconds: 86400 },
    { anchorSeconds: '0' }, { calendarDay: 1.5 }, { calendarDate: { year: 1740, month: 14, day: 1 } }]) {
    const comment = { ...arrival, sceneTransition: { ...arrival.sceneTransition, arrivalTime: { ...time, ...invalid } } };
    assert.equal(timeline.getArrivalTime(comment), null);
    assert.equal(timeline.build([comment])[0].endSeconds, null);
  }
});

test('ein normaler Zeitanker auf Uhrentag 2 erhöht das Aleria-Datum nicht', () => {
  const { buildSceneTimeline } = loadSceneTimeState();
  const [entry] = buildSceneTimeline([{
    commentMode: 'scene-time',
    sceneTimeEvent: {
      presetKey: 'morning',
      anchorDay: 2,
      anchorSeconds: 9 * 3600,
      segmentBreak: false
    }
  }]);
  assert.equal(entry.aleriaDayIndex, 1);
  assert.equal(entry.aleriaEndDayIndex, 1);
});

test('ein ausdrücklicher Tageswechsel erhöht das Aleria-Datum', () => {
  const { buildSceneTimeline } = loadSceneTimeState();
  const timeline = buildSceneTimeline([
    {
      commentMode: 'scene-time',
      sceneTimeEvent: { presetKey: 'morning', anchorDay: 1, anchorSeconds: 9 * 3600 }
    },
    {
      commentMode: 'scene-time',
      sceneTimeEvent: {
        presetKey: 'next-day',
        anchorDay: 2,
        anchorSeconds: 9 * 3600,
        segmentBreak: true
      }
    }
  ]);
  assert.equal(timeline[0].aleriaDayIndex, 1);
  assert.equal(timeline[1].aleriaDayIndex, 2);
});

test('ein Beitrag, der Mitternacht überschreitet, schreibt den Folgetag fest', () => {
  const { buildSceneTimeline } = loadSceneTimeState();
  const timeline = buildSceneTimeline([
    {
      commentMode: 'scene-time',
      sceneTimeEvent: { presetKey: 'night', anchorDay: 1, anchorSeconds: 86398 }
    },
    {
      commentMode: 'character',
      text: 'Ein kurzer Beitrag.'
    }
  ]);
  assert.equal(timeline[1].aleriaDayIndex, 1);
  assert.equal(timeline[1].aleriaEndDayIndex, 2);
});

test('Kalenderfortschritt berücksichtigt nur zusätzlich vergehende Uhrentage', () => {
  const { getSceneAleriaDayIndex } = loadSceneTimeState();
  const comments = [{
    commentMode: 'scene-time',
    sceneTimeEvent: {
      presetKey: 'morning',
      anchorDay: 2,
      anchorSeconds: 9 * 3600,
      segmentBreak: false
    }
  }];
  assert.equal(getSceneAleriaDayIndex(comments), 1);
  assert.equal(getSceneAleriaDayIndex(comments, 2), 1);
  assert.equal(getSceneAleriaDayIndex(comments, 3), 2);
});

test('Datumsauswahl setzt einen ausdrücklichen Kalendertag, auch ohne Tageswechsel-Preset', () => {
  const { buildSceneTimeline, getSceneAleriaDayIndex } = loadSceneTimeState();
  const comments = [{ sceneTimeEvent: { presetKey: 'morning', anchorDay: 4, anchorSeconds: 36000, calendarDay: 8 } }];
  assert.equal(buildSceneTimeline(comments)[0].aleriaDayIndex, 8);
  assert.equal(getSceneAleriaDayIndex(comments), 8);
});

test('Bearbeitete verbindliche Uhrzeit hat Vorrang vor älteren Uhrzeiten im Text', () => {
  const { buildSceneTimeline } = loadSceneTimeState();
  const [entry] = buildSceneTimeline([{ sceneTimeEvent: { presetKey: 'morning', anchorDay: 1, anchorSeconds: 43200, timeLabel: '09:00 Uhr' } }]);
  assert.equal(entry.startSeconds, 43200);
});
