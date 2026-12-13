import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeQuest } from '../modules/quests/quest-model.js';
import { createGuestRun } from '../modules/quests/quest-guest-model.js';
import { updateLocalAdventure } from '../modules/quests/quest-local-journal.js';
import { renderGuestFields, readGuestFields } from '../modules/quests/quest-guest-form.js';
import { questCard, renderQuestDetail } from '../modules/quests/quest-view.js';

const quest = normalizeQuest({
  id: 'q', title: 'Zum alten Hafen', summary: 'Die Fähre ist verschwunden.',
  objectives: [{ id: 'map', title: 'Die versteckte Karte lesen' }],
  rewards: [{ kind: 'money', amount: 5, currency: 'gold' }]
});
const stamp = { date: { day: 3, month: 4, year: 1740 }, time: '10:00' };
const start = { action: 'start', id: 'r', quest, stamp, guestName: ' Ada ' };
const log = { action: 'log', kind: 'objective', objectiveId: 'map', text: 'Am Fluss.',
  stamp, id: 'r', operationId: 'first', expectedRevision: 1 };
const opts = { catalog: { boards: [], modules: [], maps: [], scenes: [] }, calendar: { format: () => 'Heute' } };

test('Öffentliche Akten laden ohne Sitzung zum Aufbruch ein und lassen die Ziele zunächst geschlossen', () => {
  const html = renderQuestDetail(quest, opts);
  assert.match(html, /data-action="start" data-as-guest/);
  assert.doesNotMatch(html, /Mit Figuren beginnen|data-action="edit"/);
  assert.match(html, /data-quest-disclosure="journal">[\s\S]*mögliche Spoiler[\s\S]*versteckte Karte/);
  assert.match(renderQuestDetail(quest, { ...opts, access: { uid: 'p' } }), /Mit Figuren beginnen/);
  for (const availability of ['archived', 'not-published']) {
    const dated = renderQuestDetail(quest, { ...opts, availability });
    assert.match(dated, /Die Fähre/);
    assert.doesNotMatch(dated, /data-action="start"/);
    assert.doesNotMatch(questCard(quest, { ...opts, availability }), /Offener Auftrag/);
  }
});

test('Nur eine bewusste Auswahl bietet den Wechsel vom Gerätespeicher ins gemeinsame Journal an', () => {
  assert.doesNotMatch(renderGuestFields('start', quest, false), /value="shared"/);
  const html = renderGuestFields('start', quest, true);
  assert.match(html, /value="local" checked/);
  assert.match(html, /value="shared">/);
  const data = new FormData();
  data.set('guestName', '   ');
  assert.throws(() => readGuestFields('start', data, stamp), /Gastnamen/);
  data.set('guestName', ' Ada ');
  assert.throws(() => readGuestFields('start', data, stamp), /Speicherort/);
  data.set('destination', 'local');
  assert.deepEqual(readGuestFields('start', data, stamp), { guestName: 'Ada', destination: 'local', stamp });
});

test('Lokale Reise bleibt ohne Buchungen, erhält den Verlauf und unterstützt Abschluss und Abbruch', () => {
  const first = updateLocalAdventure(null, start);
  assert.equal(first.run.createdBy, 'browser');
  assert.deepEqual(first.run.party, [{ kind: 'guest', recordId: 'r', name: 'Ada' }]);
  assert.deepEqual(first.run.rewards, []);
  const second = updateLocalAdventure(first, log);
  assert.deepEqual(first.events, []);
  assert.deepEqual(second.run.completedObjectives, ['map']);
  assert.doesNotMatch(renderGuestFields('log', second.run), /name="objectiveId"/);
  for (const status of ['completed', 'abandoned']) {
    const archived = updateLocalAdventure(second, { action: 'finish', id: 'r', operationId: 'last',
      status, text: 'Fertig', stamp, expectedRevision: 2 });
    assert.deepEqual(archived.events.map(row => row.text), ['Am Fluss.', 'Fertig']);
    assert.equal(archived.run.status, status);
    assert.equal(archived.run.rewardStatus, 'none');
    assert.equal(archived.run.eventCount, 2);
    assert.deepEqual(archived.run.rewardPlan, []);
    assert.throws(() => updateLocalAdventure(archived, { ...log, expectedRevision: 3 }), /geändert/);
    const html = renderQuestDetail(archived.run, { ...opts, run: true, local: true, events: archived.events });
    assert.match(html, /Am Fluss/);
    assert.doesNotMatch(html, /data-action="(log|finish|claim|rewards)"/);
  }
});

test('Ein späterer Tab, unzulässige Ziele und Rückdatierungen überschreiben keine Einträge', () => {
  const initial = updateLocalAdventure(null, start);
  assert.throws(() => updateLocalAdventure(initial, start), /geändert/);
  assert.throws(() => updateLocalAdventure(initial, { ...log, objectiveId: 'other' }), /Ziel/);
  assert.throws(() => updateLocalAdventure(initial, { ...log, stamp: { ...stamp, time: '09:59' } }), /zurücklaufen/);
  assert.throws(() => updateLocalAdventure(initial, { ...log, action: 'claim' }), /Gastreise/);
  const saved = updateLocalAdventure(initial, { ...log, kind: 'note' });
  assert.throws(() => updateLocalAdventure(saved, log), /geändert/);
  assert.deepEqual(saved.run.completedObjectives, []);
  assert.equal(saved.events.length, 1);
});

test('Gastkarten trennen Gerätespeicher und gemeinsame Reise auch bei gleicher Kennung', () => {
  const local = updateLocalAdventure(null, start).run;
  const shared = createGuestRun({ ...start, uid: 'owner', guestName: '<Gast>' });
  const base = { ...opts, run: true };
  assert.match(questCard(local, { ...base, local: true }), /data-kind="localRun"/);
  assert.match(questCard(shared, base), /data-kind="run"/);
  const reader = renderQuestDetail(shared, base);
  assert.match(reader, /&lt;Gast&gt;/);
  assert.doesNotMatch(reader, /data-action="(log|finish|claim)"|data-quest-disclosure="journal" open/);
  for (const html of [renderQuestDetail(shared, { ...base, access: { uid: 'owner' } }),
      renderQuestDetail(local, { ...base, local: true })]) {
    assert.match(html, /data-action="log"/);
    assert.match(html, /data-action="finish"/);
    assert.doesNotMatch(html, /data-action="claim"/);
  }
});
