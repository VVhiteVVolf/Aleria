import test from 'node:test';
import assert from 'node:assert/strict';
import { fieldChallengeAccess } from '../modules/skill-checks/skill-field-access.js';
import { createField } from '../modules/battlefield/field-state.js';

const challenge = { source: 'herausforderung', commentId: 'pin' };
const here = { characterId: 'a' }, away = { characterId: 'b' };
function history(mode = 'inspect') {
  const battlefield = { ...createField(), fog: 'party', tokens: [
    { id: 'a', x: 2, y: 3, extra: true }, { id: 'b', x: 12, y: 3, extra: true }
  ] };
  return [
    { id: 'board', serverValidatedMechanics: true, battlefield },
    { id: 'pin', serverValidatedMechanics: true, herausforderung: {
      activation: { field: { x: 3, y: 3, mode } }, approaches: [{ approachId: 'key' }]
    } }
  ];
}

test('Nur eine anwesende Figur mit eigener Sicht und Reichweite erhält den Kartenansatz', () => {
  const events = history(), check = fieldChallengeAccess(events);
  assert.equal(check(challenge, here), null);
  for (const actor of [undefined, away, { characterId: 'other' }, { ...here, conditions: [{ presetId: 'blinded' }] }]) {
    assert.equal(check(challenge, actor).public, false);
  }
  assert.equal(check({ commentId: 'pin', source: 'performance' }, away), null);
  events[0].battlefield.enabled = false;
  assert.equal(fieldChallengeAccess(events)(challenge, here).public, false);
});

test('Öffentliche Einträge bleiben lesbar, der Versuch erfordert die bestätigte Position', () => {
  for (const mode of ['either', 'pin']) {
    const check = fieldChallengeAccess(history(mode));
    assert.equal(check(challenge, here), null);
    assert.equal(check(challenge, away).public, true);
    assert.match(check(challenge, away).message, /benachbarten Hex/);
  }
  assert.equal(fieldChallengeAccess([])(challenge, away), null);
});

test('Die ausstehende Reaktion nach erzwungenem Betreten bleibt auch nach einem Stoß möglich', () => {
  const events = history('enter');
  events[1].herausforderungTransaction = { fieldEntrant: 'b' };
  events[1].herausforderung.reaction = { actorId: 'b' };
  const check = fieldChallengeAccess(events);
  assert.equal(check(challenge, away), null);
  assert.equal(check(challenge, here).public, false);
  events.push({ id: 'answer', serverValidatedMechanics: true, commentSegments: [
    { skillResolution: { actorId: 'b', targetChallengeId: 'herausforderung:pin:key' } }
  ] });
  assert.equal(fieldChallengeAccess(events)(challenge, away).public, false);
});

test('Im Kampf erfordert der Marker einen aktiven Teilnehmer', () => {
  const encounter = { active: true, participants: new Map() };
  for (const status of [null, 'active', 'withdrawn']) {
    if (status) encounter.participants.set('a', { actorId: 'a', name: 'Alba', status });
    const result = fieldChallengeAccess(history(), encounter)(challenge, here);
    assert.equal(result === null, status === 'active');
  }
});
