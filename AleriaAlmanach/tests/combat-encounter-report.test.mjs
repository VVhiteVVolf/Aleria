import assert from 'node:assert/strict';
import test from 'node:test';
import { renderCombatEncounterComment } from '../modules/combat-encounter/combat-encounter-ui.js';
import { renderEncounterSummary } from '../modules/combat-encounter/combat-encounter-summary-ui.js';
import { renderPartyTotals } from '../modules/combat-encounter/combat-encounter-ledger.js';
import { normalizeCombatEncounterEvent } from '../modules/combat/combat-encounter-model.js';

const fighters = [
  { actorId: 'a', name: 'Arwen', partyId: 'west', partyName: 'Arwen', level: 4, entrySnapshot: { current: 20, maximum: 21 } },
  { actorId: 'b', name: 'Bran', partyId: 'east', partyName: 'Bran', level: 3 }
];

function result(overrides = {}) {
  return normalizeCombatEncounterEvent({
    operation: 'end', encounterId: 'test', outcome: 'victory', endReason: 'incapacitation', winningPartyId: 'west',
    participants: [fighters[0], { ...fighters[1], status: 'defeated' }],
    summary: { actionCount: 6, participants: [
      { ...fighters[0], actions: 4, damage: 30, before: fighters[0].entrySnapshot, after: { current: 16, maximum: 21 },
        costs: [{ id: 'special-action', name: 'Besondere Aktion', amount: 2 }] },
      { ...fighters[1], actions: 2, damage: 4, before: { current: 23, maximum: 23 }, after: { current: 0, maximum: 23 } }
    ] },
    ...overrides
  });
}

test('die Aufstellung zeigt nur belegte Eintritts-TP und behält die Bearbeitung bei', () => {
  for (const operation of ['start', 'add', 'remove']) {
    const html = renderCombatEncounterComment({ id: 'id-1', entryId: 'probe', combatEncounter: { operation, participants: fighters } });
    assert.equal(html.includes('20/21 TP'), operation !== 'remove');
    assert.doesNotMatch(html, /0\/0 TP|encounter-ledger|>Arwen<\/h4>/);
    assert.match(html, /data-action="edit-combat-encounter-text"/);
    assert.match(html, /data-action="undo-mechanical-comment"/);
  }
});

test('Kampffazit trennt verursachten Schaden von TP-Veränderungen und führt den Status nur einmal', () => {
  const event = result();
  const original = structuredClone(event);
  const html = renderCombatEncounterComment({ combatEncounter: event });
  assert.match(html, /Arwen gewinnt/);
  assert.match(html, /<b>34<\/b>Schaden/);
  assert.match(html, /−23 TP/);
  assert.doesNotMatch(html, /−30 TP|combat-encounter-roster|Bilanz je Partei/);
  assert.equal(html.match(/Stufe 3 · besiegt/g)?.length, 1);
  assert.match(html, /data-combat-resource-sign="special-action"/);
  assert.match(html, /data-field="damage"/);
  assert.deepEqual(event, original);
});

test('Kampfstände vergleichen berücksichtigt Eintritt, Zustände und persistente Vorräte mit sicheren Namen', () => {
  const event = result();
  Object.assign(event.summary.participants[0].before, {
    temporary: 2, concentration: '<Zauber>', conditions: [{ name: 'Müde' }],
    resources: [{ id: 'mana', name: 'Mana', current: 5, maximum: 6 }, { id: 'action', name: 'Nur pro Beitrag', scope: 'comment' }]
  });
  const html = renderEncounterSummary(event, { preview: true });
  assert.match(html, /Vorschau · Arwen gewinnt/);
  assert.match(html, /Temporäre TP/);
  assert.match(html, /&lt;Zauber&gt;/);
  assert.match(html, /Müde/);
  assert.match(html, /<td>5\/6<\/td><td>nicht erfasst<\/td>/);
  assert.doesNotMatch(html, /<Zauber>|Nur pro Beitrag/);
});

test('unvollständige Altbelege zeigen Beteiligte ohne erfundene Werte', () => {
  const event = result({ outcome: 'aborted', endReason: 'interruption', summary: null });
  const html = renderCombatEncounterComment({ combatEncounter: event });
  assert.match(html, /Abgebrochen/);
  assert.match(html, /Bran/);
  assert.doesNotMatch(html, /gewinnt|data-damage|Kampfstände vergleichen|encounter-winner/);
  const partial = result();
  partial.summary.participants.pop();
  assert.match(renderEncounterSummary(partial), /Bran/);
});

test('nur vollständig zugeordnete Gruppen erhalten eine gemeinsame Seitenbilanz', () => {
  const members = [...fighters, { actorId: 'c', partyId: 'west', name: 'Cein' }];
  const rows = [...result().summary.participants, { actorId: 'c', actions: 3, damage: 7 }];
  const markup = renderPartyTotals(rows, members);
  assert.match(markup, /2 Figuren/);
  assert.match(markup, /7 Handlungen/);
  assert.match(markup, /37 Schaden/);
  assert.equal(renderPartyTotals(rows.slice(1), members), '');
  assert.equal(renderPartyTotals([rows[0], rows[0], rows[2]], members), '');
});

test('Gleichstand, EP, Aufstieg und Beute nutzen die zugehörigen Belege und Aktionen', () => {
  const draw = result({ outcome: 'draw', endReason: 'agreement' });
  assert.match(renderEncounterSummary(draw), /gleichstand-v1.webp/);
  assert.doesNotMatch(renderEncounterSummary(draw), /encounter-winner/);
  const event = result({ experience: { total: 80, awards: [{ name: 'Arwen', experience: 80, beforeExperience: 920, afterExperience: 1000, levelUpAvailable: true, availableLevel: 5 }] } });
  event.participants[1].persistence = { kind: 'creature', recordId: 'tier' };
  const html = renderCombatEncounterComment({ combatEncounter: event, entryId: 'test' });
  assert.match(html, /80 EP · 920 → 1000 · Stufe 5 verfügbar/);
  assert.match(html, /data-action="open-creature-loot"/);
  assert.match(html, /data-persistence-record-id="tier"/);
});
