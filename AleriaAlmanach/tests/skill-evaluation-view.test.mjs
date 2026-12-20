import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSkillEvaluation } from '../modules/skill-checks/skill-evaluation-view.js';

const escape = text => String(text ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const base = { resolutionId: 'probe', skillName: 'Nachforschungen', profileModifier: 3, total: 15, natural: 12, difficulty: 13 };

test('Alle vier Probenausgänge erhalten ein unterscheidbares Zeichen und eine Beschriftung', () => {
  for (const [outcome, icon, label] of [
    ['success', 'pass', 'Erfolg'], ['failure', 'fail', 'Fehlschlag'],
    ['critical-success', 'critical', 'Kritischer Erfolg'], ['critical-failure', 'fumble', 'Kritischer Fehlschlag']
  ]) {
    const html = renderSkillEvaluation({ skillResolution: { ...base, outcome } }, escape);
    assert.ok(html.includes(`check-${icon}.webp`));
    assert.ok(html.includes(`<strong>${label}</strong>`));
    assert.match(html, /W20 12/);
    assert.match(html, /Bogen \+3/);
    assert.match(html, /SG 13/);
  }
});

test('Herausforderungen bewahren den Erzähltext und zeigen die Mechanik erst beim Öffnen', () => {
  const html = renderSkillEvaluation({ resolution: {
    ...base, outcome: 'failure', herausforderungTier: 'knapp', herausforderungLabel: 'Knapp gescheitert',
    skillName: '<Zeichen>', narration: { text: 'Der Riegel bewegt sich kaum.' }, customModifier: -2
  } }, escape);
  assert.match(html, /Knapp gescheitert/);
  assert.match(html, /&lt;Zeichen>/);
  assert.match(html, /Der Riegel bewegt sich kaum\.[\s\S]*<details[\s\S]*Frei -2[\s\S]*<\/details>/);
  assert.equal(renderSkillEvaluation({}, escape), '');
});
