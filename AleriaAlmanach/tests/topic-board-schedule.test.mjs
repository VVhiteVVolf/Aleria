import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function loadSchedule() {
  const context = vm.createContext({ console, Date, Math });
  for (const relativePath of [
    '../modules/world-date/world-date-model.js',
    '../modules/topic-board/topic-board-travel.js',
    '../modules/topic-board/topic-board-schedule.js'
  ]) {
    vm.runInContext(fs.readFileSync(new URL(relativePath, import.meta.url), 'utf8'), context);
  }
  return context;
}

function loadScheduleUi() {
  const context = vm.createContext({
    console,
    Date,
    Math,
    AleriaWorldDateStore: {
      getState: () => ({ date: { year: 1740, month: 3, day: 9 } })
    }
  });
  for (const relativePath of [
    '../modules/core/aleria-calendar.js',
    '../modules/world-date/world-date-model.js',
    '../modules/topic-board/topic-board-travel.js',
    '../modules/topic-board/topic-board-schedule.js',
    '../modules/topic-board/topic-board-schedule-ui.js'
  ]) {
    vm.runInContext(fs.readFileSync(new URL(relativePath, import.meta.url), 'utf8'), context);
  }
  return context;
}

function loadCompletePlanningEditorUi() {
  const context = vm.createContext({
    console,
    Date,
    Math,
    AleriaWorldDateStore: {
      getState: () => ({ date: { year: 1740, month: 3, day: 9 } })
    }
  });
  for (const relativePath of [
    '../modules/core/aleria-calendar.js',
    '../modules/world-date/world-date-model.js',
    '../modules/topic-board/topic-board-travel.js',
    '../modules/topic-board/topic-board-schedule.js',
    '../modules/topic-board/topic-board-model.js',
    '../modules/topic-board/topic-board-travel-ui.js',
    '../modules/topic-board/topic-board-schedule-ui.js',
    '../modules/topic-board/topic-board-ui.js'
  ]) {
    vm.runInContext(fs.readFileSync(new URL(relativePath, import.meta.url), 'utf8'), context);
  }
  return context;
}

test('ein allgemeiner Termin berechnet sein inklusives Enddatum', () => {
  const context = loadSchedule();
  const schedule = vm.runInContext(`AleriaTopicBoardSchedule.normalize({
    startDate: { year: 1740, month: 3, day: 35 },
    durationDays: 3
  })`, context);

  assert.deepEqual({ ...schedule.endDate }, { year: 1740, month: 4, day: 1 });
  assert.equal(schedule.effectiveDurationDays, 3);
  assert.equal(schedule.durationSource, 'manual');
});

test('eine Reisezeit ersetzt die allgemeine Dauer und berechnet die Ankunft', () => {
  const context = loadSchedule();
  const result = vm.runInContext(`(() => {
    const travel = AleriaTopicBoardTravel.normalize({
      enabled: true,
      manualTravelDays: 4,
      restDays: 1,
      departureDate: { year: 1740, month: 3, day: 34 }
    });
    return AleriaTopicBoardSchedule.normalize({
      startDate: { year: 1740, month: 3, day: 34 },
      durationDays: 2
    }, { travel });
  })()`, context);

  assert.equal(result.effectiveDurationDays, 5);
  assert.equal(result.durationSource, 'travel');
  assert.deepEqual({ ...result.endDate }, { year: 1740, month: 4, day: 3 });
});

test('Termine kennen bevorstehend, laufend und überfällig relativ zum Seitendatum', () => {
  const context = loadSchedule();
  const states = vm.runInContext(`(() => {
    const schedule = AleriaTopicBoardSchedule.normalize({
      startDate: { year: 1740, month: 3, day: 12 },
      durationDays: 3
    });
    return [
      AleriaTopicBoardSchedule.getTiming(schedule, { year: 1740, month: 3, day: 9 }),
      AleriaTopicBoardSchedule.getTiming(schedule, { year: 1740, month: 3, day: 13 }),
      AleriaTopicBoardSchedule.getTiming(schedule, { year: 1740, month: 3, day: 16 })
    ];
  })()`, context);

  assert.deepEqual(Array.from(states, state => state.state), ['upcoming', 'active', 'overdue']);
  assert.equal(states[0].daysUntilStart, 3);
  assert.equal(states[1].daysUntilEnd, 1);
});

test('das Kalenderblatt zeigt Tag und Monatsnamen und behält das vollständige Datum zum Vorlesen', () => {
  const { renderBadge } = loadScheduleUi().AleriaTopicBoardScheduleUI;
  const badge = renderBadge({ startDate: { year: 1740, month: 3, day: 10 } });
  assert.match(badge, /topic-board-schedule-calendar" aria-hidden="true">10<\/span>/);
  assert.match(badge, /Morgen fällig/);
  assert.match(badge, /topic-board-visually-hidden">10\. Lichtkehr 1740</);
  assert.match(badge, /<small aria-hidden="true">Lichtkehr 1740</);
  assert.doesNotMatch(badge, />M3</);
});

test('offene und archivierte Ideen haben eigene Zeichen und erhalten kein fiktives Datum', () => {
  const { renderBadge } = loadScheduleUi().AleriaTopicBoardScheduleUI;
  const open = renderBadge({});
  const past = renderBadge({}, { archived: true });
  assert.match(open, /data-topic-sign="draft"/);
  assert.match(open, /Termin offen/);
  assert.match(past, /data-topic-sign="check"/);
  assert.match(past, /Ohne festen Termin/);
  assert.doesNotMatch(open + past, /topic-board-schedule-calendar|1740/);
});

test('der Editor startet am Seitendatum und bietet relative Schnelltermine', () => {
  const context = loadScheduleUi();
  const markup = vm.runInContext('AleriaTopicBoardScheduleUI.renderEditor()', context);

  assert.match(markup, /name="scheduleStartDay"[^>]*value="9"/);
  assert.match(markup, /name="scheduleStartMonth"[^>]*value="3"/);
  assert.match(markup, /data-topic-board-schedule-offset="4"/);

  const target = vm.runInContext(`(() => {
    const form = {
      elements: {
        scheduleStartDay: { value: '' },
        scheduleStartMonth: { value: '' },
        scheduleStartYear: { value: '' },
        scheduleDurationDays: { value: '' }
      },
      querySelector: () => null
    };
    AleriaTopicBoardScheduleUI.setOffset(form, 4);
    return {
      day: form.elements.scheduleStartDay.value,
      month: form.elements.scheduleStartMonth.value,
      year: form.elements.scheduleStartYear.value
    };
  })()`, context);

  assert.deepEqual({ ...target }, { year: 1740, month: 3, day: 13 });
});

test('gespeicherte Ideen behalten ihren offenen Termin beim erneuten Bearbeiten', () => {
  const context = loadScheduleUi();
  const markup = vm.runInContext(`AleriaTopicBoardScheduleUI.renderEditor({
    startDate: { year: null, month: null, day: null }
  })`, context);
  assert.match(markup, /name="scheduleUnscheduled"[^>]*checked/);
  assert.match(markup, /name="scheduleStartDay"[^>]*value=""[^>]*disabled/);
  assert.doesNotMatch(markup, /name="scheduleStartDay"[^>]*required/);
  assert.match(markup, /Termin noch offen/);
});

test('offener Termin deaktiviert Datumsvalidierung, relative Schnelltermine aktivieren sie wieder', () => {
  const context = loadScheduleUi();
  const result = vm.runInContext(`(() => {
    const summary = { innerHTML: '', dataset: {} };
    const form = {
      elements: {
        scheduleUnscheduled: { checked: true },
        scheduleStartDay: { value: '15' },
        scheduleStartMonth: { value: '3' },
        scheduleStartYear: { value: '1740' },
        scheduleDurationDays: { value: '2' }
      },
      querySelector: selector => selector === '[data-topic-board-schedule-summary]' ? summary : null
    };
    AleriaTopicBoardScheduleUI.refresh(form);
    const unscheduled = AleriaTopicBoardScheduleUI.collect(form);
    const disabled = form.elements.scheduleStartDay.disabled;
    const required = form.elements.scheduleStartDay.required;
    const summaryMarkup = summary.innerHTML;
    AleriaTopicBoardScheduleUI.setOffset(form, 2);
    return {
      unscheduled, disabled, required, summaryMarkup,
      rescheduled: AleriaTopicBoardScheduleUI.collect(form),
      checked: form.elements.scheduleUnscheduled.checked,
      reenabled: !form.elements.scheduleStartDay.disabled && form.elements.scheduleStartDay.required
    };
  })()`, context);
  assert.equal(result.unscheduled.startDate.year, null);
  assert.equal(result.unscheduled.endDate, null);
  assert.equal(result.unscheduled.durationDays, 2);
  assert.equal(result.disabled, true);
  assert.equal(result.required, false);
  assert.match(result.summaryMarkup, /Termin noch offen/);
  assert.equal(result.rescheduled.startDate.day, 11);
  assert.equal(result.checked, false);
  assert.equal(result.reenabled, true);
});

test('eine Reiseidee ohne Termin behält Route und Dauer, aber erhält keine erfundene Abfahrt', () => {
  const context = loadCompletePlanningEditorUi();
  context.document = {
    querySelector: () => ({
      elements: {
        title: { value: 'Irgendwann nach Abergwint' },
        scheduleUnscheduled: { checked: true },
        scheduleStartDay: { value: '9' },
        scheduleStartMonth: { value: '3' },
        scheduleStartYear: { value: '1740' },
        scheduleDurationDays: { value: '' },
        travelEnabled: { checked: true },
        travelOrigin: { value: 'Celtigerns Wacht' },
        travelDestination: { value: 'Abergwint' },
        travelManualDays: { value: '4' }
      },
      querySelectorAll: () => []
    })
  };
  const payload = vm.runInContext('collectTopicBoardFormPayload()', context);
  assert.equal(payload.schedule.startDate.year, null);
  assert.equal(payload.travel.departureDate.year, null);
  assert.equal(payload.travel.arrivalDate, null);
  assert.equal(payload.travel.origin, 'Celtigerns Wacht');
  assert.equal(payload.travel.destination, 'Abergwint');
  assert.equal(payload.travel.totalDays, 4);
});

test('der vollständige Editor montiert Termin- und Reiseplanung in feste Formularplätze', () => {
  const context = loadCompletePlanningEditorUi();
  const scheduleSlot = { innerHTML: '', dataset: {} };
  const travelSlot = { innerHTML: '', dataset: {} };
  context.testForm = {
    querySelector(selector) {
      if (selector.includes('schedule')) return scheduleSlot;
      if (selector.includes('travel')) return travelSlot;
      return null;
    },
    querySelectorAll: () => [scheduleSlot, travelSlot]
  };

  const ready = vm.runInContext('mountTopicBoardPlanningEditors(testForm)', context);

  assert.equal(ready, true);
  assert.equal(scheduleSlot.dataset.topicBoardPlanningState, 'ready');
  assert.equal(travelSlot.dataset.topicBoardPlanningState, 'ready');
  assert.match(scheduleSlot.innerHTML, /name="scheduleStartDay"/);
  assert.match(scheduleSlot.innerHTML, /data-topic-board-schedule-offset="4"/);
  assert.match(travelSlot.innerHTML, /name="travelEnabled"/);
  assert.equal(vm.runInContext('isTopicBoardPlanningReady(testForm)', context), true);
});

test('Kalendermodul und Firebase-Feldfreigabe sind in der Anwendung verdrahtet', () => {
  const html = fs.readFileSync(new URL('../AleriaAlmanach.html', import.meta.url), 'utf8');
  const firebase = fs.readFileSync(new URL('../firebase.js', import.meta.url), 'utf8');
  const ui = fs.readFileSync(new URL('../modules/topic-board/topic-board-ui.js', import.meta.url), 'utf8');
  const events = fs.readFileSync(new URL('../modules/topic-board/topic-board-events.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles/topic-board-editor.css', import.meta.url), 'utf8');
  const scheduleIndex = html.indexOf('topic-board-schedule.js');
  const modelIndex = html.indexOf('topic-board-model.js');

  assert.ok(scheduleIndex >= 0);
  assert.ok(modelIndex > scheduleIndex);
  assert.match(html, /topic-board-schedule-ui\.js/);
  assert.match(firebase, /'schedule', 'travel'/);
  assert.ok(ui.indexOf('data-topic-board-planning-slot="schedule"') < ui.indexOf('<span>Art des Themas</span>'));
  assert.match(ui, /mountTopicBoardPlanningEditors\(editor\.querySelector/);
  assert.match(ui, /data-topic-board-editor-section-target="schedule"/);
  assert.match(ui, /data-topic-board-editor-section-target="travel"/);
  assert.match(events, /action === 'scroll-editor-section'/);
  assert.match(css, /\.topic-board-editor-sections\s*\{/);
  assert.match(html, /styles\/topic-board-editor\.css/);
  assert.match(html, /styles\/topic-board-cards\.css/);
  assert.match(css, /\.topic-board-editor\s*\{[^}]*position:\s*absolute/s);
});
